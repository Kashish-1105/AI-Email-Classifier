import React, { useState } from 'react';
import { getCleanName, getInitials, getColorFromInitials } from './TopSenders';
import { formatDeadlineDate } from './DeadlineList';
import { 
  Star, 
  ChevronDown, 
  ChevronUp, 
  MailOpen, 
  Mail, 
  AlertCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { categoryIcons } from './RecentUpdates';

const EmailList = ({ emails = [], onMarkRead, loading = false }) => {
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id, isRead) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      // Automatically trigger mark read if unread
      if (!isRead && onMarkRead) {
        onMarkRead(id);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 select-none">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-4" />
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Emails...</p>
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-150 rounded-2xl select-none">
        <MailOpen size={36} className="text-slate-300 animate-bounce mb-3" />
        <p className="text-sm font-bold text-slate-600 uppercase tracking-wide">No Emails Match Filters</p>
        <p className="text-xs text-slate-400 mt-1">Check another category or clear search terms.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-150 rounded-2xl shadow-card overflow-hidden select-none">
      <div className="divide-y divide-slate-100">
        {emails.map((email) => {
          const isExpanded = expandedId === email._id;
          const cleanFrom = getCleanName(email.from);
          const initials = getInitials(email.from);
          const avatarColor = getColorFromInitials(initials);
          
          const iconConfig = categoryIcons[email.category] || { icon: Mail, color: 'text-slate-500 bg-slate-50 border-slate-100' };
          const CatIcon = iconConfig.icon;

          return (
            <div 
              key={email._id} 
              className={`transition-colors duration-150 ${
                isExpanded ? 'bg-slate-50/50' : 'hover:bg-slate-50/30'
              }`}
            >
              {/* Email Row Header */}
              <div 
                onClick={() => toggleExpand(email._id, email.isRead)}
                className={`px-4 py-3 flex items-center justify-between gap-4 cursor-pointer text-xs font-medium ${
                  !email.isRead ? 'font-bold text-slate-900' : 'text-slate-500'
                }`}
              >
                {/* Left: Avatar Initials + Sender Info */}
                <div className="flex items-center gap-3 min-w-0 flex-1 md:flex-initial md:w-48">
                  <div 
                    className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[10px] font-black shadow-sm"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {initials}
                  </div>
                  <span className="truncate pr-2">{cleanFrom}</span>
                </div>

                {/* Center: Subject + Snippet preview */}
                <div className="hidden md:flex flex-1 items-center gap-3 min-w-0">
                  {/* Important Flag */}
                  {email.isImportant && (
                    <Star size={13} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                  )}
                  
                  {/* Category Pill Badge */}
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border flex items-center gap-1 ${iconConfig.color}`}>
                    <CatIcon size={10} />
                    {email.category}
                  </span>

                  <span className="truncate flex-1 font-semibold text-slate-700">
                    {email.subject}
                    <span className="font-normal text-slate-400 ml-2">— {email.snippet}</span>
                  </span>
                </div>

                {/* Right: Date + Toggle Icon */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-tight">
                    {new Date(email.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  
                  {/* Read State Dot */}
                  {!email.isRead && (
                    <span className="w-2 h-2 bg-indigo-600 rounded-full flex-shrink-0 ring-4 ring-indigo-50" />
                  )}
                  
                  {isExpanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                </div>
              </div>

              {/* Collapsible Details Drawer */}
              {isExpanded && (
                <div className="px-14 pb-5 pt-1.5 border-t border-slate-100 bg-slate-50/20 text-xs text-slate-600 animate-enter leading-relaxed select-none">
                  
                  {/* Header block in expansion */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-100 mb-3.5">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Subject</p>
                      <h4 className="text-xs font-black text-slate-800 tracking-tight mt-0.5">
                        {email.subject}
                      </h4>
                      <p className="text-[9px] text-slate-400 mt-1 font-semibold uppercase">
                        From: <span className="text-slate-600 font-bold">{email.from}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-[9px] text-slate-400 font-semibold">
                        Received: {formatDeadlineDate(email.date)}
                      </span>
                      
                      {/* Mark Read option (only if not already read) */}
                      {!email.isRead && onMarkRead && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMarkRead(email._id);
                          }}
                          className="bg-indigo-600 text-white font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 active:scale-95 transition-all text-[9px]"
                        >
                          <MailOpen size={10} />
                          <span>Mark Read</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-inner font-medium text-slate-700 leading-relaxed text-xs">
                    {email.snippet} ...
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-slate-400 text-[10px] font-semibold">
                      <span className="flex items-center gap-1">
                        <AlertCircle size={12} className="text-slate-400" />
                        Classified by Claude AI 3.5 Sonnet
                      </span>
                      
                      <a 
                        href="#/" 
                        onClick={(e) => e.preventDefault()}
                        className="text-indigo-600 hover:underline flex items-center gap-1"
                      >
                        Open In Gmail
                        <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmailList;
