/**
 * StreamQueueService - Manages priority queue for messages and gifts
 * Ensures SVIP/VIP content is prioritized in the stream
 */
export interface QueueItem {
  id: string;
  userId: string;
  roomId: string;
  timestamp: Date;
  weight: number; // Priority weight
  tier: string;
  [key: string]: any;
}

export class StreamQueueService {
  private queues: Map<string, QueueItem[]> = new Map();
  private processIntervals: Map<string, NodeJS.Timer> = new Map();

  /**
   * Initialize queue for a room
   */
  initializeRoomQueue(roomId: string): void {
    if (!this.queues.has(roomId)) {
      this.queues.set(roomId, []);
      this.startQueueProcessor(roomId);
    }
  }

  /**
   * Add item to priority queue
   */
  async addToQueue(roomId: string, item: QueueItem): Promise<void> {
    this.initializeRoomQueue(roomId);
    const queue = this.queues.get(roomId)!;
    queue.push(item);
    this.sortQueue(roomId);
  }

  /**
   * Sort queue by weight (descending) and timestamp (ascending)
   */
  private sortQueue(roomId: string): void {
    const queue = this.queues.get(roomId);
    if (!queue) return;

    queue.sort((a, b) => {
      // Primary sort: weight (higher priority first)
      if (a.weight !== b.weight) {
        return b.weight - a.weight;
      }
      // Secondary sort: timestamp (earlier first - FIFO for same weight)
      return a.timestamp.getTime() - b.timestamp.getTime();
    });
  }

  /**
   * Get next item from queue
   */
  getNextItem(roomId: string): QueueItem | null {
    const queue = this.queues.get(roomId);
    if (!queue || queue.length === 0) return null;
    return queue.shift() || null;
  }

  /**
   * Get queue status
   */
  getQueueStatus(roomId: string): {
    totalItems: number;
    itemsByTier: Record<string, number>;
    nextItem?: QueueItem;
  } {
    const queue = this.queues.get(roomId) || [];
    const itemsByTier: Record<string, number> = {};

    queue.forEach((item) => {
      itemsByTier[item.tier] = (itemsByTier[item.tier] || 0) + 1;
    });

    return {
      totalItems: queue.length,
      itemsByTier,
      nextItem: queue[0]
    };
  }

  /**
   * Start processing queue items for a room
   */
  private startQueueProcessor(roomId: string): void {
    // Process queue items at a regular interval (e.g., every 500ms)
    const interval = setInterval(async () => {
      const item = this.getNextItem(roomId);
      if (item) {
        await this.processQueueItem(roomId, item);
      }
    }, 500);

    this.processIntervals.set(roomId, interval);
  }

  /**
   * Process individual queue item
   */
  private async processQueueItem(
    roomId: string,
    item: QueueItem
  ): Promise<void> {
    // This would broadcast to WebSocket clients, update database, etc.
    // Implementation depends on your streaming architecture
    console.log(`[Queue] Processing item from ${item.tier} user:`, item.id);

    // Emit to WebSocket or other real-time service
    // Example: this.websocketService.broadcastToRoom(roomId, item);
  }

  /**
   * Clear queue for a room
   */
  clearQueue(roomId: string): void {
    this.queues.delete(roomId);
    const interval = this.processIntervals.get(roomId);
    if (interval) {
      clearInterval(interval);
      this.processIntervals.delete(roomId);
    }
  }

  /**
   * Get current queue length for a room
   */
  getQueueLength(roomId: string): number {
    const queue = this.queues.get(roomId);
    return queue ? queue.length : 0;
  }
}
