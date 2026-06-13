import { useState, useEffect } from 'react';
import { VIPTierType } from '../../backend/models/VIPTier';

interface VIPStatusResponse {
  tier: VIPTierType;
  expiryDate?: Date;
  badges: string[];
}

/**
 * useVIPStatus Hook - Fetch and cache user VIP status
 */
export const useVIPStatus = (userId: string) => {
  const [vipStatus, setVIPStatus] = useState<VIPStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVIPStatus = async () => {
      try {
        const response = await fetch(`/api/vip/tier/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch VIP status');
        const data = await response.json();
        setVIPStatus(data.vipStatus);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchVIPStatus();
  }, [userId]);

  return { vipStatus, loading, error };
};

/**
 * useLeaderboard Hook - Fetch and auto-update leaderboard
 */
export const useLeaderboard = (roomId: string, refreshInterval: number = 5000) => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch(`/api/vip/leaderboard/${roomId}`);
        if (!response.ok) throw new Error('Failed to fetch leaderboard');
        const data = await response.json();
        setLeaderboard(data.leaderboard);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, refreshInterval);

    return () => clearInterval(interval);
  }, [roomId, refreshInterval]);

  return { leaderboard, loading, error };
};
