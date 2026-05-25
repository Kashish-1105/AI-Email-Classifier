import React from 'react';

// Generates initials from sender name
const getInitials = (senderStr = '') => {
  let cleanName = senderStr;
  const emailRegex = /<[^>]+>/;
  if (emailRegex.test(senderStr)) {
    cleanName = senderStr.replace(emailRegex, '').trim();
  }
  
  cleanName = cleanName.replace(/["']/g, ''); // strip quotes
  if (!cleanName) return '??';

  const parts = cleanName.split(' ').filter(p => p.length > 0);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
};

// Generates a consistent, colorful background color based on initials
const getColorFromInitials = (initials = '') => {
  let hash = 0;
  for (let i = 0; i < initials.length; i++) {
    hash = initials.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash % 360);
  return `hsl(${h}, 70%, 60%)`; // Premium HSL color
};

// Cleans up sender string to display friendly name
const getCleanName = (senderStr = '') => {
  let cleanName = senderStr;
  const emailRegex = /<([^>]+)>/;
  const match = senderStr.match(emailRegex);
  
  if (match) {
    cleanName = senderStr.replace(emailRegex, '').trim();
  }
  
  cleanName = cleanName.replace(/["']/g, '').trim();
  
  if (!cleanName && match) {
    return match[1]; // Fallback to raw email if no name
  }
  return cleanName || 'Unknown Sender';
};

const TopSenders = ({ senders = [] }) => {
  if (senders.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 py-6 text-[11px] font-bold uppercase tracking-wider select-none">
        No senders log.
      </div>
    );
  }

  return (
    <div className="space-y-3.5 select-none">
      {senders.slice(0, 5).map((sender, idx) => {
        const initials = getInitials(sender.from);
        const name = getCleanName(sender.from);
        const color = getColorFromInitials(initials);
        
        return (
          <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              {/* Initials Circle */}
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-black shadow-sm"
                style={{ backgroundColor: color }}
              >
                {initials}
              </div>
              
              {/* Sender Info */}
              <div className="min-w-0">
                <h5 className="text-[11px] font-bold text-slate-700 truncate pr-2">
                  {name}
                </h5>
                <p className="text-[9px] text-slate-400 truncate mt-0.5">
                  {sender.from.match(/<([^>]+)>/)?.[1] || sender.from}
                </p>
              </div>
            </div>

            {/* Counts Badge */}
            <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100/60 px-2 py-0.5 rounded-full">
              {sender.count} mails
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default TopSenders;
export { getInitials, getColorFromInitials, getCleanName };
