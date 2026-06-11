/* ============================================================
   SUMA — Staff/Business app screens
   Functional, fast, high-legibility. Big tap targets.
   ============================================================ */

/* ===================== STAFF DASHBOARD ===================== */
function StaffDashboard({ t, nav }) {
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0 18px', gap: 12 } },
      React.createElement('div', { style: { minWidth: 0 } },
        React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 } }, 'Sushi Naka — Centro'),
        React.createElement('div', { style: { fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap' } }, t.staffToday)),
      React.createElement(Avatar, { initial: 'C', size: 44 })),
    // stats row
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 18 } },
      React.createElement(StaffStat, { value: '38', label: t.customersToday, icon: 'user', tone: 'primary' }),
      React.createElement(StaffStat, { value: '1,204', label: t.pointsToday, icon: 'star', tone: 'accent' }),
      React.createElement(StaffStat, { value: '7', label: t.redemptionsToday, icon: 'gift', tone: 'tier' })),
    // big scan button
    React.createElement('button', { onClick: () => nav('scan'), style: {
      width: '100%', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 'var(--r-card)',
      padding: '28px 24px', cursor: 'pointer', fontFamily: 'var(--font)', boxShadow: 'var(--shadow-md)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
    } },
      React.createElement('div', { style: { width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center' } },
        React.createElement(Icon, { name: 'scan', size: 38, color: '#fff' })),
      React.createElement('span', { style: { fontSize: 22, fontWeight: 800 } }, t.bigScan),
      React.createElement('span', { style: { fontSize: 14, opacity: 0.85 } }, t.staffScanSub)),
    // recent
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '24px 0 12px' } },
      React.createElement('h2', { style: { fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', margin: 0 } }, t.staffHistory),
      React.createElement('button', { onClick: () => nav('staffHistory'), style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: 'var(--primary-dark)' } }, t.seeAll)),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
      [
        { n: 'Mariana R.', earn: true, pts: 28, time: '14:20' },
        { n: 'José L.', earn: false, pts: -60, time: '14:02' },
        { n: 'Andrea M.', earn: true, pts: 41, time: '13:47' },
      ].map((r, i) => React.createElement(StaffTxRow, { key: i, r, t }))));
}
function StaffStat({ value, label, icon, tone }) {
  const c = tone === 'accent' ? 'var(--accent)' : tone === 'tier' ? 'var(--tier-oro)' : 'var(--primary)';
  const s = tone === 'accent' ? 'var(--accent-soft)' : tone === 'tier' ? 'var(--tier-oro-soft)' : 'var(--primary-soft)';
  return React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', padding: '14px 10px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' } },
    React.createElement('div', { style: { width: 32, height: 32, borderRadius: 9, background: s, display: 'grid', placeItems: 'center', margin: '0 auto 8px' } },
      React.createElement(Icon, { name: icon, size: 17, color: c })),
    React.createElement('div', { className: 't-num', style: { fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 } }, value),
    React.createElement('div', { style: { fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.2 } }, label));
}
function StaffTxRow({ r, t }) {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)' } },
    React.createElement(Avatar, { initial: r.n[0], size: 38 }),
    React.createElement('div', { style: { flex: 1 } },
      React.createElement('div', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' } }, r.n),
      React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)' } }, (r.earn ? t.earned : t.redeemed) + ' · ' + r.time)),
    React.createElement('div', { className: 't-num', style: { fontSize: 15, fontWeight: 800, color: r.earn ? 'var(--primary)' : 'var(--accent)' } }, (r.earn ? '+' : '') + r.pts));
}

