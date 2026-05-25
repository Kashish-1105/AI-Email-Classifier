import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEmails } from '../hooks/useEmails';
import { 
  LayoutDashboard, 
  Layers, 
  Star, 
  Calendar, 
  TrendingUp, 
  Bell, 
  Grid2X2, 
  Settings, 
  LogOut, 
  RefreshCw,
  Award
} from 'lucide-react';

const Sidebar = ({ deadlineCount = 0 }) => {
  const { user, logout } = useAuth();
  const { triggerSync, syncing } = useEmails();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Categories', path: '/dashboard#categories', icon: Layers },
    { name: 'Important', path: '/category/Important', icon: Star },
    { 
      name: 'Deadlines', 
      path: '/deadlines', 
      icon: Calendar,
      badge: deadlineCount > 0 ? deadlineCount : null
    },
    { name: 'Analytics', path: '/analytics', icon: TrendingUp },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Integrations', path: '#', icon: Grid2X2, disabled: true },
    { name: 'Settings', path: '#', icon: Settings, disabled: true },
  ];

  const handleSyncClick = async () => {
    if (syncing) return;
    await triggerSync();
    // Refresh page data if synced
    window.location.reload();
  };

  return (
    <aside className="w-56 bg-slate-900 text-slate-300 h-screen flex flex-col fixed left-0 top-0 border-r border-slate-800 z-30 select-none">
      {/* Sidebar Header Logo */}
      <div className="p-5 flex flex-col border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center text-white shadow-lg glow-purple animate-float">
            <span className="font-extrabold text-lg font-sans">M</span>
          </div>
          <div>
            <h1 className="font-black text-white text-lg tracking-tight font-sans">
              Mail<span className="text-teal-400">Wise</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-medium -mt-1 tracking-wide">
              Student Inbox Organizer
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || 
            (item.path.startsWith('#') && location.hash === item.path.substring(1));
          
          if (item.disabled) {
            return (
              <div
                key={item.name}
                className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-600 cursor-not-allowed"
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} />
                  <span>{item.name}</span>
                </div>
                <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 font-normal">Soon</span>
              </div>
            );
          }

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive: linkActive }) => `
                flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200
                ${(linkActive || isActive) 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <div className="flex items-center gap-2.5">
                <Icon size={16} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="bg-teal-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full ring-2 ring-slate-900">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Card Promo & Sync */}
      <div className="p-4 border-t border-slate-800/60 bg-slate-950/40">
        <div className="p-3 bg-gradient-to-br from-indigo-950/60 to-slate-900 rounded-xl border border-indigo-900/30 text-center mb-3">
          <Award size={20} className="mx-auto text-teal-400 animate-pulse mb-1.5" />
          <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">Never Miss Mails</h4>
          <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">
            We categorize. <br/>You focus on studying.
          </p>
        </div>

        <button
          onClick={handleSyncClick}
          disabled={syncing}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold text-xs rounded-lg shadow-lg shadow-teal-500/10 active:scale-95 transition-all duration-200"
        >
          <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
          <span>{syncing ? 'Syncing...' : 'Sync Gmail'}</span>
        </button>

        {/* User Card */}
        {user && (
          <div className="flex items-center gap-2.5 mt-4 pt-4 border-t border-slate-800/80">
            <img 
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50'} 
              alt={user.name} 
              className="w-8 h-8 rounded-full border border-indigo-500/20 object-cover"
            />
            <div className="flex-1 min-w-0">
              <h5 className="text-[11px] font-bold text-white truncate">{user.name}</h5>
              <p className="text-[9px] text-slate-500 truncate mt-0.5">{user.email}</p>
            </div>
            <button 
              onClick={logout} 
              className="text-slate-500 hover:text-red-400 p-1 rounded-md transition-colors"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
