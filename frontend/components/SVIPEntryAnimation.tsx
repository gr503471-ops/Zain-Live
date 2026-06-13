import React, { useEffect, useState } from 'react';
import './SVIPEntryAnimation.css';

interface SVIPEntryAnimationProps {
  userName: string;
  animationType: 'dragon' | 'lightning' | 'standard';
  duration: number;
  onAnimationComplete: () => void;
}

/**
 * SVIPEntryAnimation Component
 * Full-screen premium entry animation for SVIP users
 */
const SVIPEntryAnimation: React.FC<SVIPEntryAnimationProps> = ({
  userName,
  animationType,
  duration,
  onAnimationComplete
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onAnimationComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onAnimationComplete]);

  if (!isVisible) return null;

  return (
    <div className={`svip-entry-animation svip-${animationType}`}>
      {/* Background particles */}
      <div className="particle-container">
        {Array.from({ length: 50 }).map((_, idx) => (
          <div
            key={idx}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 0.5}s`,
              width: `${Math.random() * 6 + 2}px`,
              height: `${Math.random() * 6 + 2}px`
            }}
          />
        ))}
      </div>

      {/* Dragon animation (if selected) */}
      {animationType === 'dragon' && (
        <div className="dragon-container">
          <svg className="dragon" viewBox="0 0 200 200">
            {/* Simplified dragon silhouette */}
            <path
              className="dragon-body"
              d="M 50 100 Q 80 70 120 80 L 140 90 Q 160 100 150 120 L 130 130 Q 80 140 50 120 Z"
            />
            <circle className="dragon-eye" cx="100" cy="85" r="5" />
            {/* Dragon fire effect */}
            <path className="dragon-fire" d="M 140 100 Q 160 90 170 110 Q 160 120 140 110" />
          </svg>
        </div>
      )}

      {/* Lightning animation (if selected) */}
      {animationType === 'lightning' && (
        <div className="lightning-container">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="lightning-bolt"
              style={{
                left: `${20 + idx * 20}%`,
                animationDelay: `${idx * 0.1}s`
              }}
            />
          ))}
        </div>
      )}

      {/* User name with glow effect */}
      <div className="svip-entry-text">
        <h1 className="svip-entry-name">{userName}</h1>
        <p className="svip-entry-subtitle">SVIP Member Entered</p>
      </div>

      {/* Shockwave effect */}
      <div className="shockwave" />
    </div>
  );
};

export default SVIPEntryAnimation;
