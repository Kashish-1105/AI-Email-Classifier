import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Link2, 
  Award, 
  Code2, 
  Clock, 
  KeyRound, 
  Megaphone, 
  Users, 
  Ban,
  ChevronRight
} from 'lucide-react';

const categoriesInfo = [
  {
    name: 'Registration Links',
    desc: 'Zoom invites, web registrations, RSVPs',
    icon: Link2,
    color: 'from-blue-500/10 to-indigo-500/10 hover:from-blue-500/20 hover:to-indigo-500/20',
    borderColor: 'border-blue-100 hover:border-blue-200',
    textColor: 'text-blue-600',
    iconColor: 'bg-blue-50 text-blue-600'
  },
  {
    name: 'Offer Letters',
    desc: 'Admissions, internships, scholarships',
    icon: Award,
    color: 'from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20',
    borderColor: 'border-emerald-100 hover:border-emerald-200',
    textColor: 'text-emerald-600',
    iconColor: 'bg-emerald-50 text-emerald-600'
  },
  {
    name: 'Assessments',
    desc: 'Coding tests, quizzes, exam portals',
    icon: Code2,
    color: 'from-purple-500/10 to-fuchsia-500/10 hover:from-purple-500/20 hover:to-fuchsia-500/20',
    borderColor: 'border-purple-100 hover:border-purple-200',
    textColor: 'text-purple-600',
    iconColor: 'bg-purple-50 text-purple-600'
  },
  {
    name: 'Deadline',
    desc: 'Homework submissions, fee payments',
    icon: Clock,
    color: 'from-rose-500/10 to-red-500/10 hover:from-rose-500/20 hover:to-red-500/20',
    borderColor: 'border-rose-100 hover:border-rose-200',
    textColor: 'text-rose-600',
    iconColor: 'bg-rose-50 text-rose-600',
    hasBadge: true
  },
  {
    name: 'Login/Activate Account',
    desc: 'OTP codes, password resets, portals',
    icon: KeyRound,
    color: 'from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20',
    borderColor: 'border-amber-100 hover:border-amber-200',
    textColor: 'text-amber-600',
    iconColor: 'bg-amber-50 text-amber-600'
  },
  {
    name: 'Promotional',
    desc: 'Textbook deals, tools discounts',
    icon: Megaphone,
    color: 'from-cyan-500/10 to-sky-500/10 hover:from-cyan-500/20 hover:to-sky-500/20',
    borderColor: 'border-cyan-100 hover:border-cyan-200',
    textColor: 'text-cyan-600',
    iconColor: 'bg-cyan-50 text-cyan-600'
  },
  {
    name: 'Social',
    desc: 'Student club events, discords, forums',
    icon: Users,
    color: 'from-violet-500/10 to-indigo-500/10 hover:from-violet-500/20 hover:to-indigo-500/20',
    borderColor: 'border-violet-100 hover:border-violet-200',
    textColor: 'text-indigo-600',
    iconColor: 'bg-violet-50 text-indigo-600'
  },
  {
    name: 'Spam',
    desc: 'Unsolicited links, ad banners',
    icon: Ban,
    color: 'from-slate-500/10 to-zinc-500/10 hover:from-slate-500/20 hover:to-zinc-500/20',
    borderColor: 'border-slate-100 hover:border-slate-200',
    textColor: 'text-slate-600',
    iconColor: 'bg-slate-50 text-slate-600'
  }
];

const CategoryGrid = ({ byCategory = {} }) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {categoriesInfo.map((cat) => {
        const Icon = cat.icon;
        const count = byCategory[cat.name] || 0;

        return (
          <div
            key={cat.name}
            onClick={() => navigate(`/category/${encodeURIComponent(cat.name)}`)}
            className={`cursor-pointer p-4 rounded-xl border bg-gradient-to-br ${cat.color} ${cat.borderColor} hover-scale flex flex-col justify-between h-32 group select-none relative overflow-hidden`}
          >
            {/* Absolute watermark background for visual excellence */}
            <div className="absolute right-0 bottom-0 opacity-[0.03] group-hover:opacity-[0.06] translate-x-3 translate-y-3 group-hover:scale-110 transition-all duration-300 pointer-events-none">
              <Icon size={96} />
            </div>

            {/* Header: Icon + Count */}
            <div className="flex items-start justify-between">
              <div className={`w-8 h-8 rounded-lg ${cat.iconColor} flex items-center justify-center border border-white/50 shadow-sm`}>
                <Icon size={16} />
              </div>
              
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-700 bg-white/70 border border-slate-150 px-2 py-0.5 rounded-lg shadow-sm">
                  {count}
                </span>
                {cat.hasBadge && count > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-pulse" />
                )}
              </div>
            </div>

            {/* Footer Text */}
            <div className="mt-4 flex items-end justify-between">
              <div className="min-w-0 pr-2">
                <h4 className="font-extrabold text-xs text-slate-800 truncate tracking-tight uppercase">
                  {cat.name}
                </h4>
                <p className="text-[9px] text-slate-400 font-medium truncate mt-0.5">
                  {cat.desc}
                </p>
              </div>
              <ChevronRight 
                size={14} 
                className="text-slate-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all flex-shrink-0" 
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryGrid;
