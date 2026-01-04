
import React, { useState } from 'react';
import { Card, Button, Input } from './Common';
import { authService } from '../services/authService';

interface AuthPageProps {
  onLogin: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const validate = () => {
    if (!email.includes('@')) return "Enter a valid email address";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (mode === 'register' && !name.trim()) return "Please enter your name";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const valError = validate();
    if (valError) {
      setError(valError);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await authService.login(email, password);
      } else {
        await authService.register(name, email, password);
      }
      onLogin();
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-20">
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.05),transparent)]"></div>
      
      <Card className="w-full max-w-md p-10 border border-slate-800 shadow-2xl relative">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-[1.25rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-600/30">
            <i className="fas fa-microchip text-2xl text-white"></i>
          </div>
          <h2 className="text-3xl font-black tracking-tighter mb-2">
            {mode === 'login' ? 'Welcome Back' : 'Join the Studio'}
          </h2>
          <p className="text-slate-500 text-sm font-medium">
            {mode === 'login' 
              ? "Use 'password123' to log in for demo" 
              : "Enter details to create your creator profile"}
          </p>
        </div>

        <div className="flex gap-2 p-1 bg-slate-950 rounded-xl mb-8 border border-slate-900">
          <button 
            onClick={() => { setMode('login'); setError(null); }}
            className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${mode === 'login' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Login
          </button>
          <button 
            onClick={() => { setMode('register'); setError(null); }}
            className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${mode === 'register' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500 text-xs font-bold animate-in slide-in-from-top-2">
            <i className="fas fa-circle-exclamation"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === 'register' && (
             <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
               <Input 
                placeholder="John Doe" 
                value={name}
                onChange={e => setName(e.target.value)}
                required 
               />
             </div>
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Work Email</label>
            <Input 
              type="email" 
              placeholder="name@company.com" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Password</label>
            <Input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required 
            />
          </div>

          <Button type="submit" loading={loading} className="w-full h-14 text-lg">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-800 text-center">
          <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest">Secure Credentials Entry</p>
        </div>
      </Card>
    </div>
  );
};
