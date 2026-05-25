import { useState, useCallback } from 'react';
import API from '../api';
import toast from 'react-hot-toast';

export const useEmails = () => {
  const [emails, setEmails] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const fetchEmails = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await API.get('/emails', { params });
      if (res.data) {
        setEmails(res.data.emails);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('[USE EMAILS] Error fetching emails:', err);
      toast.error('Failed to retrieve email list.');
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = async (emailId) => {
    try {
      const res = await API.post(`/emails/${emailId}/read`);
      if (res.data && res.data.success) {
        setEmails(prev => prev.map(email => 
          email._id === emailId ? { ...email, isRead: true } : email
        ));
        return true;
      }
    } catch (err) {
      console.error('[USE EMAILS] Mark read failed:', err);
      toast.error('Failed to update email status.');
    }
    return false;
  };

  const triggerSync = async () => {
    setSyncing(true);
    const syncToast = toast.loading('Syncing with Gmail inbox...');
    try {
      const res = await API.post('/emails/sync');
      if (res.data && res.data.success) {
        toast.success(res.data.message || 'Synchronization complete!', { id: syncToast });
        return true;
      }
    } catch (err) {
      console.error('[USE EMAILS] Manual sync failed:', err);
      toast.error(err.response?.data?.error || 'Gmail sync failed. Check configurations.', { id: syncToast });
    } finally {
      setSyncing(false);
    }
    return false;
  };

  return {
    emails,
    setEmails,
    pagination,
    loading,
    syncing,
    fetchEmails,
    markAsRead,
    triggerSync
  };
};
