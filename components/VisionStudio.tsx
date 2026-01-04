
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { TOKEN_COSTS } from '../types';
import { Button, Card, Input } from './Common';

export const VisionStudio: React.FC = () => {
  const [file, setFile] = useState<{ data: string; mimeType: string } | null>(null);
  const [query, setQuery] = useState('Analyze this content in detail.');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const isLocked = usageService.isFeatureLocked('vision:pro');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFile({
          data: (ev.target?.result as string).split(',')[1],
          mimeType: f.type
        });
      };
      reader.readAsDataURL(f);
    }
  };

  const handleAnalyze = async () => {
    if (!file || !query) return;

    if (isLocked) {
      alert("Pro Vision Analysis requires a paid plan!");
      return;
    }

    if (!usageService.trackUsage(TOKEN_COSTS.PRO)) {
      alert(`Insufficient tokens! Analysis costs ${TOKEN_COSTS.PRO} tokens.`);
      return;
    }

    setLoading(true);
    setAnalysis('');
    try {
      const res = await geminiService.analyzeMedia(file.data, file.mimeType, query);
      setAnalysis(res);
    } catch (error) {
      console.error(error);
      alert('Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className="space-y-6 relative overflow-hidden">
        {isLocked && (
          <div className="absolute inset-0 z-10 bg-slate-950/70 backdrop-blur-[6px] flex flex-col items-center justify-center p-8 text-center">
             <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center mb-6">
               <i className="fas fa-lock text-blue-500 text-3xl"></i>
             </div>
             <h3 className="text-2xl font-bold mb-3 text-white">Visual Intelligence Locked</h3>
             <p className="text-slate-400 text-sm mb-8 max-w-[240px]">Deep analysis of video clips and complex images requires a Pro or Enterprise subscription.</p>
             <Button onClick={() => window.dispatchEvent(new CustomEvent('change-tab', { detail: 'settings' }))} variant="primary" className="px-10 py-3 shadow-xl shadow-blue-600/20">Upgrade Profile</Button>
          </div>
        )}
        <h2 className="text-2xl font-bold">Intelligent Analysis</h2>
        <p className="text-slate-400">Upload a photo or a video clip and ask Gemini Pro to analyze it.</p>
        
        <div className="space-y-4">
          <div className="border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center hover:border-blue-500 transition-colors cursor-pointer relative group bg-slate-900/30">
            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} accept="image/*,video/*" />
            <i className="fas fa-file-import text-3xl text-slate-500 mb-2 group-hover:text-blue-500 transition-colors"></i>
            <p className="text-slate-400 text-sm font-medium">Select Media Assets</p>
          </div>
          
          {file && (
            <div className="bg-blue-500/10 p-3 rounded-xl flex items-center justify-between border border-blue-500/20 shadow-inner">
              <span className="text-xs truncate max-w-[220px] text-blue-300 font-bold uppercase tracking-wider">Loaded: {file.mimeType}</span>
              <button onClick={() => setFile(null)} className="text-red-400 hover:text-red-300 transition-colors">
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          )}

          <div>
            <label className="block text-[10px] text-slate-500 mb-2 uppercase font-black tracking-widest">Inquiry Goal</label>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What's happening in this scene? Identify objects..."
            />
          </div>

          <Button onClick={handleAnalyze} loading={loading} className="w-full shadow-lg" disabled={!file}>
            <i className="fas fa-microchip"></i> Run Engine ({TOKEN_COSTS.PRO} Tokens)
          </Button>
        </div>
      </Card>

      <Card className="min-h-[400px] flex flex-col">
        <h3 className="text-lg font-bold mb-4 border-b border-slate-700 pb-3 flex items-center gap-2">
          <i className="fas fa-terminal text-blue-500"></i> Analysis Output
        </h3>
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          {analysis ? (
            <div className="prose prose-invert max-w-none">
              <p className="whitespace-pre-wrap leading-relaxed text-slate-300 text-sm font-medium">{analysis}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-800">
              <i className="fas fa-atom text-6xl mb-6 opacity-5 animate-pulse"></i>
              <p className="font-black text-[10px] uppercase tracking-[0.3em] opacity-20">Standby for Data Stream</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
