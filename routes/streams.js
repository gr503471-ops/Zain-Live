const express = require('express');
const crypto = require('crypto');
const Stream = require('../models/Stream');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create Stream
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    const streamKey = crypto.randomBytes(16).toString('hex');
    
    const stream = new Stream({
      streamer: req.user.id,
      title,
      description,
      category,
      streamKey,
      rtmpUrl: `rtmp://your-server.com/live/${streamKey}`
    });
    
    await stream.save();
    
    // Update user stats
    await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { 'statistics.totalStreams': 1 } }
    );
    
    res.status(201).json({
      message: 'Stream created',
      stream: stream.toObject(),
      streamKey
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Live Streams
router.get('/live', async (req, res) => {
  try {
    const streams = await Stream.find({ status: 'live' })
      .populate('streamer', 'displayName profileImage premium')
      .sort({ currentViewers: -1 })
      .limit(50);
    
    res.json({ streams });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Stream Details
router.get('/:streamId', async (req, res) => {
  try {
    const stream = await Stream.findById(req.params.streamId)
      .populate('streamer', 'displayName profileImage premium statistics')
      .populate('moderators', 'displayName');
    
    if (!stream) {
      return res.status(404).json({ error: 'Stream not found' });
    }
    
    res.json({ stream });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Stream Status
router.patch('/:streamId/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['idle', 'live', 'ended'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const stream = await Stream.findById(req.params.streamId);
    
    if (stream.streamer.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    stream.status = status;
    if (status === 'live' && !stream.startTime) {
      stream.startTime = new Date();
    }
    if (status === 'ended' && !stream.endTime) {
      stream.endTime = new Date();
      stream.duration = stream.endTime - stream.startTime;
    }
    
    await stream.save();
    
    res.json({ message: 'Stream status updated', stream });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
