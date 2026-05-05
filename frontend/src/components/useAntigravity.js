import { useState, useRef, useCallback } from 'react';
import { playWhoosh, playBoing, playRestore, playWormhole } from './agAudio';
import { showToast } from './agToast';

// ── Constants ─────────────────────────────────────────────────────────────────

const CONFETTI_COLORS = [
  '#6366F1', '#22D3EE', '#F59E0B', '#10B981',
  '#F43F5E', '#A78BFA', '#FB923C', '#34D399',
];
const CONFETTI_COUNT = 80;

// Planet physics configs
const PLANETS = {
  antigravity: { gravity: -0.06, bounceFactor: 0.6,  label: '🚀 Antigravity'  },
  space:        { gravity: 0,    bounceFactor: 0,    label: '🌌 Zero-G Space' },
  moon:         { gravity: 0.05, bounceFactor: 0.5,  label: '🌕 Moon'         },
  earth:        { gravity: 0.3,  bounceFactor: 0.6,  label: '🌍 Earth'        },
  jupiter:      { gravity: 2.5,  bounceFactor: 0.65, label: '🪐 Jupiter'      },
};

// ── Persistence helpers ───────────────────────────────────────────────────────

const getStats  = () => JSON.parse(localStorage.getItem('agStats') || '{"count":0,"sessions":[]}');
const saveStats = (s) => localStorage.setItem('agStats', JSON.stringify(s));

// ── DOM helpers ───────────────────────────────────────────────────────────────

