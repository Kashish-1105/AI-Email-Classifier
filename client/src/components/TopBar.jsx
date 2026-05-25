import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Search, Bell, LogOut, RefreshCw, User as UserIcon, HelpCircle } from 'lucide-react';
import API from '../api';

const TopBar = ({ onSearch, onNotificationClick, initialSearchValue = '' }) => {
  const { user, logout } = useAuth();
  const { unreadNotifications, setUnreadNotifications } = useSocket();
  const [greeting, setGreeting] = useState('Welcome');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchVal, setSearchVal] = useState(initialSearchValue);

  // Greeter logic based on hours
  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting('Good morning');
    else if (hr < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchVal(val);
    if (onSearch) {
      onSearch(val);
    }
  };

  const handleBellClick = async () => {
    if (onNotificationClick) {
      onNotificationClick();
    }
    // Mark notifications read on click
    try {
      await API.post('/notifications/read');
      setUnreadNotifications(0);
    } catch (err) {
      console.error('Failed to reset notifications count:', err);
    }
  };

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md px-6 flex items-center justify-between fixed top-0 right-0 left-56 z-20">
      
      {/* Greetings Block */}
      <div className="flex flex-col">
        <h2 className="text-sm font-extrabold text-slate-800 tracking-tight font-sans">
          {greeting}, {user ? user.name.split(' ')[0] : 'Student'}! 👋
        </h2>
        <p className="text-[10px] text-slate-400 font-medium tracking-wide">
          Here is your MailWise academic summary for today.
        </p>
      </div>

      {/* Global Live Search Bar */}
      <div className="flex-1 max-w-sm mx-6 relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
          <Search size={14} />
        </span>
        <input
          type="text"
          value={searchVal}
          onChange={handleSearchChange}
          placeholder="Filter subject, senders or keywords..."
          className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200/80 rounded-lg text-xs font-medium placeholder-slate-400 text-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200"
        />
      </div>

      {/* Actions (Bell + Profile Avatar) */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <button
          onClick={handleBellClick}
          className="w-8 h-8 rounded-full bg-slate-50 hover:bg-indigo-50 border border-slate-100 flex items-center justify-center text-slate-600 hover:text-indigo-600 transition-all relative"
        >
          <Bell size={15} />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white font-extrabold text-[8px] flex items-center justify-center rounded-full ring-2 ring-white animate-pulse">
              {unreadNotifications}
            </span>
          )}
        </button>

        {/* Divider */}
        <span className="h-5 w-px bg-slate-200" />

        {/* Profile Dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 focus:outline-none"
            >
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50'}
                alt={user.name}
                className="w-8 h-8 rounded-full border border-indigo-500/20 shadow-sm object-cover hover:ring-2 hover:ring-indigo-500/30 transition-all"
              />
            </button>

            {dropdownOpen && (
              <>
                {/* Backdrop Click */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setDropdownOpen(false)}
                />
                
                {/* Dropdown Card */}
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-150 rounded-xl shadow-xl z-20 py-1.5 overflow-hidden animate-enter">
                  <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</p>
                  </div>

                  <button
                    onClick={() => { setDropdownOpen(false); window.location.reload(); }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                  >
                    <UserIcon size={13} />
                    <span>My Profile</span>
                  </button>

                  <button
                    onClick={() => { setDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition-colors"
                  >
                    <HelpCircle size={13} />
                    <span>Support Desk</span>
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={() => { setDropdownOpen(false); logout(); }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                  >
                    <LogOut size={13} />
                    <span>Log Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default TopBar;
