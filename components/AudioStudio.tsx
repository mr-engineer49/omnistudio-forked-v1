import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { TOKEN_COSTS, VOICES } from '../types';
import { Button, Card, Input } from './Common';

interface TranscriptionHistory {
  id: string;
  name: string;
  text: string;
  timestamp: number;
}

export const AudioStudio: React.FC = () => {
  // TTS State
  const [ttsText, setTtsText] = useState('');
  const [voice, setVoice] = useState('Zephyr');
  const [style, setStyle] = useState('Natural');
  const [ttsLoading, setTtsLoading] = useState(false);
  
  // Playback State
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Transcribe State
  const [recording, setRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [transLoading, setTransLoading] = useState(false);
  const [history, setHistory] = useState<TranscriptionHistory[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const styles = [
    { label: 'Natural', prefix: '' },
    { label: 'Cheerful', prefix: 'Say cheerfully: ' },
    { label: 'Serious', prefix: 'Say seriously: ' },
    { label: 'Whispering', prefix: 'Say in a whisper: ' },
    { label: 'Excited', prefix: 'Say with great excitement: ' },
    { label: 'Narrator', prefix: 'In a deep, documentary narrator voice: ' }
  ];

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('omnistudio_transcription_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      stopPlayback();
    };
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('omnistudio_transcription_history', JSON.stringify(history));
  }, [history]);

  const updateProgress = () => {
    if (audioContextRef.current && isPlaying) {
      const elapsed = audioContextRef.current.currentTime - startTimeRef.current + offsetRef.current;
      setCurrentTime(Math.min(elapsed, duration));
      
      if (elapsed >= duration) {
        setIsPlaying(false);
        offsetRef.current = 0;
        setCurrentTime(0);
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      } else {
        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    }
  };

  const playPlayback = () => {
    if (!audioBuffer) return;
    
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);
    
    const startAt = Math.max(0, offsetRef.current);
    source.start(0, startAt);
    
    currentSourceRef.current = source;
    startTimeRef.current = audioContextRef.current.currentTime;
    setIsPlaying(true);
    animationFrameRef.current = requestAnimationFrame(updateProgress);
  };

  const pausePlayback = () => {
    if (currentSourceRef.current) {
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
    }
    if (audioContextRef.current) {
      offsetRef.current += audioContextRef.current.currentTime - startTimeRef.current;
    }
    setIsPlaying(false);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  };

  const stopPlayback = () => {
    if (currentSourceRef.current) {
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
    }
    offsetRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(false);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  };

  const handleTTS = async () => {
    if (!ttsText) return;

    if (usageService.isFeatureLocked('audio:tts')) {
      alert("Text-to-Speech generation is a premium feature!");
      return;
    }

    if (!usageService.trackUsage(TOKEN_COSTS.FLASH)) {
      alert(`Insufficient tokens! TTS costs ${TOKEN_COSTS.FLASH} tokens.`);
      return;
    }
    
    stopPlayback();
    setTtsLoading(true);
    setAudioBuffer(null);

    try {
      const selectedStyle = styles.find(s => s.label === style);
      const fullPrompt = `${selectedStyle?.prefix || ''}${ttsText}`;
      
      const buffer = await geminiService.textToSpeech(fullPrompt, voice);
      setAudioBuffer(buffer);
      setDuration(buffer.duration);
      setCurrentTime(0);
      offsetRef.current = 0;
    } catch (error) {
      console.error(error);
      alert('Speech generation failed.');
    } finally {
      setTtsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const base64 = (ev.target?.result as string).split(',')[1];
          setTransLoading(true);
          try {
            if (!usageService.trackUsage(TOKEN_COSTS.FLASH)) {
              alert(`Insufficient tokens! Transcription costs ${TOKEN_COSTS.FLASH} tokens.`);
              return;
            }
            const text = await geminiService.transcribe(base64, 'audio/webm');
            setTranscription(text);
            
            // Auto-save to history
            const newEntry: TranscriptionHistory = {
              id: Math.random().toString(36).substr(2, 9),
              name: `Recording ${new Date().toLocaleTimeString()}`,
              text: text,
              timestamp: Date.now()
            };
            setHistory(prev => [newEntry, ...prev]);
          } catch (e) {
            console.error(e);
          } finally {
            setTransLoading(false);
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setRecording(true);
    } catch (error) {
      console.error(error);
      alert('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const renameHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = history.find(h => h.id === id);
    if (!item) return;
    const newName = prompt("Enter a new name for this transcript:", item.name);
    if (newName && newName.trim()) {
      setHistory(prev => prev.map(h => h.id === id ? { ...h, name: newName } : h));
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* TTS CARD */}
      <Card className="space-y-6 flex flex-col h-full relative overflow-hidden shadow-2xl">
        {usageService.isFeatureLocked('audio:tts') && (
          <div className="absolute inset-0 z-10 bg-slate-950/70 backdrop-blur-[4px] flex flex-col items-center justify-center p-8 text-center">
             <i className="fas fa-lock text-3xl text-blue-500 mb-4"></i>
             <h3 className="text-xl font-bold mb-3 text-white">TTS Synthesis Locked</h3>
             <p className="text-slate-400 text-sm mb-6 max-w-[220px]">High-quality vocal synthesis is only available on premium plans.</p>
             <Button onClick={() => window.dispatchEvent(new CustomEvent('change-tab', { detail: 'settings' }))} variant="primary" className="text-sm px-8">Upgrade Now</Button>
          </div>
        )}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-3 tracking-tighter">
            <i className="fas fa-comment-dots text-blue-500"></i>
            Voice Lab
          </h2>
          <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full border border-blue-500/20">Gemini 2.5 TTS</span>
        </div>
        
        <div className="space-y-4 flex-1">
          <div>
            <label className="block text-[10px] text-slate-500 mb-2 uppercase font-black tracking-widest">Input Text</label>
            <textarea
              className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px] resize-none transition-all placeholder-slate-600 shadow-inner text-sm font-medium"
              placeholder="Enter text for the AI to speak..."
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 mb-3 uppercase font-black tracking-widest">Expressive Style</label>
            <div className="flex flex-wrap gap-2">
              {styles.map(s => (
                <button
                  key={s.label}
                  onClick={() => setStyle(s.label)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all border ${
                    style === s.label 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20' 
                      : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 mb-3 uppercase font-black tracking-widest">Vocal Architecture</label>
            <div className="grid grid-cols-2 gap-3 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
              {VOICES.map((v) => (
                <button
                  key={v.value}
                  onClick={() => setVoice(v.value)}
                  className={`flex flex-col items-start p-3 rounded-xl border transition-all text-left group relative overflow-hidden ${
                    voice === v.value
                      ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10'
                      : 'border-slate-800 bg-slate-900/30 hover:border-slate-600'
                  }`}
                >
                  {voice === v.value && <div className="absolute top-0 right-0 w-8 h-8 bg-blue-500/20 rounded-bl-xl flex items-center justify-center"><i className="fas fa-check text-[10px] text-blue-400"></i></div>}
                  <div className="flex items-center gap-2 mb-1">
                    <i className={`fas ${v.icon} ${voice === v.value ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`}></i>
                    <span className={`font-bold text-xs ${voice === v.value ? 'text-blue-400' : 'text-slate-300'}`}>
                      {v.name}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500 leading-tight uppercase font-medium">
                    {v.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        {audioBuffer && (
          <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-2xl space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={isPlaying ? pausePlayback : playPlayback}
                  className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
                >
                  <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} ${isPlaying ? '' : 'ml-1'}`}></i>
                </button>
                <button 
                  onClick={stopPlayback}
                  className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-700 transition-all"
                >
                  <i className="fas fa-stop"></i>
                </button>
              </div>
              <div className="text-[10px] font-mono text-slate-500 flex items-center gap-2">
                <span className="text-blue-400 font-bold">{formatTime(currentTime)}</span>
                <span>/</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
            <div className="relative h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-100 ease-linear shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              ></div>
            </div>
          </div>
        )}

        <Button onClick={handleTTS} loading={ttsLoading} className="w-full h-14 shadow-xl shadow-blue-900/10">
          <i className="fas fa-wand-magic-sparkles text-lg"></i>
          Synthesize Audio <span className="text-[10px] opacity-60 ml-2">({TOKEN_COSTS.FLASH} Tokens)</span>
        </Button>
      </Card>

      {/* TRANSCRIPTION CARD */}
      <Card className="space-y-6 flex flex-col h-full shadow-2xl">
        <h2 className="text-2xl font-bold flex items-center gap-3 tracking-tighter">
          <i className="fas fa-microphone-lines text-blue-500"></i>
          Audio Capture
        </h2>
        
        <div className="flex flex-col items-center justify-center space-y-4 border border-slate-700 rounded-3xl p-8 bg-slate-900/40 group hover:border-blue-500/30 transition-all shadow-inner">
          <button
            onClick={recording ? stopRecording : startRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 ${
              recording 
                ? 'bg-red-600 shadow-[0_0_40px_rgba(220,38,38,0.4)] animate-pulse' 
                : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_25px_rgba(37,99,235,0.25)]'
            }`}
          >
            <i className={`fas ${recording ? 'fa-stop' : 'fa-microphone'} text-2xl text-white`}></i>
          </button>
          <div className="text-center">
            <p className="text-base font-black tracking-tight text-white uppercase">
              {recording ? 'Recording Pulse' : 'Voice Gateway'}
            </p>
            <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">
              {recording ? 'Tap to finish stream' : 'Initialize session'}
            </p>
          </div>
        </div>

        <div className="space-y-2 flex-1 flex flex-col min-h-0">
          <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex justify-between">
            <span>Transcription Buffer</span>
            {transcription && <span className="text-blue-500 lowercase font-mono">live_output.log</span>}
          </label>
          <div className="bg-slate-950/40 rounded-2xl p-5 flex-1 text-slate-300 border border-slate-900 min-h-[120px] max-h-[160px] overflow-y-auto custom-scrollbar relative shadow-inner">
            {transLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950/80 rounded-2xl backdrop-blur-sm z-10">
                <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                <span className="text-blue-400 font-black uppercase tracking-widest text-[9px]">Decoding Signal...</span>
              </div>
            ) : transcription ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed font-medium">{transcription}</p>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-800 gap-3 opacity-30">
                <i className="fas fa-wave-square text-3xl"></i>
                <p className="font-black text-[8px] uppercase tracking-[0.4em]">Standby for Audio</p>
              </div>
            )}
          </div>

          {/* HISTORY SECTION */}
          <div className="mt-4 flex-1 flex flex-col min-h-0 border-t border-slate-800 pt-4">
            <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-3 flex items-center gap-2">
              <i className="fas fa-clock-rotate-left"></i>
              Transcript Archives
            </label>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
              {history.length === 0 ? (
                <div className="text-[9px] text-slate-700 font-bold uppercase tracking-widest text-center py-4 border border-slate-900 rounded-xl border-dashed">
                  No saved transmissions
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => setTranscription(item.text)}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/50 hover:bg-slate-800 hover:border-slate-700 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-colors shrink-0">
                        <i className="fas fa-file-audio text-[12px]"></i>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold text-slate-300 truncate group-hover:text-white transition-colors">
                          {item.name}
                        </span>
                        <span className="text-[8px] text-slate-600 font-black uppercase tracking-tighter">
                          {item.text.split(' ').length} words • {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => renameHistoryItem(item.id, e)}
                        className="p-1.5 rounded-md hover:bg-slate-700 text-slate-500 hover:text-blue-400 transition-all"
                        title="Rename"
                      >
                        <i className="fas fa-pen-to-square text-[10px]"></i>
                      </button>
                      <button 
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="p-1.5 rounded-md hover:bg-slate-700 text-slate-500 hover:text-red-400 transition-all"
                        title="Delete"
                      >
                        <i className="fas fa-trash-can text-[10px]"></i>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-between items-center mt-3 px-1 border-t border-slate-800/40 pt-3">
             <div className="flex items-center gap-1.5 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700/50">
               <i className="fas fa-coins text-yellow-500 text-[8px]"></i>
               <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{TOKEN_COSTS.FLASH} Credit</span>
             </div>
             {transcription && (
               <div className="flex items-center gap-4">
                 <span className="text-[9px] text-slate-600 font-black uppercase tracking-widest animate-in fade-in slide-in-from-right-1">
                   Cost: {TOKEN_COSTS.FLASH} Token
                 </span>
                 <button 
                   onClick={() => navigator.clipboard.writeText(transcription)} 
                   className="flex items-center gap-2 text-[10px] text-blue-500 font-black uppercase tracking-widest hover:text-blue-400 transition-colors"
                 >
                   <i className="fas fa-copy"></i> Copy Log
                 </button>
               </div>
             )}
          </div>
        </div>
      </Card>
    </div>
  );
};