const Email = require('../models/Email');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { listMessages, getMessage, listHistory } = require('./gmailService');
const { classifyBatch } = require('./categorizeService');
const parsePriority = require('../utils/parsePriority');

/**
 * Perform initial synchronization (max 500 emails, last 90 days)
 */
async function triggerFullSync(user) {
  if (user.isDemo) {
    return triggerDemoSync(user);
  }

  console.log(`[SYNC SERVICE] Beginning full Gmail sync for user: ${user.email}`);
  
  try {
    // 1. Fetch email listings from Gmail
    // Fetch last 90 days
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    let messages = [];
    let pageToken = null;
    let iterations = 0;
    
    // Cap at 500 emails to prevent hitting rate limits
    while (messages.length < 500 && iterations < 5) {
      const data = await listMessages(user, {
        sinceDate: ninetyDaysAgo,
        maxResults: 100,
        pageToken
      });
      
      if (data.messages && data.messages.length > 0) {
        messages = messages.concat(data.messages);
      }
      
      pageToken = data.nextPageToken;
      if (!pageToken) break;
      iterations++;
    }

    if (messages.length === 0) {
      console.log('[SYNC SERVICE] No emails found to sync.');
      return;
    }

    console.log(`[SYNC SERVICE] Fetched list of ${messages.length} email headers. Fetching details and classifying in batches...`);

    // 2. Fetch email details in small batches to not overload APIs
    const batchSize = 10;
    let toClassifyBatch = [];

    for (let i = 0; i < messages.length; i++) {
      try {
        const msgDetail = await getMessage(user, messages[i].id);
        if (msgDetail) {
          toClassifyBatch.push(msgDetail);
        }
      } catch (detailErr) {
        console.error(`[SYNC SERVICE] Error fetching details for message ${messages[i].id}:`, detailErr);
      }

      // Process batch of 10 or final leftovers
      if (toClassifyBatch.length === batchSize || (i === messages.length - 1 && toClassifyBatch.length > 0)) {
        await processAndSaveBatch(user, toClassifyBatch, false);
        toClassifyBatch = []; // Clear for next batch
      }
    }

    // Save latest historyId for future incremental syncing
    try {
      const { google } = require('googleapis');
      const { getOAuthClient } = require('./gmailService');
      const auth = getOAuthClient(user.gmailTokens);
      const gmail = google.gmail({ version: 'v1', auth });
      const profile = await gmail.users.getProfile({ userId: 'me' });
      user.historyId = profile.data.historyId;
      await user.save();
      console.log(`[SYNC SERVICE] Successfully stored historyId: ${user.historyId}`);
    } catch (profileErr) {
      console.error('[SYNC SERVICE] Could not fetch latest historyId:', profileErr);
    }

    console.log(`[SYNC SERVICE] Full historical sync complete for ${user.email}.`);

    // Emit a 'sync_complete' socket event to instantly refresh the dashboard
    if (global.io) {
      console.log(`[SYNC SERVICE] Emitting 'sync_complete' for User: ${user._id}`);
      global.io.to(user._id.toString()).emit('sync_complete', {
        email: user.email,
        totalSynced: messages.length
      });
    }

  } catch (err) {
    console.error(`[SYNC SERVICE] Critical error in triggerFullSync for ${user.email}:`, err);
    throw err;
  }
}

/**
 * Handle batches of 10: classify, write to DB, and emit to Socket
 */
async function processAndSaveBatch(user, msgDetails, isLive = false) {
  if (msgDetails.length === 0) return;

  try {
    // 1. Classify the batch
    const classifications = await classifyBatch(msgDetails);

    // 2. Map classification labels, parse priorities, and save
    const emailsToInsert = msgDetails.map(msg => {
      const cls = classifications.find(c => c.gmailId === msg.gmailId);
      const category = cls ? cls.category : 'Promotional';

      return {
        userId: user._id,
        gmailId: msg.gmailId,
        threadId: msg.threadId,
        from: msg.from,
        subject: msg.subject,
        snippet: msg.snippet,
        date: msg.date,
        category: category,
        isRead: msg.labels.includes('UNREAD') ? false : true,
        isImportant: msg.labels.includes('STARRED') || msg.labels.includes('IMPORTANT'),
        labels: msg.labels
      };
    });

    // Write to MongoDB
    for (const emailData of emailsToInsert) {
      try {
        const savedEmail = await Email.findOneAndUpdate(
          { userId: user._id, gmailId: emailData.gmailId },
          emailData,
          { upsert: true, new: true }
        );

        // Real-time notification if it's new and sync is live
        if (isLive && savedEmail.createdAt && (Date.now() - savedEmail.createdAt.getTime() < 10000)) {
          await emitNewEmailEvent(user._id, savedEmail);
        }
      } catch (dbErr) {
        // Skip duplicate errors gracefully
        if (dbErr.code !== 11000) {
          console.error('[SYNC SERVICE] Database write error:', dbErr);
        }
      }
    }

  } catch (err) {
    console.error('[SYNC SERVICE] Error processing and saving batch:', err);
  }
}

