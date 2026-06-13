const mongoose = require('mongoose');

const streamSchema = new mongoose.Schema({
  streamer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  category: {
    type: String,
    enum: ['gaming', 'music', 'chat', 'creative', 'other'],
    default: 'chat'
  },
  streamKey: {
    type: String,
    unique: true,
    required: true
  },
  rtmpUrl: String,
  status: {
    type: String,
    enum: ['idle', 'live', 'ended'],
    default: 'idle'
  },
  // Viewers & Engagement
  currentViewers: {
    type: Number,
    default: 0
  },
  peakViewers: {
    type: Number,
    default: 0
  },
  totalViewers: {
    type: Number,
    default: 0
  },
  viewers: [{
    userId: mongoose.Schema.Types.ObjectId,
    joinedAt: Date,
    duration: Number
  }],
  // Moderation Settings
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  bannedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isMicMuted: {
    type: Boolean,
    default: false
  },
  allowedMicUsers: [{
    userId: mongoose.Schema.Types.ObjectId,
    addedAt: Date
  }],
  // Gifting & Revenue
  totalGiftsReceived: {
    type: Number,
    default: 0
  },
  giftBreakdown: [{
    giftId: mongoose.Schema.Types.ObjectId,
    count: Number,
    totalValue: Number
  }],
  // Metadata
  thumbnail: String,
  startTime: Date,
  endTime: Date,
  duration: Number,
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Stream', streamSchema);
