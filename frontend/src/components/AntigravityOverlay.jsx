import React, { useEffect, useRef } from 'react';

const PLANET_LABELS = {
  antigravity: null,            // don't show badge for default mode
  space:       '🌌 Zero-G Space',
  moon:        '🌕 Moon',
  earth:       '🌍 Earth',
  jupiter:     '🪐 Jupiter',
};

const BTN_BASE = {
  border:      'none',
  borderRadius:'100px',
  cursor:      'pointer',
  fontFamily:  "'Inter', sans-serif",
  fontWeight:  '700',
  fontSize:    '13px',
  letterSpacing:'0.05em',
  display:     'flex',
  alignItems:  'center',
  gap:         '7px',
};

const AntigravityOverlay = ({ onRestore, currentPlanet }) => {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);

  // ── Starfield canvas ────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const stars = Array.from({ length: 220 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r:     Math.random() * 1.6 + 0.2,
      alpha: Math.random() * 0.7 + 0.1,
      speed: Math.random() * 0.3 + 0.05,
      twS:   Math.random() * 0.02 + 0.005,
      twO:   Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      tick++;
      stars.forEach(s => {
        const tw = Math.sin(tick * s.twS + s.twO);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha * (0.6 + tw * 0.4)})`;
        ctx.fill();
        s.y -= s.speed;
        if (s.y < -s.r) { s.y = H + s.r; s.x = Math.random() * W; }
      });
      animRef.current = requestAnimationFrame(draw);
    };
    draw();

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // ── Camera capture ──────────────────────────────────────────────────────────
  const handleCapture = () => {
    const capture = () => {
      window.html2canvas(document.body, { useCORS: true, allowTaint: true })
        .then(canvas => {
          // Watermark
          const c   = canvas.getContext('2d');
          c.font    = 'bold 13px Inter, sans-serif';
          c.fillStyle = 'rgba(255,255,255,0.55)';
          c.textAlign = 'right';
          c.fillText('FinAssist — Defying Gravity', canvas.width - 18, canvas.height - 14);
          // Download
          const link    = document.createElement('a');
          link.download = 'finassist-antigravity.png';
          link.href     = canvas.toDataURL('image/png');
          link.click();
        });
    };

    if (window.html2canvas) {
      capture();
    } else {
      const script   = document.createElement('script');
      script.src     = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      script.onload  = capture;
      document.head.appendChild(script);
    }
  };

  const planetLabel = PLANET_LABELS[currentPlanet];

  return (
    <>
      {/* ── Starfield canvas (behind everything) ── */}
      <canvas
        ref={canvasRef}
        style={{
          position:      'fixed',
          inset:         0,
          zIndex:        9998,
          pointerEvents: 'none',
          animation:     'ag-fade-in 1s ease forwards',
        }}
      />

      {/* ── Planet badge (top-right, only for non-default planets) ── */}
      {planetLabel && (
        <div
          data-ag-no-float
          style={{
            position:      'fixed',
            top:           '20px',
            right:         '20px',
            zIndex:        99999,
            background:    'rgba(11,15,25,0.88)',
            backdropFilter:'blur(14px)',
            border:        '1px solid rgba(99,102,241,0.4)',
            color:         '#E5E7EB',
            borderRadius:  '100px',
            padding:       '6px 16px',
            fontSize:      '12px',
            fontWeight:    '700',
            letterSpacing: '0.05em',
            fontFamily:    "'Inter', sans-serif",
            boxShadow:     '0 4px 16px rgba(0,0,0,0.4)',
            animation:     'ag-restore-pop 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
          }}
        >
          {planetLabel}
        </div>
      )}

      {/* ── Control bar: Restore + Camera ── */}
      <div
        data-ag-no-float
        style={{
          position:  'fixed',
          top:       '20px',
          left:      '50%',
          transform: 'translateX(-50%)',
          zIndex:    99999,
          display:   'flex',
          gap:       '8px',
          animation: 'ag-restore-pop 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
        }}
      >
        {/* Restore Gravity */}
        <button
          id="restore-gravity-btn"
          onClick={onRestore}
          style={{
            ...BTN_BASE,
            background: 'linear-gradient(135deg,#6366F1,#22D3EE)',
            color:      '#fff',
            padding:    '10px 22px',
            boxShadow:  '0 4px 24px rgba(99,102,241,0.5)',
          }}
        >
          <span style={{ fontSize: '16px' }}>🌍</span>
          Restore Gravity
        </button>

        {/* Camera */}
        <button
          onClick={handleCapture}
          title="Capture antigravity moment"
          style={{
            ...BTN_BASE,
            background:    'rgba(11,15,25,0.88)',
            backdropFilter:'blur(14px)',
            color:         '#E5E7EB',
            border:        '1px solid rgba(99,102,241,0.4)',
            padding:       '10px 16px',
            fontSize:      '17px',
            boxShadow:     '0 4px 16px rgba(0,0,0,0.4)',
            letterSpacing: 0,
          }}
        >
          📸
        </button>
      </div>
    </>
  );
};

export default AntigravityOverlay;
