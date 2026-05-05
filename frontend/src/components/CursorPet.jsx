import React, { useState, useEffect, useRef } from 'react';

const CursorPet = ({ theme, isActive }) => {
  const dotRef = useRef(null);
  const position = useRef({ x: 0, y: 0 }); // Current pos
  const target = useRef({ x: 0, y: 0 });   // Mouse pos
  const velocity = useRef({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    const handleMouseMove = (e) => {
      target.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseOver = (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('.interactive')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);

    // 🚀 PHYSICS ENGINE (LERP + VELOCITY)
    let animationFrame;
    const update = () => {
      const friction = 0.85;
      const spring = 0.15;

      // Calculate distance/accel
      const dx = target.current.x - position.current.x;
      const dy = target.current.y - position.current.y;
      
      velocity.current.x = (velocity.current.x + dx * spring) * friction;
      velocity.current.y = (velocity.current.y + dy * spring) * friction;

      position.current.x += velocity.current.x;
      position.current.y += velocity.current.y;

      // Rotate based on velocity direction
      const rotation = Math.atan2(velocity.current.y, velocity.current.x) * (180 / Math.PI);
      const scale = isHovering ? 1.5 : 1 + Math.abs(velocity.current.x + velocity.current.y) * 0.005;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${position.current.x}px, ${position.current.y}px, 0) scale(${scale}) rotate(${rotation}deg)`;
      }

      animationFrame = requestAnimationFrame(update);
    };

    update();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(animationFrame);
    };
  }, [isActive, isHovering]);

  if (!isActive) return null;

  return (
    <div
      ref={dotRef}
      className={`fixed top-[-25px] left-[-25px] w-[50px] h-[50px] rounded-[40%_60%_70%_30%/_40%_50%_60%_50%] pointer-events-none z-[9999] transition-opacity duration-500 transition-colors ${
        theme === 'dark' 
          ? 'bg-cyan-400/40 shadow-[0_0_30px_#22d3ee] border border-cyan-400/30' 
          : 'bg-indigo-500/40 shadow-[0_0_30px_#4f46e5] border border-indigo-400/30'
      }`}
      style={{ 
        willChange: 'transform',
        animation: 'blob-move 4s ease-in-out infinite'
      }}
    >
      <div className={`absolute top-[40%] left-[60%] w-[6px] h-[6px] rounded-full ${theme === 'dark' ? 'bg-white' : 'bg-white/80'} shadow-sm`} />
    </div>
  );
};

export default CursorPet;
