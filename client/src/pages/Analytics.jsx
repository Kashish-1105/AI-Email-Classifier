import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStats } from '../hooks/useStats';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import DonutChart from '../components/DonutChart';
import AreaChart from '../components/AreaChart';
import TopSenders from '../components/TopSenders';
import NotificationPanel from '../components/NotificationPanel';
import { TrendingUp, BarChart3, PieChart as PieIcon, Users, RefreshCw } from 'lucide-react';

const Analytics = () => {
  const { user } = useAuth();
  const { stats, loading, fetchStats } = useStats();
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user, fetchStats]);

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
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-800">
                Mailbox Analytics
              </h2>
              <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wide">
                Aggregate statistics of your academic email communication
              </p>
            </div>

            <button
              onClick={fetchStats}
              disabled={loading}
              className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-xl text-xs font-bold text-slate-600 flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh Metrics</span>
            </button>
          </div>

          {/* Stats Summary Panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-card">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Indexed</span>
              <h3 className="text-xl font-extrabold text-slate-800 mt-1">{stats?.total || 0}</h3>
              <p className="text-[9px] text-slate-400 mt-1">Processed student messages</p>
            </div>
            
            <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-card">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Unread Actions</span>
              <h3 className="text-xl font-extrabold text-indigo-600 mt-1">{stats?.unread || 0}</h3>
              <p className="text-[9px] text-slate-400 mt-1">Requires immediate attention</p>
            </div>

            <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-card">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Starred Mails</span>
              <h3 className="text-xl font-extrabold text-amber-500 mt-1">{stats?.important || 0}</h3>
              <p className="text-[9px] text-slate-400 mt-1">High priority communications</p>
            </div>

            <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-card">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">AI Category Rate</span>
              <h3 className="text-xl font-extrabold text-teal-600 mt-1">{stats?.categorizedPct || 0}%</h3>
              <p className="text-[9px] text-slate-400 mt-1">Classified via Claude Sonnet</p>
            </div>
          </div>

          {/* Expanded Charts Panel */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Week volume detailed Area Chart */}
            <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-card flex flex-col h-[340px] xl:col-span-2">
              <div className="mb-4 flex items-center gap-1.5">
                <TrendingUp size={15} className="text-indigo-600" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Email Sync Volume (Past 7 Days)
                </h4>
              </div>
              <div className="flex-1 min-h-0">
                <AreaChart data={stats?.weeklyVolume || []} />
              </div>
            </div>

            {/* Split Donut Chart */}
            <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-card flex flex-col h-[340px]">
              <div className="mb-4 flex items-center gap-1.5">
                <PieIcon size={15} className="text-indigo-600" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Folder Ratios
                </h4>
              </div>
              <div className="flex-1 min-h-0">
                <DonutChart byCategory={stats?.byCategory || {}} />
              </div>
            </div>

          </div>

          {/* Bottom senders aggregated analytics */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-card flex flex-col h-[300px]">
              <div className="mb-4 flex items-center gap-1.5">
                <Users size={15} className="text-indigo-600" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Top Sender Hubs
                </h4>
              </div>
              <div className="flex-1 overflow-y-auto">
                <TopSenders senders={stats?.topSenders || []} />
              </div>
            </div>

            <div className="xl:col-span-2 bg-white border border-slate-150 p-6 rounded-2xl shadow-card flex flex-col justify-between h-[300px] select-none">
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                  System Diagnostics
                </span>
                <h3 className="text-xs font-black text-slate-800 tracking-tight mt-4 uppercase">
                  Data Integration Pipeline
                </h3>
                
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse flex-shrink-0" />
                    <p className="text-[10px] font-semibold text-slate-600">
                      Pub/Sub Push Webhook Endpoint: <code className="bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded font-mono text-[9px]">/api/webhook/gmail</code>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse flex-shrink-0" />
                    <p className="text-[10px] font-semibold text-slate-600">
                      WebSocket Server Channels: <code className="bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded font-mono text-[9px]">join_room</code>, <code className="bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded font-mono text-[9px]">new_email</code>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse flex-shrink-0" />
                    <p className="text-[10px] font-semibold text-slate-600">
                      Anthropic API Client Model: <code className="bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded font-mono text-[9px]">claude-3-5-sonnet-20241022</code>
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-[9px] text-slate-400 font-semibold leading-relaxed border-t border-slate-100 pt-3">
                MailWise automatically refreshes security tokens before querying Gmail REST services. Webhook delta loops parse incremental changes starting from cached User historyIds to optimize performance.
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* Notification overlay */}
      <NotificationPanel 
        isOpen={notificationPanelOpen} 
        onClose={() => setNotificationPanelOpen(false)}
      />
    </div>
  );
};

export default Analytics;
