const express = require('express');
const User = require('../models/User');
const { triggerIncrementalSync } = require('../services/syncService');

const router = express.Router();

/**
 * @route   POST /api/webhook/gmail
 * @desc    Google Cloud Pub/Sub Push Webhook receiver for real-time Gmail changes
 */
router.post('/gmail', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || !message.data) {
      console.warn('[WEBHOOK] Received invalid Pub/Sub payload structure.');
      return res.status(400).send('Invalid Pub/Sub Payload');
    }

    // 1. Decode base64 payload data
    const decodedString = Buffer.from(message.data, 'base64').toString('utf-8');
    const data = JSON.parse(decodedString);
    
    const { emailAddress, historyId } = data;
    
    if (!emailAddress) {
      console.warn('[WEBHOOK] Decoded payload missing emailAddress.');
      return res.status(400).send('Missing emailAddress');
    }

    console.log(`[WEBHOOK] Push notified! Email: ${emailAddress}, Gmail HistoryId: ${historyId}`);

    // 2. Lookup user and trigger incremental synchronization
    const user = await User.findOne({ email: emailAddress });
    if (!user) {
      console.warn(`[WEBHOOK] No registered user found for email: ${emailAddress}`);
      return res.status(200).send('User not found but webhook acknowledged'); // Acknowledge to prevent retries
    }

    // Process incremental updates (asynchronous to return quickly to Pub/Sub)
    triggerIncrementalSync(user).catch(err => {
      console.error(`[WEBHOOK] Error in sync process for user ${emailAddress}:`, err);
    });

    res.status(200).send('Webhook Processed Successfully');

  } catch (err) {
    console.error('[WEBHOOK ERROR]', err);
    res.status(500).send('Internal Webhook Error');
  }
});
module.exports = router;