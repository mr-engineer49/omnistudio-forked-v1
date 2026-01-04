
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { Button, Card } from './Common';
import { TOKEN_COSTS } from '../types';

export const VideoStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<'16:9' | '9:16'>('16:9');
  const [sourceImage, setSourceImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const isLocked = usageService.isFeatureLocked('video:veo');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const base64 = (ev.target?.result as string).split(',')[1];
        setSourceImage({
          data: base64,
          mimeType: f.type
        });
      };
      reader.readAsDataURL(f);
    }
  };

  const handleGenerate = async () => {
    if (isLocked) return;
    if (!prompt && !sourceImage) {
      alert("Please provide either a prompt or a source image to begin.");
      return;
    }

    if (!usageService.trackUsage(TOKEN_COSTS.VIDEO)) {
      alert(`Insufficient tokens! Video costs ${TOKEN_COSTS.VIDEO} tokens. Refill in Settings.`);
      return;
    }

    setLoading(true);
    setVideoUrl(null);
    setStatus('Initializing Veo 3.1 Synthesis...');
    try {
      await geminiService.ensureKey();
      
      const res = await geminiService.generateVideo(
        prompt || 'Bring this image to life with realistic movement', 
        ratio, 
        sourceImage || undefined,
        (currentStatus) => setStatus(currentStatus)
      );
      
      setVideoUrl(res);
      setStatus('');
    } catch (error: any) {
      console.error(error);
      const msg = error?.message || "";
      if (msg.includes("Permission denied") || msg.includes("Requested entity was not found")) {
         await (window as any).aistudio.openSelectKey();
      } else {
         alert('Generation failed. Ensure your prompt follows safety guidelines and try again.');
      }
      setStatus('');
    } finally {
      setLoading(false);
    }
  };

  const goToUpgrade = () => {
    window.dispatchEvent(new CustomEvent('change-tab', { detail: 'settings' }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 relative min-h-[600px]">
      {/* PROMINENT LOCKED OVERLAY */}
      {isLocked && (
        <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-xl rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center animate-in fade-in zoom-in duration-500 border border-blue-500/20 shadow-[0_0_100px_rgba(37,99,235,0.15)]">
           <div className="relative mb-8">
             <div className="w-24 h-24 bg-blue-600/10 rounded-[2rem] flex items-center justify-center border border-blue-500/30 shadow-2xl relative z-10">
               <i className="fas fa-lock text-5xl text-blue-500"></i>
             </div>
             <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
           </div>
           
           <h2 className="text-4xl font-black mb-4 tracking-tighter text-white">Veo Cinema Studio Locked</h2>
           <p className="text-slate-400 max-w-md mb-10 text-lg font-medium leading-relaxed">
             Unlock high-fidelity 1080p video generation, temporal consistency, and cinematic directing features with our <span className="text-blue-400 font-bold">Pro</span> or <span className="text-purple-400 font-bold">Enterprise</span> plans.
           </p>
           
           <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
             <Button onClick={goToUpgrade} className="flex-1 h-14 text-base font-black uppercase tracking-widest shadow-xl shadow-blue-600/20 group">
               Upgrade Profile
               <i className="fas fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform"></i>
             </Button>
           </div>
           
           <div className="mt-8 flex items-center gap-6 opacity-30">
              <i className="fas fa-clapperboard text-2xl"></i>
              <i className="fas fa-film text-2xl"></i>
              <i className="fas fa-video text-2xl"></i>
           </div>
        </div>
      )}

      <Card className="space-y-8 p-8 border-slate-800/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-inner">
              <i className="fas fa-clapperboard text-blue-500 text-2xl"></i>
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight text-white">Cinema Studio</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Veo 3.1 Engine • AI Directing</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-900/50 px-5 py-3 rounded-2xl border border-slate-800 shadow-inner">
             <div className="text-right">
               <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-0.5">Scene Cost</p>
               <span className="text-blue-400 font-black text-xl font-mono">{TOKEN_COSTS.VIDEO} <span className="text-[10px] text-slate-600">Credits</span></span>
             </div>
          </div>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="group">
              <label className="block text-[10px] text-slate-500 mb-3 font-black uppercase tracking-[0.2em]">Cinematic Instruction</label>
              <textarea
                className="w-full bg-slate-900/50 border border-slate-700 rounded-3xl px-6 py-5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[160px] resize-none transition-all placeholder-slate-600 shadow-inner text-sm font-medium leading-relaxed"
                placeholder="Describe the action, camera movement, and lighting... e.g. 'A smooth tracking shot of a mountain range at golden hour, clouds drifting slowly...'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            {/* ASPECT RATIO SELECTION CARDS */}
            <div className="space-y-3">
              <label className="block text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Production Format</label>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: '16:9', label: 'Landscape', icon: 'fa-panorama', class: 'w-12 h-7' },
                  { id: '9:16', label: 'Portrait', icon: 'fa-mobile-screen', class: 'w-7 h-12' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setRatio(item.id as any)}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 group ${
                      ratio === item.id 
                      ? 'border-blue-600 bg-blue-600/10 text-white shadow-lg' 
                      : 'border-slate-800 bg-slate-900/30 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    <div className={`${item.class} border-2 rounded-sm mb-1 ${ratio === item.id ? 'border-blue-400 bg-blue-400/20' : 'border-slate-700'}`}></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                    <span className="text-[8px] font-mono opacity-60">{item.id}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-[10px] text-slate-500 mb-3 font-black uppercase tracking-[0.2em]">Reference Frame (Optional)</label>
              <div className="relative border-2 border-dashed border-slate-700 rounded-3xl bg-slate-900/30 overflow-hidden transition-all hover:border-blue-500/50 min-h-[220px] flex items-center justify-center group">
                {sourceImage ? (
                  <div className="absolute inset-0 z-10 group/img">
                    <img 
                      src={`data:${sourceImage.mimeType};base64,${sourceImage.data}`} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" 
                      alt="Source reference"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                       <button 
                         onClick={() => setSourceImage(null)}
                         className="bg-red-600 text-white p-3 rounded-full hover:bg-red-500 transition-all shadow-xl"
                       >
                         <i className="fas fa-trash-alt"></i>
                       </button>
                       <p className="text-[10px] font-black uppercase tracking-widest text-white">Discard Frame</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <input 
                      type="file" 
                      className="absolute inset-0 opacity-0 cursor-pointer z-20" 
                      onChange={handleFileChange} 
                      accept="image/*" 
                    />
                    <div className="flex flex-col items-center gap-3 text-center p-6">
                      <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-blue-600/20 group-hover:text-blue-500 transition-all">
                        <i className="fas fa-image text-xl"></i>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-400">Upload Starting Image</p>
                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mt-1">PNG, JPG up to 10MB</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <p className="mt-3 text-[10px] text-slate-600 font-medium italic">
                * Reference frames guide the AI to maintain aesthetic consistency across the sequence.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button 
            onClick={handleGenerate} 
            loading={loading} 
            className="w-full h-16 text-lg rounded-3xl shadow-2xl shadow-blue-600/20 transition-all active:scale-[0.98] group"
          >
            <div className="flex items-center gap-3">
              <i className={`fas ${loading ? 'fa-spinner animate-spin' : 'fa-wand-magic-sparkles'} text-xl`}></i>
              <span className="font-black uppercase tracking-widest">
                {loading ? 'Processing Neural Sequence' : 'Establish Synthesis Pipeline'}
              </span>
            </div>
          </Button>

          {loading && (
            <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">{status}</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Node ID: VEO-31-FAST</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 animate-progress"></div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {videoUrl && (
        <Card className="p-3 bg-slate-900 border-blue-500/20 shadow-[0_0_80px_rgba(59,130,246,0.2)] overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-1000">
          <video src={videoUrl} controls autoPlay loop className="w-full h-auto rounded-2xl shadow-2xl" />
          <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-5">
               <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-blue-500 border border-slate-700 shadow-inner">
                 <i className="fas fa-play-circle text-xl"></i>
               </div>
               <div>
                 <p className="text-base font-black text-white tracking-tight">Veo_Cinematic_Sequence.mp4</p>
                 <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest bg-slate-800 px-2 py-0.5 rounded">720p HD</span>
                    <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest bg-slate-800 px-2 py-0.5 rounded">30 FPS</span>
                 </div>
               </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
               <Button variant="secondary" className="flex-1 md:flex-none px-8" onClick={() => window.open(videoUrl)}>
                 <i className="fas fa-expand"></i> Fullscreen
               </Button>
               <a 
                 href={videoUrl} 
                 download="veo_production.mp4" 
                 className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-500 text-white px-10 h-12 rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30"
               >
                 <i className="fas fa-cloud-arrow-down"></i> Export Asset
               </a>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
