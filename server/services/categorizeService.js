const { Anthropic } = require('@anthropic-ai/sdk');

/**
 * Heuristic fallback classifier when Anthropic API Key is missing.
 */
function classifyHeuristics(email) {
  const subject = (email.subject || '').toLowerCase();
  const snippet = (email.snippet || '').toLowerCase();
  const from = (email.from || '').toLowerCase();
  const text = `${subject} ${snippet} ${from}`;

  // 1. Offer Letters
  if (
    text.includes('offer') ||
    text.includes('admission') ||
    text.includes('congratulations') ||
    text.includes('accepted') ||
    text.includes('enrollment') ||
    text.includes('scholarship')
  ) {
    return 'Offer Letters';
  }

  // 2. Assessments
  if (
    text.includes('quiz') ||
    text.includes('test') ||
    text.includes('exam') ||
    text.includes('midterm') ||
    text.includes('hackerrank') ||
    text.includes('codesignal') ||
    text.includes('assessment') ||
    text.includes('gradescope') ||
    text.includes('canvas')
  ) {
    return 'Assessments';
  }

  // 3. Deadline
  if (
    text.includes('deadline') ||
    text.includes('due') ||
    text.includes('by midnight') ||
    text.includes('action required') ||
    text.includes('submit') ||
    text.includes('overdue')
  ) {
    return 'Deadline';
  }

  // 4. Registration Links
  if (
    text.includes('register') ||
    text.includes('registration') ||
    text.includes('zoom link') ||
    text.includes('rsvp') ||
    text.includes('sign up') ||
    text.includes('orientation') ||
    text.includes('webinar')
  ) {
    return 'Registration Links';
  }

  // 5. Login/Activate Account
  if (
    text.includes('activate') ||
    text.includes('password') ||
    text.includes('reset') ||
    text.includes('verification') ||
    text.includes('verify') ||
    text.includes('login') ||
    text.includes('otp') ||
    text.includes('mfa') ||
    text.includes('credentials')
  ) {
    return 'Login/Activate Account';
  }

  // 6. Spam
  if (
    text.includes('free cash') ||
    text.includes('crypto') ||
    text.includes('bitcoin') ||
    text.includes('lottery') ||
    text.includes('winner') ||
    text.includes('casino') ||
    text.includes('unsubscribed') ||
    text.includes('viagra') ||
    text.includes('investment')
  ) {
    return 'Spam';
  }

  // 7. Promotional
  if (
    text.includes('discount') ||
    text.includes('coupon') ||
    text.includes('sale') ||
    text.includes('buy now') ||
    text.includes('promo') ||
    text.includes('shop') ||
    text.includes('deal') ||
    text.includes('newsletter')
  ) {
    return 'Promotional';
  }

  // 8. Social (Default for other friendly messages)
  if (
    text.includes('club') ||
    text.includes('meetup') ||
    text.includes('event') ||
    text.includes('discord') ||
    text.includes('linkedin') ||
    text.includes('facebook') ||
    text.includes('join') ||
    text.includes('party')
  ) {
    return 'Social';
  }

  // Default fallback if absolutely nothing matches
  return 'Promotional';
}

/**
 * Classifies a batch of up to 10 emails.
 * @param {Array} emails - Array of objects { gmailId, subject, from, snippet }
 * @returns {Promise<Array>} Array of objects { gmailId, category }
 */
async function classifyBatch(emails) {
  if (!emails || emails.length === 0) return [];

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const isMock = !apiKey || apiKey === 'your_anthropic_key';

  if (isMock) {
    // Return heuristic classification
    console.log(`[CATEGORIZATION SERVICE] Using Heuristic Classifier (Demo Mode) for ${emails.length} emails.`);
    return emails.map(email => ({
      gmailId: email.gmailId,
      category: classifyHeuristics(email)
    }));
  }

  try {
    console.log(`[CATEGORIZATION SERVICE] Querying Claude AI (claude-3-5-sonnet-20241022) for batch of ${emails.length} emails.`);
    const anthropic = new Anthropic({ apiKey });

    // Pack emails for Claude
    const promptEmails = emails.map((e, index) => ({
      index,
      gmailId: e.gmailId,
      from: e.from,
      subject: e.subject,
      snippet: e.snippet
    }));

    const systemPrompt = `You are an email classifier for students. Classify each email into exactly one of: 
- Registration Links
- Offer Letters
- Assessments
- Deadline
- Login/Activate Account
- Promotional
- Social
- Spam

Return ONLY a valid JSON array of objects containing the index and the assigned category.
Format: [{"index": 0, "category": "Deadline"}, ...]
Do not include any wrapping markdown tags, backticks or explanation text. Only raw JSON.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: JSON.stringify(promptEmails)
        }
      ]
    });

    let rawText = response.content[0].text.trim();
    // Strip markdown code block wrapper if present
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```(?:json)?\n/, '').replace(/\n```$/, '');
    }

    const classifications = JSON.parse(rawText);
    
    // Map categories back using indices
    return emails.map((email, idx) => {
      const match = classifications.find(c => c.index === idx);
      return {
        gmailId: email.gmailId,
        category: match ? match.category : 'Promotional'
      };
    });

  } catch (err) {
    console.error('[CATEGORIZATION SERVICE] Claude classification error, falling back to heuristics:', err);
    return emails.map(email => ({
      gmailId: email.gmailId,
      category: classifyHeuristics(email)
    }));
  }
}

module.exports = {
  classifyBatch,
  classifyHeuristics
};
