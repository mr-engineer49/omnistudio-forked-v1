
import React, { useEffect } from 'react';
import { AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  useEffect(() => {
    const handleNav = (e: any) => {
      if (e.detail === 'settings') setActiveTab(AppTab.SETTINGS);
    };
    window.addEventListener('change-tab', handleNav);
    return () => window.removeEventListener('change-tab', handleNav);
  }, [setActiveTab]);

  const tabs = [
    { id: AppTab.CHAT, icon: 'fa-comments', label: 'AI Chat' },
    { id: AppTab.LIVE, icon: 'fa-microphone-lines', label: 'Live' },
    { id: AppTab.IMAGINE, icon: 'fa-palette', label: 'Imagine' },
    { id: AppTab.EDIT, icon: 'fa-magic', label: 'Editor' },
    { id: AppTab.VISION, icon: 'fa-eye', label: 'Vision' },
    { id: AppTab.VIDEO, icon: 'fa-film', label: 'Video' },
    { id: AppTab.AUDIO, icon: 'fa-waveform', label: 'Audio' },
    { id: AppTab.SETTINGS, icon: 'fa-cog', label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full md:relative md:w-64 bg-slate-900 border-t md:border-t-0 md:border-r border-slate-800 p-4 z-50 shadow-2xl">
      <div className="hidden md:flex items-center gap-3 mb-8 px-2">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center glow-blue shadow-lg shadow-blue-600/20">
          <i className="fas fa-microchip text-white text-xl"></i>
        </div>
        <span className="text-xl font-black tracking-tighter">OmniStudio</span>
      </div>
      
      <ul className="flex md:flex-col justify-around md:justify-start gap-1">
        {tabs.map((tab) => (
          <li key={tab.id}>
            <button
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col md:flex-row items-center gap-3 w-full px-4 py-3 rounded-2xl transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold'
                  : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
              }`}
            >
              <i className={`fas ${tab.icon} text-lg md:w-5`}></i>
              <span className="text-[10px] md:text-sm font-bold uppercase tracking-widest md:capitalize md:tracking-normal">{tab.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};
