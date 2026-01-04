
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { AppTab, UsageStats, PlanType } from './types';
import { ChatStudio } from './components/ChatStudio';
import { LiveStudio } from './components/LiveStudio';
import { ImageImagine, ImageEditor } from './components/ImageStudio';
import { VideoStudio } from './components/VideoStudio';
import { VisionStudio } from './components/VisionStudio';
import { AudioStudio } from './components/AudioStudio';
import { Settings } from './components/Settings';
import { Landing } from './components/Landing';
import { PricingPage } from './components/PricingPage';
import { AuthPage } from './components/AuthPage';
import { UseCases } from './components/UseCases';
import { PaymentModal } from './components/PaymentModal';
import { usageService } from './services/usageService';
import { authService, User } from './services/authService';

type PublicView = 'landing' | 'pricing' | 'use-cases' | 'auth';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(authService.getCurrentUser());
  const [publicView, setPublicView] = useState<PublicView>('landing');
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CHAT);
  const [usage, setUsage] = useState<UsageStats>(usageService.getStats());
  const [checkoutItem, setCheckoutItem] = useState<{name: string; price: string; amount?: number; plan?: PlanType} | null>(null);

  useEffect(() => {
    const usageHandler = () => setUsage(usageService.getStats());
    const authHandler = () => {
      const user = authService.getCurrentUser();
      setCurrentUser(user);
      // Crucial: Refresh usage stats whenever auth changes to catch plan upgrades
      setUsage(usageService.getStats());
    };
    
    window.addEventListener('usage-updated', usageHandler);
    window.addEventListener('auth-changed', authHandler);
    
    return () => {
      window.removeEventListener('usage-updated', usageHandler);
      window.removeEventListener('auth-changed', authHandler);
    };
  }, []);

  const handleLogout = () => {
    authService.logout();
    setPublicView('landing');
  };

  const isLoggedIn = !!currentUser;

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-blue-500/30">
        <PaymentModal 
          isOpen={!!checkoutItem} 
          onClose={() => setCheckoutItem(null)} 
          item={checkoutItem || {name: '', price: ''}} 
        />
        
        {/* Public Navigation */}
        <nav className="fixed top-0 w-full z-[80] glass border-b border-slate-800/50 py-4 px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setPublicView('landing')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
              <i className="fas fa-microchip text-white"></i>
            </div>
            <span className="text-xl font-black tracking-tighter">OmniStudio</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => setPublicView('landing')} className={`text-sm font-bold uppercase tracking-widest ${publicView === 'landing' ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}>Home</button>
            <button onClick={() => setPublicView('use-cases')} className={`text-sm font-bold uppercase tracking-widest ${publicView === 'use-cases' ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}>Use Cases</button>
            <button onClick={() => setPublicView('pricing')} className={`text-sm font-bold uppercase tracking-widest ${publicView === 'pricing' ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}>Pricing</button>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setPublicView('auth')} className="text-sm font-bold text-slate-400 hover:text-white transition-colors">Login</button>
            <button onClick={() => setPublicView('auth')} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full font-bold text-sm shadow-xl shadow-blue-600/20 transition-all active:scale-95">Get Started</button>
          </div>
        </nav>

        <div className="pt-20">
          {publicView === 'landing' && <Landing onStart={() => setPublicView('auth')} onPricing={() => setPublicView('pricing')} />}
          {publicView === 'pricing' && <PricingPage onSelectPlan={(item) => setCheckoutItem(item)} />}
          {publicView === 'use-cases' && <UseCases />}
          {publicView === 'auth' && <AuthPage onLogin={() => {}} />}
        </div>

        <footer className="bg-slate-900 border-t border-slate-800 py-12 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <i className="fas fa-microchip text-white"></i>
                </div>
                <span className="text-xl font-black tracking-tighter">OmniStudio</span>
              </div>
              <p className="text-slate-500 text-sm">Empowering human creativity through advanced Generative Intelligence.</p>
            </div>
            <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-slate-400">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><button onClick={() => setPublicView('use-cases')}>Use Cases</button></li>
                <li><button onClick={() => setPublicView('pricing')}>Pricing</button></li>
                <li><a href="#">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-slate-400">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
                <li><a href="#">Cookie Policy</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-bold uppercase text-xs tracking-widest text-slate-400">Newsletter</h4>
              <div className="flex gap-2">
                <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm w-full outline-none focus:ring-1 focus:ring-blue-500" placeholder="your@email.com" />
                <button className="bg-blue-600 px-4 rounded-lg text-white"><i className="fas fa-arrow-right"></i></button>
              </div>
            </div>
          </div>
          <div className="max-w-7xl mx-auto border-t border-slate-800 mt-12 pt-8 text-center text-slate-600 text-[10px] uppercase font-bold tracking-widest">
            © 2025 OmniStudio AI • Powered by Gemini Engine
          </div>
        </footer>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case AppTab.CHAT: return <ChatStudio />;
      case AppTab.LIVE: return <LiveStudio />;
      case AppTab.IMAGINE: return <ImageImagine />;
      case AppTab.EDIT: return <ImageEditor />;
      case AppTab.VISION: return <VisionStudio />;
      case AppTab.VIDEO: return <VideoStudio />;
      case AppTab.AUDIO: return <AudioStudio />;
      case AppTab.SETTINGS: return <Settings onLogout={handleLogout} onPurchase={(item) => setCheckoutItem(item)} />;
      default: return <ChatStudio />;
    }
  };

  const tokensRemaining = usageService.getTokensRemaining();
  const totalCapacity = usage.limit + usage.balance;
  const usagePercent = (usage.used / totalCapacity) * 100;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-white">
      <PaymentModal 
        isOpen={!!checkoutItem} 
        onClose={() => setCheckoutItem(null)} 
        item={checkoutItem || {name: '', price: ''}} 
      />
      
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto max-h-screen relative">
        <header className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="animate-in fade-in slide-in-from-left-4 duration-500">
            <h1 className="text-4xl font-black capitalize tracking-tight text-white">{activeTab} Studio</h1>
            <p className="text-slate-500 font-medium">Hello, {currentUser.name} • {usage.plan} Access</p>
          </div>
          
          <div className="flex items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex flex-col items-end gap-2 bg-slate-900/80 border border-slate-700/50 p-3 px-5 rounded-[2rem] shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-3">
                 <div className="flex items-center bg-slate-950/50 rounded-2xl border border-slate-800 overflow-hidden shadow-inner group transition-all hover:border-blue-500/50">
                   <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-2.5 transition-colors ${
                     usage.plan === 'Free' ? 'bg-slate-800 text-slate-400' : 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                   }`}>
                     {usage.plan}
                   </span>
                   <div className="flex items-center gap-2.5 px-4 py-2 bg-slate-900/40">
                     <div className="w-5 h-5 bg-yellow-500/20 rounded-full flex items-center justify-center border border-yellow-500/30">
                        <i className="fas fa-coins text-yellow-500 text-[10px]"></i>
                     </div>
                     <span className="text-base font-black text-white font-mono tracking-tighter">{tokensRemaining.toLocaleString()}</span>
                     <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Credits</span>
                   </div>
                 </div>
                 
                 <button 
                  onClick={() => setActiveTab(AppTab.SETTINGS)}
                  className="bg-blue-600 hover:bg-blue-500 text-white w-12 h-12 rounded-2xl transition-all shadow-[0_8px_20px_rgba(37,99,235,0.3)] group flex items-center justify-center hover:scale-105 active:scale-95"
                  title="Purchase Credits"
                >
                  <i className="fas fa-plus group-hover:rotate-90 transition-transform"></i>
                </button>
              </div>
              
              <div className="w-full flex items-center gap-3 px-1">
                <div className="flex-1 h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/20 shadow-inner">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out rounded-full ${usagePercent > 85 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`} 
                    style={{ width: `${Math.min(100, usagePercent)}%` }}
                  ></div>
                </div>
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.1em] whitespace-nowrap">
                  {Math.max(0, Math.round(100 - usagePercent))}% Quota
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-3 duration-700">
          {renderTab()}
        </div>
      </main>
    </div>
  );
};

export default App;
