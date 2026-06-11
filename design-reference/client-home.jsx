/* ============================================================
   SUMA — Client app screens
   ============================================================ */
const { useState } = React;

function pesos(n) { return '$' + n.toLocaleString('es-MX'); }
function tierProgress(lifetime, tiers, tier) {
  const cur = tiers[tier];
  if (!cur.next) return { pct: 100, remain: 0, nextLabel: null };
  const span = cur.next - cur.min;
  const done = lifetime - cur.min;
  return { pct: Math.max(0, Math.min(100, (done / span) * 100)), remain: cur.next - lifetime,
    nextLabel: tier === 'bronce' ? 'plata' : 'oro' };
}

/* ===================== POINTS HERO (3 variants) ===================== */
function PointsHero({ t, data, variant, onQR }) {
  const { points, lifetime, tier } = data.user;
  const prog = tierProgress(lifetime, data.tiers, tier);

  // Variant A: terracotta filled hero card
  if (variant === 'a') {
    return React.createElement('div', { style: {
      background: 'linear-gradient(150deg, var(--accent) 0%, var(--accent-dark) 100%)',
      borderRadius: 'var(--r-card)', padding: 22, color: 'var(--text-on-accent)',
      boxShadow: 'var(--shadow-md)', position: 'relative', overflow: 'hidden',
    } },
      React.createElement('div', { style: { position: 'absolute', right: -30, top: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.10)' } }),
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } },
        React.createElement('span', { style: { fontSize: 13, fontWeight: 600, opacity: 0.9 } }, t.yourPoints),
        React.createElement(TierBadgeOnDark, { tier, t })),
      React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 } },
        React.createElement('span', { className: 't-num', style: { fontSize: 46, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1 } }, points.toLocaleString('es-MX')),
        React.createElement('span', { style: { fontSize: 15, fontWeight: 600, opacity: 0.9 } }, t.pts)),
      React.createElement('div', { style: { fontSize: 13, opacity: 0.85, marginTop: 4 } }, t.equalsIn + ' ' + pesos(points)),
      React.createElement(HeroProgress, { prog, t, onDark: true }),
      React.createElement(HeroQRButton, { t, onQR, onDark: true }));
  }

  // Variant C: minimal — big number on cream, no card fill
  if (variant === 'c') {
    return React.createElement('div', { style: { padding: '4px 4px 8px' } },
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 } },
        React.createElement('span', { style: { fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' } }, t.yourPoints),
        React.createElement(TierBadge, { tier, t, size: 'sm' })),
      React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', gap: 10 } },
        React.createElement('span', { className: 't-num', style: { fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--accent)', lineHeight: 1.05 } }, points.toLocaleString('es-MX')),
        React.createElement('span', { style: { fontSize: 16, fontWeight: 700, color: 'var(--text-muted)' } }, t.pts)),
      React.createElement('div', { style: { fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 } }, t.equalsIn + ' ', React.createElement('strong', { style: { color: 'var(--text-primary)' } }, pesos(points))),
      React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 16 } },
        React.createElement(HeroProgress, { prog, t }),
        React.createElement(HeroQRButton, { t, onQR })));
  }

  // Variant B (default): white surface card, sage accents
  return React.createElement('div', { style: {
    background: 'var(--bg-surface)', borderRadius: 'var(--r-card)', padding: 22,
    border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)', position: 'relative', overflow: 'hidden',
  } },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } },
      React.createElement('span', { style: { fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' } }, t.yourPoints),
      React.createElement(TierBadge, { tier, t })),
    React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 } },
      React.createElement('span', { className: 't-num', style: { fontSize: 48, fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--accent)', lineHeight: 1 } }, points.toLocaleString('es-MX')),
      React.createElement('span', { style: { fontSize: 15, fontWeight: 700, color: 'var(--text-muted)' } }, t.pts)),
    React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 } }, t.equalsIn + ' ', React.createElement('strong', { style: { color: 'var(--text-primary)' } }, pesos(points))),
    React.createElement(HeroProgress, { prog, t }),
    React.createElement(HeroQRButton, { t, onQR }));
}

