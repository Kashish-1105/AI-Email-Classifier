const express = require('express');
const Notification = require('../models/Notification');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

/**
 * @route   GET /api/notifications
 * @desc    Get last 50 notifications for the logged-in student
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json(notifications);
  } catch (err) {
    console.error('[NOTIF ROUTE] Error fetching notifications:', err);
    res.status(500).json({ error: 'Failed to retrieve notifications history' });
  }
});

/**
 * @route   POST /api/notifications/read
 * @desc    Mark all unread notifications as read
 */
router.post('/read', verifyToken, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.userId, isRead: false },
      { isRead: true }
    );
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    console.error('[NOTIF ROUTE] Error marking notifications as read:', err);
    res.status(500).json({ error: 'Failed to update notifications status' });
  }
});

module.exports = router;
