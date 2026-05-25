import React, { useEffect, useState } from 'react';
import { X, Bell, Check, Trash2, MailOpen } from 'lucide-react';
import API from '../api';
import { getCleanName } from './TopSenders';
import { formatTimeAgo, categoryIcons } from './RecentUpdates';

const NotificationPanel = ({ isOpen, onClose, onRefreshCount }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await API.get('/notifications');
        if (res.data) {
          setNotifications(res.data.slice(0, 20)); // Limit to last 20 updates
        }
      } catch (err) {
        console.error('Error fetching notifications:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await API.post('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      if (onRefreshCount) {
        onRefreshCount(0);
      }
    } catch (err) {
      console.error('Error marking notifications as read:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 transition-all duration-300"
        onClick={onClose}
      />

      {/* Slide-over Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-sm w-full bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col animate-slide-in select-none">
        
        {/* Panel Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-indigo-600 animate-pulse" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Inbox Notifications
            </h3>
          </div>
          
          <div className="flex items-center gap-3">
            {notifications.some(n => !n.isRead) && (
              <button
                onClick={handleMarkAllRead}
                className="text-[9px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-md flex items-center gap-1 transition-all active:scale-95"
                title="Mark all as read"
              >
                <Check size={11} />
                <span>Mark All Read</span>
              </button>
            )}
            <button 
              onClick={onClose} 
              className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Panel Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {loading ? (
            <div className="h-full flex items-center justify-center flex-col py-20">
              <div className="w-8 h-8 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-4" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loading Alerts...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="h-full flex items-center justify-center flex-col py-20 text-slate-400">
              <MailOpen size={32} className="text-slate-300 animate-bounce mb-3" />
              <p className="text-xs font-bold uppercase tracking-wider">All caught up!</p>
              <p className="text-[10px] text-slate-400 mt-1">New categorized emails will appear here.</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const iconConfig = categoryIcons[notif.category] || { icon: Bell, color: 'text-slate-500 bg-slate-50' };
              const Icon = iconConfig.icon;
              const cleanFrom = getCleanName(notif.from);

              return (
                <div 
                  key={notif._id} 
                  className={`p-3 rounded-xl border flex gap-3 hover-scale relative ${
                    notif.isRead 
                      ? 'bg-white border-slate-150 text-slate-600' 
                      : 'bg-indigo-50/30 border-indigo-100 text-slate-900 shadow-sm'
                  }`}
                >
                  {/* Category Circle Icon */}
                  <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center border shadow-sm ${iconConfig.color}`}>
                    <Icon size={14} />
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-black text-slate-700 truncate">
                        {cleanFrom}
                      </span>
                      <span className="text-[8px] text-slate-400 font-semibold flex-shrink-0">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                    </div>

                    <h5 className="text-[10px] font-semibold mt-1 leading-snug line-clamp-2">
                      {notif.subject}
                    </h5>
                    
                    <span className="text-[8px] font-bold text-indigo-500 uppercase tracking-widest mt-1 inline-block">
                      {notif.category}
                    </span>
                  </div>

                  {/* Unread Glowing Dot indicator */}
                  {!notif.isRead && (
                    <span className="absolute top-3 right-3 w-1.5 h-1.5 bg-indigo-600 rounded-full ring-2 ring-indigo-100" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationPanel;
