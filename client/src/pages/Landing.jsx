import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Bot, ShieldCheck, Mail, ArrowRight, Zap, Target } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-x-hidden relative font-sans select-none">
      
      {/* Visual background glowing orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <header className="max-w-7xl mx-auto w-full px-6 h-20 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <span className="font-black text-xl">M</span>
          </div>
          <div>
            <h1 className="font-black text-white text-lg tracking-tight">
              Mail<span className="text-teal-400">Wise</span>
            </h1>
            <p className="text-[9px] text-slate-500 font-medium -mt-1 uppercase tracking-widest">Student inbox Organizer</p>
          </div>
        </div>

        <button 
          onClick={() => navigate('/login')}
          className="text-xs font-extrabold text-slate-300 hover:text-white px-4 py-2 border border-slate-800 rounded-xl hover:bg-slate-900 transition-all active:scale-95"
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto w-full px-6 flex-1 flex flex-col items-center justify-center text-center py-16 z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-950/80 border border-indigo-800/40 text-indigo-400 font-bold rounded-full text-[10px] tracking-wider uppercase mb-6 animate-pulse">
          <Sparkles size={11} />
          <span>Claude AI Powered Email Classifier</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight max-w-3xl">
          Declutter Your Student Inbox <br/>
          With Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-teal-300">AI Classification</span>
        </h2>
        
        <p className="text-sm text-slate-400 mt-6 max-w-xl leading-relaxed">
          MailWise aggregates your student Gmail inbox and automatically organizes messages into 8 essential academic categories in real-time. Never miss an exam, assignment deadline, or offer letter again.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-10">
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 active:scale-95 transition-all duration-200"
          >
            <span>Get Started Free</span>
            <ArrowRight size={14} />
          </button>
          
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-extrabold text-xs tracking-wider uppercase rounded-xl active:scale-95 transition-all duration-200"
          >
            Explore Demo Mode
          </button>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-24">
          <div className="p-6 bg-slate-900/60 border border-slate-850 rounded-2xl text-left hover:border-indigo-500/20 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
              <Bot size={18} />
            </div>
            <h3 className="font-extrabold text-white text-sm uppercase tracking-wide">Intelligent Sorting</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Claude 3.5 Sonnet scans subject headers and details to sort mail into Registration Links, Offer Letters, Assessments, Deadlines, and more.
            </p>
          </div>

          <div className="p-6 bg-slate-900/60 border border-slate-850 rounded-2xl text-left hover:border-teal-500/20 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-4 group-hover:scale-110 transition-transform">
              <Zap size={18} />
            </div>
            <h3 className="font-extrabold text-white text-sm uppercase tracking-wide">Real-time Push Sync</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Google Cloud Pub/Sub and Socket.io triggers instantly sync and categorize incoming emails, pushing them directly to your screen with audio alerts.
            </p>
          </div>

          <div className="p-6 bg-slate-900/60 border border-slate-850 rounded-2xl text-left hover:border-indigo-500/20 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
              <Target size={18} />
            </div>
            <h3 className="font-extrabold text-white text-sm uppercase tracking-wide">Deadline Extractor</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Smart regex priority parsers automatically identify upcoming homework, quizzes, and project deadlines, and sort them chronologically.
            </p>
          </div>
        </div>
      </main>

      {/* Footer Block */}
      <footer className="h-16 border-t border-slate-900 flex items-center justify-between max-w-7xl mx-auto w-full px-6 text-slate-500 text-[10px] z-10 select-none">
        <p>© 2026 MailWise. Built for premium academic organization.</p>
        <p className="flex items-center gap-1 font-semibold">
          <ShieldCheck size={12} className="text-teal-400" />
          Safe & secure Gmail API Read-Only permission scopes
        </p>
      </footer>
    </div>
  );
};

export default Landing;
