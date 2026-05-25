/**
 * Parses a potential deadline date and priority from email subjects and snippets.
 * @param {string} subject - Email subject
 * @param {string} snippet - Email snippet
 * @returns {object} { deadlineDate: Date | null, priority: 'High' | 'Medium' | 'Low' }
 */
function parsePriority(subject = '', snippet = '') {
  const text = `${subject} ${snippet}`.toLowerCase();
  
  let priority = 'Low';
  let deadlineDate = null;

  // 1. Try to extract a date
  // Regex to match things like "due may 25", "due on 25/05", "deadline: may 28", "by june 15, 2026", "by 2026-06-12"
  const dateRegexes = [
    /due\s*(?:on|by)?\s*([a-zA-Z]+ \d{1,2}(?:\s*,\s*\d{4})?)/i,
    /deadline\s*(?:is|on|by)?\s*([a-zA-Z]+ \d{1,2}(?:\s*,\s*\d{4})?)/i,
    /by\s*([a-zA-Z]+ \d{1,2}(?:\s*,\s*\d{4})?)/i,
    /due\s*(?:on|by)?\s*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i,
    /deadline\s*(?:is|on|by)?\s*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i
  ];

  for (const regex of dateRegexes) {
    const match = text.match(regex);
    if (match && match[1]) {
      const parsed = Date.parse(match[1]);
      if (!isNaN(parsed)) {
        deadlineDate = new Date(parsed);
        break;
      }
    }
  }

  // Fallback: If no date parsed, check if it's tomorrow/tonight
  if (!deadlineDate) {
    if (text.includes('due tomorrow') || text.includes('by tomorrow')) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      deadlineDate = tomorrow;
    } else if (text.includes('due tonight') || text.includes('by tonight') || text.includes('due by midnight')) {
      deadlineDate = new Date();
    }
  }

  // 2. Assess priority based on keywords and date proximity
  const urgentKeywords = ['urgent', 'action required', 'immediate', 'asap', 'final warning', 'important notice', 'suspended', 'fail', 'exam', 'quiz', 'test', 'midterm', 'final exam'];
  const mediumKeywords = ['assignment', 'homework', 'project', 'submission', 'task', 'review', 'verify', 'register'];

  const hasUrgent = urgentKeywords.some(kw => text.includes(kw));
  const hasMedium = mediumKeywords.some(kw => text.includes(kw));

  if (deadlineDate) {
    const diffTime = deadlineDate - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 2 || hasUrgent) {
      priority = 'High';
    } else if (diffDays <= 7 || hasMedium) {
      priority = 'Medium';
    } else {
      priority = 'Low';
    }
  } else {
    // Keyword fallback if no date found
    if (hasUrgent) {
      priority = 'High';
    } else if (hasMedium) {
      priority = 'Medium';
    } else {
      priority = 'Low';
    }
  }

  return {
    deadlineDate,
    priority
  };
}

module.exports = parsePriority;
