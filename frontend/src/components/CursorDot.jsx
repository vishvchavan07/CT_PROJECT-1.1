import React, { useEffect, useRef, useState } from 'react';

const CursorDot = ({ theme }) => {
  const dotRef = useRef(null);
  const pos = useRef({ x: -100, y: -100 });
  const target = useRef({ x: -100, y: -100 });
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (window.innerWidth < 768) return;
    setIsActive(true);

    const mouseMove = (e) => {
      target.current = { x: e.clientX, y: e.clientY };
    };

    const handleHover = (e) => {
      if (!dotRef.current) return;
      const el = e.target;
      const isAlt = el.tagName === 'BUTTON' || el.tagName === 'A' || el.closest('button') || el.closest('a');
      const isInput = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA';

      if (isAlt) {
        dotRef.current.classList.add('scale-[2.5]', 'opacity-50');
      } else if (isInput) {
        dotRef.current.classList.add('opacity-20', 'scale-[0.5]');
      } else {
        dotRef.current.classList.remove('scale-[2.5]', 'opacity-50', 'opacity-20', 'scale-[0.5]');
      }
    };

    window.addEventListener('mousemove', mouseMove);
    window.addEventListener('mouseover', handleHover);

    let frameId;
    const ticker = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.2;
      pos.current.y += (target.current.y - pos.current.y) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(-50%, -50%)`;
      }
      frameId = requestAnimationFrame(ticker);
    };

    ticker();

    return () => {
      window.removeEventListener('mousemove', mouseMove);
      window.removeEventListener('mouseover', handleHover);
      cancelAnimationFrame(frameId);
    };
  }, []);

  if (!isActive) return null;

  return (
    <div
      ref={dotRef}
      className={`fixed top-0 left-0 w-2.5 h-2.5 rounded-full pointer-events-none z-[9999] transition-all duration-200 ease-out will-change-transform
        ${theme === 'dark' ? 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]' : 'bg-gray-900'}`}
      style={{
        transform: 'translate3d(-100px, -100px, 0)'
      }}
    />
  );
};

export default CursorDot;