/* ===================== SCAN ===================== */
function StaffScanScreen({ t, nav }) {
  const [manual, setManual] = React.useState(false);
  const [num, setNum] = React.useState('');
  return React.createElement('div', { style: { position: 'absolute', inset: 0, background: '#1C1A17', display: 'flex', flexDirection: 'column' } },
    // header
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '16px 18px', color: '#fff' } },
      React.createElement('button', { onClick: () => nav('staffHome'), style: { width: 40, height: 40, marginLeft: -8, borderRadius: 999, border: 'none', background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center', cursor: 'pointer' } },
        React.createElement(Icon, { name: 'chevronLeft', size: 24, color: '#fff' })),
      React.createElement('h1', { style: { fontSize: 18, fontWeight: 700, margin: 0 } }, t.staffScanTitle)),
    // camera viewport
    React.createElement('div', { style: { flex: 1, position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden' } },
      React.createElement('div', { style: { position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, #2a2722 0%, #15140f 100%)' } }),
      // guide frame
      React.createElement('div', { style: { position: 'relative', width: 240, height: 240 } },
        ['tl', 'tr', 'bl', 'br'].map(c => React.createElement('div', { key: c, style: corner(c) })),
        React.createElement('div', { style: { position: 'absolute', left: 12, right: 12, height: 3, background: 'var(--primary)', borderRadius: 2, boxShadow: '0 0 12px var(--primary)', animation: 'sumaScan 2.2s ease-in-out infinite' } }),
        React.createElement('div', { style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 0.25 } },
          React.createElement(QRVisual, { seed: 'SCAN-PREVIEW', size: 150, fg: '#fff' }))),
      React.createElement('div', { style: { position: 'absolute', bottom: 28, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: 600 } }, t.staffScanSub)),
    // bottom controls
    React.createElement('div', { style: { padding: 18, background: '#15140f' } },
      manual
        ? React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            React.createElement('div', { style: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 600 } }, t.membershipNumber),
            React.createElement('input', { value: num, onChange: e => setNum(e.target.value), placeholder: 'SUMA-0000-0000', style: {
              width: '100%', padding: '16px', borderRadius: 'var(--r-input)', border: '1.5px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)',
              color: '#fff', fontFamily: 'var(--font)', fontSize: 17, fontWeight: 700, letterSpacing: '0.04em', outline: 'none',
            } }),
            React.createElement('div', { style: { display: 'flex', gap: 10 } },
              React.createElement('button', { onClick: () => setManual(false), style: ghostBtn }, t.cancel),
              React.createElement('button', { onClick: () => { if (!num.trim()) return; nav(/0000|^0/.test(num.replace(/\D/g, '')) ? 'staffError' : 'customerFound', { variant: 'notFound' }); }, style: { ...solidBtn } }, t.continue)))
        : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
            React.createElement('button', { onClick: () => setManual(true), style: {
              width: '100%', padding: '15px', borderRadius: 'var(--r-input)', border: '1.5px solid rgba(255,255,255,0.22)', background: 'transparent',
              color: '#fff', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            } }, React.createElement(Icon, { name: 'edit', size: 18, color: '#fff' }), t.enterManual),
            React.createElement('div', { style: { display: 'flex', gap: 8, justifyContent: 'center' } },
              [['qr', '⚠ ' + (t.sx ? t.sx.qrInvalidTitle : 'QR')], ['offline', '⚠ ' + (t.sx ? t.sx.offlineTitle : 'Offline')]].map(([v, label]) =>
                React.createElement('button', { key: v, onClick: () => nav('staffError', { variant: v }), style: { flex: 1, padding: '9px 10px', borderRadius: 'var(--r-pill)', border: 'none', background: 'rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.75)', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' } }, label))))),
    // tap-to-simulate hint (whole camera advances)
    React.createElement('button', { onClick: () => nav('customerFound'), style: { position: 'absolute', top: 70, left: 18, right: 18, bottom: 120, background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 5 }, 'aria-label': 'simulate scan' }));
}
function corner(c) {
  const base = { position: 'absolute', width: 34, height: 34, borderColor: 'var(--primary)', borderStyle: 'solid', borderWidth: 0 };
  const map = {
    tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderRadius: '14px 0 0 0' },
    tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderRadius: '0 14px 0 0' },
    bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderRadius: '0 0 0 14px' },
    br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderRadius: '0 0 14px 0' },
  };
  return { ...base, ...map[c] };
}
const ghostBtn = { flex: 1, padding: '16px', borderRadius: 'var(--r-input)', border: '1.5px solid rgba(255,255,255,0.22)', background: 'transparent', color: '#fff', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, cursor: 'pointer' };
const solidBtn = { flex: 2, padding: '16px', borderRadius: 'var(--r-input)', border: 'none', background: 'var(--primary)', color: '#fff', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, cursor: 'pointer' };

/* ===================== CUSTOMER FOUND ===================== */
function StaffCustomerFound({ t, customer, nav }) {
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.customerFound, onBack: () => nav('scan') }),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', boxShadow: 'var(--shadow-md)', padding: 24, textAlign: 'center', marginTop: 4 } },
      React.createElement('div', { style: { animation: 'sumaPop .4s cubic-bezier(.2,1.2,.4,1)' } },
        React.createElement(Avatar, { initial: customer.initial, size: 72 })),
      React.createElement('div', { style: { fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '14px 0 6px' } }, customer.firstName + ' ' + customer.lastName),
      React.createElement('div', { style: { display: 'flex', justifyContent: 'center', marginBottom: 18 } }, React.createElement(TierBadge, { tier: customer.tier, t })),
      React.createElement('div', { style: { background: 'var(--accent-soft)', borderRadius: 'var(--r-input)', padding: '16px', display: 'inline-block', minWidth: 200 } },
        React.createElement('div', { style: { fontSize: 12, fontWeight: 700, color: 'var(--accent-dark)', textTransform: 'uppercase', letterSpacing: '0.06em' } }, t.currentBalance),
        React.createElement('div', { className: 't-num', style: { fontSize: 34, fontWeight: 800, color: 'var(--accent)', lineHeight: 1.1 } }, customer.points.toLocaleString('es-MX') + ' ' + t.pts))),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, icon: 'plus', onClick: () => nav('register') }, t.registerPurchase),
      React.createElement(Button, { variant: 'secondary', size: 'lg', full: true, icon: 'gift', onClick: () => nav('staffRedeem') }, t.redeemPoints)));
}

