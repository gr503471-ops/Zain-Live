import { Server as SocketIOServer, Socket } from 'socket.io';
import { VIPTierType, VIP_TIER_CONFIGS } from '../models/VIPTier';
import { UserService } from '../services/UserService';

/**
 * SVIPEventHandler - WebSocket event handling for real-time SVIP features
 */
export class SVIPEventHandler {
  private io: SocketIOServer;
  private userService: UserService;

  constructor(io: SocketIOServer, userService: UserService) {
    this.io = io;
    this.userService = userService;
  }

  /**
   * Register SVIP event handlers
   */
  registerHandlers(socket: Socket): void {
    socket.on('user-enter-room', (data) => this.handleUserEnterRoom(socket, data));
    socket.on('send-message', (data) => this.handleSendMessage(socket, data));
    socket.on('send-gift', (data) => this.handleSendGift(socket, data));
  }

  /**
   * Handle user entering room - trigger SVIP animation if applicable
   */
  private async handleUserEnterRoom(
    socket: Socket,
    data: { userId: string; roomId: string; userName: string }
  ): Promise<void> {
    const vipStatus = await this.userService.getVIPStatus(data.userId);

    if (vipStatus && vipStatus.tier === VIPTierType.SVIP) {
      const tierConfig = VIP_TIER_CONFIGS[VIPTierType.SVIP];

      // Broadcast SVIP entry animation to all users in the room
      this.io.to(data.roomId).emit('svip-entry-animation', {
        userId: data.userId,
        userName: data.userName,
        animationType: tierConfig.entryEffect.type,
        duration: tierConfig.entryEffect.duration,
        timestamp: new Date()
      });
    }

    // Add user to room tracking
    await this.userService.addUserToRoom(data.userId, data.roomId);

    // Broadcast user join event
    this.io.to(data.roomId).emit('user-joined', {
      userId: data.userId,
      userName: data.userName,
      vipTier: vipStatus?.tier || VIPTierType.STANDARD
    });
  }

  /**
   * Handle message sending with VIP priority
   */
  private async handleSendMessage(
    socket: Socket,
    data: { userId: string; roomId: string; message: string }
  ): Promise<void> {
    const vipStatus = await this.userService.getVIPStatus(data.userId);
    const tierConfig = vipStatus
      ? VIP_TIER_CONFIGS[vipStatus.tier]
      : VIP_TIER_CONFIGS[VIPTierType.STANDARD];

    const messageEvent = {
      messageId: `msg_${Date.now()}_${data.userId}`,
      userId: data.userId,
      roomId: data.roomId,
      message: data.message,
      vipTier: vipStatus?.tier || VIPTierType.STANDARD,
      timestamp: new Date(),
      priority: tierConfig.weight
    };

    // Broadcast to room
    this.io.to(data.roomId).emit('message-received', messageEvent);
  }

  /**
   * Handle gift sending with animation and priority
   */
  private async handleSendGift(
    socket: Socket,
    data: {
      userId: string;
      roomId: string;
      giftId: string;
      giftValue: number;
      receiverId?: string;
    }
  ): Promise<void> {
    const vipStatus = await this.userService.getVIPStatus(data.userId);
    const tierConfig = vipStatus
      ? VIP_TIER_CONFIGS[vipStatus.tier]
      : VIP_TIER_CONFIGS[VIPTierType.STANDARD];

    const weightedValue = data.giftValue * tierConfig.weight;

    const giftEvent = {
      giftId: `gift_${Date.now()}_${data.userId}`,
      userId: data.userId,
      roomId: data.roomId,
      giftType: data.giftId,
      value: data.giftValue,
      weightedValue,
      vipTier: vipStatus?.tier || VIPTierType.STANDARD,
      timestamp: new Date(),
      priority: tierConfig.weight,
      triggerAnimation: vipStatus?.tier === VIPTierType.SVIP
    };

    // For SVIP gifts, trigger full-screen animation
    if (vipStatus?.tier === VIPTierType.SVIP) {
      this.io.to(data.roomId).emit('gift-animation-trigger', {
        ...giftEvent,
        animationType: 'premium-rocket', // Or customize based on gift type
        duration: 3000
      });
    } else {
      // Standard gift animation
      this.io.to(data.roomId).emit('gift-animation-trigger', giftEvent);
    }

    // Broadcast gift event
    this.io.to(data.roomId).emit('gift-received', giftEvent);
  }
}
