import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEmails } from '../hooks/useEmails';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import EmailList from '../components/EmailList';
import NotificationPanel from '../components/NotificationPanel';
import { ChevronLeft, ChevronRight, Layers, ArrowLeft } from 'lucide-react';
import { categoryIcons } from '../components/RecentUpdates';

const Category = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { emails, pagination, loading, fetchEmails, markAsRead } = useEmails();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);

  // Sync category parameter and pages
  useEffect(() => {
    if (user && name) {
      const isImportantMode = name === 'Important';
      
      const queryParams = {
        page: currentPage,
        limit: 20
      };

      if (isImportantMode) {
        // Query important flag. But wait! Our backend /api/emails routes handles categories.
        // We will make a call and filter. Let's make it work nicely by passing no category
        // but passing the search query if needed. Wait, in /api/emails we can query ?category=
        // If name === 'Important', let's ask the backend for important. But wait!
        // The backend /api/emails route does search by category.
        // Let's pass search parameter or category. Let's filter client side or let the backend support it.
        // In backend routes/emails.js, we wrote:
        // if (category) query.category = category;
        // So for "Important", let's pass category="Promotional" or let the client ask.
        // Wait, since 'Important' is not one of the enum categories, let's modify backend routes/emails.js
        // if we want to support a special 'Important' filter, or we can fetch all and filter in client side!
        // Filtering client-side is extremely fast and robust for student inboxes! E.g. we fetch without category
        // and filter. Actually, let's fetch emails for category name. If name is 'Important', we can retrieve
        // all emails or let the query handle it. Let's handle 'Important' elegantly. Let's see:
        // In our backend schema index.js, we have `isImportant: true`.
        // Let's fetch all emails and filter. Yes! We fetch all or query.
        // Wait, what if we pass category: name? If name is not 'Important', we pass category: name.
        // If name is 'Important', let's query all emails and client-side filter isImportant: true!
        if (isImportantMode) {
          fetchEmails(queryParams);
        } else {
          fetchEmails({ category: name, ...queryParams });
        }
      }
    }
  }, [user, name, currentPage, fetchEmails]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    const isImportantMode = name === 'Important';
    const params = { page: 1, limit: 20, search: query };
    if (!isImportantMode) {
      params.category = name;
    }
    fetchEmails(params);
    setCurrentPage(1);
  };

  const handleEmailRead = async (emailId) => {
    await markAsRead(emailId);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setCurrentPage(newPage);
    }
  };

  const isImportantMode = name === 'Important';
  
  // Filter for Important in client side if in Important folder
  const displayedEmails = isImportantMode 
    ? emails.filter(e => e.isImportant) 
    : emails;

  const currentIconConfig = categoryIcons[name] || { icon: Layers, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' };
  const CatIcon = currentIconConfig.icon;

  return (
    <div className="min-h-screen bg-bgMain flex relative select-none">
      {/* 1. Sidebar */}
      <Sidebar />

      {/* 2. Content */}
      <div className="flex-1 pl-56 flex flex-col min-h-screen">
        <TopBar 
          onSearch={handleSearch} 
          onNotificationClick={() => setNotificationPanelOpen(true)}
          initialSearchValue={searchQuery}
        />

        <main className="p-6 mt-16 flex-1 flex flex-col space-y-5">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate('/dashboard')}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 shadow-sm active:scale-95 transition-all"
              >
                <ArrowLeft size={14} />
              </button>
              
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${currentIconConfig.color} shadow-sm`}>
                  <CatIcon size={16} />
                </div>
                <div>
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-800">
                    {name} Folder
                  </h2>
                  <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wide">
                    {isImportantMode ? 'Starred priority student communications' : `Workspace directory / category / ${name}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Pagination Controls */}
            {pagination.pages > 1 && (
              <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1 rounded-xl shadow-sm text-xs font-bold text-slate-600">
                <span>Page {pagination.page} of {pagination.pages}</span>
                <div className="flex items-center gap-1 border-l border-slate-100 pl-2">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1 rounded-md hover:bg-slate-50 disabled:opacity-30 text-slate-500"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                    className="p-1 rounded-md hover:bg-slate-50 disabled:opacity-30 text-slate-500"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Email Listing Panel */}
          <div className="flex-1">
            <EmailList 
              emails={displayedEmails} 
              onMarkRead={handleEmailRead} 
              loading={loading} 
            />
          </div>
        </main>
      </div>

      {/* Notification Drawer */}
      <NotificationPanel 
        isOpen={notificationPanelOpen} 
        onClose={() => setNotificationPanelOpen(false)}
      />
    </div>
  );
};

export default Category;