/**
 * Emit websocket updates and create notification log
 */
async function emitNewEmailEvent(userId, email) {
  try {
    // 1. Save Notification
    const notif = new Notification({
      userId: userId,
      subject: email.subject,
      from: email.from,
      category: email.category,
      isRead: false
    });
    await notif.save();

    // 2. Emit via Socket.io
    if (global.io) {
      console.log(`[SYNC SERVICE] Emitting 'new_email' and 'notification' for User: ${userId}`);
      
      // Emit to the user's private Socket room
      global.io.to(userId.toString()).emit('new_email', {
        _id: email._id,
        from: email.from,
        subject: email.subject,
        snippet: email.snippet,
        date: email.date,
        category: email.category,
        isRead: email.isRead,
        isImportant: email.isImportant
      });

      global.io.to(userId.toString()).emit('new_notification', {
        _id: notif._id,
        from: notif.from,
        subject: notif.subject,
        category: notif.category,
        isRead: notif.isRead,
        createdAt: notif.createdAt
      });
    }
  } catch (err) {
    console.error('[SYNC SERVICE] Error emitting Socket event:', err);
  }
}

/**
 * Perform incremental synchronization (delta updates using historyId)
 */
async function triggerIncrementalSync(user) {
  if (user.isDemo) {
    return triggerDemoIncrementalSync(user);
  }

  if (!user.historyId) {
    return triggerFullSync(user);
  }

  console.log(`[SYNC SERVICE] Beginning incremental sync for user: ${user.email} from historyId: ${user.historyId}`);

  try {
    const historyData = await listHistory(user, user.historyId);
    if (!historyData) {
      // Delta failed (historyId too old), run full sync
      return triggerFullSync(user);
    }

    if (!historyData.history || historyData.history.length === 0) {
      console.log('[SYNC SERVICE] No new history events found.');
      return;
    }

    // Collect all newly added message IDs
    const newMsgIds = new Set();
    historyData.history.forEach(hist => {
      if (hist.messagesAdded) {
        hist.messagesAdded.forEach(ma => {
          if (ma.message && ma.message.id) {
            newMsgIds.add(ma.message.id);
          }
        });
      }
    });

    if (newMsgIds.size === 0) {
      console.log('[SYNC SERVICE] No new messages added in history.');
      user.historyId = historyData.historyId;
      await user.save();
      return;
    }

    console.log(`[SYNC SERVICE] Found ${newMsgIds.size} new message IDs. Syncing and classifying...`);

    const toClassifyBatch = [];
    const msgIdsArray = Array.from(newMsgIds);

    for (let i = 0; i < msgIdsArray.length; i++) {
      try {
        const msgDetail = await getMessage(user, msgIdsArray[i]);
        if (msgDetail) {
          toClassifyBatch.push(msgDetail);
        }
      } catch (err) {
        console.error(`[SYNC SERVICE] Error fetching detail for delta message ${msgIdsArray[i]}:`, err);
      }

      if (toClassifyBatch.length === 10 || (i === msgIdsArray.length - 1 && toClassifyBatch.length > 0)) {
          await processAndSaveBatch(user, toClassifyBatch, true);
          toClassifyBatch.length = 0;
        }
    }

    // Save newest historyId
    user.historyId = historyData.historyId;
    await user.save();
    console.log(`[SYNC SERVICE] Incremental sync complete. New historyId: ${user.historyId}`);

  } catch (err) {
    console.error('[SYNC SERVICE] Error in triggerIncrementalSync:', err);
  }
}

