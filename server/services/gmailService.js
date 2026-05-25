const { google } = require('googleapis');
const { OAuth2 } = google.auth;

const getOAuthClient = (tokens) => {
  const oauth2Client = new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  if (tokens) {
    oauth2Client.setCredentials({
      access_token: tokens.access,
      refresh_token: tokens.refresh,
      expiry_date: tokens.expiry ? new Date(tokens.expiry).getTime() : null
    });
  }

  return oauth2Client;
};

/**
 * Checks if token is expired or expiring soon, and refreshes it.
 * Saves new token back to user model if refreshed.
 */
async function getValidClient(user) {
  if (user.isDemo) {
    return null;
  }

  const oauth2Client = getOAuthClient(user.gmailTokens);
  
  // Check if token is expired or within 5 minutes of expiring
  const isExpired = user.gmailTokens.expiry && (new Date(user.gmailTokens.expiry).getTime() - Date.now() < 300000);

  if (isExpired && user.gmailTokens.refresh) {
    try {
      console.log(`[GMAIL SERVICE] Access token expiring for ${user.email}. Refreshing...`);
      const { credentials } = await oauth2Client.refreshAccessToken();
      
      user.gmailTokens.access = credentials.access_token;
      if (credentials.expiry_date) {
        user.gmailTokens.expiry = new Date(credentials.expiry_date);
      }
      await user.save();
      
      oauth2Client.setCredentials(credentials);
      console.log(`[GMAIL SERVICE] Token refreshed successfully.`);
    } catch (err) {
      console.error('[GMAIL SERVICE] Error refreshing access token:', err);
      throw new Error('Gmail authentication token expired. Please log in again.');
    }
  }

  return oauth2Client;
}

/**
 * Fetch list of messages
 */
async function listMessages(user, options = {}) {
  const auth = await getValidClient(user);
  if (!auth) return []; // Mock/Demo mode handled separately

  const gmail = google.gmail({ version: 'v1', auth });
  
  const queryParts = [];
  if (options.sinceDate) {
    const afterSecs = Math.floor(new Date(options.sinceDate).getTime() / 1000);
    queryParts.push(`after:${afterSecs}`);
  }
  
  const q = queryParts.join(' ') || undefined;

  const res = await gmail.users.messages.list({
    userId: 'me',
    maxResults: options.maxResults || 100,
    q,
    pageToken: options.pageToken
  });

  return res.data;
}

/**
 * Fetch single message details
 */
async function getMessage(user, messageId) {
  const auth = await getValidClient(user);
  if (!auth) return null;

  const gmail = google.gmail({ version: 'v1', auth });
  const res = await gmail.users.messages.get({
    userId: 'me',
    id: messageId,
    format: 'full'
  });

  const msg = res.data;
  const headers = msg.payload.headers || [];

  const subjectHeader = headers.find(h => h.name.toLowerCase() === 'subject');
  const fromHeader = headers.find(h => h.name.toLowerCase() === 'from');
  const dateHeader = headers.find(h => h.name.toLowerCase() === 'date');

  return {
    gmailId: msg.id,
    threadId: msg.threadId,
    from: fromHeader ? fromHeader.value : 'Unknown Sender',
    subject: subjectHeader ? subjectHeader.value : '(No Subject)',
    snippet: msg.snippet || '',
    date: dateHeader ? new Date(dateHeader.value) : new Date(),
    labels: msg.labelIds || []
  };
}

/**
 * Fetch incremental delta updates using historyId
 */
async function listHistory(user, startHistoryId) {
  const auth = await getValidClient(user);
  if (!auth) return null;

  const gmail = google.gmail({ version: 'v1', auth });
  try {
    const res = await gmail.users.history.list({
      userId: 'me',
      startHistoryId: startHistoryId
    });
    return res.data;
  } catch (err) {
    // If historyId is too old, history.list will fail. We should trigger a full delta fallback.
    console.warn(`[GMAIL SERVICE] historyId ${startHistoryId} is expired or invalid. Falling back.`);
    return null;
  }
}

module.exports = {
  getOAuthClient,
  listMessages,
  getMessage,
  listHistory
};
