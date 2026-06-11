/* ============================================================
   SUMA — Shared components
   Exports to window at the bottom.
   ============================================================ */

/* ---------- Visual QR (deterministic pseudo-pattern) ---------- */
function makeQRMatrix(seed, n = 25) {
  // simple deterministic PRNG from a string seed
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const m = Array.from({ length: n }, () => Array(n).fill(0));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m[y][x] = rnd() > 0.52 ? 1 : 0;
  // finder patterns at 3 corners
  const stamp = (ox, oy) => {
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const edge = x === 0 || y === 0 || x === 6 || y === 6;
      const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
      m[oy + y][ox + x] = (edge || core) ? 1 : 0;
    }
    // quiet ring
    for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) {
      if (x === -1 || y === -1 || x === 7 || y === 7) {
        const yy = oy + y, xx = ox + x;
        if (yy >= 0 && yy < n && xx >= 0 && xx < n) m[yy][xx] = 0;
      }
    }
  };
  stamp(0, 0); stamp(n - 7, 0); stamp(0, n - 7);
  return m;
}
function QRVisual({ seed = 'SUMA', size = 200, fg = '#2B2925', bg = 'transparent', pad = 0 }) {
  const n = 25;
  const m = React.useMemo(() => makeQRMatrix(seed, n), [seed]);
  const cell = (size - pad * 2) / n;
  const rects = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (m[y][x]) rects.push(React.createElement('rect', {
      key: y + '-' + x, x: (pad + x * cell).toFixed(2), y: (pad + y * cell).toFixed(2),
      width: (cell + 0.4).toFixed(2), height: (cell + 0.4).toFixed(2), rx: (cell * 0.28).toFixed(2), fill: fg,
    }));
  }
  return React.createElement('svg', { width: size, height: size, viewBox: `0 0 ${size} ${size}`,
    style: { display: 'block', background: bg, borderRadius: 8 } }, rects);
}

/* ---------- Button ---------- */
function Button({ children, variant = 'primary', size = 'md', icon, iconRight, full, disabled, onClick, style }) {
  const [pressed, setPressed] = React.useState(false);
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    fontFamily: 'var(--font)', fontWeight: 600, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    borderRadius: 'var(--r-input)', width: full ? '100%' : 'auto', whiteSpace: 'nowrap',
    transition: 'transform .12s ease, background .15s ease, box-shadow .15s ease',
    transform: pressed ? 'scale(0.97)' : 'scale(1)', opacity: disabled ? 0.45 : 1,
    fontSize: size === 'lg' ? 17 : size === 'sm' ? 14 : 16,
    padding: size === 'lg' ? '17px 24px' : size === 'sm' ? '9px 14px' : '13px 20px',
    minHeight: size === 'lg' ? 56 : size === 'sm' ? 38 : 48,
  };
  const variants = {
    primary: { background: 'var(--primary)', color: 'var(--text-on-primary)', boxShadow: 'var(--shadow-sm)' },
    accent: { background: 'var(--accent)', color: 'var(--text-on-accent)', boxShadow: 'var(--shadow-sm)' },
    secondary: { background: 'transparent', color: 'var(--text-primary)', boxShadow: 'inset 0 0 0 1.5px var(--border-strong)' },
    tertiary: { background: 'transparent', color: 'var(--primary-dark)' },
    destructive: { background: 'var(--error-soft)', color: 'var(--error)' },
    soft: { background: 'var(--primary-soft)', color: 'var(--primary-dark)' },
  };
  return React.createElement('button', {
    disabled, onClick,
    onPointerDown: () => !disabled && setPressed(true),
    onPointerUp: () => setPressed(false), onPointerLeave: () => setPressed(false),
    style: { ...base, ...variants[variant], ...style },
  }, icon && React.createElement(Icon, { name: icon, size: size === 'lg' ? 22 : 18 }),
     React.createElement('span', null, children),
     iconRight && React.createElement(Icon, { name: iconRight, size: size === 'lg' ? 22 : 18 }));
}

