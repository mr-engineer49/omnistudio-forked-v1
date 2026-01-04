
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { AspectRatio, ImageSize, TOKEN_COSTS } from '../types';
import { Button, Card, Input, Select } from './Common';

export const ImageImagine: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<AspectRatio>('1:1');
  const [size, setSize] = useState<ImageSize>('1K');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const isLocked = usageService.isFeatureLocked('image:pro');

  const handleGenerate = async () => {
    if (!prompt) return;
    
    if (isLocked) {
      alert("Pro Image generation is a premium feature. Upgrade in Settings!");
      return;
    }

    if (!usageService.trackUsage(TOKEN_COSTS.IMAGE)) {
      alert(`Insufficient tokens! Image generation costs ${TOKEN_COSTS.IMAGE} tokens.`);
      return;
    }

    setLoading(true);
    setVideoUrl(null);
    try {
      await geminiService.ensureKey();
      const res = await geminiService.generateImagePro(prompt, ratio, size);
      setImage(res);
    } catch (e) { alert('Failed to generate'); }
    finally { setLoading(false); }
  };

  const handleAnimate = async () => {
    if (!image) return;
    
    if (usageService.isFeatureLocked('video:veo')) {
      alert("Video animation requires a Pro or Enterprise plan.");
      return;
    }

    if (!usageService.trackUsage(TOKEN_COSTS.VIDEO)) {
      alert(`Insufficient tokens! Video animation costs ${TOKEN_COSTS.VIDEO} tokens.`);
      return;
    }

    setAnimating(true);
    try {
      await geminiService.ensureKey();
      const base64 = image.split(',')[1];
      const res = await geminiService.generateVideo('Bring this scene to life with realistic movement', '16:9', { data: base64, mimeType: 'image/png' });
      setVideoUrl(res);
    } catch (e) { alert('Animation failed'); }
    finally { setAnimating(false); }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className="space-y-6 relative">
        {isLocked && (
          <div className="absolute inset-0 z-10 bg-slate-950/60 backdrop-blur-[4px] rounded-2xl flex flex-col items-center justify-center p-6 text-center">
             <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-4">
               <i className="fas fa-lock text-blue-500 text-2xl"></i>
             </div>
             <h3 className="text-xl font-bold mb-2 text-white">Pro Engine Locked</h3>
             <p className="text-slate-400 text-sm mb-6 max-w-[200px]">Unlock high-fidelity 4K image generation and animation.</p>
             <Button onClick={() => window.dispatchEvent(new CustomEvent('change-tab', { detail: 'settings' }))} variant="primary" className="text-sm py-2 px-6">Upgrade Now</Button>
          </div>
        )}
        <h2 className="text-2xl font-bold">Nano Banana Pro</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2 font-medium">Creative Prompt</label>
            <textarea className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 min-h-[120px] focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="A cyberpunk forest at night, cinematic lighting, 8k resolution..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 font-bold uppercase">Ratio</label>
              <Select value={ratio} onChange={e => setRatio(e.target.value as AspectRatio)}>
                {['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'].map(r => <option key={r} value={r}>{r}</option>)}
              </Select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 font-bold uppercase">Quality</label>
              <Select value={size} onChange={e => setSize(e.target.value as ImageSize)}>
                {['1K', '2K', '4K'].map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
          </div>
          <Button onClick={handleGenerate} loading={loading} className="w-full">
            Generate Image <span className="text-[10px] opacity-60 ml-2">({TOKEN_COSTS.IMAGE} Tokens)</span>
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col items-center justify-center min-h-[400px]">
        {image ? (
          <div className="w-full space-y-4">
            <div className="relative group overflow-hidden rounded-xl border border-slate-700 shadow-2xl">
              <img src={image} className="w-full transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                 <a href={image} download="nano-banana-pro.png" className="text-white text-xs font-bold flex items-center gap-2 bg-blue-600 px-3 py-1.5 rounded-lg shadow-lg hover:bg-blue-500 transition-colors">
                   <i className="fas fa-download"></i> Save Image
                 </a>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAnimate} loading={animating} variant="secondary" className="flex-1">
                Animate with Veo <span className="text-[10px] opacity-60 ml-2">({TOKEN_COSTS.VIDEO} Tokens)</span>
              </Button>
            </div>
            {videoUrl && <video src={videoUrl} controls className="w-full rounded-xl shadow-2xl border border-slate-700" />}
          </div>
        ) : (
          <div className="flex flex-col items-center text-slate-600">
            <i className="fas fa-mountain-sun text-5xl mb-4 opacity-10"></i>
            <p className="text-sm font-medium opacity-40 text-white">Result will appear here</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export const ImageEditor: React.FC = () => {
  const [img, setImg] = useState<{data: string, type: string} | null>(null);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onFile = (e: any) => {
    const f = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (ev) => setImg({ data: (ev.target?.result as string).split(',')[1], type: f.type });
    reader.readAsDataURL(f);
  };

  const handleEdit = async () => {
    if (!img) return;
    
    if (!usageService.trackUsage(TOKEN_COSTS.FLASH)) {
      alert(`Insufficient tokens! Edits cost ${TOKEN_COSTS.FLASH} tokens.`);
      return;
    }

    setLoading(true);
    try {
      const res = await geminiService.editImage(img.data, img.type, prompt);
      setResult(res);
    } catch(e) { alert('Edit failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className="space-y-4">
        <h2 className="text-2xl font-bold">AI Image Editor</h2>
        <div className="p-8 border-2 border-dashed border-slate-700 rounded-2xl hover:border-blue-500 transition-colors relative cursor-pointer group bg-slate-900/30">
          <input type="file" onChange={onFile} className="absolute inset-0 opacity-0 cursor-pointer" />
          <div className="flex flex-col items-center gap-2">
            <i className="fas fa-cloud-upload-alt text-3xl text-slate-500 group-hover:text-blue-500 transition-colors"></i>
            <p className="text-sm text-slate-400">Click or drag image to start editing</p>
          </div>
        </div>
        {img && (
           <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-4 py-2 flex items-center justify-between">
              <span className="text-xs text-blue-400 font-bold">Source Image Loaded</span>
              <button onClick={() => setImg(null)} className="text-slate-500 hover:text-white"><i className="fas fa-times"></i></button>
           </div>
        )}
        <Input value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g. 'Add a retro film filter' or 'Transform into oil painting'" />
        <Button onClick={handleEdit} loading={loading} className="w-full shadow-lg shadow-blue-500/10">
          Apply Edits ({TOKEN_COSTS.FLASH} Tokens)
        </Button>
      </Card>
      <Card className="flex items-center justify-center min-h-[400px]">
        {result ? <img src={result} className="rounded-xl max-w-full shadow-2xl border border-slate-700" /> : (
          <div className="text-slate-700 text-center">
             <i className="fas fa-wand-magic-sparkles text-5xl mb-4 opacity-10"></i>
             <p className="text-sm font-medium opacity-40 italic">Awaiting creative input...</p>
          </div>
        )}
      </Card>
    </div>
  );
};
