
import React from 'react';
import { Button } from './Common';

interface LandingProps {
  onStart: () => void;
  onPricing: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onStart, onPricing }) => {
  return (
    <div className="space-y-32 pb-32">
      {/* Hero Section */}
      <section className="relative px-6 pt-20 md:pt-40 text-center max-w-5xl mx-auto">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-blue-600/10 blur-[120px] rounded-full -z-10"></div>
        <span className="bg-blue-600/10 text-blue-400 border border-blue-500/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-8 inline-block animate-bounce">Next Gen AI Platform</span>
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9] text-white">
          Create Without <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 bg-clip-text text-transparent">Limitations.</span>
        </h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
          The all-in-one AI production studio. From cinematic video and 4K imagery to intelligent audio synthesis and deep visual reasoning.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <Button onClick={onStart} className="px-12 h-16 text-lg rounded-2xl shadow-2xl shadow-blue-600/30">Start Creating Now</Button>
          <Button onClick={onPricing} variant="secondary" className="px-12 h-16 text-lg rounded-2xl border border-slate-700">View Pricing</Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        {[
          { icon: 'fa-film', title: 'Cinematic Video', desc: 'Powered by Veo 3.1 for high-fidelity 720p/1080p generation with temporal consistency.' },
          { icon: 'fa-palette', title: '4K Imagine Pro', desc: 'Generate breathtaking photorealistic imagery with the Gemini 3 Pro image engine.' },
          { icon: 'fa-brain', title: 'Deep Reasoning', desc: 'Solve complex problems with Thinking Models that reason through logic step-by-step.' },
          { icon: 'fa-waveform', title: 'Audio Synthesis', desc: 'Professional-grade TTS with multi-speaker capabilities and emotional range.' },
          { icon: 'fa-eye', title: 'Visual Intelligence', desc: 'Deep-dive analysis of videos and images to extract insights, labels, and context.' },
          { icon: 'fa-bolt', title: 'Native Latency', desc: 'Real-time conversation APIs for seamless human-AI voice interaction.' }
        ].map((f, i) => (
          <div key={i} className="bg-slate-900/50 border border-slate-800 p-8 rounded-[2.5rem] hover:border-blue-500/30 transition-all group">
            <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
              <i className={`fas ${f.icon} text-2xl text-slate-400 group-hover:text-white`}></i>
            </div>
            <h3 className="text-xl font-bold mb-4">{f.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Social Proof */}
      <section className="bg-slate-900/40 border-y border-slate-800 py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
          <h2 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mb-12">Empowering teams at world-class studios</h2>
          <div className="flex flex-wrap justify-center gap-12 md:gap-24 opacity-40 grayscale contrast-125">
             <span className="text-2xl font-black italic tracking-tighter">NEXUS</span>
             <span className="text-2xl font-black tracking-widest">QUANTUM</span>
             <span className="text-2xl font-black lowercase tracking-tight">studio.ai</span>
             <span className="text-2xl font-bold">LUMINA</span>
             <span className="text-2xl font-black italic">ORIGIN</span>
          </div>
        </div>
      </section>
    </div>
  );
};
