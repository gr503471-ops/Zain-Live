// VIPTier Model - Defines the VIP/SVIP tier structure
export enum VIPTierType {
  STANDARD = 'standard',
  VIP = 'vip',
  SVIP = 'svip'
}

export interface VIPTierConfig {
  tierId: VIPTierType;
  displayName: string;
  weight: number; // Priority weight for message/gift queuing
  profileFrameStyle: {
    type: 'standard' | 'animated' | 'ultra-premium';
    colors: string[];
    shimmerEnabled: boolean;
    animationDuration: number; // milliseconds
  };
  entryEffect: {
    enabled: boolean;
    type: 'none' | 'standard' | 'premium' | 'dragon' | 'lightning';
    duration: number;
    particleIntensity: number;
  };
  chatFont: {
    sizeFactor: number; // 1.0 = standard, 1.5 = 150% larger
    glow: boolean;
    glowColor: string;
    fontWeight: 'normal' | 'bold' | 'bolder';
  };
  leaderboardStyle: {
    textGlow: boolean;
    backgroundColor: string;
    borderStyle: string;
    iconVisible: boolean;
  };
}

export const VIP_TIER_CONFIGS: Record<VIPTierType, VIPTierConfig> = {
  [VIPTierType.STANDARD]: {
    tierId: VIPTierType.STANDARD,
    displayName: 'Standard',
    weight: 1,
    profileFrameStyle: {
      type: 'standard',
      colors: ['#cccccc', '#999999'],
      shimmerEnabled: false,
      animationDuration: 0
    },
    entryEffect: {
      enabled: false,
      type: 'none',
      duration: 0,
      particleIntensity: 0
    },
    chatFont: {
      sizeFactor: 1.0,
      glow: false,
      glowColor: 'transparent',
      fontWeight: 'normal'
    },
    leaderboardStyle: {
      textGlow: false,
      backgroundColor: 'transparent',
      borderStyle: 'none',
      iconVisible: false
    }
  },
  [VIPTierType.VIP]: {
    tierId: VIPTierType.VIP,
    displayName: 'VIP',
    weight: 5,
    profileFrameStyle: {
      type: 'animated',
      colors: ['#FFD700', '#FFA500', '#FF8C00'],
      shimmerEnabled: true,
      animationDuration: 2000
    },
    entryEffect: {
      enabled: true,
      type: 'standard',
      duration: 1500,
      particleIntensity: 30
    },
    chatFont: {
      sizeFactor: 1.2,
      glow: true,
      glowColor: 'rgba(255, 215, 0, 0.6)',
      fontWeight: 'bold'
    },
    leaderboardStyle: {
      textGlow: true,
      backgroundColor: 'rgba(255, 215, 0, 0.15)',
      borderStyle: '2px solid #FFD700',
      iconVisible: true
    }
  },
  [VIPTierType.SVIP]: {
    tierId: VIPTierType.SVIP,
    displayName: 'SVIP',
    weight: 15,
    profileFrameStyle: {
      type: 'ultra-premium',
      colors: ['#FFD700', '#FFA500', '#FF69B4', '#00CED1'],
      shimmerEnabled: true,
      animationDuration: 1500 // Faster, more intense animation
    },
    entryEffect: {
      enabled: true,
      type: 'dragon',
      duration: 3000,
      particleIntensity: 100
    },
    chatFont: {
      sizeFactor: 1.5,
      glow: true,
      glowColor: 'rgba(255, 215, 0, 0.9)',
      fontWeight: 'bolder'
    },
    leaderboardStyle: {
      textGlow: true,
      backgroundColor: 'rgba(255, 215, 0, 0.25)',
      borderStyle: '3px solid #FFD700',
      iconVisible: true
    }
  }
};

export interface UserVIPStatus {
  userId: string;
  tier: VIPTierType;
  expiryDate?: Date;
  customFrameColor?: string;
  badges: string[];
}