/**
 * Seeding highly realistic initial emails for the Demo user
 */
async function triggerDemoSync(user) {
  console.log(`[SYNC SERVICE] Seeding Mock Emails for Demo User: ${user.email}`);

  // Clear any existing emails for this demo user to avoid duplicates
  await Email.deleteMany({ userId: user._id });
  await Notification.deleteMany({ userId: user._id });

  const now = new Date();
  
  const generatePastDate = (daysAgo, hoursAgo = 0, minsAgo = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(d.getHours() - hoursAgo);
    d.setMinutes(d.getMinutes() - minsAgo);
    return d;
  };

  const demoEmails = [
    {
      from: "Stanford Admissions <admissions@stanford.edu>",
      subject: "Congratulations on your Stanford University Admission! 🎉",
      snippet: "Dear Alex, we are thrilled to offer you admission to Stanford University Class of 2030! We were deeply impressed by your academic credentials and leadership. Please view your official enrollment package, housing guidelines, and offer letter by logging in to the student portal today.",
      date: generatePastDate(3, 2),
      category: "Offer Letters",
      isRead: true,
      isImportant: true,
      labels: ['STARRED', 'IMPORTANT']
    },
    {
      from: "Canvas Notifications <notifications@canvas.stanford.edu>",
      subject: "ACTION REQUIRED: CS106B Homework 3 Submission Deadline",
      snippet: "Hi Alex, this is a system alert from Canvas. The final submission deadline for CS106B Programming Abstractions Assignment 3: Priority Queues & Heap Sort is scheduled for tomorrow by midnight (11:59 PM PST). Late submissions incur a 20% penalty. Make sure to compile your code and submit early.",
      date: generatePastDate(1, 4),
      category: "Deadline",
      isRead: false,
      isImportant: true,
      labels: ['UNREAD', 'IMPORTANT']
    },
    {
      from: "HackerRank Challenges <assessments@hackerrank.com>",
      subject: "Google Engineering Summer Internship - Coding Assessment Invite",
      snippet: "Hello Alex, you have been invited by Google's recruiting team to complete the Online Technical Assessment on HackerRank. The exam contains 2 algorithmic coding tasks in your preferred language and must be completed in a single 90-minute session within 5 days.",
      date: generatePastDate(2, 5),
      category: "Assessments",
      isRead: false,
      isImportant: true,
      labels: ['UNREAD', 'IMPORTANT']
    },
    {
      from: "Stanford Registrar <registrar@stanford.edu>",
      subject: "Confirmation: Fall Quarter Registration and Course Selection",
      snippet: "Dear Alex, this email confirms your official course registration details for the Fall 2026 quarter. You have successfully enrolled in: CS106B, MATH51, PWR1, and ECON1. Please check your Student Portal to confirm your class schedule, find zoom orientation links, and complete your enrollment forms.",
      date: generatePastDate(0, 5),
      category: "Registration Links",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "GitHub Security <noreply@github.com>",
      subject: "Verify your Account: OTP Verification Code for GitHub Student Pack",
      snippet: "Welcome to GitHub Education! Secure login: here is your one-time passcode (OTP) to activate your Student Developer Pack benefits: 981240. Enter this code on the verification screen to unlock free access to Copilot, Canva, and premium development tools.",
      date: generatePastDate(0, 0, 15),
      category: "Login/Activate Account",
      isRead: false,
      isImportant: false,
      labels: ['UNREAD']
    },
    {
      from: "Stanford CS Club <club@cs.stanford.edu>",
      subject: "Join us for CS Social Night & Game Dev Showcase! 🍕🎮",
      snippet: "Hey programmers! We are hosting our weekly social gathering this Friday at 6:30 PM in the Gates Computer Science building lounge. Come hang out, eat free pizza, drink sodas, and play awesome multiplayer games built by our very own members. Bring your friends!",
      date: generatePastDate(0, 1),
      category: "Social",
      isRead: false,
      isImportant: false,
      labels: ['UNREAD']
    },
    {
      from: "Textbook Deals <deals@textbooks.com>",
      subject: "EXCLUSIVE: Save 40% on College Textbooks & Free E-Books",
      snippet: "Don't pay full price! Use promo code STUDENT40 at checkout to save up to 40% on rental and new textbooks for all Fall classes. Free e-book access for the first 14 days is included with every order. Shop popular titles today and save big!",
      date: generatePastDate(1, 8),
      category: "Promotional",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "Winner Alerts <no-reply@win-lottery-claims.info>",
      subject: "URGENT CLAIM: You have won $10,000 cash! Claim within 24 hours",
      snippet: "DEAR SELECTED BENEFICIARY, your email address has won the weekly internet grand prize of $10,000! Click here now to verify your bank details and credit cards for immediate transfer. No fee required. Complete the form within 24 hours to claim your reward.",
      date: generatePastDate(2, 10),
      category: "Spam",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "NVIDIA Careers <recruiting@nvidia.com>",
      subject: "Invitation to Interview: Software Engineer Intern Role",
      snippet: "Dear Alex, thank you for your application to NVIDIA! Our engineering team has reviewed your profile and is delighted to invite you for a 45-minute technical interview via Zoom. Please find the scheduling calendar details and offer brief inside.",
      date: generatePastDate(2, 1),
      category: "Offer Letters",
      isRead: true,
      isImportant: true,
      labels: ['STARRED', 'IMPORTANT']
    },
    {
      from: "LeetCode Premium <newsletter@leetcode.com>",
      subject: "Weekly coding practice: 5 Google Interview Questions to Solve",
      snippet: "Get interview ready! Here is your curated list of this week's highly-asked coding challenges in tech interviews. Check out 3 Medium array challenges and 2 Hard graph challenges, complete with full video tutorials and expert code reviews.",
      date: generatePastDate(0, 4),
      category: "Social",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "Stanford Financial Aid <finaid@stanford.edu>",
      subject: "Reminder: Financial Aid Documents and Scholarship Forms Due",
      snippet: "Dear student, this is a friendly reminder that your financial support and scholarship application documents must be fully uploaded to your student portal by next Friday. Failure to submit will result in delay of tuition disbursements.",
      date: generatePastDate(0, 6),
      category: "Deadline",
      isRead: false,
      isImportant: true,
      labels: ['UNREAD', 'IMPORTANT']
    },
    {
      from: "Codeforces <no-reply@codeforces.com>",
      subject: "Codeforces Round #982 (Div 2) Registration open",
      snippet: "Hi Alex, registration for Codeforces Round #982 is now officially open! Join thousands of competitive programmers this Sunday at 10:00 AM EST to solve 6 beautiful problem sets and boost your rating. Click to sign up now.",
      date: generatePastDate(0, 12),
      category: "Registration Links",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "Zoom Security <security@zoom.us>",
      subject: "Reset Password Link: Zoom Video Communications",
      snippet: "You requested a password reset for your Zoom account. Please click the following verification link to set a new password: www.zoom.us/reset-credentials/token_8923014. If you did not make this request, please disregard this email immediately.",
      date: generatePastDate(1, 1),
      category: "Login/Activate Account",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "Adobe Students <promo@adobe.com>",
      subject: "Creative Cloud Discount: Unlock 60% off Acrobat, Photoshop & Premiere",
      snippet: "Empower your creative studies! Activate your student discount code now to get Adobe Creative Cloud Suite for just $19.99/month (usually $54.99). Get premium desktop apps and 100GB of cloud backup. Offer ends this week.",
      date: generatePastDate(2, 23),
      category: "Promotional",
      isRead: true,
      isImportant: false,
      labels: []
    },
    {
      from: "Inheritance Claims Office <legal@international-funds-escrow.net>",
      subject: "Notification of unclaimed inheritance from distant relative",
      snippet: "Attention beneficiary, we are writing to inform you of an unclaimed $2.5 million cash fund left by your late uncle in Switzerland. Please contact our legal team immediately with your phone number and address to start processing the escrow release.",
      date: generatePastDate(3, 14),
      category: "Spam",
      isRead: true,
      isImportant: false,
      labels: []
    }
  ];

  // Insert mock emails to DB
  await Email.insertMany(demoEmails.map((e, index) => ({
    ...e,
    userId: user._id,
    gmailId: `mock_demo_${index}`,
    threadId: `mock_thread_${index}`
  })));

  console.log(`[SYNC SERVICE] Seeding finished. Inserted ${demoEmails.length} emails.`);
}

