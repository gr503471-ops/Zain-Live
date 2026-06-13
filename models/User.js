const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  displayName: {
    type: String,
    required: true
  },
  profileImage: {
    type: String,
    default: null
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say'],
    required: false
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  // Premium/VIP Status
  premium: {
    isVIP: {
      type: Boolean,
      default: false
    },
    level: {
      type: Number,
      enum: [0, 1, 2, 3, 4, 5],
      default: 0 // 0 = regular, 1-5 = VIP levels
    },
    expiresAt: Date,
    premiumFeatures: {
      customAnimations: Boolean,
      premiumBadge: Boolean,
      exclusiveGifts: Boolean
    }
  },
  // Moderation Power Levels
  moderationPower: {
    type: Number,
    enum: [0, 1, 2, 3],
    default: 0 // 0 = user, 1 = moderator, 2 = admin, 3 = super-admin
  },
  // Statistics
  statistics: {
    totalFollowers: {
      type: Number,
      default: 0
    },
    totalFollowing: {
      type: Number,
      default: 0
    },
    totalStreams: {
      type: Number,
      default: 0
    },
    totalGiftsReceived: {
      type: Number,
      default: 0
    },
    totalGiftsSent: {
      type: Number,
      default: 0
    },
    giftCoins: {
      type: Number,
      default: 0
    }
  },
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isBanned: {
    type: Boolean,
    default: false
  },
  bannedReason: String,
  lastActiveAt: {
    type: Date,
    default: Date.now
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

// Middleware to hash password if changed
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
      next(error);
    }
  }
  next();
});

// Method to compare passwords
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to check if user is VIP
userSchema.methods.isVIP = function() {
  return this.premium.isVIP && (!this.premium.expiresAt || this.premium.expiresAt > new Date());
};

// Method to check moderation power
userSchema.methods.isModerator = function() {
  return this.moderationPower >= 1;
};

userSchema.methods.isAdmin = function() {
  return this.moderationPower >= 2;
};

module.exports = mongoose.model('User', userSchema);
