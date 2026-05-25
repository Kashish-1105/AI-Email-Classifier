const express = require('express');
const Email = require('../models/Email');
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');
const { triggerIncrementalSync } = require('../services/syncService');
const parsePriority = require('../utils/parsePriority');

const router = express.Router();

/**
 * @route   GET /api/emails
 * @desc    Get paginated lists of emails with optional category and search query filters
 */
router.get('/', verifyToken, async (req, res) => {
  const { category, page = 1, limit = 20, search } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const query = { userId: req.user.userId };

  if (category) {
    query.category = category;
  }

  if (search) {
    query.$or = [
      { subject: { $regex: search, $options: 'i' } },
      { from: { $regex: search, $options: 'i' } },
      { snippet: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    const total = await Email.countDocuments(query);
    const emails = await Email.find(query)
      .sort({ date: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.status(200).json({
      emails,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (err) {
    console.error('[EMAIL ROUTE] Fetch emails error:', err);
    res.status(500).json({ error: 'Failed to retrieve emails' });
  }
});

/**
 * @route   GET /api/emails/recent
 * @desc    Get last 10 categorized emails across all categories
 */
router.get('/recent', verifyToken, async (req, res) => {
  try {
    const recent = await Email.find({ userId: req.user.userId })
      .sort({ date: -1 })
      .limit(10);
    res.status(200).json(recent);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch recent emails' });
  }
});

/**
 * @route   GET /api/deadlines
 * @desc    Get emails in Deadline and Assessments categories, sorted by chronological parsed dates
 */
router.get('/deadlines', verifyToken, async (req, res) => {
  try {
    // 1. Fetch all Assessment and Deadline emails for the logged-in student
    const emails = await Email.find({
      userId: req.user.userId,
      category: { $in: ['Deadline', 'Assessments'] }
    }).sort({ date: -1 });

    // 2. Parse priority and deadline dates from subject/body
    const parsedDeadlines = emails.map(email => {
      const parsedInfo = parsePriority(email.subject, email.snippet);
      return {
        _id: email._id,
        from: email.from,
        subject: email.subject,
        snippet: email.snippet,
        date: email.date,
        category: email.category,
        isRead: email.isRead,
        isImportant: email.isImportant,
        deadlineDate: parsedInfo.deadlineDate,
        priority: parsedInfo.priority
      };
    });

    // 3. Filter only those that actually have a parsed deadline date, or list others with low/medium default priority
    // Let's sort chronologically by deadlineDate (upcoming first). If no deadlineDate, push to the end.
    parsedDeadlines.sort((a, b) => {
      if (!a.deadlineDate && !b.deadlineDate) return 0;
      if (!a.deadlineDate) return 1;
      if (!b.deadlineDate) return -1;
      return a.deadlineDate - b.deadlineDate;
    });

    res.status(200).json(parsedDeadlines);
  } catch (err) {
    console.error('[EMAIL ROUTE] Fetch deadlines error:', err);
    res.status(500).json({ error: 'Failed to retrieve deadlines' });
  }
});

/**
 * @route   POST /api/emails/:id/read
 * @desc    Toggle or mark an email as read
 */
router.post('/:id/read', verifyToken, async (req, res) => {
  try {
    const email = await Email.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { isRead: true },
      { new: true }
    );

    if (!email) {
      return res.status(404).json({ error: 'Email not found or unauthorized' });
    }

    res.status(200).json({ success: true, email });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update email read state' });
  }
});

/**
 * @route   POST /api/sync
 * @desc    Manually trigger incremental inbox synchronization (Gmail delta sync or Mock incremental)
 */
router.post('/sync', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log(`[EMAIL ROUTE] Manual sync triggered for user: ${user.email}`);

    // Incremental sync
    await triggerIncrementalSync(user);

    res.status(200).json({
      success: true,
      message: 'Inbox check complete. Any new messages have been categorized.'
    });
  } catch (err) {
    console.error('[EMAIL ROUTE] Manual sync error:', err);
    res.status(500).json({ error: err.message || 'Synchronization failed' });
  }
});

module.exports = router;
