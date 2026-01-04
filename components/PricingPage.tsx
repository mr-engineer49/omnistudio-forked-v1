
import React from 'react';
import { Card, Button } from './Common';
import { PlanType } from '../types';
import { authService } from '../services/authService';

interface PricingPageProps {
  onSelectPlan: (item: { name: string; price: string; plan: PlanType }) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onSelectPlan }) => {
  const user = authService.getCurrentUser();

  const handleSelect = (item: { name: string; price: string; plan: PlanType }) => {
    if (!user) {
      // If not logged in, we could redirect to auth or allow them to "pay then auth"
      // Most platforms require auth first for better session mapping
      const confirmed = confirm("Please sign in or create an account to subscribe to a plan.");
      if (confirmed) {
        window.dispatchEvent(new CustomEvent('change-public-view', { detail: 'auth' }));
      }
      return;
    }
    onSelectPlan(item);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="text-center mb-20">
        <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6 text-white">Simple, Powerful Pricing.</h2>
        <p className="text-slate-400 max-w-2xl mx-auto font-medium">Choose the creative capacity that fits your workflow. Upgrade your potential instantly.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* FREE */}
        <Card className="flex flex-col border-2 border-slate-800 p-10">
          <div className="mb-10">
            <h3 className="text-xl font-bold text-slate-300">Free Tier</h3>
            <p className="text-slate-500 text-sm">Exploration & Testing</p>
            <p className="text-4xl font-black mt-6 text-white">$0<span className="text-sm font-normal text-slate-600 ml-1">/forever</span></p>
          </div>
          <ul className="space-y-5 text-sm flex-1 mb-10 text-slate-400 font-medium">
            <li><i className="fas fa-check text-green-500 mr-3"></i> 100 Tokens Monthly</li>
            <li><i className="fas fa-check text-green-500 mr-3"></i> Basic Gemini Flash Chat</li>
            <li><i className="fas fa-check text-green-500 mr-3"></i> Image Editing Access</li>
            <li><i className="fas fa-times text-slate-700 mr-3"></i> No Pro Image Generation</li>
            <li><i className="fas fa-times text-slate-700 mr-3"></i> No Veo Video Access</li>
          </ul>
          <Button 
            variant="secondary" 
            className="w-full h-14" 
            disabled={user?.plan === 'Free'}
            onClick={() => { if(!user) window.dispatchEvent(new CustomEvent('change-public-view', { detail: 'auth' })); }}
          >
            {user?.plan === 'Free' ? 'Current Plan' : 'Get Started'}
          </Button>
        </Card>

        {/* PRO */}
        <Card className="flex flex-col border-2 border-blue-600 bg-blue-600/5 p-10 relative scale-105 shadow-2xl shadow-blue-600/10">
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-black px-6 py-2 rounded-full tracking-[0.2em] uppercase shadow-xl">Most Popular</div>
          <div className="mb-10">
            <h3 className="text-xl font-bold text-white">Pro Creator</h3>
            <p className="text-slate-400 text-sm">For Professionals & Teams</p>
            <p className="text-4xl font-black mt-6 text-white">$19<span className="text-sm font-normal text-blue-400/60 ml-1">/mo</span></p>
          </div>
          <ul className="space-y-5 text-sm flex-1 mb-10 text-slate-300 font-medium">
            <li><i className="fas fa-check text-blue-500 mr-3 shadow-glow-blue"></i> 50,000 Tokens Monthly</li>
            <li><i className="fas fa-check text-blue-500 mr-3"></i> Gemini 3 Pro Reasoning</li>
            <li><i className="fas fa-check text-blue-500 mr-3"></i> 4K Imagine Pro Engine</li>
            <li><i className="fas fa-check text-blue-500 mr-3"></i> Unlocked Veo Video (720p)</li>
            <li><i className="fas fa-check text-blue-500 mr-3"></i> Native Audio API Access</li>
          </ul>
          <Button 
            onClick={() => handleSelect({name: 'Pro Subscription', price: '$19.00', plan: 'Pro'})} 
            className="w-full h-14 bg-blue-600 shadow-xl shadow-blue-600/30"
            disabled={user?.plan === 'Pro'}
          >
            {user?.plan === 'Pro' ? 'Current Plan' : (user?.plan === 'Enterprise' ? 'Downgrade' : 'Upgrade to Pro')}
          </Button>
        </Card>

        {/* ENTERPRISE */}
        <Card className="flex flex-col border-2 border-slate-800 p-10">
          <div className="mb-10">
            <h3 className="text-xl font-bold text-slate-300">Enterprise</h3>
            <p className="text-slate-500 text-sm">Large Scale Production</p>
            <p className="text-4xl font-black mt-6 text-white">$99<span className="text-sm font-normal text-slate-600 ml-1">/mo</span></p>
          </div>
          <ul className="space-y-5 text-sm flex-1 mb-10 text-slate-400 font-medium">
            <li><i className="fas fa-infinity text-purple-500 mr-3"></i> 1M+ Monthly Tokens</li>
            <li><i className="fas fa-check text-purple-500 mr-3"></i> Commercial License</li>
            <li><i className="fas fa-check text-purple-500 mr-3"></i> Custom Trained Models</li>
            <li><i className="fas fa-check text-purple-500 mr-3"></i> Priority Cloud Rendering</li>
            <li><i className="fas fa-check text-purple-500 mr-3"></i> 24/7 API Support</li>
          </ul>
          <Button 
            onClick={() => handleSelect({name: 'Enterprise Subscription', price: '$99.00', plan: 'Enterprise'})} 
            variant="secondary" 
            className="w-full h-14"
            disabled={user?.plan === 'Enterprise'}
          >
            {user?.plan === 'Enterprise' ? 'Current Plan' : 'Scale Up'}
          </Button>
        </Card>
      </div>

      <div className="mt-32 bg-slate-900/50 rounded-[3rem] p-12 text-center border border-slate-800">
        <h3 className="text-2xl font-bold mb-4 text-white">Need a custom token volume?</h3>
        <p className="text-slate-500 mb-8 max-w-xl mx-auto font-medium">We offer bespoke plans for creative agencies and research institutions that require massive parallel throughput.</p>
        <button className="text-blue-500 font-bold underline hover:text-blue-400 transition-colors">Contact our solutions team</button>
      </div>
    </div>
  );
};
