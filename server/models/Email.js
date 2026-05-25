const mongoose = require('mongoose');

const EmailSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  gmailId: {
    type: String,
    sparse: true
  },
  threadId: {
    type: String
  },
  from: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    default: ''
  },
  snippet: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: true
  },
  category: {
    type: String,
    enum: [
      'Registration Links',
      'Offer Letters',
      'Assessments',
      'Deadline',
      'Login/Activate Account',
      'Promotional',
      'Social',
      'Spam'
    ],
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isImportant: {
    type: Boolean,
    default: false
  },
  labels: [{
    type: String
  }]
}, {
  timestamps: true
});

// Compound index to ensure uniqueness of gmailId per user
EmailSchema.index({ userId: 1, gmailId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Email', EmailSchema);
