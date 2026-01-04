
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { encode, decode, decodeAudioData } from '../services/geminiService';
import { Button, Card } from './Common';
import { geminiService } from '../services/geminiService';

export const LiveStudio: React.FC = () => {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState('Disconnected');
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startLive = async () => {
    try {
      // 1. Ensure Key
      await geminiService.ensureKey();
      
      // 2. Request Mic Permission before API connect
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      setStatus('Connecting...');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('Live');
            setActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64 = msg.serverContent?.modelTurn?.parts?.find(p => p.inlineData)?.inlineData?.data;
            if (base64) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const buffer = await decodeAudioData(decode(base64), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              
              source.onended = () => {
                sourcesRef.current.delete(source);
              };

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
              });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => { 
            setStatus('Disconnected'); 
            setActive(false); 
          },
          onerror: async (e: any) => { 
            console.error("Live API Error:", e);
            const msg = e?.message || "";
            if (msg.includes("Permission denied") || msg.includes("Not found")) {
              setStatus('Re-authenticating...');
              await (window as any).aistudio.openSelectKey();
            } else {
              setStatus('Error');
            }
            setActive(false); 
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (e: any) {
      console.error(e);
      if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
        alert('Microphone access denied. Please enable it in your browser settings.');
      } else {
        alert('Could not connect to Live API. Please ensure your API key is correct and has Live API access.');
      }
      setStatus('Disconnected');
    }
  };

  const stopLive = () => {
    sessionRef.current?.close();
    setActive(false);
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopLive();
  }, []);

  return (
    <Card className="flex flex-col items-center justify-center space-y-8 p-12 min-h-[500px] relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-20"></div>
      
      <div className={`relative group ${active ? 'scale-110' : ''} transition-transform duration-500`}>
        <div className={`w-56 h-56 rounded-full flex items-center justify-center transition-all duration-700 border-4 ${
          active ? 'bg-blue-600 border-blue-400 animate-pulse glow-blue' : 'bg-slate-900 border-slate-800'
        }`}>
          <i className={`fas fa-microphone-lines text-7xl transition-colors duration-700 ${active ? 'text-white' : 'text-slate-700'}`}></i>
        </div>
        {active && (
          <div className="absolute inset-0 -z-10 bg-blue-500/20 blur-[60px] rounded-full animate-pulse"></div>
        )}
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black tracking-tighter text-white">Gemini Live Terminal</h2>
        <div className="flex items-center justify-center gap-3">
          <div className={`w-2 h-2 rounded-full ${active ? 'bg-green-500 animate-ping' : 'bg-slate-600'}`}></div>
          <p className={`font-black uppercase tracking-[0.2em] text-[10px] ${active ? 'text-green-400' : 'text-slate-500'}`}>
            {status}
          </p>
        </div>
      </div>

      <div className="w-full max-w-sm space-y-4">
        <Button 
          onClick={active ? stopLive : startLive} 
          variant={active ? 'danger' : 'primary'}
          className="w-full h-16 rounded-[2rem] text-lg font-black uppercase tracking-widest transition-all"
        >
          {active ? (
            <div className="flex items-center gap-3">
              <i className="fas fa-phone-slash"></i> Terminate Feed
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <i className="fas fa-broadcast-tower"></i> Establish Link
            </div>
          )}
        </Button>
        <p className="text-[9px] text-slate-600 text-center font-bold uppercase tracking-[0.1em]">
          Ultra-low latency PCM stream • 16kHz Input / 24kHz Output
        </p>
      </div>

      {active && (
        <div className="mt-8 flex gap-1 items-center opacity-30">
          {[...Array(20)].map((_, i) => (
            <div 
              key={i} 
              className="w-1 bg-blue-500 rounded-full animate-wave" 
              style={{ 
                height: `${Math.random() * 20 + 10}px`,
                animationDelay: `${i * 0.05}s`
              }}
            ></div>
          ))}
        </div>
      )}
    </Card>
  );
};