function screenShake() {
  document.body.classList.add('ag-shake');
  setTimeout(() => document.body.classList.remove('ag-shake'), 420);
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useAntigravity() {
  const [isActive,       setIsActive]       = useState(false);
  const [currentPlanet,  setCurrentPlanet]  = useState('antigravity');

  // Physics state (refs — no re-renders)
  const floatingEls  = useRef([]);   // { el, origStyle, origRect, x, y, vx, vy, rot, rotV, dragging, swallowed }
  const confettiPcs  = useRef([]);   // confetti pieces
  const wormholes    = useRef([]);   // active wormhole objects
  const swallowedEls = useRef([]);   // elements inside a wormhole

  // Loop & input refs
  const rafId        = useRef(null);
  const dragState    = useRef(null);
  const mousePos     = useRef({ x: -9999, y: -9999 });
  const gravConst    = useRef(PLANETS.antigravity.gravity);
  const bounceF      = useRef(PLANETS.antigravity.bounceFactor);
  const frameCount   = useRef(0);
  const sessionStart = useRef(null);
  const lastBoingMs  = useRef(0);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const getAllFloatables = () =>
    Array.from(document.querySelectorAll(
      'aside, header, nav, button, .shadow-soft, .shadow-high-end,' +
      '[class*="rounded"], form, input, [class*="message"], [class*="border"]'
    )).filter(el =>
      el.id !== 'restore-gravity-btn'       &&
      !el.closest('#restore-gravity-btn')   &&
      !el.closest('[data-ag-no-float]')     &&
      el.offsetParent !== null
    );

  // ── Confetti ─────────────────────────────────────────────────────────────────

  const spawnConfetti = () => {
    confettiPcs.current = [];
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const el    = document.createElement('div');
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 14 + 5;
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      Object.assign(el.style, {
        position: 'fixed', left: cx + 'px', top: cy + 'px',
        width: '6px', height: '12px', background: color,
        borderRadius: '2px', zIndex: '99990',
        pointerEvents: 'none', opacity: '1',
        transformOrigin: 'center', willChange: 'transform,opacity',
      });
      document.body.appendChild(el);
      confettiPcs.current.push({
        el, x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * 360,
        rotV: (Math.random() - 0.5) * 18,
        alpha: 1, dead: false,
      });
    }
  };

  const cleanupConfetti = () => {
    confettiPcs.current.forEach(p => p.el.remove());
    confettiPcs.current = [];
  };

  // ── Unified RAF tick (UI elements + confetti + wormholes) ────────────────────

  const tick = useCallback(() => {
    frameCount.current++;
    const W    = window.innerWidth, H = window.innerHeight;
    const grav = gravConst.current,  bf = bounceF.current;
    const { x: mx, y: my } = mousePos.current;
    const items = floatingEls.current;
    const now   = Date.now();

    // Rotate wormhole visuals
    wormholes.current.forEach(w => {
      if (w.el && w.active)
        w.el.style.transform = `translate(-50%,-50%) rotate(${frameCount.current * 3}deg)`;
    });

    // ── UI elements ───────────────────────────────────────────────────────────
    items.forEach(item => {
      if (item.swallowed) return;
      if (!item.dragging) {

        // Gravity
        item.vy += grav;

        // Wormhole attraction (overrides magnet)
        let wormPull = false;
        wormholes.current.forEach(w => {
          if (!w.active) return;
          const cx = item.origRect.left + item.origRect.width  / 2 + item.x;
          const cy = item.origRect.top  + item.origRect.height / 2 + item.y;
          const dx = w.cx - cx, dy = w.cy - cy;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 200) {
            wormPull = true;
            const force = (1 - dist / 200) * 2.5;
            item.vx += (dx / dist) * force;
            item.vy += (dy / dist) * force;
            // Swallow threshold
            if (dist < 15 && !item.swallowed) {
              item.swallowed = true;
              swallowedEls.current.push(item);
              item.el.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
              item.el.style.opacity   = '0';
              item.el.style.transform = `translate(${item.x}px,${item.y}px) rotate(${item.rot}deg) scale(0)`;
            }
          }
        });

        // Cursor magnet — 120px attract radius
        if (!wormPull) {
          const cx = item.origRect.left + item.origRect.width  / 2 + item.x;
          const cy = item.origRect.top  + item.origRect.height / 2 + item.y;
          const dx = mx - cx, dy = my - cy;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 120) {
            const force = (120 - dist) / 120 * 0.4;
            item.vx += (dx / dist) * force;
            item.vy += (dy / dist) * force;
          }
        }

        // Air drag
        item.vx *= 0.99;
        item.vy *= 0.995;
        item.vx += (Math.random() - 0.5) * 0.04; // micro chaos

        // Velocity cap (prevents tunnelling)
        const MAX = 15;
        item.vx = Math.max(-MAX, Math.min(MAX, item.vx));
        item.vy = Math.max(-MAX, Math.min(MAX, item.vy));

        item.x   += item.vx;
        item.y   += item.vy;
        item.rot += item.rotV;

        // Bounce off viewport walls (only when gravity is non-negative)
        if (grav >= 0) {
          const absL = item.origRect.left + item.x;
          const absT = item.origRect.top  + item.y;
          const absR = absL + item.origRect.width;
          const absB = absT + item.origRect.height;

          if (absB > H && item.vy > 0) {
            item.y  -= absB - H;
            item.vy *= -bf;
            item.rotV *= 0.8;
            if (Math.abs(item.vy) > 1.5 && now - lastBoingMs.current > 80) {
              playBoing();
              lastBoingMs.current = now;
            }
          }
          if (absT < 0  && item.vy < 0) { item.y -= absT;       item.vy *= -bf; }
          if (absR > W  && item.vx > 0) { item.x -= absR - W;   item.vx *= -bf; }
          if (absL < 0  && item.vx < 0) { item.x -= absL;       item.vx *= -bf; }
        }
      }

      if (!item.swallowed)
        item.el.style.transform = `translate(${item.x}px,${item.y}px) rotate(${item.rot}deg)`;
    });

    // ── Collision detection (every 3 frames, max 30 pairs to protect perf) ──
    if (frameCount.current % 3 === 0) {
      const cap = Math.min(items.length, 30);
      for (let i = 0; i < cap; i++) {
        if (items[i].dragging || items[i].swallowed) continue;
        for (let j = i + 1; j < cap; j++) {
          if (items[j].dragging || items[j].swallowed) continue;
          const a  = items[i], b  = items[j];
          const ax = a.origRect.left + a.x, ay = a.origRect.top + a.y;
          const bx = b.origRect.left + b.x, by = b.origRect.top + b.y;
          const ox = Math.min(ax + a.origRect.width,  bx + b.origRect.width)  - Math.max(ax, bx);
          const oy = Math.min(ay + a.origRect.height, by + b.origRect.height) - Math.max(ay, by);
          if (ox > 0 && oy > 0) {
            let dx = (bx + b.origRect.width  / 2) - (ax + a.origRect.width  / 2);
            let dy = (by + b.origRect.height / 2) - (ay + a.origRect.height / 2);
            const d = Math.sqrt(dx * dx + dy * dy) || 1;
            dx /= d; dy /= d;
            const impulse = Math.min(ox, oy) * 0.04;
            a.vx -= dx * impulse; a.vy -= dy * impulse;
            b.vx += dx * impulse; b.vy += dy * impulse;
          }
        }
      }
    }

    // ── Confetti ─────────────────────────────────────────────────────────────
    let anyAlive = false;
    confettiPcs.current.forEach(p => {
      if (p.dead) return;
      p.vy   += 0.35; p.vx *= 0.98; p.rotV *= 0.97;
      p.x    += p.vx; p.y  += p.vy; p.rot  += p.rotV;
      if (p.y > H - 100) p.alpha = Math.max(0, p.alpha - 0.035);
      p.el.style.transform = `translate(${p.x - W / 2}px,${p.y - H / 2}px) rotate(${p.rot}deg)`;
      p.el.style.opacity = p.alpha;
      if (p.y >= H + 40 || p.alpha <= 0) { p.dead = true; p.el.remove(); }
      else anyAlive = true;
    });
    if (!anyAlive && confettiPcs.current.length > 0) confettiPcs.current = [];

    rafId.current = requestAnimationFrame(tick);
  }, []);

  // ── Drag events ─────────────────────────────────────────────────────────────

  const onMouseMove = useCallback(e => {
    mousePos.current = { x: e.clientX, y: e.clientY };
    if (!dragState.current) return;
    const { item, lastX, lastY } = dragState.current;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    item.x  += dx; item.y  += dy;
    item.vx  = dx * 0.6; item.vy = dy * 0.6;
    item.el.style.transform = `translate(${item.x}px,${item.y}px) rotate(${item.rot}deg)`;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
  }, []);

  const onMouseUp = useCallback(() => {
    if (dragState.current) {
      dragState.current.item.dragging = false;
      dragState.current.item.el.style.cursor = 'grab';
      dragState.current = null;
    }
  }, []);

  // ── Wormhole (double-click) ──────────────────────────────────────────────────

  const onDblClick = useCallback(e => {
    if (e.target.closest('#restore-gravity-btn') ||
        e.target.closest('[data-ag-no-float]')) return;

    const cx = e.clientX, cy = e.clientY;
    const whEl = document.createElement('div');
    Object.assign(whEl.style, {
      position:     'fixed',
      left:         cx + 'px', top: cy + 'px',
      width:        '0', height: '0',
      borderRadius: '50%',
      background:   'conic-gradient(from 0deg,#6366F1,#22D3EE,#F59E0B,#F43F5E,#A78BFA,#6366F1)',
      transform:    'translate(-50%,-50%)',
      zIndex:       '99985',
      pointerEvents:'none',
      boxShadow:    '0 0 40px rgba(99,102,241,0.8), 0 0 80px rgba(34,211,238,0.4)',
      transition:   'width 0.3s ease, height 0.3s ease',
    });
    document.body.appendChild(whEl);
    playWormhole();
    showToast('🌀 Wormhole opened!', { color: 'linear-gradient(135deg,#6366F1,#F43F5E)', duration: 1500 });

    const worm = { el: whEl, cx, cy, active: true };
    wormholes.current.push(worm);
    setTimeout(() => { whEl.style.width = '80px'; whEl.style.height = '80px'; }, 30);

    // Close after 2.5 s and resurface swallowed elements
    setTimeout(() => {
      worm.active = false;
      Object.assign(whEl.style, {
        transition: 'width 0.3s ease, height 0.3s ease, opacity 0.3s ease',
        width: '0', height: '0', opacity: '0',
      });
      setTimeout(() => whEl.remove(), 400);
      wormholes.current = wormholes.current.filter(w => w !== worm);

      const recovered = swallowedEls.current.splice(0);
      recovered.forEach(item => {
        item.swallowed = false;
        // Teleport to a random edge
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          item.x = Math.random() * window.innerWidth  - item.origRect.left;
          item.y = -item.origRect.height - item.origRect.top - 20;
        } else if (edge === 1) {
          item.x = window.innerWidth  - item.origRect.left + 20;
          item.y = Math.random() * window.innerHeight - item.origRect.top;
        } else if (edge === 2) {
          item.x = Math.random() * window.innerWidth  - item.origRect.left;
          item.y = window.innerHeight - item.origRect.top + 20;
        } else {
          item.x = -item.origRect.width - item.origRect.left - 20;
          item.y = Math.random() * window.innerHeight - item.origRect.top;
        }
        item.vx = (Math.random() - 0.5) * 4;
        item.vy = (Math.random() - 0.5) * 4;
        item.el.style.transition  = '';
        item.el.style.opacity     = '1';
        item.el.style.transform   =
          `translate(${item.x}px,${item.y}px) rotate(${item.rot}deg) scale(1)`;
      });
    }, 2500);
  }, []);

  // ── Set planet ───────────────────────────────────────────────────────────────

  const setPlanet = useCallback(name => {
    const cfg = PLANETS[name];
    if (!cfg) return;
    gravConst.current = cfg.gravity;
    bounceF.current   = cfg.bounceFactor;
    setCurrentPlanet(name);
    showToast(`${cfg.label} gravity activated`);
  }, []);

  // ── Trigger ──────────────────────────────────────────────────────────────────

  const triggerAntigravity = useCallback(() => {
    if (isActive) return;
    setIsActive(true);
    setCurrentPlanet('antigravity');
    gravConst.current = PLANETS.antigravity.gravity;
    bounceF.current   = PLANETS.antigravity.bounceFactor;

    // ── Stats & milestone toasts ─────────────────────────────────────────────
    const stats   = getStats();
    stats.count   = (stats.count || 0) + 1;
    sessionStart.current = Date.now();
    saveStats(stats);

    if (stats.count === 3) {
      setTimeout(() => showToast('⭐ Gravity Rebel — Level 3', {
        color: 'linear-gradient(135deg,#F59E0B,#FB923C)', duration: 4000,
      }), 1500);
    } else if (stats.count >= 10 && stats.count % 10 === 0) {
      setTimeout(() => showToast('👑 Chaos Engineer — Unlocked!', {
        color: 'linear-gradient(135deg,#6366F1,#F43F5E)', duration: 4000,
      }), 1500);
    }

    // ── Effects ──────────────────────────────────────────────────────────────
    screenShake();
    playWhoosh();
    document.body.classList.add('floating');
    document.body.style.cursor = 'crosshair';
    showToast('🚀 Gravity disabled');
    spawnConfetti();

    // ── Float UI elements ─────────────────────────────────────────────────────
    const els = getAllFloatables();
    floatingEls.current = [];

    els.forEach(el => {
      const origStyle = el.getAttribute('style') || '';
      const origRect  = el.getBoundingClientRect(); // pre-transform snapshot
      el.setAttribute('data-ag-orig', origStyle);

      setTimeout(() => {
        Object.assign(el.style, {
          transition:  'none',
          position:    'relative',
          zIndex:      '9999',
          cursor:      'grab',
          willChange:  'transform',
          boxShadow:   '0 0 18px rgba(99,102,241,0.45), 0 8px 30px rgba(0,0,0,0.4)',
        });

        const item = {
          el, origStyle, origRect,
          x: 0, y: 0,
          vx: (Math.random() - 0.5) * 1.5,
          vy: -(Math.random() * 2 + 0.5),
          rot: 0,
          rotV: (Math.random() - 0.5) * 1.2,
          dragging: false, swallowed: false,
        };
        floatingEls.current.push(item);

        el.addEventListener('mousedown', e2 => {
          e2.stopPropagation();
          item.dragging = true;
          item.vx = 0; item.vy = 0;
          el.style.cursor = 'grabbing';
          el.style.zIndex = '10000';
          dragState.current = { item, lastX: e2.clientX, lastY: e2.clientY };
        });
      }, Math.random() * 500);
    });

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup',   onMouseUp);
    window.addEventListener('dblclick',  onDblClick);
    frameCount.current = 0;
    setTimeout(() => { rafId.current = requestAnimationFrame(tick); }, 100);
  }, [isActive, tick, onMouseMove, onMouseUp, onDblClick]);

  // ── Restore ──────────────────────────────────────────────────────────────────

  const restoreGravity = useCallback(() => {
    cancelAnimationFrame(rafId.current);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup',   onMouseUp);
    window.removeEventListener('dblclick',  onDblClick);

    // Record session duration
    if (sessionStart.current) {
      const stats = getStats();
      const dur   = Math.round((Date.now() - sessionStart.current) / 1000);
      stats.sessions = [...(stats.sessions || []), dur];
      saveStats(stats);
      sessionStart.current = null;
    }

    cleanupConfetti();
    wormholes.current.forEach(w => w.el && w.el.remove());
    wormholes.current  = [];
    swallowedEls.current = [];

    playRestore();
    document.body.classList.remove('floating');
    document.body.style.cursor = '';
    showToast('🌍 Welcome back to Earth');

    floatingEls.current.forEach(({ el, origStyle }) => {
      el.style.transition = 'transform 0.8s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s ease, opacity 0.4s';
      el.style.transform  = 'translate(0,0) rotate(0deg)';
      el.style.boxShadow  = '';
      el.style.cursor     = '';
      el.style.zIndex     = '';
      el.style.willChange = '';
      setTimeout(() => {
        el.style.transition = '';
        el.style.position   = '';
        el.setAttribute('style', origStyle);
        el.removeAttribute('data-ag-orig');
      }, 900);
    });

    floatingEls.current = [];
    setIsActive(false);
    setCurrentPlanet('antigravity');
  }, [onMouseMove, onMouseUp, onDblClick]);

  // ── Gravity stats (exposed for /gravity-stats command) ───────────────────────

  const getGravityStats = useCallback(() => {
    const s        = getStats();
    const sessions = s.sessions || [];
    return {
      count:          s.count || 0,
      longestSession: sessions.length ? Math.max(...sessions) : 0,
      averageSession: sessions.length
        ? Math.round(sessions.reduce((a, b) => a + b, 0) / sessions.length)
        : 0,
    };
  }, []);

  return { isActive, currentPlanet, triggerAntigravity, restoreGravity, setPlanet, getGravityStats };
}
