import React, { useEffect, useState } from 'react';
import { VIPTierType, VIP_TIER_CONFIGS } from '../../backend/models/VIPTier';
import VIPProfileFrame from './VIPProfileFrame';
import './Leaderboard.css';

interface LeaderboardUser {
  userId: string;
  userName: string;
  avatarUrl: string;
  score: number;
  vipTier: VIPTierType;
  rank: number;
}

interface LeaderboardProps {
  roomId: string;
  users: LeaderboardUser[];
}

/**
 * Leaderboard Component
 * Displays ranked users with VIP/SVIP tier highlighting
 */
const Leaderboard: React.FC<LeaderboardProps> = ({ roomId, users }) => {
  const containerStyle: React.CSSProperties = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    maxHeight: '600px',
    overflowY: 'auto'
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '16px',
    color: '#333'
  };

  return (
    <div className="leaderboard" style={containerStyle}>
      <h2 style={titleStyle}>🏆 Leaderboard</h2>
      <div className="leaderboard-list">
        {users.map((user) => (
          <LeaderboardEntry key={user.userId} user={user} />
        ))}
      </div>
    </div>
  );
};

interface LeaderboardEntryProps {
  user: LeaderboardUser;
}

const LeaderboardEntry: React.FC<LeaderboardEntryProps> = ({ user }) => {
  const tierConfig = VIP_TIER_CONFIGS[user.vipTier];

  const entryStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    padding: '12px',
    marginBottom: '10px',
    borderRadius: '8px',
    backgroundColor: tierConfig.leaderboardStyle.backgroundColor,
    border: tierConfig.leaderboardStyle.borderStyle,
    transition: 'transform 0.2s ease',
    cursor: 'pointer'
  };

  const rankStyle: React.CSSProperties = {
    fontSize: user.rank === 1 ? '24px' : '18px',
    fontWeight: 'bold',
    minWidth: '40px',
    color:
      user.rank === 1 ? '#FFD700' : user.rank === 2 ? '#C0C0C0' : user.rank === 3 ? '#CD7F32' : '#666',
    marginRight: '12px'
  };

  const userInfoStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  };

  const nameStyle: React.CSSProperties = {
    fontSize: tierConfig.leaderboardStyle.textGlow ? '16px' : '14px',
    fontWeight: 'bold',
    color: tierConfig.leaderboardStyle.textGlow ? '#FFD700' : '#333',
    textShadow: tierConfig.leaderboardStyle.textGlow
      ? `0 0 10px rgba(255, 215, 0, 0.6)`
      : 'none'
  };

  const scoreStyle: React.CSSProperties = {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#FFD700',
    minWidth: '80px',
    textAlign: 'right'
  };

  const tierBadgeStyle: React.CSSProperties =
    user.vipTier !== VIPTierType.STANDARD
      ? {
          fontSize: '12px',
          fontWeight: 'bold',
          color: '#fff',
          backgroundColor: tierConfig.profileFrameStyle.colors[0],
          padding: '4px 8px',
          borderRadius: '4px',
          marginLeft: '8px'
        }
      : { display: 'none' };

  return (
    <div className="leaderboard-entry" style={entryStyle}>
      <div style={rankStyle}>{user.rank}</div>
      <div style={userInfoStyle}>
        <div style={{ flexShrink: 0 }}>
          <VIPProfileFrame
            tier={user.vipTier}
            userId={user.userId}
            userName={user.userName}
            avatarUrl={user.avatarUrl}
          />
        </div>
        <div>
          <div style={nameStyle}>{user.userName}</div>
          {user.vipTier !== VIPTierType.STANDARD && <div style={tierBadgeStyle}>{user.vipTier.toUpperCase()}</div>}
        </div>
      </div>
      <div style={scoreStyle}>{user.score.toLocaleString()}</div>
    </div>
  );
};

export default Leaderboard;
