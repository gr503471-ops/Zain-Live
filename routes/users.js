const express = require('express');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get User Profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select(
      'displayName profileImage bio gender premium statistics moderationPower isActive'
    );
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update User Profile
router.put('/:userId', authenticateToken, async (req, res) => {
  try {
    if (req.user.id !== req.params.userId && req.user.moderationPower < 2) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const { displayName, bio, profileImage } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        displayName: displayName || undefined,
        bio: bio !== undefined ? bio : undefined,
        profileImage: profileImage || undefined
      },
      { new: true, runValidators: true }
    );
    
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upgrade to VIP
router.post('/:userId/upgrade-vip', authenticateToken, async (req, res) => {
  try {
    const { level, days } = req.body;
    
    if (!level || !days) {
      return res.status(400).json({ error: 'Level and days required' });
    }
    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        'premium.isVIP': true,
        'premium.level': level,
        'premium.expiresAt': expiresAt,
        'premium.premiumFeatures': {
          customAnimations: true,
          premiumBadge: true,
          exclusiveGifts: true
        }
      },
      { new: true }
    );
    
    res.json({ message: 'VIP status upgraded', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get User Statistics
router.get('/:userId/statistics', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('statistics');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ statistics: user.statistics });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
