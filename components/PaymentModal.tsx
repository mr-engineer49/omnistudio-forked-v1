
import React, { useState } from 'react';
import { Card, Button, Input } from './Common';
import { paymentService } from '../services/paymentService';
import { PlanType } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: {
    name: string;
    price: string;
    amount?: number;
    plan?: PlanType;
  };
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, item }) => {
  const [method, setMethod] = useState<'stripe' | 'paypal' | 'wise'>('stripe');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'info' | 'processing' | 'success'>('info');

  if (!isOpen) return null;

  const handlePay = async () => {
    setLoading(true);
    setStep('processing');
    
    const amount = parseFloat(item.price.replace('$', ''));
    let success = false;

    try {
      if (method === 'stripe') success = await paymentService.processStripe(amount);
      if (method === 'paypal') success = await paymentService.processPayPal(amount);
      if (method === 'wise') success = await paymentService.processWise(amount);

      if (success) {
        paymentService.finalizeTransaction(
          item.plan ? 'subscription' : 'topup',
          item.plan || item.amount || 0
        );
        // Dispatching events ensures App.tsx re-reads the plan/usage immediately
        window.dispatchEvent(new CustomEvent('auth-changed'));
        window.dispatchEvent(new CustomEvent('usage-updated'));
        setStep('success');
      } else {
        alert("Payment Gateway Error: Check .env configuration.");
        setStep('info');
      }
    } catch (e) {
      alert("Payment Failed");
      setStep('info');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
      <Card className="w-full max-w-md shadow-[0_0_50px_rgba(0,0,0,0.5)] border-slate-700 relative overflow-hidden bg-slate-900">
        {step === 'info' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black tracking-tight text-white">Secure Checkout</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Encrypted Transaction</p>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center transition-colors">
                <i className="fas fa-times text-slate-500"></i>
              </button>
            </div>

            <div className="bg-slate-950/50 p-5 rounded-2xl border border-slate-800 shadow-inner">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold text-slate-200">{item.name}</p>
                  <p className="text-[10px] text-slate-500">Instant Provisioning</p>
                </div>
                <div className="text-right">
                  <span className="text-xl font-black text-blue-400">{item.price}</span>
                  <p className="text-[10px] text-slate-600 uppercase">USD</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'stripe', icon: 'fa-stripe', label: 'Card' },
                { id: 'paypal', icon: 'fa-paypal', label: 'PayPal' },
                { id: 'wise', icon: 'fa-paper-plane', label: 'Wise' }
              ].map((p) => (
                <button 
                  key={p.id}
                  onClick={() => setMethod(p.id as any)}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                    method === p.id 
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400' 
                    : 'border-slate-800 text-slate-600 hover:border-slate-700 hover:text-slate-400'
                  }`}
                >
                  <i className={`fab ${p.id === 'wise' ? 'fas' : 'fab'} ${p.icon} text-xl`}></i>
                  <span className="text-[9px] font-black uppercase tracking-tighter">{p.label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-4 py-2">
              {method === 'stripe' && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-1">
                  <Input placeholder="Card Number" defaultValue="4242 4242 4242 4242" />
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="MM / YY" defaultValue="05 / 28" />
                    <Input placeholder="CVC" defaultValue="123" />
                  </div>
                </div>
              )}
              {method === 'wise' && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-1">
                   <Input placeholder="Wise Recipient Handle" />
                   <p className="text-[10px] text-slate-500 italic text-center">Wise International Transfer will be initialized.</p>
                </div>
              )}
              {method === 'paypal' && (
                <div className="py-6 flex flex-col items-center justify-center bg-slate-950/30 rounded-2xl border border-slate-800">
                   <i className="fab fa-paypal text-3xl text-blue-500 mb-2"></i>
                   <p className="text-xs text-slate-400">Redirecting to Secure PayPal Gateway</p>
                </div>
              )}
            </div>

            <Button onClick={handlePay} loading={loading} className="w-full h-14 shadow-2xl shadow-blue-500/20">
              Confirm & Authorize
            </Button>
          </div>
        )}

        {step === 'processing' && (
          <div className="py-24 flex flex-col items-center justify-center gap-6 animate-in zoom-in">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-blue-500/10 rounded-full border-t-blue-500 animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-lock text-blue-500"></i>
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-1">Verifying Transaction</h3>
              <p className="text-xs text-slate-500">Communicating with {method} servers...</p>
              <p className="text-[10px] text-blue-500 font-bold uppercase mt-4 animate-pulse">Upgrading account permissions...</p>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="py-20 flex flex-col items-center justify-center gap-6 animate-in zoom-in">
            <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 text-5xl shadow-[0_0_40px_rgba(34,197,94,0.2)]">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-white">Purchase Successful!</h3>
              <p className="text-sm text-slate-400 px-10">Your account has been upgraded. All features are now synchronized.</p>
            </div>
            <Button onClick={onClose} variant="secondary" className="px-12">Return to Studio</Button>
          </div>
        )}
      </Card>
    </div>
  );
};
