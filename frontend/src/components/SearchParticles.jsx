import React, { useState, useEffect } from 'react';

const SearchParticles = ({ trigger }) => {
  const [particles, setParticles] = useState([]);
  const symbols = ['+', '-', '=', '{', '}', '[', ']', '(', ')', ';', '>', '<'];

  useEffect(() => {
    if (trigger === 0) return;

    const newParticles = Array.from({ length: 12 }).map((_, i) => ({
      id: Date.now() + i,
      symbol: symbols[Math.floor(Math.random() * symbols.symbols?.length || symbols.length)],
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 10 - 5,
      opacity: 1,
      scale: 1,
      rotation: Math.random() * 360
    }));

    setParticles((prev) => [...prev, ...newParticles]);

    // Cleanup particles after animation
    const timeout = setTimeout(() => {
      setParticles((prev) => prev.slice(newParticles.length));
    }, 1200);

    return () => clearTimeout(timeout);
  }, [trigger]);

  useEffect(() => {
    if (particles.length === 0) return;

    let frameId;
    const update = () => {
      setParticles((prev) =>
        prev.map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.5, // Gravity
          vx: p.vx * 0.96, // Friction
          opacity: Math.max(0, p.opacity - 0.02),
          scale: Math.max(0, p.scale - 0.01),
          rotation: p.rotation + p.vx * 2
        }))
      );
      frameId = requestAnimationFrame(update);
    };

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [particles.length > 0]);

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute font-mono text-cyan-400 font-bold select-none"
          style={{
            transform: `translate3d(${p.x}px, ${p.y}px, 0) scale(${p.scale}) rotate(${p.rotation}deg)`,
            opacity: p.opacity,
            fontSize: '14px'
          }}
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
};

export default SearchParticles;
