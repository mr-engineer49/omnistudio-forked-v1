
import React, { useState, useEffect } from 'react';
import { Card, Button } from './Common';
import { usageService } from '../services/usageService';
import { UsageStats, PlanType } from '../types';

interface SettingsProps {
  onLogout: () => void;
  onPurchase: (item: { name: string; price: string; amount?: number; plan?: PlanType }) => void;
}

export const Settings: React.FC<SettingsProps> = ({ onLogout, onPurchase }) => {
  const [hasKey, setHasKey] = useState(false);
  const [stats, setStats] = useState<UsageStats>(usageService.getStats());
  const [view, setView] = useState<'profile' | 'billing'>('profile');

  useEffect(() => {
    checkKey();
    const handler = () => setStats(usageService.getStats());
    window.addEventListener('usage-updated', handler);
    window.addEventListener('auth-changed', handler);
    return () => {
      window.removeEventListener('usage-updated', handler);
      window.removeEventListener('auth-changed', handler);
    };
  }, []);

  const checkKey = async () => {
    const key = await (window as any).aistudio.hasSelectedApiKey();
    setHasKey(key);
  };

  const handleOpenKey = async () => {
    await (window as any).aistudio.openSelectKey();
    checkKey();
  };

  const usagePercent = Math.min(100, (stats.used / (stats.limit + stats.balance)) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4">
          <button 
            onClick={() => setView('profile')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${view === 'profile' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400'}`}
          >
            Profile & API
          </button>
          <button 
            onClick={() => setView('billing')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${view === 'billing' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400'}`}
          >
            Billing & Subscriptions
          </button>
        </div>
        <button 
          onClick={onLogout}
          className="bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
        >
          Sign Out
        </button>
      </div>

      {view === 'profile' ? (
        <div className="space-y-6">
          <Card className="space-y-6">
            <div className="flex items-center gap-6 border-b border-slate-700 pb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-700 rounded-3xl flex items-center justify-center text-3xl font-bold shadow-2xl">U</div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold">Studio Creator</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
                    stats.plan === 'Free' ? 'bg-slate-700 text-slate-300 border-slate-600' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                  }`}>
                    {stats.plan} Member
                  </span>
                  <span className="text-slate-500 text-sm italic">Standard Security Enabled</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <i className="fas fa-link text-blue-500 text-sm"></i>
                Model Connectivity
              </h3>
              <p className="text-sm text-slate-400">
                To access Gemini 3 Pro and Veo Video models, ensure your personal AI Studio key is connected.
              </p>
              
              <div className="bg-slate-900/50 p-5 rounded-2xl flex items-center justify-between border border-slate-800">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${hasKey ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`}></div>
                  <div>
                    <p className="font-bold">Project Key Status</p>
                    <p className="text-xs text-slate-400 font-mono">{hasKey ? 'CONNECTED_PRO_ACCESS' : 'NO_KEY_DETECTED'}</p>
                  </div>
                </div>
                <Button onClick={handleOpenKey} variant="secondary" className="px-5">
                  {hasKey ? 'Update Configuration' : 'Link API Key'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-10">
          <Card className="bg-slate-900/60 border-slate-800">
             <div className="flex justify-between items-end mb-4">
               <div>
                 <h3 className="text-lg font-bold">Current Consumption</h3>
                 <p className="text-sm text-slate-500">Includes monthly quota + top-up credits</p>
               </div>
               <div className="text-right">
                 <span className="text-2xl font-black text-blue-400">{usageService.getTokensRemaining().toLocaleString()}</span>
                 <span className="text-xs text-slate-500 ml-2 uppercase font-bold tracking-widest">Tokens Left</span>
               </div>
             </div>
             <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className={`h-full transition-all duration-1000 ${usagePercent > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`}
                  style={{ width: `${usagePercent}%` }}
                ></div>
              </div>
          </Card>

          {/* MEMBERSHIP PACKETS */}
          <section>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <i className="fas fa-gem text-blue-400"></i>
              Membership Packets
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { plan: 'Pro' as PlanType, price: '$19.99', label: 'Pro Creator Packet', tokens: '50,000 / mo', color: 'blue' },
                { plan: 'Enterprise' as PlanType, price: '$99.99', label: 'Enterprise Studio Packet', tokens: '1,000,000 / mo', color: 'purple' }
              ].map(tier => (
                <div key={tier.plan} className={`bg-slate-800/40 border-2 p-6 rounded-3xl transition-all relative overflow-hidden ${stats.plan === tier.plan ? `border-${tier.color}-500 bg-${tier.color}-500/5` : 'border-slate-800'}`}>
                  {stats.plan === tier.plan && (
                    <div className={`absolute top-0 right-0 bg-${tier.color}-500 text-white text-[8px] font-black px-4 py-1.5 rounded-bl-xl uppercase tracking-widest`}>Active Membership</div>
                  )}
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-${tier.color}-500/10 flex items-center justify-center text-${tier.color}-500`}>
                      <i className={`fas ${tier.plan === 'Pro' ? 'fa-bolt' : 'fa-crown'} text-xl`}></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{tier.label}</h4>
                      <p className="text-xs text-slate-500 font-medium">{tier.tokens} tokens</p>
                    </div>
                  </div>
                  <div className="mb-6 space-y-2">
                     <div className="flex items-center gap-2 text-xs text-slate-400">
                       <i className="fas fa-check text-green-500"></i>
                       <span>Full Access to {tier.plan === 'Pro' ? 'Veo 3.1 & Pro Vision' : 'All Custom Model Nodes'}</span>
                     </div>
                     <div className="flex items-center gap-2 text-xs text-slate-400">
                       <i className="fas fa-check text-green-500"></i>
                       <span>Priority Queue Processing</span>
                     </div>
                  </div>
                  <Button 
                    variant={stats.plan === tier.plan ? 'secondary' : 'primary'} 
                    className={`w-full ${tier.plan === 'Enterprise' ? 'bg-purple-600 hover:bg-purple-500' : ''}`}
                    disabled={stats.plan === tier.plan}
                    onClick={() => onPurchase({ name: tier.label, price: tier.price, plan: tier.plan })}
                  >
                    {stats.plan === tier.plan ? 'Your Active Packet' : `Subscribe to ${tier.plan} for ${tier.price}`}
                  </Button>
                </div>
              ))}
            </div>
          </section>

          {/* TOKEN BUNDLES */}
          <section>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <i className="fas fa-cart-shopping text-yellow-500"></i>
              Token Refill Bundles
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { amount: 5000, price: '$2.99', label: 'Starter Bundle', icon: 'fa-box-open' },
                { amount: 25000, price: '$9.99', label: 'Creator Pack', icon: 'fa-boxes-stacked', popular: true },
                { amount: 100000, price: '$29.99', label: 'Studio Master Bundle', icon: 'fa-vault' }
              ].map(pack => (
                <div key={pack.amount} className={`bg-slate-800/40 border-2 p-6 rounded-3xl transition-all hover:scale-[1.02] cursor-pointer flex flex-col items-center text-center ${pack.popular ? 'border-blue-500/50 bg-blue-500/5' : 'border-slate-800'}`}>
                  <i className={`fas ${pack.icon} text-3xl mb-4 ${pack.popular ? 'text-blue-400' : 'text-slate-500'}`}></i>
                  <h4 className="font-bold text-slate-300">{pack.label}</h4>
                  <p className="text-2xl font-black text-white my-2">{pack.amount.toLocaleString()} <span className="text-xs text-slate-500">tokens</span></p>
                  <Button 
                    variant={pack.popular ? 'primary' : 'secondary'} 
                    className="w-full mt-4"
                    onClick={() => onPurchase({ name: pack.label, price: pack.price, amount: pack.amount })}
                  >
                    Buy for {pack.price}
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
