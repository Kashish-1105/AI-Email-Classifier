import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import NotificationPanel from '../components/NotificationPanel';
import API from '../api';
import { getCleanName } from '../components/TopSenders';
import { formatTimeAgo, categoryIcons } from '../components/RecentUpdates';
import { Bell, CheckCircle2, Inbox, Trash2, MailOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const Notifications = () => {
  const { user } = useAuth();
  const { setUnreadNotifications } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);

  const fetchAllNotifications = async () => {
    setLoading(true);
    try {
      const res = await API.get('/notifications');
      if (res.data) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAllNotifications();
    }
  }, [user]);

  const handleClearAll = async () => {
    const clearToast = toast.loading('Marking notifications read...');
    try {
      await API.post('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
      toast.success('All alerts marked completed.', { id: clearToast });
    } catch (err) {
      toast.error('Operation failed.', { id: clearToast });
    }
  };

  return (
    <div className="min-h-screen bg-bgMain flex relative select-none">
      {/* 1. Sidebar */}
      <Sidebar />

      {/* 2. Content */}
      <div className="flex-1 pl-56 flex flex-col min-h-screen">
        <TopBar 
          onNotificationClick={() => setNotificationPanelOpen(true)}
        />

        <main className="p-6 mt-16 flex-1 flex flex-col space-y-6">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-indigo-600 animate-pulse" />
              <div>
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Notification Audit History
                </h2>
                <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wide">
                  Historical log of incoming categorized student email alerts
                </p>
              </div>
            </div>

            {notifications.some(n => !n.isRead) && (
              <button
                onClick={handleClearAll}
                className="px-3 py-1.5 bg-indigo-50 border border-indigo-150 hover:bg-indigo-100 hover:text-indigo-700 text-xs font-extrabold text-indigo-600 rounded-xl shadow-sm flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <CheckCircle2 size={13} />
                <span>Mark All Read</span>
              </button>
            )}
          </div>

          {/* List panel */}
          {loading ? (
            <div className="h-full flex items-center justify-center flex-col py-36">
              <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-4" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Alerts...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 bg-white border border-slate-150 rounded-2xl">
              <Inbox size={42} className="text-slate-300 animate-bounce mb-3" />
              <p className="text-sm font-bold text-slate-600 uppercase tracking-wide">Notifications clear!</p>
              <p className="text-xs text-slate-400 mt-1">When new emails arrive, they will trigger real-time auditory notifications here.</p>
            </div>
          ) : (
            <div className="bg-white border border-slate-150 rounded-2xl shadow-card overflow-hidden divide-y divide-slate-100">
              {notifications.map((notif) => {
                const config = categoryIcons[notif.category] || { icon: Bell, color: 'text-slate-500 bg-slate-50 border-slate-100' };
                const Icon = config.icon;
                const cleanFrom = getCleanName(notif.from);

                return (
                  <div 
                    key={notif._id}
                    className={`p-4 flex gap-4 items-start hover:bg-slate-50/20 transition-all ${
                      notif.isRead ? 'opacity-70 bg-white text-slate-600' : 'bg-indigo-50/20 border-l-4 border-l-indigo-600 text-slate-900'
                    }`}
                  >
                    {/* Circle Icon */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shadow-sm ${config.color} flex-shrink-0`}>
                      <Icon size={14} />
                    </div>

                    {/* Body content */}
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-slate-700 truncate pr-2">
                          {cleanFrom}
                        </span>
                        
                        <span className="text-[8px] text-slate-400 font-semibold uppercase tracking-tight flex-shrink-0">
                          {formatTimeAgo(notif.createdAt)}
                        </span>
                      </div>

                      <h4 className="text-[11px] font-bold text-slate-800 tracking-tight mt-1.5">
                        {notif.subject}
                      </h4>
                      
                      <span className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100/50 uppercase tracking-widest mt-2.5 inline-block">
                        {notif.category}
                      </span>
                    </div>

                    {/* Unread dot */}
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 ring-4 ring-indigo-50 flex-shrink-0 mt-2" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Slideout panel */}
      <NotificationPanel 
        isOpen={notificationPanelOpen} 
        onClose={() => setNotificationPanelOpen(false)}
      />
    </div>
  );
};

export default Notifications;
