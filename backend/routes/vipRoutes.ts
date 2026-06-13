import { Router } from 'express';
import { VIPController } from '../controllers/VIPController';
import { StreamQueueService } from '../services/StreamQueueService';
import { UserService } from '../services/UserService';

/**
 * VIP Routes - Handles all VIP/SVIP related API endpoints
 */
export function createVIPRoutes(): Router {
  const router = Router();
  const streamQueueService = new StreamQueueService();
  const userService = new UserService();
  const vipController = new VIPController(streamQueueService, userService);

  // Get user VIP tier
  router.get('/tier/:userId', (req, res) => vipController.getUserVIPTier(req, res));

  // Upgrade user to VIP
  router.post('/upgrade-vip/:userId', (req, res) => vipController.upgradeToVIP(req, res));

  // Upgrade user to SVIP
  router.post('/upgrade-svip/:userId', (req, res) => vipController.upgradeToSVIP(req, res));

  // Submit message (handles priority queuing)
  router.post('/message/submit', (req, res) => vipController.submitMessage(req, res));

  // Submit gift (handles priority queuing)
  router.post('/gift/submit', (req, res) => vipController.submitGift(req, res));

  // Get SVIP users in room
  router.get('/room/:roomId/svip-users', (req, res) =>
    vipController.getSVIPUsersInRoom(req, res)
  );

  // Get leaderboard
  router.get('/leaderboard/:roomId', (req, res) => vipController.getLeaderboard(req, res));

  // Check tier expiry
  router.get('/validate-expiry/:userId', (req, res) =>
    vipController.validateTierExpiry(req, res)
  );

  return router;
}