/* ===================== REGISTER PURCHASE ===================== */
function StaffRegister({ t, customer, onConfirm, nav }) {
  const [amount, setAmount] = React.useState('');
  const [manual, setManual] = React.useState(false);
  const [manualPts, setManualPts] = React.useState('');
  const amt = parseFloat(amount) || 0;
  const pts = manual ? (parseInt(manualPts) || 0) : Math.floor(amt / 10);
  const valid = manual ? pts > 0 : amt > 0;
  const press = (k) => {
    if (manual) {
      if (k === 'del') setManualPts(s => s.slice(0, -1));
      else setManualPts(s => (s + k).slice(0, 6));
    } else {
      if (k === 'del') setAmount(s => s.slice(0, -1));
      else if (k === '.') { if (!amount.includes('.')) setAmount(s => s + '.'); }
      else setAmount(s => { const n = s + k; if (s.includes('.') && s.split('.')[1].length >= 2) return s; return n.slice(0, 8); });
    }
  };
  return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', height: '100%' } },
    React.createElement('div', { style: { padding: '0 18px' } }, React.createElement(TopBar, { title: t.registerPurchase, onBack: () => nav('customerFound') })),
    // amount display
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 18px', textAlign: 'center' } },
      React.createElement('div', { style: { fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 } }, manual ? t.manualPoints : t.amountSpent),
      manual
        ? React.createElement('div', { className: 't-num', style: { fontSize: 56, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 } }, (manualPts || '0'))
        : React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'center' } },
            React.createElement('span', { style: { fontSize: 34, fontWeight: 700, color: 'var(--text-muted)', marginRight: 4 } }, '$'),
            React.createElement('span', { className: 't-num', style: { fontSize: 56, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 } }, amount || '0')),
      // live points pill
      React.createElement('div', { style: { marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--primary-soft)', padding: '10px 18px', borderRadius: 'var(--r-pill)', transform: valid ? 'scale(1)' : 'scale(0.96)', opacity: valid ? 1 : 0.6, transition: 'all .2s ease' } },
        React.createElement(Icon, { name: 'star', size: 18, color: 'var(--primary)', fill: 'var(--primary)', stroke: 0 }),
        React.createElement('span', { style: { fontSize: 14, fontWeight: 600, color: 'var(--primary-dark)' } }, t.pointsToGrant + ':'),
        React.createElement('span', { className: 't-num', style: { fontSize: 18, fontWeight: 800, color: 'var(--primary-dark)' } }, '+' + pts)),
      !manual && React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)', marginTop: 10 } }, t.earnRate)),
    // manual toggle
    React.createElement('div', { style: { padding: '0 18px 12px' } },
      React.createElement('label', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', cursor: 'pointer' } },
        React.createElement('span', { style: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' } }, t.manualPoints),
        React.createElement(Switch, { on: manual, onToggle: () => setManual(m => !m) }))),
    // keypad
    React.createElement(Keypad, { onPress: press, decimal: !manual }),
    React.createElement('div', { style: { padding: '8px 18px 18px' } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, disabled: !valid, icon: 'check', onClick: () => onConfirm(pts, amt) }, t.confirm)));
}
function Keypad({ onPress, decimal }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', decimal ? '.' : '', '0', 'del'];
  return React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, padding: '0 12px' } },
    keys.map((k, i) => k === '' ? React.createElement('div', { key: i }) : React.createElement('button', { key: i, onClick: () => onPress(k), style: {
      padding: '16px', border: 'none', background: 'transparent', borderRadius: 'var(--r-input)', cursor: 'pointer',
      fontFamily: 'var(--font)', fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', display: 'grid', placeItems: 'center', minHeight: 56,
    }, onPointerDown: e => e.currentTarget.style.background = 'var(--bg-surface-alt)', onPointerUp: e => e.currentTarget.style.background = 'transparent', onPointerLeave: e => e.currentTarget.style.background = 'transparent' },
      k === 'del' ? React.createElement(Icon, { name: 'chevronLeft', size: 24 }) : k)));
}
function Switch({ on, onToggle }) {
  return React.createElement('button', { onClick: onToggle, style: { width: 48, height: 28, borderRadius: 999, border: 'none', cursor: 'pointer', background: on ? 'var(--primary)' : 'var(--border-strong)', position: 'relative', transition: 'background .2s ease', flexShrink: 0 } },
    React.createElement('span', { style: { position: 'absolute', top: 3, left: on ? 23 : 3, width: 22, height: 22, borderRadius: '50%', background: '#fff', transition: 'left .2s cubic-bezier(.2,.8,.2,1)', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' } }));
}

/* ===================== CONFIRMATIONS ===================== */
function StaffConfirm({ t, kind, pts, newBalance, nav }) {
  const [confetti, setConfetti] = React.useState(true);
  React.useEffect(() => { const id = setTimeout(() => setConfetti(false), 1600); return () => clearTimeout(id); }, []);
  const earn = kind === 'earn';
  return React.createElement('div', { style: { position: 'absolute', inset: 0, background: 'var(--bg-base)', display: 'flex', flexDirection: 'column', padding: 24 } },
    React.createElement(Confetti, { run: confetti }),
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' } },
      React.createElement('div', { style: { width: 96, height: 96, borderRadius: '50%', background: earn ? 'var(--primary-soft)' : 'var(--accent-soft)', display: 'grid', placeItems: 'center', marginBottom: 22, animation: 'sumaPop .5s cubic-bezier(.2,1.2,.4,1)' } },
        React.createElement(Icon, { name: 'check', size: 50, color: earn ? 'var(--primary)' : 'var(--accent)', stroke: 2.4 })),
      React.createElement('h1', { style: { fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' } }, earn ? t.purchaseConfirmed : t.redemptionConfirmed),
      React.createElement('div', { className: 't-num', style: { fontSize: 22, fontWeight: 800, color: earn ? 'var(--primary)' : 'var(--accent)', marginBottom: 24 } }, (earn ? '+' : '−') + Math.abs(pts) + ' ' + t.pts),
      React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: '18px 28px', minWidth: 220 } },
        React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 4 } }, earn ? t.customerNewBalance : t.remainingBalance),
        React.createElement('div', { className: 't-num', style: { fontSize: 30, fontWeight: 800, color: 'var(--text-primary)' } }, newBalance.toLocaleString('es-MX') + ' ' + t.pts))),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, icon: 'scan', onClick: () => nav('scan') }, t.attendAnother),
      React.createElement(Button, { variant: 'tertiary', full: true, onClick: () => nav('staffHome') }, t.done)));
}