/**
 * Periodic simulator logic for Demo user
 * Triggered on backend setInterval to simulate real-time mail arrival.
 */
async function triggerDemoIncrementalSync(user) {
  console.log(`[SYNC SERVICE] Running Demo Incremental Sync (Simulating New Email) for: ${user.email}`);

  const mockTemplates = [
    {
      from: "Stanford Registrar <registrar@stanford.edu>",
      subject: "URGENT: Verify your Student ID Profile Registration Link",
      snippet: "Dear Alex, we detected that your student ID verification has not been completed. Please click here to register and verify your profile within 48 hours to avoid course registration cancellations.",
      category: "Registration Links"
    },
    {
      from: "OpenAI Careers <careers@openai.com>",
      subject: "Congratulations! OpenAI Summer Research Internship Offer",
      snippet: "Dear Alex, following your final round interview, we are delighted to offer you the position of AI Research Intern for Summer 2026. Enclosed are your offer details, housing stipends, and signing instructions. Welcome to OpenAI!",
      category: "Offer Letters"
    },
    {
      from: "CS106B Staff <grading@cs.stanford.edu>",
      subject: "CS106B Midterm Exam Grades released on Gradescope",
      snippet: "Hello students, the grades for the CS106B Midterm Exam have been fully published on Gradescope. The average score was 82.4%. Regrade requests are open on Canvas for the next 72 hours. Check your scorecard.",
      category: "Assessments"
    },
    {
      from: "University Billing <tuition@stanford.edu>",
      subject: "ACTION REQUIRED: Fall 2026 Tuition Fee Payment Deadline",
      snippet: "Important Billing Alert: Your student statement for Fall 2026 is ready. Tuition fees are due by June 1, 2026 at midnight. Please submit payments via your student portal. Late fees of $150 apply to overdue accounts.",
      category: "Deadline"
    },
    {
      from: "Slack Security <security@slack.com>",
      subject: "Confirm login: Two-Factor Authentication OTP code",
      snippet: "You are attempting to log into Stanford Slack from a new device. Enter the following 6-digit confirmation code: 550219. This code is active for 5 minutes. Do not share it with anyone.",
      category: "Login/Activate Account"
    },
    {
      from: "Internship Networking <network@linkedin.com>",
      subject: "John Doe sent you a message: Let's connect on LinkedIn!",
      snippet: "Hi Alex, John Doe (Software Engineer at Meta) noticed your profile and wants to connect! Check your inbox to reply to John and expand your professional engineering network.",
      category: "Social"
    },
    {
      from: "Target Deals <offers@target.com>",
      subject: "College Essentials: 20% off Dorm Decor, Bedding and Desk Lamps",
      snippet: "Get ready for move-in day! Save 20% on all dorm essentials: bed sheets, organizers, desk lamps, and mini-fridges. Use target code BACKTOSCHOOL at checkout. Free shipping on orders over $35.",
      category: "Promotional"
    },
    {
      from: "Super Slots Grand Prize <prizes@online-luck-slots.ru>",
      subject: "Alert: Free spins inside! Win $5,000 cash prizes now",
      snippet: "Congratulations luck winner! Your profile was chosen to receive 100 free spins on our online jackpot slots. No deposit required. Win real cash prizes up to $5,000 and withdraw immediately.",
      category: "Spam"
    }
  ];

  // Pick one random email template
  const template = mockTemplates[Math.floor(Math.random() * mockTemplates.length)];

  const emailData = {
    userId: user._id,
    gmailId: `mock_${Date.now()}`,
    threadId: `thread_${Date.now()}`,
    from: template.from,
    subject: template.subject,
    snippet: template.snippet,
    date: new Date(),
    category: template.category,
    isRead: false,
    isImportant: Math.random() > 0.5,
    labels: ['UNREAD']
  };

  const savedEmail = new Email(emailData);
  await savedEmail.save();

  // Trigger WebSocket and notification save
  await emitNewEmailEvent(user._id, savedEmail);
  console.log(`[SYNC SERVICE] Mock email injected: "${savedEmail.subject}" under Category: ${savedEmail.category}`);
}

module.exports = {
  triggerFullSync,
  triggerIncrementalSync,
  triggerDemoSync,
  triggerDemoIncrementalSync
};
