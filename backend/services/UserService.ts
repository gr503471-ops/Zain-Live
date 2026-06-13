import { UserVIPStatus, VIPTierType } from '../models/VIPTier';

/**
 * UserService - Handles user data and VIP status management
 * In production, this would interact with a database (MongoDB, PostgreSQL, etc.)
 */
export class UserService {
  private vipStatusCache: Map<string, UserVIPStatus> = new Map();
  private roomUsersCache: Map<string, Set<string>> = new Map();

  /**
   * Get VIP status for a user
   */
  async getVIPStatus(userId: string): Promise<UserVIPStatus | null> {
    // In production: fetch from database
    return this.vipStatusCache.get(userId) || null;
  }

  /**
   * Set VIP status for a user
   */
  async setVIPStatus(userId: string, vipStatus: UserVIPStatus): Promise<void> {
    // In production: save to database
    this.vipStatusCache.set(userId, vipStatus);
  }

  /**
   * Get all SVIP users in a specific room
   */
  async getSVIPUsersInRoom(roomId: string): Promise<UserVIPStatus[]> {
    const userIds = this.roomUsersCache.get(roomId) || new Set();
    const svipUsers: UserVIPStatus[] = [];

    for (const userId of userIds) {
      const vipStatus = await this.getVIPStatus(userId);
      if (vipStatus && vipStatus.tier === VIPTierType.SVIP) {
        svipUsers.push(vipStatus);
      }
    }

    return svipUsers;
  }

  /**
   * Get leaderboard for a room
   */
  async getLeaderboard(
    roomId: string,
    limit: number = 50
  ): Promise<Array<{ userId: string; score: number }>> {
    // In production: fetch from database with proper sorting and pagination
    const userIds = this.roomUsersCache.get(roomId) || new Set();
    const leaderboard = Array.from(userIds).map((userId) => ({
      userId,
      score: Math.floor(Math.random() * 10000) // Placeholder
    }));

    return leaderboard.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  /**
   * Add user to room
   */
  async addUserToRoom(userId: string, roomId: string): Promise<void> {
    if (!this.roomUsersCache.has(roomId)) {
      this.roomUsersCache.set(roomId, new Set());
    }
    this.roomUsersCache.get(roomId)!.add(userId);
  }

  /**
   * Remove user from room
   */
  async removeUserFromRoom(userId: string, roomId: string): Promise<void> {
    const users = this.roomUsersCache.get(roomId);
    if (users) {
      users.delete(userId);
    }
  }
}
