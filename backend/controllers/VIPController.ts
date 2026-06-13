import { Request, Response } from 'express';
import { VIPTierType, VIP_TIER_CONFIGS, UserVIPStatus } from '../models/VIPTier';
import { StreamQueueService } from '../services/StreamQueueService';
import { UserService } from '../services/UserService';

/**
 * VIPController - Handles VIP/SVIP tier management and operations
 */
export class VIPController {
  private streamQueueService: StreamQueueService;
  private userService: UserService;

  constructor(
    streamQueueService: StreamQueueService,
    userService: UserService
  ) {
    this.streamQueueService = streamQueueService;
    this.userService = userService;
  }

  /**
   * Get VIP tier configuration for a user
   */
  async getUserVIPTier(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const vipStatus = await this.userService.getVIPStatus(userId);

      if (!vipStatus) {
        res.json({
          success: true,
          tier: VIPTierType.STANDARD,
          config: VIP_TIER_CONFIGS[VIPTierType.STANDARD]
        });
        return;
      }

      const tierConfig = VIP_TIER_CONFIGS[vipStatus.tier];
      res.json({
        success: true,
        tier: vipStatus.tier,
        config: tierConfig,
        vipStatus
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve VIP tier configuration'
      });
    }
  }

  /**
   * Upgrade user to VIP tier
   */
  async upgradeToVIP(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { durationDays } = req.body;

      const vipStatus: UserVIPStatus = {
        userId,
        tier: VIPTierType.VIP,
        expiryDate: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000),
        badges: ['vip_member']
      };

      await this.userService.setVIPStatus(userId, vipStatus);

      res.json({
        success: true,
        message: 'User upgraded to VIP',
        vipStatus
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to upgrade user to VIP'
      });
    }
  }

  /**
   * Upgrade user to SVIP tier (Super VIP)
   */
  async upgradeToSVIP(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { durationDays } = req.body;

      const vipStatus: UserVIPStatus = {
        userId,
        tier: VIPTierType.SVIP,
        expiryDate: new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000),
        badges: ['svip_member', 'premium_exclusive']
      };

      await this.userService.setVIPStatus(userId, vipStatus);

      // Notify all users in active rooms about SVIP entry
      await this.notifySVIPUpgrade(userId, vipStatus);

      res.json({
        success: true,
        message: 'User upgraded to SVIP',
        vipStatus
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to upgrade user to SVIP'
      });
    }
  }

  /**
   * Handle message priority in stream queue based on VIP weight
   */
  async submitMessage(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { userId, roomId, message } = req.body;
      const vipStatus = await this.userService.getVIPStatus(userId);
      
      const tierWeight = vipStatus 
        ? VIP_TIER_CONFIGS[vipStatus.tier].weight 
        : VIP_TIER_CONFIGS[VIPTierType.STANDARD].weight;

      const messageItem = {
        id: `msg_${Date.now()}_${userId}`,
        userId,
        roomId,
        message,
        timestamp: new Date(),
        weight: tierWeight,
        tier: vipStatus?.tier || VIPTierType.STANDARD
      };

      // Add to priority queue based on weight
      await this.streamQueueService.addToQueue(roomId, messageItem);

      res.json({
        success: true,
        messageId: messageItem.id,
        priority: tierWeight
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to submit message'
      });
    }
  }

  /**
   * Handle gift submission with priority based on VIP weight
   */
  async submitGift(req: Request, res: Response): Promise<void> {
    try {
      const { userId, roomId, giftId, giftValue } = req.body;
      const vipStatus = await this.userService.getVIPStatus(userId);
      
      const tierWeight = vipStatus 
        ? VIP_TIER_CONFIGS[vipStatus.tier].weight 
        : VIP_TIER_CONFIGS[VIPTierType.STANDARD].weight;

      // Apply weight multiplier based on VIP tier
      const weightedValue = giftValue * tierWeight;

      const giftItem = {
        id: `gift_${Date.now()}_${userId}`,
        userId,
        roomId,
        giftId,
        value: giftValue,
        weightedValue,
        timestamp: new Date(),
        weight: tierWeight,
        tier: vipStatus?.tier || VIPTierType.STANDARD
      };

      // Add to priority queue
      await this.streamQueueService.addToQueue(roomId, giftItem);

      res.json({
        success: true,
        giftId: giftItem.id,
        priority: tierWeight,
        weightedValue
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to submit gift'
      });
    }
  }

  /**
   * Get all active SVIP users in a room
   */
  async getSVIPUsersInRoom(req: Request, res: Response): Promise<void> {
    try {
      const { roomId } = req.params;
      const svipUsers = await this.userService.getSVIPUsersInRoom(roomId);

      res.json({
        success: true,
        svipUsers,
        count: svipUsers.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve SVIP users'
      });
    }
  }

  /**
   * Get leaderboard with VIP tier highlighting
   */
  async getLeaderboard(req: Request, res: Response): Promise<void> {
    try {
      const { roomId, limit = 50 } = req.query;
      const leaderboard = await this.userService.getLeaderboard(
        roomId as string,
        parseInt(limit as string)
      );

      // Enrich with VIP status and tier configuration
      const enrichedLeaderboard = await Promise.all(
        leaderboard.map(async (user) => {
          const vipStatus = await this.userService.getVIPStatus(user.userId);
          const tierConfig = vipStatus
            ? VIP_TIER_CONFIGS[vipStatus.tier]
            : VIP_TIER_CONFIGS[VIPTierType.STANDARD];

          return {
            ...user,
            vipStatus,
            tierConfig,
            displayWeight: vipStatus?.tier || VIPTierType.STANDARD
          };
        })
      );

      res.json({
        success: true,
        leaderboard: enrichedLeaderboard,
        count: enrichedLeaderboard.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve leaderboard'
      });
    }
  }

  /**
   * Notify all connected users about SVIP user entry
   */
  private async notifySVIPUpgrade(
    userId: string,
    vipStatus: UserVIPStatus
  ): Promise<void> {
    const notification = {
      type: 'SVIP_UPGRADE',
      userId,
      timestamp: new Date(),
      message: 'An SVIP member has joined!',
      triggerAnimation: true,
      animationType: 'dragon'
    };

    // Broadcast to all active rooms
    // This would be integrated with your WebSocket/real-time service
    console.log('Broadcasting SVIP upgrade notification:', notification);
  }

  /**
   * Check if user tier is expired and downgrade if necessary
   */
  async validateTierExpiry(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const vipStatus = await this.userService.getVIPStatus(userId);

      if (vipStatus && vipStatus.expiryDate && vipStatus.expiryDate < new Date()) {
        // Downgrade to standard
        await this.userService.setVIPStatus(userId, {
          userId,
          tier: VIPTierType.STANDARD,
          badges: []
        });

        res.json({
          success: true,
          message: 'VIP status has expired',
          newTier: VIPTierType.STANDARD
        });
        return;
      }

      res.json({
        success: true,
        tier: vipStatus?.tier || VIPTierType.STANDARD,
        expiryDate: vipStatus?.expiryDate
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to validate tier expiry'
      });
    }
  }
}
