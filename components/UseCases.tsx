
import React from 'react';
import { Card } from './Common';

export const UseCases: React.FC = () => {
  const cases = [
    {
      title: "Content Marketing",
      icon: "fa-bullhorn",
      color: "blue",
      description: "Scale your creative output by 10x. Generate campaign imagery, social media clips, and personalized audio narratives in seconds.",
      features: ["Batch Image Processing", "Video Resizing", "Script-to-Voice"]
    },
    {
      title: "Indie Filmmaking",
      icon: "fa-clapperboard",
      color: "purple",
      description: "Produce high-fidelity cinematic b-roll with Veo. Perfect for pre-visualization or adding complex textures to your independent projects.",
      features: ["720p/1080p Generation", "Style Consistency", "Temporal Stability"]
    },
    {
      title: "Enterprise Research",
      icon: "fa-microchip",
      color: "green",
      description: "Leverage Gemini 3 Pro Thinking models to analyze massive datasets or perform complex visual reasoning for medical or engineering tasks.",
      features: ["Deep Reasoning", "High-Budget Tokens", "Dedicated API Nodes"]
    },
    {
      title: "Educational Content",
      icon: "fa-graduation-cap",
      color: "yellow",
      description: "Transform dry text into engaging audiovisual experiences. Create multi-speaker dialogue lessons or visual aids automatically.",
      features: ["Multi-Speaker Voice", "Diagram Analysis", "Audio Transcription"]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="text-center mb-24 max-w-3xl mx-auto">
        <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-8 leading-[1.1]">Built for the modern <br /><span className="text-blue-500">creative professional.</span></h2>
        <p className="text-slate-400 font-medium text-lg leading-relaxed">OmniStudio AI isn't just a toy. It's a robust production engine used by thousands of professionals across multiple industries.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {cases.map((c, i) => (
          <div key={i} className="flex gap-8 group">
            <div className={`w-20 h-20 shrink-0 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center text-3xl text-slate-500 group-hover:border-${c.color}-500 group-hover:bg-${c.color}-500/10 group-hover:text-${c.color}-500 transition-all duration-500`}>
              <i className={`fas ${c.icon}`}></i>
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold">{c.title}</h3>
              <p className="text-slate-500 leading-relaxed font-medium">{c.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {c.features.map((f, j) => (
                  <span key={j} className="text-[9px] font-black uppercase tracking-widest px-3 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-full">{f}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Card className="mt-32 p-16 bg-gradient-to-br from-blue-600 to-indigo-800 border-none relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-4xl font-black mb-6">Ready to see it in action?</h2>
          <p className="text-blue-100 mb-10 text-lg font-medium">Join 15,000+ creators who are redefining the limits of visual and auditory storytelling with OmniStudio AI.</p>
          <button onClick={() => window.location.hash = 'auth'} className="bg-white text-blue-900 px-12 h-14 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl active:scale-95">Create Free Account</button>
        </div>
      </Card>
    </div>
  );
};
