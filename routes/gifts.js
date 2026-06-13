const express = require('express');
const Gift = require('../models/Gift');
const GiftTransaction = require('../models/GiftTransaction');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get All Available Gifts
router.get('/', async (req, res) => {
  try {
    const gifts = await Gift.find({ isActive: true }).sort({ rarity: 1, price: 1 });
    res.json({ gifts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send Gift
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { giftId, recipientId, streamId, quantity = 1, message } = req.body;
    
    if (!giftId || !recipientId || !streamId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Validate gift exists
    const gift = await Gift.findById(giftId);
    if (!gift) {
      return res.status(404).json({ error: 'Gift not found' });
    }
    
    // Check sender has enough coins
    const sender = await User.findById(req.user.id);
    const totalCost = gift.price * quantity;
    
    if (sender.statistics.giftCoins < totalCost) {
      return res.status(400).json({ error: 'Insufficient coins' });
    }
    
    // Deduct coins from sender
    sender.statistics.giftCoins -= totalCost;
    sender.statistics.totalGiftsSent += quantity;
    await sender.save();
    
    // Add coins to recipient
    const recipient = await User.findById(recipientId);
    recipient.statistics.giftCoins += totalCost;
    recipient.statistics.totalGiftsReceived += quantity;
    await recipient.save();
    
    // Create transaction
    const transaction = new GiftTransaction({
      sender: req.user.id,
      recipient: recipientId,
      gift: giftId,
      stream: streamId,
      quantity,
      totalAmount: totalCost,
      message,
      status: 'completed',
      animationTriggered: false
    });
    
    await transaction.save();
    
    res.json({
      message: 'Gift sent successfully',
      transaction: transaction.toObject(),
      animationData: {
        giftId,
        giftName: gift.name,
        animation: gift.animation,
        animationDuration: gift.animationDuration,
        particleCount: gift.particleCount,
        senderName: sender.displayName,
        quantity
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Gift History
router.get('/history/:streamId', async (req, res) => {
  try {
    const transactions = await GiftTransaction.find({
      stream: req.params.streamId
    })
      .populate('sender', 'displayName profileImage premium')
      .populate('gift', 'name icon animation')
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
