/* ============================================================
   SUMA — Client app: QR, Rewards, Redeem, History, Promos
   ============================================================ */

/* ===================== MI QR ===================== */
function QRScreen({ t, data, nav }) {
  const [full, setFull] = React.useState(false);
  const u = data.user;
  if (full) {
    return React.createElement('div', { onClick: () => setFull(false), style: {
      position: 'absolute', inset: 0, background: '#FFFFFF', zIndex: 80, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 24, padding: 32, cursor: 'pointer',
    } },
      React.createElement('div', { style: { fontSize: 13, fontWeight: 700, color: '#A39C93', letterSpacing: '0.04em', textTransform: 'uppercase' } }, '☀ ' + t.brightnessNote),
      React.createElement('div', { style: { background: '#fff', padding: 8, borderRadius: 16 } },
        React.createElement(QRVisual, { seed: u.membership, size: 260, fg: '#000' })),
      React.createElement('div', { style: { textAlign: 'center' } },
        React.createElement('div', { style: { fontSize: 22, fontWeight: 800, color: '#2B2925' } }, u.firstName + ' ' + u.lastName),
        React.createElement('div', { className: 't-num', style: { fontSize: 14, color: '#6E6760', marginTop: 2, letterSpacing: '0.04em' } }, u.membership)),
      React.createElement('div', { style: { fontSize: 13, color: '#A39C93' } }, t.tapToExit));
  }
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.myQRTitle, onBack: () => nav('home') }),
    React.createElement('div', { style: { textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14, margin: '4px 8px 20px' } }, t.showAtRegister),
    // QR card
    React.createElement('div', { style: {
      background: 'var(--bg-surface)', borderRadius: 'var(--r-qr)', padding: 24, border: '1px solid var(--border)',
      boxShadow: 'var(--shadow-md)', textAlign: 'center', position: 'relative', overflow: 'hidden',
    } },
      React.createElement('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'var(--primary)' } }),
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 18, marginTop: 6 } },
        React.createElement(Avatar, { initial: u.initial, size: 40 }),
        React.createElement('div', { style: { textAlign: 'left' } },
          React.createElement('div', { style: { fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' } }, u.firstName + ' ' + u.lastName),
          React.createElement(TierBadge, { tier: u.tier, t, size: 'sm' }))),
      React.createElement('div', { style: { background: '#fff', borderRadius: 16, padding: 14, display: 'inline-block', border: '1px solid var(--border)' } },
        React.createElement(QRVisual, { seed: u.membership, size: 200, fg: '#2B2925' })),
      React.createElement('div', { style: { marginTop: 16 } },
        React.createElement('div', { style: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' } }, t.membership),
        React.createElement('div', { className: 't-num', style: { fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginTop: 2 } }, u.membership))),
    React.createElement('div', { style: { marginTop: 16 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, icon: 'sparkle', onClick: () => setFull(true) }, t.fullBright)),
    React.createElement('div', { style: { textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 10 } }, t.brightnessNote));
}

/* ===================== REWARDS CATALOG ===================== */
function RewardsScreen({ t, data, balance, nav }) {
  const [filter, setFilter] = React.useState('all');
  const list = data.rewards.filter(r => filter === 'all' ? true : r.cost <= balance);
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.rewardsTitle, onBack: () => nav('home') }),
    React.createElement('div', { style: { color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 } }, t.catalogSub),
    React.createElement(BalancePill, { balance, t }),
    React.createElement('div', { style: { display: 'flex', gap: 8, margin: '16px 0', overflowX: 'auto', padding: '2px 18px', marginLeft: -18, marginRight: -18 } },
      React.createElement(Chip, { active: filter === 'all', onClick: () => setFilter('all') }, t.filterAll),
      React.createElement(Chip, { active: filter === 'aff', onClick: () => setFilter('aff'), icon: 'check' }, t.filterAffordable)),
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } },
      list.map(r => React.createElement(RewardCard, { key: r.id, r, t, balance, onClick: () => nav('rewardDetail', r) }))));
}
function BalancePill({ balance, t }) {
  return React.createElement('div', { style: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--accent-soft)', padding: '8px 14px', borderRadius: 'var(--r-pill)' } },
    React.createElement(Icon, { name: 'star', size: 16, color: 'var(--accent)', fill: 'var(--accent)', stroke: 0 }),
    React.createElement('span', { style: { fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' } }, t.balance + ':'),
    React.createElement('span', { className: 't-num', style: { fontSize: 15, fontWeight: 800, color: 'var(--accent-dark)' } }, balance.toLocaleString('es-MX') + ' ' + t.pts));
}
function RewardCard({ r, t, balance, onClick }) {
  const afford = balance >= r.cost;
  return React.createElement('div', { onClick, style: {
    background: 'var(--bg-surface)', borderRadius: 'var(--r-card)', border: '1px solid var(--border)', overflow: 'hidden',
    cursor: 'pointer', boxShadow: 'var(--shadow-sm)', opacity: afford ? 1 : 0.72,
  } },
    React.createElement('div', { style: { height: 96, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center', fontSize: 42 } }, r.emoji),
    React.createElement('div', { style: { padding: 13 } },
      React.createElement('div', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.25 } }, r.name),
      React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 9 } }, r.sub),
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } },
        React.createElement('span', { className: 't-num', style: { fontSize: 15, fontWeight: 800, color: 'var(--accent)' } }, r.cost + ' ' + t.pts),
        afford
          ? React.createElement('span', { style: { fontSize: 11, fontWeight: 700, color: 'var(--primary-dark)', background: 'var(--primary-soft)', padding: '3px 8px', borderRadius: 999 } }, '✓')
          : React.createElement('span', { style: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' } }, '−' + (r.cost - balance)))));
}

/* ===================== REWARD DETAIL + REDEEM FLOW ===================== */
function RewardDetailScreen({ t, reward, balance, onRedeem, nav }) {
  const [confirm, setConfirm] = React.useState(false);
  const afford = balance >= reward.cost;
  const after = balance - reward.cost;
  return React.createElement('div', { style: { padding: '0 18px 24px', position: 'relative' } },
    React.createElement(TopBar, { title: '', onBack: () => nav('rewards') }),
    React.createElement('div', { style: { height: 180, background: 'var(--bg-surface-alt)', borderRadius: 'var(--r-card)', display: 'grid', placeItems: 'center', fontSize: 72, marginBottom: 18 } }, reward.emoji),
    React.createElement('h1', { style: { fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 4px' } }, reward.name),
    React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 16 } }, reward.sub),
    React.createElement('div', { style: { display: 'flex', gap: 12, marginBottom: 18 } },
      React.createElement(InfoTile, { label: t.cost, value: reward.cost + ' ' + t.pts, accent: true }),
      React.createElement(InfoTile, { label: t.yourBalanceAfter, value: afford ? after.toLocaleString('es-MX') + ' ' + t.pts : '—' })),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 16, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 16 } },
      React.createElement('strong', { style: { color: 'var(--text-primary)' } }, t.validUntil + ' ' + reward.vig + '. '),
      'Válido en cualquier sucursal Sushi Naka presentando tu código de canje en caja. No acumulable con otras promociones.'),
    React.createElement(Button, { variant: 'accent', size: 'lg', full: true, disabled: !afford, icon: 'gift', onClick: () => setConfirm(true) },
      afford ? t.redeemFor + ' ' + reward.cost + ' ' + t.pts : t.locked + ' ' + (reward.cost - balance) + ' ' + t.pts),
    // confirm sheet
    React.createElement(Sheet, { open: confirm, onClose: () => setConfirm(false) },
      React.createElement('div', { style: { textAlign: 'center', padding: '4px 4px 8px' } },
        React.createElement('div', { style: { fontSize: 48, marginBottom: 10 } }, reward.emoji),
        React.createElement('h2', { style: { fontSize: 20, fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' } }, t.redeemQuestion),
        React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 4 } }, reward.name),
        React.createElement('div', { style: { fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 } },
          t.willDeduct + ' ', React.createElement('strong', { className: 't-num', style: { color: 'var(--accent)' } }, reward.cost + ' ' + t.pts),
          ' · ' + t.newBalance + ' ', React.createElement('strong', { className: 't-num', style: { color: 'var(--text-primary)' } }, after.toLocaleString('es-MX'))),
        React.createElement('div', { style: { display: 'flex', gap: 10 } },
          React.createElement(Button, { variant: 'secondary', full: true, onClick: () => setConfirm(false) }, t.cancel),
          React.createElement(Button, { variant: 'accent', full: true, onClick: () => { setConfirm(false); onRedeem(reward); } }, t.confirmRedeem)))));
}
function InfoTile({ label, value, accent }) {
  return React.createElement('div', { style: { flex: 1, background: accent ? 'var(--accent-soft)' : 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', padding: '12px 14px' } },
    React.createElement('div', { style: { fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 3 } }, label),
    React.createElement('div', { className: 't-num', style: { fontSize: 17, fontWeight: 800, color: accent ? 'var(--accent-dark)' : 'var(--text-primary)' } }, value));
}

/* ===================== REDEEM SUCCESS ===================== */
function RedeemSuccessScreen({ t, reward, code, nav }) {
  const [confetti, setConfetti] = React.useState(true);
  React.useEffect(() => { const id = setTimeout(() => setConfetti(false), 1700); return () => clearTimeout(id); }, []);
  return React.createElement('div', { style: { padding: '0 18px 24px', position: 'relative', minHeight: '100%' } },
    React.createElement(Confetti, { run: confetti }),
    React.createElement('div', { style: { textAlign: 'center', paddingTop: 30 } },
      React.createElement('div', { style: { width: 76, height: 76, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 18px', animation: 'sumaPop .5s cubic-bezier(.2,1.2,.4,1)' } },
        React.createElement(Icon, { name: 'check', size: 38, color: 'var(--primary)', stroke: 2.4 })),
      React.createElement('h1', { style: { fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px' } }, t.redeemSuccess),
      React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 24 } }, t.redeemSuccessSub)),
    React.createElement('div', { style: { background: 'var(--bg-surface)', borderRadius: 'var(--r-qr)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)', padding: 24, textAlign: 'center' } },
      React.createElement('div', { style: { fontSize: 40, marginBottom: 6 } }, reward.emoji),
      React.createElement('div', { style: { fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 18 } }, reward.name),
      React.createElement('div', { style: { background: '#fff', borderRadius: 14, padding: 12, display: 'inline-block', border: '1px solid var(--border)' } },
        React.createElement(QRVisual, { seed: code, size: 150, fg: '#2B2925' })),
      React.createElement('div', { style: { marginTop: 16 } },
        React.createElement('div', { style: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' } }, t.redemptionCode),
        React.createElement('div', { className: 't-num', style: { fontSize: 22, fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.12em', marginTop: 2 } }, code))),
    React.createElement('div', { style: { marginTop: 18 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, onClick: () => nav('home') }, t.done)));
}

/* ===================== HISTORY ===================== */
function HistoryScreen({ t, data, nav }) {
  const [filter, setFilter] = React.useState('all');
  const list = data.history.filter(h => filter === 'all' ? true : filter === 'earn' ? h.type === 'earn' : h.type === 'redeem');
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.historyTitle, onBack: () => nav('home') }),
    React.createElement('div', { style: { display: 'flex', gap: 8, margin: '4px 0 16px' } },
      React.createElement(Chip, { active: filter === 'all', onClick: () => setFilter('all') }, t.filterAll),
      React.createElement(Chip, { active: filter === 'earn', onClick: () => setFilter('earn') }, t.filterEarned),
      React.createElement(Chip, { active: filter === 'redeem', onClick: () => setFilter('redeem') }, t.filterRedeemed)),
    list.length === 0
      ? React.createElement(EmptyState, { emoji: '🧾', title: 'Sin movimientos', sub: 'Cuando acumules o canjees puntos aparecerán aquí.' })
      : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
          list.map(h => React.createElement(HistoryRow, { key: h.id, h, t, onClick: () => nav('txDetail', h) }))));
}

/* ===================== TX DETAIL ===================== */
function TxDetailScreen({ t, tx, balance, nav }) {
  const earn = tx.type === 'earn';
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: earn ? t.earned : t.redeemed, onBack: () => nav('history') }),
    React.createElement('div', { style: { textAlign: 'center', padding: '20px 0 24px' } },
      React.createElement('div', { style: { width: 64, height: 64, borderRadius: '50%', background: earn ? 'var(--primary-soft)' : 'var(--accent-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 14px' } },
        React.createElement(Icon, { name: earn ? 'arrowUp' : 'gift', size: 30, color: earn ? 'var(--primary)' : 'var(--accent)' })),
      React.createElement('div', { className: 't-num', style: { fontSize: 40, fontWeight: 800, color: earn ? 'var(--primary)' : 'var(--accent)' } }, (earn ? '+' : '') + tx.pts + ' ' + t.pts),
      React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginTop: 2 } }, tx.place)),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' } },
      React.createElement(DetailRow, { label: t.today.replace('Hoy', 'Fecha').replace('Today','Date').replace("Aujourd'hui",'Date'), value: tx.date }),
      tx.amount && React.createElement(DetailRow, { label: t.spent, value: pesos(tx.amount) }),
      React.createElement(DetailRow, { label: earn ? t.pointsGranted : t.pointsDeducted, value: (earn ? '+' : '') + tx.pts + ' ' + t.pts }),
      React.createElement(DetailRow, { label: t.balance, value: balance.toLocaleString('es-MX') + ' ' + t.pts, last: true })));
}
function DetailRow({ label, value, last }) {
  return React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '14px 16px', borderBottom: last ? 'none' : '1px solid var(--border)' } },
    React.createElement('span', { style: { fontSize: 14, color: 'var(--text-secondary)' } }, label),
    React.createElement('span', { className: 't-num', style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' } }, value));
}

/* ===================== PROMOS LIST + DETAIL ===================== */
function PromosScreen({ t, data, nav }) {
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.promosMonth, onBack: () => nav('home') }),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 } },
      data.promos.map(p => {
        const bg = { accent: 'var(--accent-soft)', primary: 'var(--primary-soft)', tier: 'var(--tier-oro-soft)' }[p.color];
        const tagc = { accent: 'var(--accent)', primary: 'var(--primary)', tier: 'var(--tier-oro)' }[p.color];
        return React.createElement('div', { key: p.id, onClick: () => nav('promoDetail', p), style: { display: 'flex', gap: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 14, cursor: 'pointer', boxShadow: 'var(--shadow-sm)' } },
          React.createElement('div', { style: { width: 64, height: 64, borderRadius: 16, background: bg, display: 'grid', placeItems: 'center', fontSize: 32, flexShrink: 0 } }, p.emoji),
          React.createElement('div', { style: { flex: 1 } },
            React.createElement('span', { style: { fontSize: 11, fontWeight: 700, color: tagc, background: bg, padding: '2px 8px', borderRadius: 999 } }, p.tag),
            React.createElement('div', { style: { fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: '6px 0 2px' } }, p.title),
            React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)' } }, p.sub)),
          React.createElement('div', { style: { alignSelf: 'center' } }, React.createElement(Icon, { name: 'chevronRight', size: 20, color: 'var(--text-muted)' }))); })));
}
function PromoDetailScreen({ t, promo, nav }) {
  const bg = { accent: 'var(--accent-soft)', primary: 'var(--primary-soft)', tier: 'var(--tier-oro-soft)' }[promo.color];
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: '', onBack: () => nav('promos') }),
    React.createElement('div', { style: { height: 200, background: bg, borderRadius: 'var(--r-card)', display: 'grid', placeItems: 'center', fontSize: 84, marginBottom: 18 } }, promo.emoji),
    React.createElement('span', { style: { fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)', background: 'var(--primary-soft)', padding: '4px 10px', borderRadius: 999 } }, promo.tag),
    React.createElement('h1', { style: { fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', margin: '12px 0 4px' } }, promo.title),
    React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 18 } }, promo.sub),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 16, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 } },
      'Presenta tu código QR en caja para aplicar esta promoción. Válida en sucursales participantes de Sushi Naka en Pachuca. Sujeta a disponibilidad. ',
      React.createElement('strong', { style: { color: 'var(--text-primary)' } }, t.validUntil + ' 30 jun 2026.')),
    React.createElement('div', { style: { marginTop: 18 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, icon: 'qr', onClick: () => nav('qr') }, t.seeQRcode)));
}

