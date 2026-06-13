import React from 'react';
import { VIPTierType, VIP_TIER_CONFIGS } from '../../backend/models/VIPTier';
import VIPProfileFrame from './VIPProfileFrame';
import './ChatMessage.css';

interface ChatMessageProps {
  messageId: string;
  userId: string;
  userName: string;
  avatarUrl: string;
  message: string;
  timestamp: Date;
  vipTier: VIPTierType;
  customFrameColor?: string;
}

/**
 * ChatMessage Component
 * Renders chat messages with VIP/SVIP styling and glowing effects
 */
const ChatMessage: React.FC<ChatMessageProps> = ({
  messageId,
  userId,
  userName,
  avatarUrl,
  message,
  timestamp,
  vipTier,
  customFrameColor
}) => {
  const tierConfig = VIP_TIER_CONFIGS[vipTier];

  const messageContainerStyle: React.CSSProperties = {
    display: 'flex',
    gap: '12px',
    padding: '10px',
    marginBottom: '8px',
    borderRadius: '8px',
    backgroundColor:
      vipTier !== VIPTierType.STANDARD
        ? `rgba(${vipTier === VIPTierType.SVIP ? '255, 215, 0' : '255, 165, 0'}, 0.05)`
        : 'transparent',
    borderLeft:
      vipTier !== VIPTierType.STANDARD
        ? `3px solid ${tierConfig.profileFrameStyle.colors[0]}`
        : 'none'
  };

  const userNameStyle: React.CSSProperties = {
    fontSize: `${tierConfig.chatFont.sizeFactor}em`,
    fontWeight: tierConfig.chatFont.fontWeight as any,
    color: tierConfig.chatFont.glow ? '#FFD700' : '#000',
    textShadow: tierConfig.chatFont.glow
      ? `0 0 10px ${tierConfig.chatFont.glowColor}, 0 0 20px ${tierConfig.chatFont.glowColor}`
      : 'none',
    marginBottom: '4px'
  };

  const messageStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#333',
    wordBreak: 'break-word',
    lineHeight: '1.4'
  };

  const timeStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#999',
    marginTop: '4px'
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="chat-message" style={messageContainerStyle}>
      <VIPProfileFrame
        tier={vipTier}
        userId={userId}
        userName={userName}
        avatarUrl={avatarUrl}
        customFrameColor={customFrameColor}
      />
      <div className="message-content">
        <div style={userNameStyle}>{userName}</div>
        <div style={messageStyle}>{message}</div>
        <div style={timeStyle}>{formatTime(timestamp)}</div>
      </div>
    </div>
  );
};

export default ChatMessage;
