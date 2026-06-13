const mongoose = require('mongoose');

const giftSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  icon: {
    type: String,
    required: true
  },
  animation: {
    type: String,
    enum: ['rocket', 'fireworks', 'hearts', 'stars', 'crown', 'diamonds', 'rose', 'thunder'],
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 1
  },
  rarity: {
    type: String,
    enum: ['common', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  requiredVIPLevel: {
    type: Number,
    default: 0
  },
  animationDuration: {
    type: Number,
    default: 3000
  },
  particleCount: {
    type: Number,
    default: 100
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Gift', giftSchema);
