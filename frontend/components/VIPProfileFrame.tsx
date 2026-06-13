import React, { useMemo } from 'react';
import { VIPTierType, VIP_TIER_CONFIGS } from '../../backend/models/VIPTier';
import './VIPProfileFrame.css';

interface VIPProfileFrameProps {
  tier: VIPTierType;
  userId: string;
  userName: string;
  avatarUrl: string;
  customFrameColor?: string;
}

/**
 * VIPProfileFrame Component
 * Renders premium profile frames with tier-specific styling and animations
 */
const VIPProfileFrame: React.FC<VIPProfileFrameProps> = ({
  tier,
  userId,
  userName,
  avatarUrl,
  customFrameColor
}) => {
  const tierConfig = VIP_TIER_CONFIGS[tier];

  // Generate dynamic shimmer animation for SVIP
  const shimmerKeyframes = useMemo(() => {
    if (!tierConfig.profileFrameStyle.shimmerEnabled) return '';

    const colors = tierConfig.profileFrameStyle.colors;
    const colorStops = colors
      .map((color, idx) => {
        const percent = (idx / colors.length) * 100;
        return `${percent}% { border-color: ${color}; box-shadow: 0 0 20px ${color}; }`;
      })
      .join('\n');

    return `
      @keyframes shimmer-${tier} {
        ${colorStops}
        100% { border-color: ${colors[0]}; box-shadow: 0 0 20px ${colors[0]}; }
      }
    `;
  }, [tier, tierConfig]);

  const frameStyle: React.CSSProperties = {
    position: 'relative',
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    overflow: 'hidden',
    border: `${tierConfig.profileFrameStyle.type === 'ultra-premium' ? '4px' : '2px'} solid ${
      customFrameColor || tierConfig.profileFrameStyle.colors[0]
    }`,
    boxShadow:
      tier === VIPTierType.SVIP
        ? `0 0 30px ${tierConfig.profileFrameStyle.colors[0]}, 0 0 60px ${tierConfig.profileFrameStyle.colors[1]}`
        : tier === VIPTierType.VIP
          ? `0 0 20px ${tierConfig.profileFrameStyle.colors[0]}`
          : 'none',
    animation:
      tierConfig.profileFrameStyle.shimmerEnabled
        ? `shimmer-${tier} ${tierConfig.profileFrameStyle.animationDuration}ms infinite linear`
        : 'none'
  };

  const innerFrameStyle: React.CSSProperties = {
    position: 'absolute',
    inset: '2px',
    borderRadius: '50%',
    overflow: 'hidden',
    backgroundColor: '#000',
    zIndex: 1
  };

  const avatarStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block'
  };

  const badgeStyle: React.CSSProperties =
    tier !== VIPTierType.STANDARD
      ? {
          position: 'absolute',
          bottom: '-5px',
          right: '-5px',
          width: '30px',
          height: '30px',
          borderRadius: '50%',
          backgroundColor: tierConfig.profileFrameStyle.colors[0],
          border: '2px solid white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
          fontWeight: 'bold',
          zIndex: 2,
          boxShadow: `0 0 15px ${tierConfig.profileFrameStyle.colors[0]}`
        }
      : { display: 'none' };

  return (
    <div className="vip-profile-frame-container">
      <style>{shimmerKeyframes}</style>
      <div style={frameStyle}>
        <div style={innerFrameStyle}>
          <img src={avatarUrl} alt={userName} style={avatarStyle} />
        </div>
        <div style={badgeStyle}>
          {tier === VIPTierType.SVIP ? '✦' : '♦'}
        </div>
      </div>
    </div>
  );
};

export default VIPProfileFrame;
