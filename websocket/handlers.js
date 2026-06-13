const Stream = require('../models/Stream');
const User = require('../models/User');
const GiftTransaction = require('../models/GiftTransaction');
const ModerationAction = require('../models/ModerationAction');

const setupSocketHandlers = (io, redisClient) => {
  const activeRooms = {}; // Track rooms with viewer data
  
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    
    // Join Stream Room
    socket.on('join-stream', async (data) => {
      try {
        const { streamId, userId } = data;
        socket.join(`stream-${streamId}`);
        
        // Update viewer count
        if (!activeRooms[streamId]) {
          activeRooms[streamId] = new Set();
        }
        activeRooms[streamId].add(userId);
        
        await Stream.findByIdAndUpdate(
          streamId,
          {
            currentViewers: activeRooms[streamId].size,
            $addToSet: { 'viewers.userId': userId }
          }
        );
        
        // Notify room
        io.to(`stream-${streamId}`).emit('viewer-joined', {
          currentViewers: activeRooms[streamId].size,
          userId
        });
      } catch (error) {
        console.error('Error joining stream:', error);
      }
    });
    
    // Leave Stream Room
    socket.on('leave-stream', async (data) => {
      try {
        const { streamId, userId } = data;
        socket.leave(`stream-${streamId}`);
        
        if (activeRooms[streamId]) {
          activeRooms[streamId].delete(userId);
        }
        
        const currentViewers = activeRooms[streamId]?.size || 0;
        
        await Stream.findByIdAndUpdate(
          streamId,
          { currentViewers }
        );
        
        io.to(`stream-${streamId}`).emit('viewer-left', {
          currentViewers,
          userId
        });
      } catch (error) {
        console.error('Error leaving stream:', error);
      }
    });
    
    // Send Gift - Trigger Animation
    socket.on('send-gift', async (data) => {
      try {
        const { streamId, transactionId, giftData } = data;
        
        // Mark animation as triggered
        await GiftTransaction.findByIdAndUpdate(
          transactionId,
          { animationTriggered: true }
        );
        
        // Broadcast to all viewers in room
        const viewers = activeRooms[streamId]?.size || 0;
        
        io.to(`stream-${streamId}`).emit('gift-animation', {
          ...giftData,
          transactionId,
          timestamp: new Date(),
          viewersNotified: viewers,
          animationType: giftData.animation
        });
        
        // Update viewer notification count
        await GiftTransaction.findByIdAndUpdate(
          transactionId,
          { viewersNotified: viewers }
        );
      } catch (error) {
        console.error('Error sending gift:', error);
      }
    });
    
    // Stream Chat Message
    socket.on('chat-message', (data) => {
      try {
        const { streamId, userId, displayName, message, isPremium } = data;
        
        // Broadcast to all in room
        io.to(`stream-${streamId}`).emit('new-message', {
          userId,
          displayName,
          message,
          isPremium,
          timestamp: new Date(),
          socketId: socket.id
        });
      } catch (error) {
        console.error('Error sending chat message:', error);
      }
    });
    
    // Kick from Mic
    socket.on('kick-from-mic', async (data) => {
      try {
        const { streamId, targetUserId, moderatorId } = data;
        
        // Verify moderator has power (done on server-side in API)
        io.to(`stream-${streamId}`).emit('user-kicked-from-mic', {
          targetUserId,
          moderatorId,
          timestamp: new Date()
        });
      } catch (error) {
        console.error('Error kicking from mic:', error);
      }
    });
    
    // User Mic Status
    socket.on('mic-status-changed', (data) => {
      try {
        const { streamId, userId, isActive } = data;
        
        io.to(`stream-${streamId}`).emit('mic-status-update', {
          userId,
          isActive,
          timestamp: new Date()
        });
      } catch (error) {
        console.error('Error updating mic status:', error);
      }
    });
    
    // User Camera Status
    socket.on('camera-status-changed', (data) => {
      try {
        const { streamId, userId, isActive } = data;
        
        io.to(`stream-${streamId}`).emit('camera-status-update', {
          userId,
          isActive,
          timestamp: new Date()
        });
      } catch (error) {
        console.error('Error updating camera status:', error);
      }
    });
    
    // VIP User Enters Room
    socket.on('vip-user-entered', async (data) => {
      try {
        const { streamId, userId } = data;
        const user = await User.findById(userId);
        
        if (user.isVIP()) {
          io.to(`stream-${streamId}`).emit('vip-entrance', {
            userId,
            displayName: user.displayName,
            vipLevel: user.premium.level,
            profileImage: user.profileImage,
            timestamp: new Date(),
            effectType: `vip-level-${user.premium.level}`
          });
        }
      } catch (error) {
        console.error('Error processing VIP entrance:', error);
      }
    });
    
    // Disconnect
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};

module.exports = { setupSocketHandlers };
