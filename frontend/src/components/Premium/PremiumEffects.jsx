import React from 'react';
import gsap from 'gsap';

const PremiumEffects = ({ user, displayName }) => {
  const isVIP = user?.premium?.isVIP;
  const vipLevel = user?.premium?.level || 0;
  
  const getVIPColor = (level) => {
    const colors = {
      1: '#a78bfa', // purple
      2: '#fbbf24', // amber
      3: '#f87171', // red
      4: '#60a5fa', // blue
      5: '#34d399'  // emerald
    };
    return colors[level] || '#ffffff';
  };
  
  const getVIPGlow = (level) => {
    const glows = {
      1: 'drop-shadow(0 0 8px rgba(167, 139, 250, 0.5))',
      2: 'drop-shadow(0 0 12px rgba(251, 191, 36, 0.6))',
      3: 'drop-shadow(0 0 16px rgba(248, 113, 113, 0.7))',
      4: 'drop-shadow(0 0 20px rgba(96, 165, 250, 0.8))',
      5: 'drop-shadow(0 0 24px rgba(52, 211, 153, 0.9))'
    };
    return glows[level] || 'none';
  };
  
  const getVIPBadge = (level) => {
    const badges = {
      1: '💎',
      2: '👑',
      3: '🌟',
      4: '⚡',
      5: '✨'
    };
    return badges[level] || '⭐';
  };
  
  return (
    <div className="flex items-center gap-2">
      {isVIP && (
        <>
          <span
            className="text-lg animate-pulse"
            style={{ filter: getVIPGlow(vipLevel) }}
          >
            {getVIPBadge(vipLevel)}
          </span>
          <span
            className="font-bold text-lg px-2 py-1 rounded-full"
            style={{
              color: getVIPColor(vipLevel),
              textShadow: `0 0 8px ${getVIPColor(vipLevel)}`,
              filter: getVIPGlow(vipLevel),
              fontWeight: '900'
            }}
          >
            {displayName}
          </span>
        </>
      )}
      {!isVIP && (
        <span className="text-white font-semibold">
          {displayName}
        </span>
      )}
    </div>
  );
};

export default PremiumEffects;
