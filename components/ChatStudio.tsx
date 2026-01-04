
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { Button, Card, Input } from './Common';
import { TOKEN_COSTS } from '../types';

export const ChatStudio: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string; sources?: any[] }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'requesting' | 'active' | 'denied'>('idle');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleMaps = async (enabled: boolean) => {
    if (enabled) {
      setUseMaps(true);
      setUseThinking(false);
      setLocationStatus('requesting');
      try {
        const pos: any = await new Promise((res, rej) => {
          navigator.geolocation.getCurrentPosition(res, rej, { 
            enableHighAccuracy: true,
            timeout: 10000 
          });
        });
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationStatus('active');
      } catch (err) {
        console.error("Location access error:", err);
        setLocationStatus('denied');
        alert("Location access was denied or timed out. Maps grounding will use a global context.");
        setLocation(null);
      }
    } else {
      setUseMaps(false);
      setLocation(null);
      setLocationStatus('idle');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const cost = useThinking ? TOKEN_COSTS.PRO : TOKEN_COSTS.FLASH;
    if (!usageService.trackUsage(cost)) {
      alert("Token limit reached! Please upgrade your plan in Settings.");
      return;
    }

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await geminiService.chat(userMsg, { 
        useThinking, 
        useSearch, 
        useMaps, 
        location: location || undefined 
      });
      setMessages(prev => [...prev, { role: 'ai', text: res.text, sources: res.sources }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I encountered an error while synthesizing your request. Please check your connectivity and try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[78vh] shadow-2xl relative overflow-hidden border-slate-800/50">
      {/* Dynamic Header with Configuration Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-slate-800/60 pb-5 px-1">
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input 
                type="checkbox" 
                checked={useThinking} 
                onChange={e => { 
                  setUseThinking(e.target.checked); 
                  if(e.target.checked) { setUseSearch(false); setUseMaps(false); setLocation(null); setLocationStatus('idle'); } 
                }} 
                className="sr-only" 
              />
              <div className={`w-9 h-5 rounded-full transition-all duration-300 ${useThinking ? 'bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.4)]' : 'bg-slate-800'}`}></div>
              <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform duration-300 ${useThinking ? 'translate-x-4' : ''}`}></div>
            </div>
            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${useThinking ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-400'}`}>Reasoning</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input 
                type="checkbox" 
                checked={useSearch} 
                onChange={e => { 
                  setUseSearch(e.target.checked); 
                  if(e.target.checked) { setUseThinking(false); setUseMaps(false); setLocation(null); setLocationStatus('idle'); } 
                }} 
                className="sr-only" 
              />
              <div className={`w-9 h-5 rounded-full transition-all duration-300 ${useSearch ? 'bg-indigo-600 shadow-[0_0_12px_rgba(79,70,229,0.4)]' : 'bg-slate-800'}`}></div>
              <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform duration-300 ${useSearch ? 'translate-x-4' : ''}`}></div>
            </div>
            <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${useSearch ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-400'}`}>Search</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input 
                type="checkbox" 
                checked={useMaps} 
                onChange={e => toggleMaps(e.target.checked)} 
                className="sr-only" 
              />
              <div className={`w-9 h-5 rounded-full transition-all duration-300 ${useMaps ? 'bg-rose-600 shadow-[0_0_12px_rgba(225,29,72,0.4)]' : 'bg-slate-800'}`}></div>
              <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform duration-300 ${useMaps ? 'translate-x-4' : ''}`}></div>
            </div>
            <div className="flex flex-col">
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${useMaps ? 'text-rose-400' : 'text-slate-500 group-hover:text-slate-400'}`}>Maps</span>
            </div>
          </label>
        </div>

        {useMaps && locationStatus !== 'idle' && (
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest animate-in fade-in slide-in-from-right-2 ${
            locationStatus === 'active' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 
            locationStatus === 'requesting' ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 animate-pulse' : 
            'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            <i className={`fas ${locationStatus === 'active' ? 'fa-location-dot' : locationStatus === 'requesting' ? 'fa-satellite' : 'fa-location-slash'}`}></i>
            {locationStatus === 'active' ? 'Precision Active' : locationStatus === 'requesting' ? 'Acquiring Signal' : 'Signal Lost'}
          </div>
        )}
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto space-y-6 mb-6 pr-3 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-12">
             <div className="w-20 h-20 bg-slate-900/50 rounded-3xl flex items-center justify-center border border-slate-800/50 mb-6 group hover:border-blue-500/30 transition-all duration-500">
                <i className="fas fa-comment-dots text-3xl text-slate-700 group-hover:text-blue-500/50 transition-colors"></i>
             </div>
             <p className="font-black uppercase tracking-[0.5em] text-[10px] text-slate-600 mb-2">Neural Interface Online</p>
             <p className="text-sm text-slate-500 max-w-xs font-medium leading-relaxed">System is ready for prompt ingestion. Enable reasoning or grounding for specialized tasks.</p>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`group relative max-w-[85%] px-5 py-4 rounded-3xl shadow-xl transition-all ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white border border-blue-500/30 shadow-blue-900/10 rounded-tr-none' 
                : 'bg-slate-800/80 text-slate-200 border border-slate-700/50 backdrop-blur-sm rounded-tl-none'
            }`}>
              <div className={`absolute -top-3 ${m.role === 'user' ? '-right-1' : '-left-1'} text-[8px] font-black uppercase tracking-widest text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity`}>
                {m.role === 'user' ? 'Transmission' : 'AI Output'}
              </div>
              
              <p className="whitespace-pre-wrap leading-relaxed text-[13px] md:text-sm font-medium">{m.text}</p>
              
              {/* Grounding Sources Section */}
              {m.role === 'ai' && m.sources && m.sources.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-700/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-500">
                      <i className="fas fa-shield-check text-blue-500"></i>
                      Validated Sources
                    </span>
                    <span className="text-[8px] font-mono text-slate-600">{m.sources.length} citations</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {m.sources.map((s, idx) => {
                      const sourceData = s.web || s.maps;
                      if (!sourceData) return null;
                      const isMaps = !!s.maps;
                      
                      return (
                        <a 
                          key={idx} 
                          href={sourceData.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-2 bg-slate-900/50 hover:bg-slate-900 border border-slate-700/30 rounded-xl transition-all group/source active:scale-95"
                        >
                          <div className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-[10px] ${isMaps ? 'bg-rose-500/10 text-rose-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                            <i className={`fas ${isMaps ? 'fa-location-dot' : 'fa-globe'}`}></i>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[10px] font-bold text-slate-300 truncate group-hover/source:text-blue-400 transition-colors">
                              {sourceData.title || (isMaps ? 'Map Reference' : 'Web Resource')}
                            </span>
                            <span className="text-[8px] text-slate-600 font-mono truncate">
                              {sourceData.uri.replace(/^https?:\/\/(www\.)?/, '')}
                            </span>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex items-center gap-3 ml-1">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-duration:0.8s]"></div>
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.4s]"></div>
            </div>
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">Processing Core...</span>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Modernized Input Interface */}
      <div className="relative mt-auto pt-4 border-t border-slate-800/40">
        <div className="flex items-center gap-3 p-2 bg-slate-900/40 hover:bg-slate-900/60 transition-all rounded-[1.5rem] border border-slate-800 focus-within:border-blue-500/40 focus-within:ring-1 focus-within:ring-blue-500/20 group">
          <div className="pl-3 flex items-center gap-2 text-slate-600 group-focus-within:text-blue-500 transition-colors">
             <i className={`fas ${useMaps ? 'fa-location-crosshairs' : useSearch ? 'fa-magnifying-glass' : useThinking ? 'fa-microchip' : 'fa-keyboard'} text-sm`}></i>
          </div>
          
          <Input 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder={
              useMaps ? "Inquire about locations..." : 
              useSearch ? "Research current topics..." : 
              useThinking ? "Solve a logical problem..." : 
              "Command the AI Studio..."
            } 
            className="bg-transparent border-none focus:ring-0 shadow-none px-1 text-sm font-medium h-10 placeholder-slate-600"
          />
          
          <Button 
            onClick={handleSend} 
            loading={loading} 
            disabled={!input.trim()}
            className="px-5 rounded-2xl h-10 bg-blue-600 shadow-xl shadow-blue-900/20 hover:scale-[1.02] active:scale-95 transition-all disabled:grayscale disabled:opacity-30"
          >
            <i className="fas fa-paper-plane text-xs"></i>
          </Button>
        </div>
        
        <div className="flex justify-between items-center px-4 mt-3">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-1.5">
                <i className="fas fa-bolt text-[8px] text-yellow-500"></i>
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                  Cost: {useThinking ? TOKEN_COSTS.PRO : TOKEN_COSTS.FLASH} Units
                </span>
             </div>
          </div>
          <span className="text-[8px] text-slate-700 font-bold uppercase tracking-widest">Grounded Intelligence Terminal v2.5</span>
        </div>
      </div>
    </Card>
  );
};
