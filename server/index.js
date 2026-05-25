const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const socketIo = require('socket.io');
require('dotenv').config();
require('express-async-errors'); // Standardizes error catcher bindings

const User = require('./models/User');
const authRoutes = require('./routes/auth');
const emailRoutes = require('./routes/emails');
const analyticsRoutes = require('./routes/analytics');
const notificationRoutes = require('./routes/notifications');
const webhookRoutes = require('./routes/webhook');
const errorHandler = require('./middleware/errorHandler');
const { triggerIncrementalSync, triggerDemoIncrementalSync } = require('./services/syncService');

const app = express();
const server = http.createServer(app);

// 1. Database Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mailwise';
mongoose.connect(mongoURI)
  .then(() => console.log('[DATABASE] MongoDB connected successfully.'))
  .catch(err => console.error('[DATABASE] MongoDB connection error:', err));

// 2. Middlewares Setup
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));
app.use(express.json());
app.use(cookieParser());

// 3. Passport Google OAuth Setup
app.use(passport.initialize());

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

if (googleId && googleSecret && googleId !== 'your_google_client_id') {
  passport.use(new GoogleStrategy({
    clientID: googleId,
    clientSecret: googleSecret,
    callbackURL: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback',
    proxy: true
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      if (!user) {
        user = await User.findOne({ email: profile.emails[0].value });
      }

      if (!user) {
        user = new User({
          googleId: profile.id,
          email: profile.emails[0].value,
          name: profile.displayName || profile.name.givenName,
          avatar: profile.photos[0] ? profile.photos[0].value : '',
          isDemo: false
        });
      }

      // Store Gmail OAuth Tokens
      user.gmailTokens = {
        access: accessToken,
        refresh: refreshToken || (user.gmailTokens && user.gmailTokens.refresh), // Refresh token is only sent on first prompt consent
        expiry: new Date(Date.now() + 3550 * 1000)
      };

      await user.save();
      return done(null, user);
    } catch (err) {
      console.error('[PASSPORT STRATEGY] Google auth callback error:', err);
      return done(err, null);
    }
  }));
} else {
  console.warn('[PASSPORT] Google OAuth client credentials missing/placeholders. Google OAuth logins will bypass to Demo Mode.');
}

// 4. Socket.io Real-Time Server Binding
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Cache io in global workspace to make it easily accessible in syncService
global.io = io;

io.on('connection', (socket) => {
  console.log(`[SOCKET CONNECTED] Socket ID: ${socket.id}`);
  
  // Room assignment per logged-in student user
  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`[SOCKET ROOM] Socket client ${socket.id} joined private room: ${userId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[SOCKET DISCONNECTED] Socket ID: ${socket.id}`);
  });
});

// 5. Background Sync Schedulers (Cron/Interval)
// Fallback Polling running every 3 minutes for incremental syncing or demo simulators
setInterval(async () => {
  console.log('[CRON FALLBACK] Checking for incoming emails updates for all active users...');
  try {
    const activeUsers = await User.find();
    for (const user of activeUsers) {
      if (user.isDemo) {
        // For demo students, simulate a live incoming classified email
        await triggerDemoIncrementalSync(user);
      } else if (user.gmailTokens && user.gmailTokens.access) {
        // For actual GMail API students, fetch increments
        await triggerIncrementalSync(user);
      }
    }
  } catch (err) {
    console.error('[CRON FALLBACK ERROR]', err);
  }
}, 3 * 60 * 1000); // 3 minutes

// 6. Router Endpoint Registrations
app.use('/api/auth', authRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/webhook', webhookRoutes);

// Base route for quick server checks
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', time: new Date() });
});

// 7. Global Error Handler Catch-All
app.use(errorHandler);

// 8. Launch Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`🚀 MAILWISE BACKEND RUNNING ON http://localhost:${PORT}`);
  console.log(`═════════════════════════════════════════════════════════`);
});
