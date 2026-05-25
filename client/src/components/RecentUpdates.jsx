import React from 'react';
import { getCleanName } from './TopSenders';
import { 
  Link2, 
  Award, 
  Code2, 
  Clock, 
  KeyRound, 
  Megaphone, 
  Users, 
  Ban 
} from 'lucide-react';

const categoryIcons = {
  'Registration Links': { icon: Link2, color: 'text-blue-500 bg-blue-50 border-blue-100' },
  'Offer Letters': { icon: Award, color: 'text-emerald-500 bg-emerald-50 border-emerald-100' },
  'Assessments': { icon: Code2, color: 'text-purple-500 bg-purple-50 border-purple-100' },
  'Deadline': { icon: Clock, color: 'text-rose-500 bg-rose-50 border-rose-100' },
  'Login/Activate Account': { icon: KeyRound, color: 'text-amber-500 bg-amber-50 border-amber-100' },
  'Promotional': { icon: Megaphone, color: 'text-cyan-500 bg-cyan-50 border-cyan-100' },
  'Social': { icon: Users, color: 'text-indigo-500 bg-indigo-50 border-indigo-100' },
  'Spam': { icon: Ban, color: 'text-slate-500 bg-slate-50 border-slate-100' }
};

// Custom light timeago helper for client side render
const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffSecs = Math.floor((now - date) / 1000);

  if (diffSecs < 60) return 'just now';
  
  const mins = Math.floor(diffSecs / 60);
  if (mins < 60) return `${mins}m ago`;
  
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const RecentUpdates = ({ emails = [] }) => {
  if (emails.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 py-6 text-[11px] font-bold uppercase tracking-wider select-none">
        No recent updates.
      </div>
    );
  }

  return (
    <div className="space-y-3.5 select-none">
      {emails.slice(0, 5).map((email) => {
        const config = categoryIcons[email.category] || { icon: Megaphone, color: 'text-slate-500 bg-slate-50 border-slate-100' };
        const Icon = config.icon;
        const cleanFrom = getCleanName(email.from);

        return (
          <div key={email._id} className="flex gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
            {/* Category Icon */}
            <div className={`w-8 h-8 rounded-lg border flex-shrink-0 flex items-center justify-center ${config.color} shadow-sm`}>
              <Icon size={14} />
            </div>

            {/* Content info */}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-700 truncate pr-2">
                  {cleanFrom}
                </span>
                <span className="text-[9px] text-slate-400 font-medium flex-shrink-0">
                  {formatTimeAgo(email.date)}
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 mt-0.5 truncate leading-snug">
                {email.subject}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RecentUpdates;
export { categoryIcons, formatTimeAgo };
