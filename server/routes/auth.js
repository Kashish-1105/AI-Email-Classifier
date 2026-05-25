const express = require('express');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const User = require('../models/User');
const verifyToken = require('../middleware/verifyToken');
const { triggerFullSync } = require('../services/syncService');

const router = express.Router();

// Generate JWT token helper
const generateToken = (userId, isDemo) => {
  return jwt.sign(
    { userId, isDemo },
    process.env.JWT_SECRET || 'mailwise_super_secure_secret_token_jwt_2026',
    { expiresIn: '7d' }
  );
};

// Set token cookie helper
const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

/**
 * @route   POST /api/auth/demo
 * @desc    Log in instantly as a gorgeous Demo student profile
 */
router.post('/demo', async (req, res) => {
  try {
    let user = await User.findOne({ email: 'student@mailwise.edu' });

    if (!user) {
      user = new User({
        email: 'student@mailwise.edu',
        name: 'Alex Mercer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        isDemo: true
      });
      await user.save();
    }

    // Seed mock emails in background (async)
    triggerFullSync(user).catch(err => console.error('[AUTH ROUTE] Error seeding demo user:', err));

    const token = generateToken(user._id, true);
    setTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully in Demo Mode',
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        isDemo: true
      }
    });
  } catch (err) {
    console.error('[AUTH ROUTE] Demo auth error:', err);
    res.status(500).json({ error: 'Failed to authenticate demo user' });
  }
});

/**
 * @route   GET /api/auth/google
 * @desc    Initiate Google OAuth flow
 */
router.get('/google', (req, res, next) => {
  // If credentials are placeholders, direct user to demo automatically or return error
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id || id === 'your_google_client_id') {
    return res.status(400).json({
      error: 'Google API client credentials are not configured. Please use the "Enter Demo Mode" option.'
    });
  }
  next();
}, passport.authenticate('google', {
  scope: ['profile', 'email', 'https://www.googleapis.com/auth/gmail.readonly'],
  accessType: 'offline',
  prompt: 'consent'
}));

/**
 * @route   GET /api/auth/google/callback
 * @desc    Google OAuth callback, issue JWT, set cookie, and redirect to client
 */
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login', session: false }),
  async (req, res) => {
    try {
      const user = req.user; // populated by Passport Google Strategy
      
      const token = generateToken(user._id, false);
      setTokenCookie(res, token);

      // Trigger historical Gmail synchronization (async in background)
      triggerFullSync(user).catch(syncErr => console.error('[AUTH ROUTE] Gmail background sync error:', syncErr));

      // Redirect client browser back to dashboard
      res.redirect(process.env.CLIENT_URL || 'http://localhost:5173');
    } catch (err) {
      console.error('[AUTH ROUTE] Google OAuth callback error:', err);
      res.redirect((process.env.CLIENT_URL || 'http://localhost:5173') + '/login?error=auth_failed');
    }
  }
);

/**
 * @route   POST /api/auth/google
 * @desc    Fallback API to exchange Google profile payload directly if frontend OAuth button is clicked
 */
router.post('/google', async (req, res) => {
  const { email, name, avatar, googleId, access_token } = req.body;

  if (!email || !googleId) {
    return res.status(400).json({ error: 'Missing profile parameters.' });
  }

  try {
    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.findOne({ email });
    }

    if (!user) {
      user = new User({
        googleId,
        email,
        name,
        avatar,
        gmailTokens: { access: access_token }
      });
    } else {
      user.googleId = googleId;
      user.name = name;
      user.avatar = avatar;
      if (access_token) {
        user.gmailTokens.access = access_token;
      }
    }
    await user.save();

    // Trigger full sync in background if first time or fresh token
    if (access_token) {
      triggerFullSync(user).catch(err => console.error('[AUTH ROUTE] Background sync failed:', err));
    }

    const token = generateToken(user._id, false);
    setTokenCookie(res, token);

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        isDemo: false
      }
    });
  } catch (err) {
    console.error('[AUTH ROUTE] direct-google exchange error:', err);
    res.status(500).json({ error: 'Direct authentication exchange failed' });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Return logged-in user profile
 */
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.status(200).json({
      _id: user._id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      isDemo: user.isDemo,
      hasGmailToken: !!(user.gmailTokens && user.gmailTokens.access)
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error retrieving user.' });
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user & clear credentials cookie
 */
router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

module.exports = router;