function HeroProgress({ prog, t, onDark }) {
  if (prog.nextLabel === null) return React.createElement('div', { style: { marginTop: 16, fontSize: 13, fontWeight: 600, color: onDark ? 'rgba(255,255,255,0.9)' : 'var(--primary-dark)' } }, '✦ ' + t.oro + ' — máximo nivel');
  return React.createElement('div', { style: { marginTop: 16 } },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, color: onDark ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)', fontWeight: 600 } },
      React.createElement('span', null, prog.remain + ' ' + t.pts + ' ' + t.toNextLevel + ' ' + t[prog.nextLabel]),
      React.createElement('span', null, Math.round(prog.pct) + '%')),
    React.createElement(Progress, { value: prog.pct, color: onDark ? 'rgba(255,255,255,0.95)' : 'var(--accent)', track: onDark ? 'rgba(255,255,255,0.25)' : 'var(--bg-surface-alt)' }));
}
function HeroQRButton({ t, onQR, onDark }) {
  return React.createElement('button', { onClick: onQR, style: {
    marginTop: 16, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '13px', borderRadius: 'var(--r-input)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)',
    fontWeight: 700, fontSize: 15,
    background: onDark ? 'rgba(255,255,255,0.18)' : 'var(--primary-soft)',
    color: onDark ? '#fff' : 'var(--primary-dark)',
  } }, React.createElement(Icon, { name: 'qr', size: 19 }), t.seeQRcode);
}
function TierBadgeOnDark({ tier, t }) {
  const label = { bronce: t.bronce, plata: t.plata, oro: t.oro }[tier];
  return React.createElement('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.22)', color: '#fff', padding: '5px 12px 5px 9px', borderRadius: 999, fontWeight: 700, fontSize: 13 } },
    React.createElement(Icon, { name: 'star', size: 14, color: '#fff', fill: '#fff', stroke: 0 }), label);
}

/* ===================== HOME ===================== */
function HomeScreen({ t, data, lang, homeVariant, nav }) {
  const greet = (() => { const h = new Date().getHours(); return h < 12 ? t.greetMorning : h < 19 ? t.greetAfternoon : t.greetEvening; })();
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    // header
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0 18px' } },
      React.createElement('div', null,
        React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 } }, greet + ','),
        React.createElement('div', { style: { fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', whiteSpace: 'nowrap' } }, data.user.firstName + ' 👋')),
      React.createElement('button', { onClick: () => nav('notifications'), style: { position: 'relative', width: 44, height: 44, borderRadius: 'var(--r-pill)', border: '1px solid var(--border)', background: 'var(--bg-surface)', display: 'grid', placeItems: 'center', cursor: 'pointer' } },
        React.createElement(Icon, { name: 'bell', size: 21, color: 'var(--text-primary)' }),
        React.createElement('span', { style: { position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 999, background: 'var(--accent)', border: '2px solid var(--bg-surface)' } }))),

    React.createElement(PointsHero, { t, data, variant: homeVariant, onQR: () => nav('qr') }),

    // birthday banner
    data.user.birthday && React.createElement('div', { style: { marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 'var(--r-card)', background: 'var(--accent-soft)', border: '1px solid var(--border)' } },
      React.createElement('div', { style: { fontSize: 24 } }, '🎁'),
      React.createElement('div', { style: { flex: 1 } },
        React.createElement('div', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' } }, t.birthdayBanner)),
      React.createElement('button', { onClick: () => nav('rewards'), style: { fontFamily: 'var(--font)', fontWeight: 700, fontSize: 13, color: 'var(--accent-dark)', background: 'none', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' } }, t.redeemNow)),

    // promos carousel
    React.createElement(SectionHead, { title: t.promosMonth, onSee: () => nav('promos') }),
    React.createElement('div', { style: { display: 'flex', gap: 12, overflowX: 'auto', padding: '2px 18px 4px', margin: '0 -18px', scrollSnapType: 'x mandatory' } },
      data.promos.map(p => React.createElement(PromoCard, { key: p.id, p, t, onClick: () => nav('promoDetail', p) }))),

    // quick actions
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 18 } },
      React.createElement(QuickAction, { icon: 'gift', label: t.rewardsShort, sub: data.rewards.length + ' disponibles', onClick: () => nav('rewards'), tone: 'primary' }),
      React.createElement(QuickAction, { icon: 'clock', label: t.historyShort, sub: t.recentActivity, onClick: () => nav('history'), tone: 'accent' })),

    // recent activity
    React.createElement(SectionHead, { title: t.recentActivity, onSee: () => nav('history') }),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
      data.history.slice(0, 3).map(h => React.createElement(HistoryRow, { key: h.id, h, t, onClick: () => nav('txDetail', h) }))));
}

function SectionHead({ title, onSee }) {
  const t = window.__sumaT || {};
  return React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '22px 0 12px' } },
    React.createElement('h2', { style: { fontSize: 17, fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--text-primary)', margin: 0 } }, title),
    onSee && React.createElement('button', { onClick: onSee, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: 'var(--primary-dark)' } }, t.seeAll || 'Ver todo'));
}

