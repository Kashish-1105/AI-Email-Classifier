import React from 'react';
import { Clock, Calendar, AlertTriangle } from 'lucide-react';

const priorityBadges = {
  'High': 'text-rose-600 bg-rose-50 border-rose-100',
  'Medium': 'text-amber-600 bg-amber-50 border-amber-100',
  'Low': 'text-blue-600 bg-blue-50 border-blue-100'
};

const formatDeadlineDate = (dateInput) => {
  if (!dateInput) return 'No date specified';
  const d = new Date(dateInput);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const DeadlineList = ({ deadlines = [] }) => {
  if (deadlines.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 py-6 text-[11px] font-bold uppercase tracking-wider select-none">
        No upcoming deadlines.
      </div>
    );
  }

  // Filter to show only high/medium priority or first 3 items in right sidebar
  const items = deadlines.slice(0, 3);

  return (
    <div className="space-y-3.5 select-none">
      {items.map((item) => {
        const badgeStyle = priorityBadges[item.priority] || 'text-slate-600 bg-slate-50 border-slate-100';
        
        return (
          <div key={item._id} className="p-3 border border-slate-150 rounded-xl hover:bg-slate-50 transition-colors">
            {/* Header: Priority + Category */}
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                {item.category}
              </span>
              <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${badgeStyle}`}>
                {item.priority}
              </span>
            </div>

            {/* Subject */}
            <h5 className="text-[11px] font-bold text-slate-700 mt-2 truncate">
              {item.subject}
            </h5>

            {/* Date line */}
            <div className="flex items-center gap-1.5 text-slate-400 mt-2 text-[9px] font-medium">
              <Clock size={11} className="text-slate-400" />
              <span>Due: {formatDeadlineDate(item.deadlineDate || item.date)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DeadlineList;
export { priorityBadges, formatDeadlineDate };
