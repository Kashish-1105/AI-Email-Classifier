import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStats } from '../hooks/useStats';
import { useEmails } from '../hooks/useEmails';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import NotificationPanel from '../components/NotificationPanel';
import { formatDeadlineDate, priorityBadges } from '../components/DeadlineList';
import { 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Inbox, 
  ArrowLeft,
  CalendarCheck2,
  BookmarkCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

const Deadlines = () => {
  const { user } = useAuth();
  const { deadlines, loading, fetchDeadlines } = useStats();
  const { markAsRead } = useEmails();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [checkedIds, setCheckedIds] = useState(new Set());
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchDeadlines();
    }
  }, [user, fetchDeadlines]);

  // Clean toggling checklist
  const handleCheckOff = (id, isRead) => {
    setCheckedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        toast.success('Task marked completed!', { icon: '✅' });
        // Auto mark read if unread
        if (!isRead) {
          markAsRead(id);
        }
      }
      return next;
    });
  };

  // Filter local search terms
  const filteredDeadlines = deadlines.filter(d => 
    d.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.from.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-bgMain flex relative select-none">
      {/* 1. Sidebar */}
      <Sidebar />

      {/* 2. Content Area */}
      <div className="flex-1 pl-56 flex flex-col min-h-screen">
        <TopBar 
          onSearch={setSearchQuery} 
          onNotificationClick={() => setNotificationPanelOpen(true)}
          initialSearchValue={searchQuery}
        />

        <main className="p-6 mt-16 flex-1 flex flex-col space-y-6">
          {/* Header Block */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck2 size={18} className="text-rose-500 animate-bounce" />
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Smart Deadline Board
                </h2>
                <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wide">
                  Upcoming project reviews, exams, coding assessments, and homework deliverables
                </p>
              </div>
            </div>
            
            <span className="text-[10px] font-black text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1 rounded-xl shadow-sm uppercase tracking-widest animate-pulse">
              {deadlines.length} Tasks Active
            </span>
          </div>

          {/* Smart Deliverables Grid/List */}
          {loading ? (
            <div className="h-full flex items-center justify-center flex-col py-36">
              <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-4" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Parsing Deadlines...</p>
            </div>
          ) : filteredDeadlines.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 bg-white border border-slate-150 rounded-2xl">
              <Inbox size={42} className="text-slate-300 animate-bounce mb-3" />
              <p className="text-sm font-bold text-slate-600 uppercase tracking-wide">No Deliverables Logged</p>
              <p className="text-xs text-slate-400 mt-1">Excellent job! All assignments, quizzes, and fees have been settled.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDeadlines.map((item) => {
                const isChecked = checkedIds.has(item._id);
                const badgeStyle = priorityBadges[item.priority] || 'text-slate-600 bg-slate-50 border-slate-100';
                
                return (
                  <div 
                    key={item._id}
                    className={`p-4 bg-white border rounded-2xl shadow-card transition-all duration-300 flex items-start gap-4 ${
                      isChecked 
                        ? 'opacity-40 border-slate-200 bg-slate-50/50 line-through' 
                        : 'border-slate-150 hover-scale hover:border-slate-350'
                    }`}
                  >
                    {/* Checked state box */}
                    <button
                      onClick={() => handleCheckOff(item._id, item.isRead)}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center flex-shrink-0 transition-all ${
                        isChecked 
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/10' 
                          : 'border-slate-300 hover:border-indigo-500 text-transparent hover:text-slate-300'
                      }`}
                    >
                      <BookmarkCheck size={14} />
                    </button>

                    {/* Deliverable body */}
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Priority Badge */}
                        <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${badgeStyle}`}>
                          {item.priority}
                        </span>
                        
                        {/* Folder Type Badge */}
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                          {item.category}
                        </span>
                      </div>

                      {/* Header subject */}
                      <h4 className={`text-xs font-black text-slate-800 tracking-tight mt-2.5 ${isChecked ? 'line-through text-slate-400' : ''}`}>
                        {item.subject}
                      </h4>
                      
                      {/* Sub-body snippet */}
                      <p className="text-[10px] text-slate-500 leading-relaxed mt-1 font-semibold line-clamp-2">
                        {item.snippet}
                      </p>

                      {/* Timeline dates info */}
                      <div className="flex items-center gap-3.5 mt-3 border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-1.5 text-slate-400 text-[9px] font-bold">
                          <Calendar size={11} className="text-slate-400" />
                          <span>Timeline: {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-black text-rose-500 bg-rose-50/50 px-2 py-0.5 rounded-md border border-rose-100/50">
                          <Clock size={11} className="text-rose-500" />
                          <span>Deadline: {formatDeadlineDate(item.deadlineDate || item.date)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Notifications Side Drawer */}
      <NotificationPanel 
        isOpen={notificationPanelOpen} 
        onClose={() => setNotificationPanelOpen(false)}
      />
    </div>
  );
};

export default Deadlines;
