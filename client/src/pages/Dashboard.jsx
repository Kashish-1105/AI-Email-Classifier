import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useStats } from '../hooks/useStats';
import { useEmails } from '../hooks/useEmails';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import StatCard from '../components/StatCard';
import CategoryGrid from '../components/CategoryGrid';
import DonutChart from '../components/DonutChart';
import AreaChart from '../components/AreaChart';
import TopSenders from '../components/TopSenders';
import RecentUpdates from '../components/RecentUpdates';
import DeadlineList from '../components/DeadlineList';
import NotificationPanel from '../components/NotificationPanel';
import EmailList from '../components/EmailList';
import { LayoutDashboard, TrendingUp, Users, SearchCode, MailWarning } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const { liveEmails, setLiveEmails } = useSocket();
  const { stats, recentEmails, deadlines, loading: statsLoading, fetchStats, fetchRecentEmails, fetchDeadlines } = useStats();
  const { emails: searchEmails, fetchEmails: fetchSearch, markAsRead, loading: searchLoading } = useEmails();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);

  // Initial load
  useEffect(() => {
    if (user) {
      fetchStats();
      fetchRecentEmails();
      fetchDeadlines();
    }
  }, [user, fetchStats, fetchRecentEmails, fetchDeadlines]);

  // Sync WebSocket new email events into stats and digests
  useEffect(() => {
    if (liveEmails.length > 0) {
      // Re-trigger statistical updates in background
      fetchStats();
      fetchRecentEmails();
      fetchDeadlines();
    }
  }, [liveEmails, fetchStats, fetchRecentEmails, fetchDeadlines]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim() !== '') {
      fetchSearch({ search: query, limit: 10 });
    }
  };

  const handleEmailRead = async (emailId) => {
    await markAsRead(emailId);
    // Refresh stats
    fetchStats();
    fetchRecentEmails();
    fetchDeadlines();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center select-none">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-4" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Validating Session...</p>
        </div>
      </div>
    );
  }

  // Count deadlines
  const deadlineCount = deadlines.length;

  return (
    <div className="min-h-screen bg-bgMain flex relative select-none">
      {/* 1. Sidebar Nav */}
      <Sidebar deadlineCount={deadlineCount} />

      {/* 2. Main Content Workspace */}
      <div className="flex-1 pl-56 flex flex-col min-h-screen">
        
        {/* Top Header Bar */}
        <TopBar 
          onSearch={handleSearch} 
          onNotificationClick={() => setNotificationPanelOpen(true)}
          initialSearchValue={searchQuery}
        />

        {/* Workspace body */}
        <main className="p-6 mt-16 flex-1 flex gap-6 overflow-x-hidden">
          
          {/* Left Main Dashboard Layout */}
          <div className="flex-1 space-y-6 min-w-0">
            {searchQuery.trim() !== '' ? (
              
              /* Conditional Search Results Mode */
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-indigo-600">
                  <SearchCode size={18} />
                  <h3 className="text-xs font-black uppercase tracking-wider">
                    Search Results for: "{searchQuery}"
                  </h3>
                </div>
                <EmailList 
                  emails={searchEmails} 
                  onMarkRead={handleEmailRead} 
                  loading={searchLoading} 
                />
              </div>

            ) : (
              
              /* Standard Dashboard Dashboard Mode */
              <>
                {/* A. Stats Card Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <StatCard 
                    title="Total Mails" 
                    value={statsLoading ? '...' : stats?.total || 0} 
                    type="total"
                    delta="+12%"
                  />
                  <StatCard 
                    title="Important Mails" 
                    value={statsLoading ? '...' : stats?.important || 0} 
                    type="important"
                    delta="+3%"
                  />
                  <StatCard 
                    title="Unread Mails" 
                    value={statsLoading ? '...' : stats?.unread || 0} 
                    type="unread"
                    delta="-8%"
                  />
                  <StatCard 
                    title="AI Categorized %" 
                    value={statsLoading ? '...' : `${stats?.categorizedPct || 0}%`} 
                    type="categorized"
                    delta="+100%"
                  />
                </div>

                {/* B. Mail Categories Grid */}
                <div id="categories" className="space-y-3 pt-2">
                  <div className="flex items-center gap-2 text-slate-800">
                    <LayoutDashboard size={15} className="text-indigo-600" />
                    <h3 className="text-xs font-black uppercase tracking-wider">Mail Categories</h3>
                  </div>
                  <CategoryGrid byCategory={stats?.byCategory || {}} />
                </div>

                {/* C. Recharts Charts & Aggregations Row */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* C1. Category Donut Split */}
                  <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-card flex flex-col h-[320px]">
                    <div className="mb-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                        Category Distribution
                      </h4>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5 uppercase tracking-wide">
                        Ratios of student mail folders
                      </p>
                    </div>
                    <div className="flex-1 min-h-0">
                      <DonutChart byCategory={stats?.byCategory || {}} />
                    </div>
                  </div>

                  {/* C2. Mails Over Time Area Chart */}
                  <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-card flex flex-col h-[320px] xl:col-span-2">
                    <div className="mb-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                        Mails Over Time (This Week)
                      </h4>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5 uppercase tracking-wide">
                        Frequencies of synchronized emails
                      </p>
                    </div>
                    <div className="flex-1 min-h-0">
                      <AreaChart data={stats?.weeklyVolume || []} />
                    </div>
                  </div>
                </div>

                {/* D. Senders Breakdown Panel */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-card flex flex-col min-h-[220px]">
                    <div className="mb-4">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                        Top Senders
                      </h4>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5 uppercase tracking-wide">
                        Core academic contact nodes
                      </p>
                    </div>
                    <div className="flex-1">
                      <TopSenders senders={stats?.topSenders || []} />
                    </div>
                  </div>

                  {/* Visual guideline info cards for students */}
                  <div className="xl:col-span-2 bg-gradient-to-br from-indigo-900 to-indigo-950 p-6 rounded-2xl border border-indigo-950 shadow-card text-white flex flex-col justify-between h-[230px] overflow-hidden relative select-none">
                    <div className="absolute right-0 top-0 opacity-[0.04] translate-x-12 -translate-y-12 scale-150 pointer-events-none">
                      <SearchCode size={250} />
                    </div>

                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-indigo-300 bg-indigo-900/60 px-2 py-0.5 rounded border border-indigo-700/50">
                        MailWise Wisdom
                      </span>
                      <h3 className="text-base font-extrabold text-white mt-3.5 tracking-tight leading-tight max-w-md">
                        Let Claude AI handle the noise. Focus 100% on programming and research.
                      </h3>
                      <p className="text-[10px] text-indigo-200 mt-2 max-w-sm leading-relaxed font-semibold">
                        Your registration codes, exam logins, zoom invites, homework deadlines, and university acceptances are indexed separately. Set custom filters anytime.
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-1.5 text-teal-400 text-[9px] font-black uppercase tracking-wider mt-4">
                      <MailWarning size={14} className="animate-bounce" />
                      <span>Fallbacks active: history delta delta sync and Pub/Sub webhook</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Sidebar Alerts Drawer */}
          <aside className="w-64 flex-shrink-0 space-y-6 hidden lg:block">
            {/* R1. Recent Incoming Updates Log */}
            <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-card flex flex-col h-[280px]">
              <div className="mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-indigo-600" />
                  Recent Updates
                </h4>
                <p className="text-[9px] text-slate-400 font-semibold mt-0.5 uppercase tracking-wide">
                  Live categorized feeds
                </p>
              </div>
              <div className="flex-1 overflow-y-auto">
                <RecentUpdates emails={recentEmails} />
              </div>
            </div>

            {/* R2. Smart Upcoming Deadlines Board */}
            <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-card flex flex-col h-[360px]">
              <div className="mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Users size={14} className="text-rose-500 animate-pulse" />
                  Upcoming Deadlines
                </h4>
                <p className="text-[9px] text-slate-400 font-semibold mt-0.5 uppercase tracking-wide">
                  Chronological deliverables
                </p>
              </div>
              <div className="flex-1 overflow-y-auto">
                <DeadlineList deadlines={deadlines} />
              </div>
            </div>
          </aside>

        </main>
      </div>

      {/* 3. Notification slide-over Drawer Panel */}
      <NotificationPanel 
        isOpen={notificationPanelOpen} 
        onClose={() => setNotificationPanelOpen(false)}
        onRefreshCount={fetchStats}
      />
    </div>
  );
};

export default Dashboard;
