import React from 'react';
import { Mail, Star, Inbox, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ title, value, type, delta = '+5%' }) => {
  
  const getCardDetails = () => {
    switch (type) {
      case 'total':
        return {
          icon: Mail,
          bgColor: 'bg-indigo-50 border-indigo-100',
          iconColor: 'text-indigo-600',
          deltaText: 'New syncs today',
          isUp: true
        };
      case 'important':
        return {
          icon: Star,
          bgColor: 'bg-amber-50 border-amber-100',
          iconColor: 'text-amber-500',
          deltaText: 'Starred messages',
          isUp: true
        };
      case 'unread':
        return {
          icon: Inbox,
          bgColor: 'bg-rose-50 border-rose-100',
          iconColor: 'text-rose-600',
          deltaText: 'Requires action',
          isUp: false
        };
      case 'categorized':
        return {
          icon: Sparkles,
          bgColor: 'bg-teal-50 border-teal-100',
          iconColor: 'text-teal-600',
          deltaText: 'Claude AI active',
          isUp: true
        };
      default:
        return {
          icon: Mail,
          bgColor: 'bg-indigo-50 border-indigo-100',
          iconColor: 'text-indigo-600',
          deltaText: 'weekly volume',
          isUp: true
        };
    }
  };

  const details = getCardDetails();
  const Icon = details.icon;

  return (
    <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-card hover-scale select-none flex items-center justify-between">
      <div className="flex-1 min-w-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <h3 className="text-xl font-extrabold text-slate-800 tracking-tight mt-1">
          {value}
        </h3>
        
        {/* Trend Indicator */}
        <div className="flex items-center gap-1 mt-2">
          {details.isUp ? (
            <span className="text-teal-600 bg-teal-50 rounded px-1 py-0.5 text-[9px] font-bold flex items-center gap-0.5">
              <TrendingUp size={10} />
              {delta}
            </span>
          ) : (
            <span className="text-rose-600 bg-rose-50 rounded px-1 py-0.5 text-[9px] font-bold flex items-center gap-0.5">
              <TrendingDown size={10} />
              {delta}
            </span>
          )}
          <span className="text-[9px] text-slate-400 font-medium truncate">
            {details.deltaText}
          </span>
        </div>
      </div>

      {/* Modern Round Icon */}
      <div className={`w-10 h-10 rounded-xl ${details.bgColor} border flex items-center justify-center ${details.iconColor} shadow-inner`}>
        <Icon size={18} />
      </div>
    </div>
  );
};

export default StatCard;
