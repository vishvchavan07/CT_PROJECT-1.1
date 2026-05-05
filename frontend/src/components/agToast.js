/**
 * DOM-based toast notifications — no React needed,
 * callable from anywhere (hooks, utils, event handlers).
 */
export function showToast(msg, { color = 'linear-gradient(135deg,#6366F1,#22D3EE)', duration = 3000 } = {}) {
  const el = document.createElement('div');
  Object.assign(el.style, {
    position:      'fixed',
    bottom:        '28px',
    left:          '50%',
    transform:     'translateX(-50%) translateY(18px)',
    background:    color,
    color:         '#fff',
    padding:       '10px 24px',
    borderRadius:  '100px',
    fontSize:      '13px',
    fontWeight:    '700',
    letterSpacing: '0.04em',
    zIndex:        '9999999',
    opacity:       '0',
    transition:    'all 0.35s cubic-bezier(0.16,1,0.3,1)',
    pointerEvents: 'none',
    fontFamily:    "'Inter', sans-serif",
    boxShadow:     '0 4px 24px rgba(0,0,0,0.5)',
    whiteSpace:    'nowrap',
  });
  el.textContent = msg;
  document.body.appendChild(el);

  requestAnimationFrame(() => {
    el.style.opacity   = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    el.style.opacity   = '0';
    el.style.transform = 'translateX(-50%) translateY(18px)';
    setTimeout(() => el.remove(), 380);
  }, duration);
}