function PromoCard({ p, t, onClick }) {
  const bg = { accent: 'var(--accent-soft)', primary: 'var(--primary-soft)', tier: 'var(--tier-oro-soft)' }[p.color];
  const tagc = { accent: 'var(--accent)', primary: 'var(--primary)', tier: 'var(--tier-oro)' }[p.color];
  return React.createElement('div', { onClick, style: {
    minWidth: 230, width: 230, scrollSnapAlign: 'start', background: 'var(--bg-surface)', borderRadius: 'var(--r-card)',
    border: '1px solid var(--border)', overflow: 'hidden', cursor: 'pointer', boxShadow: 'var(--shadow-sm)', flexShrink: 0,
  } },
    React.createElement('div', { style: { height: 92, background: bg, display: 'grid', placeItems: 'center', fontSize: 40, position: 'relative' } },
      p.emoji,
      React.createElement('span', { style: { position: 'absolute', top: 10, left: 10, background: tagc, color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999 } }, p.tag)),
    React.createElement('div', { style: { padding: '12px 14px 14px' } },
      React.createElement('div', { style: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 } }, p.title),
      React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)' } }, p.sub)));
}

function QuickAction({ icon, label, sub, onClick, tone }) {
  const c = tone === 'accent' ? 'var(--accent)' : 'var(--primary)';
  const s = tone === 'accent' ? 'var(--accent-soft)' : 'var(--primary-soft)';
  return React.createElement('button', { onClick, style: {
    background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 16,
    textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--font)', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 10,
  } },
    React.createElement('div', { style: { width: 42, height: 42, borderRadius: 12, background: s, display: 'grid', placeItems: 'center' } },
      React.createElement(Icon, { name: icon, size: 22, color: c })),
    React.createElement('div', null,
      React.createElement('div', { style: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' } }, label),
      React.createElement('div', { style: { fontSize: 12, color: 'var(--text-secondary)', marginTop: 1 } }, sub)));
}

function HistoryRow({ h, t, onClick }) {
  const earn = h.type === 'earn';
  return React.createElement('div', { onClick, style: { display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', cursor: 'pointer' } },
    React.createElement('div', { style: { width: 40, height: 40, borderRadius: 11, background: earn ? 'var(--primary-soft)' : 'var(--accent-soft)', display: 'grid', placeItems: 'center', flexShrink: 0 } },
      React.createElement(Icon, { name: earn ? 'arrowUp' : 'gift', size: 19, color: earn ? 'var(--primary)' : 'var(--accent)' })),
    React.createElement('div', { style: { flex: 1, minWidth: 0 } },
      React.createElement('div', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, h.place),
      React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)' } }, h.date)),
    React.createElement('div', { className: 't-num', style: { fontSize: 15, fontWeight: 800, color: earn ? 'var(--primary)' : 'var(--accent)' } }, (earn ? '+' : '') + h.pts));
}

window.HomeScreen = HomeScreen;
window.HistoryRow = HistoryRow;
window.SectionHead = SectionHead;
window.PromoCard = PromoCard;
window.pesos = pesos;
window.tierProgress = tierProgress;