/* ---------- TierBadge ---------- */
function TierBadge({ tier, t, size = 'md' }) {
  const map = {
    bronce: { c: 'var(--tier-bronce)', s: 'var(--tier-bronce-soft)', label: t.bronce },
    plata: { c: 'var(--tier-plata)', s: 'var(--tier-plata-soft)', label: t.plata },
    oro: { c: 'var(--tier-oro)', s: 'var(--tier-oro-soft)', label: t.oro },
  };
  const it = map[tier];
  const sm = size === 'sm';
  return React.createElement('span', { style: {
    display: 'inline-flex', alignItems: 'center', gap: 6, background: it.s, color: it.c,
    padding: sm ? '3px 9px 3px 7px' : '5px 12px 5px 9px', borderRadius: 'var(--r-pill)',
    fontWeight: 700, fontSize: sm ? 12 : 13, lineHeight: 1,
  } },
    React.createElement(Icon, { name: 'star', size: sm ? 12 : 14, color: it.c, fill: it.c, stroke: 0 }),
    it.label);
}

/* ---------- Chip / filter ---------- */
function Chip({ children, active, onClick, icon }) {
  return React.createElement('button', { onClick, style: {
    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 15px', borderRadius: 'var(--r-pill)',
    border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 600, fontSize: 14,
    background: active ? 'var(--primary)' : 'var(--bg-surface-alt)',
    color: active ? 'var(--text-on-primary)' : 'var(--text-secondary)',
    transition: 'all .15s ease', whiteSpace: 'nowrap',
  } }, icon && React.createElement(Icon, { name: icon, size: 15 }), children);
}

/* ---------- Card ---------- */
function Card({ children, onClick, style, pad = 16, elevated }) {
  const [p, setP] = React.useState(false);
  return React.createElement('div', {
    onClick,
    onPointerDown: () => onClick && setP(true), onPointerUp: () => setP(false), onPointerLeave: () => setP(false),
    style: {
      background: 'var(--bg-surface)', borderRadius: 'var(--r-card)', padding: pad,
      border: '1px solid var(--border)', boxShadow: elevated ? 'var(--shadow-md)' : 'var(--shadow-sm)',
      cursor: onClick ? 'pointer' : 'default', transition: 'transform .12s ease',
      transform: p ? 'scale(0.985)' : 'scale(1)', ...style,
    } }, children);
}

/* ---------- Progress bar ---------- */
function Progress({ value, color = 'var(--accent)', track = 'var(--bg-surface-alt)', h = 8 }) {
  return React.createElement('div', { style: { background: track, borderRadius: 999, height: h, overflow: 'hidden', width: '100%' } },
    React.createElement('div', { style: {
      width: Math.max(0, Math.min(100, value)) + '%', height: '100%', background: color,
      borderRadius: 999, transition: 'width .6s cubic-bezier(.2,.8,.2,1)',
    } }));
}

/* ---------- Confetti (subtle) ---------- */
function Confetti({ run }) {
  if (!run) return null;
  const colors = ['#5C8A6B', '#C97B5A', '#D4A745', '#E3EDE5'];
  const bits = React.useMemo(() => Array.from({ length: 26 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.25, dur: 1.4 + Math.random() * 0.9,
    rot: Math.random() * 360, size: 6 + Math.random() * 6, color: colors[i % colors.length],
    drift: (Math.random() - 0.5) * 80,
  })), [run]);
  return React.createElement('div', { style: { position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 50 } },
    bits.map((b, i) => React.createElement('div', { key: i, style: {
      position: 'absolute', top: '-10%', left: b.left + '%', width: b.size, height: b.size * 0.6,
      background: b.color, borderRadius: 2, opacity: 0.95,
      animation: `sumaFall ${b.dur}s ${b.delay}s cubic-bezier(.3,.6,.4,1) forwards`,
      '--drift': b.drift + 'px', '--rot': b.rot + 'deg',
    } })));
}

/* ---------- Toast ---------- */
function Toast({ show, children, icon = 'checkCircle' }) {
  return React.createElement('div', { style: {
    position: 'absolute', bottom: 96, left: '50%', transform: `translateX(-50%) translateY(${show ? 0 : 20}px)`,
    opacity: show ? 1 : 0, pointerEvents: 'none', transition: 'all .3s cubic-bezier(.2,.8,.2,1)',
    background: 'var(--text-primary)', color: 'var(--bg-surface)', padding: '12px 18px',
    borderRadius: 'var(--r-pill)', display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, fontWeight: 600,
    boxShadow: 'var(--shadow-lg)', zIndex: 60, whiteSpace: 'nowrap',
  } }, React.createElement(Icon, { name: icon, size: 18 }), children);
}

window.QRVisual = QRVisual;
window.Button = Button;
window.TierBadge = TierBadge;
window.Chip = Chip;
window.Card = Card;
window.Progress = Progress;
window.Confetti = Confetti;
window.Toast = Toast;