/* ===================== Shared bits ===================== */
function TopBar({ title, onBack, right }) {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0 14px', minHeight: 56 } },
    onBack && React.createElement('button', { onClick: onBack, style: { width: 40, height: 40, marginLeft: -8, borderRadius: 'var(--r-pill)', border: 'none', background: 'transparent', display: 'grid', placeItems: 'center', cursor: 'pointer' } },
      React.createElement(Icon, { name: 'chevronLeft', size: 24, color: 'var(--text-primary)' })),
    React.createElement('h1', { style: { flex: 1, fontSize: 19, fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' } }, title),
    right);
}
function Avatar({ initial, size = 40 }) {
  return React.createElement('div', { style: { width: size, height: size, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: size * 0.42, flexShrink: 0 } }, initial);
}
function EmptyState({ emoji, title, sub, cta, onCta }) {
  return React.createElement('div', { style: { textAlign: 'center', padding: '48px 24px' } },
    React.createElement('div', { style: { width: 80, height: 80, borderRadius: '50%', background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center', fontSize: 36, margin: '0 auto 16px' } }, emoji),
    React.createElement('div', { style: { fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 } }, title),
    React.createElement('div', { style: { fontSize: 14, color: 'var(--text-secondary)', maxWidth: 240, margin: '0 auto', lineHeight: 1.5 } }, sub),
    cta && React.createElement('div', { style: { marginTop: 18 } }, React.createElement(Button, { variant: 'soft', onClick: onCta }, cta)));
}
function Sheet({ open, onClose, children }) {
  return React.createElement('div', { style: { position: 'absolute', inset: 0, zIndex: 70, pointerEvents: open ? 'auto' : 'none' } },
    React.createElement('div', { onClick: onClose, style: { position: 'absolute', inset: 0, background: 'rgba(43,41,37,0.42)', opacity: open ? 1 : 0, transition: 'opacity .3s ease' } }),
    React.createElement('div', { style: { position: 'absolute', left: 0, right: 0, bottom: 0, background: 'var(--bg-surface)', borderRadius: 'var(--r-sheet) var(--r-sheet) 0 0', padding: '12px 20px 24px', transform: open ? 'translateY(0)' : 'translateY(100%)', transition: 'transform .34s cubic-bezier(.2,.8,.2,1)', boxShadow: 'var(--shadow-pop)' } },
      React.createElement('div', { style: { width: 40, height: 4, borderRadius: 999, background: 'var(--border-strong)', margin: '0 auto 16px' } }),
      children));
}

Object.assign(window, { QRScreen, RewardsScreen, RewardDetailScreen, RedeemSuccessScreen, HistoryScreen, TxDetailScreen, PromosScreen, PromoDetailScreen, TopBar, Avatar, EmptyState, Sheet, InfoTile, BalancePill });