/* ===================== STAFF REDEEM ===================== */
function StaffRedeem({ t, customer, onConfirm, nav }) {
  const [pts, setPts] = React.useState('');
  const v = parseInt(pts) || 0;
  const enough = v > 0 && v <= customer.points;
  const press = (k) => { if (k === 'del') setPts(s => s.slice(0, -1)); else setPts(s => (s + k).slice(0, 5)); };
  return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', height: '100%' } },
    React.createElement('div', { style: { padding: '0 18px' } }, React.createElement(TopBar, { title: t.redeemPoints, onBack: () => nav('customerFound') })),
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 18px', textAlign: 'center' } },
      React.createElement(BalancePill, { balance: customer.points, t }),
      React.createElement('div', { style: { fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '24px 0 8px' } }, t.pointsRedeemedLabel),
      React.createElement('div', { className: 't-num', style: { fontSize: 56, fontWeight: 800, color: enough || v === 0 ? 'var(--text-primary)' : 'var(--error)', lineHeight: 1 } }, pts || '0'),
      React.createElement('div', { style: { fontSize: 14, color: 'var(--text-secondary)', marginTop: 10 } }, v > 0 && '= ' + pesos(v) + (enough ? '' : ' · saldo insuficiente'))),
    React.createElement(Keypad, { onPress: press, decimal: false }),
    React.createElement('div', { style: { padding: '8px 18px 18px' } },
      React.createElement(Button, { variant: 'accent', size: 'lg', full: true, disabled: !enough, icon: 'check', onClick: () => onConfirm(v) }, t.confirm)));
}

