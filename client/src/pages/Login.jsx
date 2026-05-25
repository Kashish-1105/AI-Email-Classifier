import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Sparkles, Mail, ShieldAlert, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const { loginDemo, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If user is already authenticated, redirect immediately to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Capture redirection errors/alerts
  useEffect(() => {
    if (searchParams.get('expired')) {
      toast.error('Session expired. Please sign in again.');
    }
    if (searchParams.get('error')) {
      setErrorMsg('Google OAuth authentication failed. Please try again or use Demo Mode.');
    }
  }, [searchParams]);

  const handleGoogleLogin = () => {
    setLoading(true);
    // Direct browser redirect to passport google route
    window.location.href = 'http://localhost:5000/api/auth/google';
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    const result = await loginDemo();
    setLoading(false);
    
    if (result.success) {
      toast.success('Welcome! Logged in as Demo Student.');
      navigate('/dashboard');
    } else {
      setErrorMsg(result.error || 'Failed to authenticate Demo account.');
      toast.error('Demo authentication failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative font-sans select-none">
      
      {/* Decorative Orbs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-2xl shadow-premium p-8 relative z-10 flex flex-col items-center">
        
        {/* Glowing owl icon logo */}
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center text-white shadow-lg glow-purple animate-float">
          <span className="font-extrabold text-2xl">M</span>
        </div>
        
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight mt-5">
          Welcome to MailWise
        </h2>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
          Student Inbox Organizer
        </p>

        {/* Error Alerts */}
        {errorMsg && (
          <div className="w-full mt-6 p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 flex items-start gap-2 text-[10px] leading-relaxed font-semibold">
            <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Call to Actions */}
        <div className="w-full mt-8 space-y-3.5">
          {/* Real Google Login */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 border border-slate-200 hover:border-indigo-500 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 active:scale-95"
          >
            {/* Google SVG Icon */}
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Demo Bypass */}
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-md shadow-indigo-600/10 transition-all duration-200 disabled:opacity-50 active:scale-95"
          >
            <Sparkles size={14} className="text-white animate-pulse" />
            <span>Enter Demo Mode (One-Click)</span>
          </button>
        </div>

        {/* Footer specifications */}
        <div className="w-full border-t border-slate-100 mt-8 pt-4 flex flex-col items-center gap-2 text-center">
          <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
            <LogIn size={11} className="text-slate-400" />
            Read-only secure credentials access
          </p>
          <p className="text-[9px] text-slate-400 leading-relaxed px-4">
            Signing in authorizes read-only scopes. Demo Mode seeds a simulated student profile with sample deadlines to test features without linking an account.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
