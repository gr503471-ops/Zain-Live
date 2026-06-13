import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const GiftAnimationRenderer = ({ animation, onComplete }) => {
  const containerRef = useRef(null);
  
  useEffect(() => {
    if (animation) {
      triggerAnimation();
    }
  }, [animation]);
  
  const triggerAnimation = () => {
    const duration = (animation.animationDuration || 3000) / 1000;
    
    switch (animation.animation) {
      case 'rocket':
        renderRocketAnimation(duration);
        break;
      case 'fireworks':
        renderFireworksAnimation(duration);
        break;
      case 'hearts':
        renderHeartsAnimation(duration);
        break;
      case 'crown':
        renderCrownAnimation(duration);
        break;
      default:
        renderGenericAnimation(duration);
    }
    
    setTimeout(onComplete, (animation.animationDuration || 3000) + 500);
  };
  
  const renderRocketAnimation = (duration) => {
    const rocket = document.createElement('div');
    rocket.innerHTML = '🚀';
    rocket.style.cssText = `
      position: fixed;
      font-size: 3rem;
      left: 50%;
      bottom: -50px;
      z-index: 9999;
    `;
    
    containerRef.current?.appendChild(rocket);
    
    gsap.to(rocket, {
      y: -window.innerHeight,
      opacity: 0,
      duration,
      ease: 'power1.inOut',
      onComplete: () => rocket.remove()
    });
  };
  
  const renderFireworksAnimation = (duration) => {
    const particleCount = animation.particleCount || 50;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.innerHTML = '✨';
      particle.style.cssText = `
        position: fixed;
        font-size: 1.5rem;
        left: 50%;
        top: 50%;
        z-index: 9999;
      `;
      
      containerRef.current?.appendChild(particle);
      
      const angle = (Math.PI * 2 * i) / particleCount;
      const velocity = 200 + Math.random() * 200;
      
      gsap.to(particle, {
        x: Math.cos(angle) * velocity,
        y: Math.sin(angle) * velocity,
        opacity: 0,
        duration,
        ease: 'power1.out',
        onComplete: () => particle.remove()
      });
    }
  };
  
  const renderHeartsAnimation = (duration) => {
    const particleCount = animation.particleCount || 30;
    
    for (let i = 0; i < particleCount; i++) {
      const heart = document.createElement('div');
      heart.innerHTML = '❤️';
      heart.style.cssText = `
        position: fixed;
        font-size: 2rem;
        left: ${Math.random() * 100}%;
        bottom: 0;
        z-index: 9999;
      `;
      
      containerRef.current?.appendChild(heart);
      
      gsap.to(heart, {
        y: -window.innerHeight,
        opacity: 0,
        duration,
        ease: 'sine.out',
        delay: i * 0.05,
        onComplete: () => heart.remove()
      });
    }
  };
  
  const renderCrownAnimation = (duration) => {
    const crown = document.createElement('div');
    crown.innerHTML = '👑';
    crown.style.cssText = `
      position: fixed;
      font-size: 4rem;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      z-index: 9999;
    `;
    
    containerRef.current?.appendChild(crown);
    
    gsap.fromTo(crown, 
      { scale: 0, opacity: 1 },
      {
        scale: 1.2,
        duration: 0.5,
        ease: 'back.out'
      }
    );
    
    gsap.to(crown, {
      scale: 1,
      opacity: 0,
      duration: duration - 0.5,
      delay: 0.5,
      onComplete: () => crown.remove()
    });
  };
  
  const renderGenericAnimation = (duration) => {
    const generic = document.createElement('div');
    generic.innerHTML = animation.icon || '🎁';
    generic.style.cssText = `
      position: fixed;
      font-size: 3rem;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      z-index: 9999;
    `;
    
    containerRef.current?.appendChild(generic);
    
    gsap.fromTo(generic,
      { scale: 0, opacity: 1 },
      {
        scale: 1,
        duration: 0.3,
        ease: 'back.out'
      }
    );
    
    gsap.to(generic, {
      y: -100,
      opacity: 0,
      duration: duration - 0.3,
      delay: 0.3,
      onComplete: () => generic.remove()
    });
  };
  
  return <div ref={containerRef} />;
};

export default GiftAnimationRenderer;
