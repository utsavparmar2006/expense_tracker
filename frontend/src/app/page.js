'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute.js';
import { useAuth } from '../context/AuthContext.js';
import { 
  XCircle, 
  Loader2, 
  Eye, 
  EyeOff, 
  Sparkles,
  TrendingUp,
  Users,
  ShieldCheck
} from 'lucide-react';

export default function Home() {
  const { login, errorMsg, setErrorMsg } = useAuth();
  
  // Input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Clear previous errors when page mounts
  useEffect(() => {
    setErrorMsg('');
  }, [setErrorMsg]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) return setErrorMsg('Email address is required.');
    if (!password) return setErrorMsg('Password is required.');

    setSubmitting(true);

    try {
      // Calls centralized global auth context login
      await login(email.toLowerCase().trim(), password);
    } catch (err) {
      // Errors are already handled by context, but we catch here to stop execution flow
      console.warn('Authentication request failed:', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute publicOnly={true}>
      <div className="min-h-screen flex flex-col bg-surface text-on-surface select-none">
        
        {/* Top AppBar */}
        <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-transparent border-b border-outline-variant/10 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-2xl" data-icon="account_balance_wallet" style={{fontVariationSettings: "'FILL' 1"}}>
              account_balance_wallet
            </span>
            <span className="font-headline-md text-xl font-extrabold tracking-tight text-primary">Norvan ERP</span>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <button className="text-on-surface-variant font-medium text-sm hover:text-primary transition-colors flex items-center gap-1.5 cursor-pointer border-none bg-transparent">
              <span className="material-symbols-outlined text-md" data-icon="help">help</span>
              Support
            </button>
            <button className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer border-none bg-transparent" data-icon="dark_mode">
              dark_mode
            </button>
          </div>
        </header>

        {/* Main Container */}
        <main className="flex-grow flex flex-col lg:flex-row pt-[68px]">
          
          {/* LEFT SIDE: Branding & Graphic Illustration */}
          <section className="hidden lg:flex lg:w-1/2 hero-gradient relative items-center justify-center p-8 overflow-hidden border-r border-outline-variant/20 bg-[#0d0f12]">
            
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
              <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full" />
              <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 blur-[100px] rounded-full" />
            </div>

            <div className="relative z-10 max-w-2xl text-left">
              
              <div className="mb-8 rounded-xl overflow-hidden shadow-2xl glow-soft border border-outline-variant/30 hover:border-primary/40 transition-all duration-300">
                <img 
                  alt="Norvan ERP Visual" 
                  className="w-full h-auto object-cover" 
                  src="https://lh3.googleusercontent.com/aida/ADBb0uh6PoD_p0vRBYXkUuJtG9Ysxw_S9eqQzcScQd-4LtTnid0XeIO0idWzz08CvmJv3oZFd2pppI1r0NXei-QkSaBRY8c4-O8-jQHfdta7BdmWYFtiOu1IIy5izWgFtPZFu2zwsIHvhrdg12tCZcjfz_9QhejKzveWqqyJWkuX53VQDF4N-BJ-WQtjWopRbXD2t9WFuWW0u9a1dXU2kadEfxpiJjFBSnbtoJDjVXOC8eSljWncR_ipq5sNcQ"
                />
              </div>

              <h1 className="font-extrabold text-3xl sm:text-4xl text-primary mb-4 tracking-tight leading-tight text-white">
                Powering the next generation of enterprise.
              </h1>
              <p className="text-md sm:text-lg text-on-surface-variant mb-8 leading-relaxed max-w-xl text-slate-400">
                Manage expenses, products, orders & teams in one place. Experience high-density data analytics with industrial-grade reliability.
              </p>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-surface-container-high/50 px-4 py-2.5 rounded-xl border border-outline-variant/30">
                  <TrendingUp className="text-secondary w-4.5 h-4.5 text-emerald-400" />
                  <span className="text-xs font-semibold text-on-surface text-white">Growth Analytics</span>
                </div>
                <div className="flex items-center gap-2 bg-surface-container-high/50 px-4 py-2.5 rounded-xl border border-outline-variant/30">
                  <Users className="text-secondary w-4.5 h-4.5 text-emerald-400" />
                  <span className="text-xs font-semibold text-on-surface text-white">Team Ops</span>
                </div>
                <div className="flex items-center gap-2 bg-surface-container-high/50 px-4 py-2.5 rounded-xl border border-outline-variant/30">
                  <ShieldCheck className="text-secondary w-4.5 h-4.5 text-emerald-400" />
                  <span className="text-xs font-semibold text-on-surface text-white">Safe & Secure</span>
                </div>
              </div>

            </div>
          </section>

          {/* RIGHT SIDE: Interactive Login Card */}
          <section className="flex-grow flex items-center justify-center p-4 sm:p-8 relative bg-[#0b0c10]">
            
            <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-2xl glow-soft relative bg-[#1f2833]/15 border border-[#2b3a4a]/40 shadow-2xl">
              
              <div className="text-center mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight text-white animate-fade-in">Welcome back</h2>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1 leading-relaxed text-slate-400">
                  Access your Norvan ERP dashboard
                </p>
              </div>

              {/* Google Authentication (mock) */}
              <button 
                type="button" 
                className="w-full flex items-center justify-center gap-3 py-3 px-6 bg-[#1f2833]/30 border border-[#2b3a4a]/30 rounded-xl text-sm font-semibold text-white hover:bg-[#1f2833]/55 transition-all mb-4 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* OR Separator */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-grow h-[1px] bg-slate-800" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">OR CONTINUE WITH</span>
                <div className="flex-grow h-[1px] bg-slate-800" />
              </div>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                
                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider" htmlFor="email">Email Address</label>
                  <input 
                    type="email" 
                    id="email" 
                    placeholder="name@company.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:border-[#4edea3] focus:ring-1 focus:ring-[#4edea3] outline-none transition-all placeholder:text-slate-600"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider" htmlFor="password">Password</label>
                    <a className="text-[10px] font-bold text-[#4edea3] hover:underline cursor-pointer">Forgot password?</a>
                  </div>
                  
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      id="password" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#0d0e12]/80 border border-[#2b3a4a]/45 rounded-lg px-4 py-2.5 text-sm text-white focus:border-[#4edea3] focus:ring-1 focus:ring-[#4edea3] outline-none transition-all pr-12 placeholder:text-slate-600"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer border-none bg-transparent"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember me */}
                <div className="flex items-center gap-2.5">
                  <input 
                    type="checkbox" 
                    id="remember" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded bg-[#0d0e12] border-slate-700 text-[#4edea3] focus:ring-[#4edea3] cursor-pointer"
                  />
                  <label className="text-xs text-slate-400 select-none cursor-pointer" htmlFor="remember">Remember me for 30 days</label>
                </div>

                {/* Feedback Error alerts */}
                {errorMsg && (
                  <div className="flex gap-2 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs leading-relaxed">
                    <XCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Submit Action */}
                <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 bg-gradient-to-r from-[#00a572] to-[#4edea3] text-white font-bold rounded-xl shadow-lg hover:opacity-95 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer text-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Logging in...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Log in
                    </>
                  )}
                </button>

              </form>

              {/* Redirect Register */}
              <p className="mt-6 text-center text-xs sm:text-sm text-slate-400 font-medium">
                Don't have an account? <Link href="/register" className="text-[#4edea3] font-bold hover:underline cursor-pointer">Sign up</Link>
              </p>
            </div>
          </section>

        </main>

        {/* Footer Component */}
        <footer className="w-full py-4 px-6 flex flex-col md:flex-row justify-between items-center bg-[#0d0f12] border-t border-outline-variant/10 mt-auto z-10 text-xs gap-3">
          <span className="text-slate-500">© 2026 Norvan ERP Systems. All rights reserved.</span>
          <div className="flex flex-wrap justify-center gap-6">
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">Privacy Policy</a>
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">Terms of Service</a>
            <a className="text-slate-500 hover:text-slate-400 transition-colors cursor-pointer">Contact Support</a>
          </div>
        </footer>

      </div>
    </ProtectedRoute>
  );
}
