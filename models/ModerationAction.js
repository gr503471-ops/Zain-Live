const mongoose = require('mongoose');

const moderationActionSchema = new mongoose.Schema({
  stream: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stream',
    required: true
  },
  moderator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  actionType: {
    type: String,
    enum: ['kick-from-mic', 'ban-user', 'mute-user', 'warn-user', 'timeout'],
    required: true
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reason: {
    type: String,
    maxlength: 500
  },
  duration: {
    type: Number, // in milliseconds
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: Date,
  severity: {
    type: Number,
    enum: [1, 2, 3, 4, 5],
    default: 1 // 1 = low, 5 = high
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('ModerationAction', moderationActionSchema);
