import { useState, useCallback } from 'react';
import API from '../api';

export const useStats = () => {
  const [stats, setStats] = useState(null);
  const [recentEmails, setRecentEmails] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get('/analytics/stats');
      if (res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('[USE STATS] Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecentEmails = useCallback(async () => {
    try {
      const res = await API.get('/emails/recent');
      if (res.data) {
        setRecentEmails(res.data);
      }
    } catch (err) {
      console.error('[USE STATS] Error fetching recent emails:', err);
    }
  }, []);

  const fetchDeadlines = useCallback(async () => {
    try {
      const res = await API.get('/emails/deadlines');
      if (res.data) {
        setDeadlines(res.data);
      }
    } catch (err) {
      console.error('[USE STATS] Error fetching deadlines:', err);
    }
  }, []);

  return {
    stats,
    recentEmails,
    deadlines,
    loading,
    fetchStats,
    fetchRecentEmails,
    fetchDeadlines
  };
};