/* ===================== STAFF HISTORY ===================== */
function StaffHistoryScreen({ t, nav }) {
  const rows = [
    { n: 'Mariana R.', earn: true, pts: 28, time: '14:20', amt: 285 },
    { n: 'José L.', earn: false, pts: -60, time: '14:02' },
    { n: 'Andrea M.', earn: true, pts: 41, time: '13:47', amt: 410 },
    { n: 'Pablo S.', earn: true, pts: 15, time: '13:30', amt: 150 },
    { n: 'Lucía T.', earn: false, pts: -45, time: '12:58' },
    { n: 'Diego V.', earn: true, pts: 52, time: '12:40', amt: 520 },
  ];
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.staffHistory, onBack: () => nav('staffHome') }),
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', padding: '12px 14px', marginBottom: 14 } },
      React.createElement(Icon, { name: 'search', size: 19, color: 'var(--text-muted)' }),
      React.createElement('input', { placeholder: t.search + '…', style: { flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font)', fontSize: 15, color: 'var(--text-primary)' } })),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
      rows.map((r, i) => React.createElement(StaffTxRow, { key: i, r, t }))));
}

Object.assign(window, { StaffDashboard, StaffScanScreen, StaffCustomerFound, StaffRegister, StaffConfirm, StaffRedeem, StaffHistoryScreen, Switch, Keypad });
