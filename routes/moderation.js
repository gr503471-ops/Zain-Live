const express = require('express');
const ModerationAction = require('../models/ModerationAction');
const Stream = require('../models/Stream');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Check if user has moderation power
const checkModPower = async (userId, streamId) => {
  const user = await User.findById(userId);
  if (!user.isModerator()) {
    return false;
  }
  
  const stream = await Stream.findById(streamId);
  return stream.streamer.toString() === userId || stream.moderators.includes(userId);
};

// Kick User from Mic
router.post('/kick-from-mic', authenticateToken, async (req, res) => {
  try {
    const { streamId, targetUserId, reason, duration } = req.body;
    
    if (!streamId || !targetUserId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Verify mod power
    const hasPower = await checkModPower(req.user.id, streamId);
    if (!hasPower) {
      return res.status(403).json({ error: 'Insufficient moderation power' });
    }
    
    // Create moderation action
    let expiresAt = null;
    if (duration) {
      expiresAt = new Date();
      expiresAt.setTime(expiresAt.getTime() + duration);
    }
    
    const action = new ModerationAction({
      stream: streamId,
      moderator: req.user.id,
      actionType: 'kick-from-mic',
      targetUser: targetUserId,
      reason,
      duration,
      expiresAt,
      isActive: true,
      severity: 2
    });
    
    await action.save();
    
    // Update stream's allowed mic users
    const stream = await Stream.findById(streamId);
    stream.allowedMicUsers = stream.allowedMicUsers.filter(
      u => u.userId.toString() !== targetUserId
    );
    await stream.save();
    
    res.json({
      message: 'User kicked from mic',
      action: action.toObject()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ban User from Stream
router.post('/ban-user', authenticateToken, async (req, res) => {
  try {
    const { streamId, targetUserId, reason, duration } = req.body;
    
    const hasPower = await checkModPower(req.user.id, streamId);
    if (!hasPower) {
      return res.status(403).json({ error: 'Insufficient moderation power' });
    }
    
    let expiresAt = null;
    if (duration) {
      expiresAt = new Date();
      expiresAt.setTime(expiresAt.getTime() + duration);
    }
    
    const action = new ModerationAction({
      stream: streamId,
      moderator: req.user.id,
      actionType: 'ban-user',
      targetUser: targetUserId,
      reason,
      duration,
      expiresAt,
      isActive: true,
      severity: 4
    });
    
    await action.save();
    
    const stream = await Stream.findById(streamId);
    stream.bannedUsers.push(targetUserId);
    await stream.save();
    
    res.json({
      message: 'User banned from stream',
      action: action.toObject()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Moderation History
router.get('/history/:streamId', authenticateToken, async (req, res) => {
  try {
    const actions = await ModerationAction.find({
      stream: req.params.streamId
    })
      .populate('moderator', 'displayName')
      .populate('targetUser', 'displayName')
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({ actions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
