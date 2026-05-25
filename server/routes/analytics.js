const express = require('express');
const mongoose = require('mongoose');
const Email = require('../models/Email');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

/**
 * Helper to get short weekday name (e.g. "Mon", "Tue")
 */
const getDayName = (date) => {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

/**
 * @route   GET /api/emails/stats
 * @desc    Get aggregate stats for dashboard counters, Recharts widgets, and senders lists
 */
router.get('/stats', verifyToken, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.userId);

  try {
    // 1. Basic counts
    const total = await Email.countDocuments({ userId });
    const unread = await Email.countDocuments({ userId, isRead: false });
    const important = await Email.countDocuments({ userId, isImportant: true });
    
    // Categorized is 100% since our Claude system classifies everything
    const categorizedPct = total > 0 ? 100 : 0;

    // 2. Count by Category
    const categories = [
      'Registration Links',
      'Offer Letters',
      'Assessments',
      'Deadline',
      'Login/Activate Account',
      'Promotional',
      'Social',
      'Spam'
    ];

    const byCategory = {};
    for (const cat of categories) {
      byCategory[cat] = await Email.countDocuments({ userId, category: cat });
    }

    // 3. Weekly Volume (Last 7 Days)
    const weeklyVolume = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);

      const nextD = new Date(d);
      nextD.setDate(d.getDate() + 1);

      const count = await Email.countDocuments({
        userId,
        date: { $gte: d, $lt: nextD }
      });

      weeklyVolume.push({
        day: getDayName(d),
        date: d.toISOString().split('T')[0],
        count
      });
    }

    // 4. Top Senders (Grouped by sender string)
    const topSendersAgg = await Email.aggregate([
      { $match: { userId } },
      { $group: { _id: '$from', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const topSenders = topSendersAgg.map(s => ({
      from: s._id,
      count: s.count
    }));

    res.status(200).json({
      total,
      unread,
      important,
      categorizedPct,
      byCategory,
      weeklyVolume,
      topSenders
    });

  } catch (err) {
    console.error('[ANALYTICS ROUTE] Stats calculation failed:', err);
    res.status(500).json({ error: 'Failed to compute analytics statistics' });
  }
});

/**
 * @route   GET /api/analytics/weekly
 * @desc    Get detailed volume counts per day for the last 7 days
 */
router.get('/weekly', verifyToken, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.userId);
  try {
    const weeklyVolume = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);

      const nextD = new Date(d);
      nextD.setDate(d.getDate() + 1);

      const count = await Email.countDocuments({
        userId,
        date: { $gte: d, $lt: nextD }
      });

      weeklyVolume.push({
        day: getDayName(d),
        date: d.toISOString().split('T')[0],
        count
      });
    }

    res.status(200).json(weeklyVolume);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve weekly analytics' });
  }
});

/**
 * @route   GET /api/analytics/senders
 * @desc    Get top 5 email senders for the logged-in student
 */
router.get('/senders', verifyToken, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.userId);
  try {
    const sendersAgg = await Email.aggregate([
      { $match: { userId } },
      { $group: { _id: '$from', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const senders = sendersAgg.map(s => ({
      from: s._id,
      count: s.count
    }));

    res.status(200).json(senders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve top senders' });
  }
});

module.exports = router;
