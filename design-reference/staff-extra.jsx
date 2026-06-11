/* ============================================================
   SUMA — Staff app (extended)
   History (filters/search/skeleton/empty) · Tx detail ·
   Error states · Settings / close shift
   Loaded AFTER staff-screens.jsx — overrides StaffHistoryScreen.
   ============================================================ */

/* ---------- Skeleton primitives ---------- */
function Skel({ w = '100%', h = 14, r = 7, style }) {
  return React.createElement('div', { style: { width: w, height: h, borderRadius: r, background: 'var(--bg-surface-alt)', position: 'relative', overflow: 'hidden', ...style } },
    React.createElement('div', { className: 'suma-shimmer' }));
}
function StaffRowSkeleton() {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)' } },
    React.createElement(Skel, { w: 38, h: 38, r: 999 }),
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', gap: 7 } },
      React.createElement(Skel, { w: '55%', h: 13 }),
      React.createElement(Skel, { w: '38%', h: 11 })),
    React.createElement(Skel, { w: 40, h: 16 }));
}

/* ===================== STAFF HISTORY (enhanced) ===================== */
function StaffHistoryScreen({ t, data, nav }) {
  const sx = t.sx;
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState('all');
  const [q, setQ] = React.useState('');
  React.useEffect(() => { const id = setTimeout(() => setLoading(false), 950); return () => clearTimeout(id); }, []);
  const rows = (data.staffTx || []).filter(r => {
    if (filter === 'earn' && r.type !== 'earn') return false;
    if (filter === 'redeem' && r.type !== 'redeem') return false;
    if (q && !r.name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: sx.historyTitle, onBack: () => nav('staffHome') }),
    // search
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', padding: '13px 14px', marginBottom: 12 } },
      React.createElement(Icon, { name: 'search', size: 19, color: 'var(--text-muted)' }),
      React.createElement('input', { value: q, onChange: e => setQ(e.target.value), placeholder: sx.searchCustomer, style: { flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font)', fontSize: 15, color: 'var(--text-primary)' } }),
      q && React.createElement('button', { onClick: () => setQ(''), style: { background: 'none', border: 'none', cursor: 'pointer', display: 'grid', placeItems: 'center', padding: 0 } }, React.createElement(Icon, { name: 'x', size: 16, color: 'var(--text-muted)' }))),
    // filters
    React.createElement('div', { style: { display: 'flex', gap: 8, marginBottom: 14 } },
      React.createElement(Chip, { active: filter === 'all', onClick: () => setFilter('all') }, t.filterAll),
      React.createElement(Chip, { active: filter === 'earn', onClick: () => setFilter('earn') }, t.filterEarned),
      React.createElement(Chip, { active: filter === 'redeem', onClick: () => setFilter('redeem') }, t.filterRedeemed)),
    // list
    loading
      ? React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } }, [0, 1, 2, 3, 4].map(i => React.createElement(StaffRowSkeleton, { key: i })))
      : rows.length === 0
        ? React.createElement(EmptyState, { emoji: '🧾', title: sx.emptyTitle, sub: sx.emptySub })
        : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
            rows.map(r => React.createElement(StaffHistoryRow, { key: r.id, r, t, onClick: () => nav('staffTxDetail', r) }))));
}
function StaffHistoryRow({ r, t, onClick }) {
  const earn = r.type === 'earn';
  return React.createElement('div', { onClick, style: { display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', cursor: 'pointer' } },
    React.createElement('div', { style: { position: 'relative', flexShrink: 0 } },
      React.createElement(Avatar, { initial: r.initial, size: 40 }),
      React.createElement('div', { style: { position: 'absolute', bottom: -2, right: -2, width: 18, height: 18, borderRadius: 999, background: earn ? 'var(--primary)' : 'var(--accent)', display: 'grid', placeItems: 'center', border: '2px solid var(--bg-surface)' } },
        React.createElement(Icon, { name: earn ? 'arrowUp' : 'gift', size: 10, color: '#fff', stroke: 2.4 }))),
    React.createElement('div', { style: { flex: 1, minWidth: 0 } },
      React.createElement('div', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, r.name),
      React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)' } }, (earn ? t.earned : t.redeemed) + (r.amount ? ' · ' + pesos(r.amount) : r.item ? ' · ' + r.item : '') + ' · ' + r.time)),
    React.createElement('div', { className: 't-num', style: { fontSize: 15, fontWeight: 800, color: earn ? 'var(--primary)' : 'var(--accent)' } }, (earn ? '+' : '') + r.pts));
}

/* ===================== STAFF TX DETAIL ===================== */
function StaffTxDetail({ t, tx, nav }) {
  const sx = t.sx;
  const earn = tx.type === 'earn';
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: sx.txDetailTitle, onBack: () => nav('staffHistory') }),
    React.createElement('div', { style: { textAlign: 'center', padding: '12px 0 22px' } },
      React.createElement('div', { style: { width: 64, height: 64, borderRadius: '50%', background: earn ? 'var(--primary-soft)' : 'var(--accent-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' } },
        React.createElement(Icon, { name: earn ? 'arrowUp' : 'gift', size: 30, color: earn ? 'var(--primary)' : 'var(--accent)' })),
      React.createElement('div', { className: 't-num', style: { fontSize: 38, fontWeight: 800, color: earn ? 'var(--primary)' : 'var(--accent)', lineHeight: 1 } }, (earn ? '+' : '') + tx.pts + ' ' + t.pts),
      React.createElement('div', { style: { fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 } }, earn ? t.earned : t.redeemed)),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' } },
      React.createElement(SDetailRow, { icon: 'user', label: sx.customer, value: tx.name }),
      React.createElement(SDetailRow, { icon: 'clock', label: sx.dateTime, value: t.today + ', ' + tx.time }),
      tx.amount && React.createElement(SDetailRow, { icon: 'receipt', label: sx.amountSpent, value: pesos(tx.amount) }),
      tx.item && React.createElement(SDetailRow, { icon: 'gift', label: t.redeemed, value: tx.item }),
      React.createElement(SDetailRow, { icon: 'star', label: earn ? sx.pointsGranted : sx.pointsRedeemed, value: (earn ? '+' : '') + tx.pts + ' ' + t.pts, strong: true }),
      React.createElement(SDetailRow, { icon: 'settings', label: sx.registeredBy, value: sumaData().staff.name }),
      React.createElement(SDetailRow, { icon: 'check', label: sx.resultingBalance, value: tx.balanceAfter.toLocaleString('es-MX') + ' ' + t.pts, last: true })));
}
function sumaData() { return window.SUMA_DATA; }
function SDetailRow({ icon, label, value, last, strong }) {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: last ? 'none' : '1px solid var(--border)' } },
    React.createElement('div', { style: { width: 34, height: 34, borderRadius: 9, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center', flexShrink: 0 } },
      React.createElement(Icon, { name: icon, size: 17, color: 'var(--text-secondary)' })),
    React.createElement('span', { style: { flex: 1, fontSize: 14, color: 'var(--text-secondary)' } }, label),
    React.createElement('span', { className: 't-num', style: { fontSize: 14, fontWeight: strong ? 800 : 700, color: strong ? 'var(--primary-dark)' : 'var(--text-primary)', textAlign: 'right', whiteSpace: 'nowrap' } }, value));
}

/* ===================== ERROR STATES ===================== */
function StaffError({ t, variant, onRetry, onSecondary, nav }) {
  const sx = t.sx;
  const map = {
    qr: { icon: 'scan', title: sx.qrInvalidTitle, sub: sx.qrInvalidSub, tone: 'error', primary: sx.scanAgain, secondary: sx.enterManual },
    notFound: { icon: 'user', title: sx.notFoundTitle, sub: sx.notFoundSub, tone: 'warning', primary: sx.retry, secondary: sx.enterManual },
    offline: { icon: 'globe', title: sx.offlineTitle, sub: sx.offlineSub, tone: 'muted', primary: sx.retry, secondary: null },
    register: { icon: 'receipt', title: sx.registerErrorTitle, sub: sx.registerErrorSub, tone: 'error', primary: sx.retry, secondary: null },
  };
  const e = map[variant] || map.qr;
  const toneC = e.tone === 'error' ? 'var(--error)' : e.tone === 'warning' ? 'var(--warning)' : 'var(--text-secondary)';
  const toneS = e.tone === 'error' ? 'var(--error-soft)' : e.tone === 'warning' ? 'var(--warning-soft)' : 'var(--bg-surface-alt)';
  return React.createElement('div', { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '0 22px 28px', background: 'var(--bg-base)' } },
    React.createElement('div', { style: { padding: '0' } }, React.createElement(TopBar, { title: '', onBack: () => nav('scan') })),
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' } },
      React.createElement('div', { style: { width: 96, height: 96, borderRadius: '50%', background: toneS, display: 'grid', placeItems: 'center', marginBottom: 22, position: 'relative', animation: 'sumaPop .45s cubic-bezier(.2,1.2,.4,1)' } },
        React.createElement(Icon, { name: e.icon, size: 44, color: toneC, stroke: 1.7 }),
        React.createElement('div', { style: { position: 'absolute', bottom: 4, right: 6, width: 30, height: 30, borderRadius: 999, background: toneC, display: 'grid', placeItems: 'center', border: '3px solid var(--bg-base)' } },
          React.createElement(Icon, { name: variant === 'offline' ? 'x' : 'x', size: 16, color: '#fff', stroke: 2.6 }))),
      React.createElement('h1', { style: { width: '100%', fontSize: 23, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px' } }, e.title),
      React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.55, maxWidth: 290, margin: '0 auto' } }, e.sub)),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, icon: variant === 'qr' ? 'scan' : 'arrowUp', onClick: onRetry }, e.primary),
      e.secondary && React.createElement(Button, { variant: 'secondary', size: 'lg', full: true, onClick: onSecondary }, e.secondary)));
}

/* ===================== STAFF SETTINGS / CLOSE SHIFT ===================== */
function StaffSettings({ t, nav, onLogout }) {
  const sx = t.sx;
  const s = sumaData().staff;
  const [confirm, setConfirm] = React.useState(false);
  const [closing, setClosing] = React.useState(false);
  const [closed, setClosed] = React.useState(false);
  const doClose = () => { setClosing(true); setTimeout(() => { setClosing(false); setClosed(true); }, 1100); };
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: sx.settingsTitle, onBack: () => nav('staffHome') }),
    // staff card
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 18, marginBottom: 16, boxShadow: 'var(--shadow-sm)' } },
      React.createElement(Avatar, { initial: s.initial, size: 56 }),
      React.createElement('div', { style: { flex: 1 } },
        React.createElement('div', { style: { fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' } }, s.name),
        React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)' } }, t[s.role] || sx.roleCashier),
        React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 } }, s.branch))),
    // shift summary
    React.createElement('div', { style: { fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '4px 4px 10px' } }, sx.shiftSummary),
    React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 8 } },
      React.createElement(StaffStat, { value: '38', label: t.customersToday, icon: 'user', tone: 'primary' }),
      React.createElement(StaffStat, { value: '1,204', label: t.pointsToday, icon: 'star', tone: 'accent' }),
      React.createElement(StaffStat, { value: '7', label: t.redemptionsToday, icon: 'gift', tone: 'tier' })),
    React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 18 } }, sx.openSince + ' ' + s.shiftStart),
    // error states demo
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden', marginBottom: 16 } },
      React.createElement('div', { style: { fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '14px 16px 8px', display: 'flex', alignItems: 'center', gap: 8 } },
        sx.errorStates, React.createElement('span', { style: { fontSize: 10, fontWeight: 700, background: 'var(--bg-surface-alt)', color: 'var(--text-secondary)', padding: '2px 7px', borderRadius: 999, textTransform: 'none', letterSpacing: 0 } }, sx.demo)),
      [['qr', sx.qrInvalidTitle, 'scan'], ['notFound', sx.notFoundTitle, 'user'], ['offline', sx.offlineTitle, 'globe'], ['register', sx.registerErrorTitle, 'receipt']].map(([v, label, ic], i, arr) =>
        React.createElement('button', { key: v, onClick: () => nav('staffError', { variant: v }), style: { width: '100%', display: 'flex', alignItems: 'center', gap: 13, padding: '13px 16px', background: 'transparent', border: 'none', borderTop: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left' } },
          React.createElement('div', { style: { width: 34, height: 34, borderRadius: 9, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: ic, size: 17, color: 'var(--text-secondary)' })),
          React.createElement('span', { style: { flex: 1, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' } }, label),
          React.createElement(Icon, { name: 'chevronRight', size: 18, color: 'var(--text-muted)' })))),
    // actions
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
      closed
        ? React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '15px', borderRadius: 'var(--r-input)', background: 'var(--primary-soft)', color: 'var(--primary-dark)', fontWeight: 700, fontSize: 15 } },
            React.createElement(Icon, { name: 'checkCircle', size: 19, color: 'var(--primary-dark)' }), sx.shiftClosed)
        : React.createElement(Button, { variant: 'secondary', size: 'lg', full: true, icon: 'clock', onClick: () => setConfirm(true) }, sx.closeShift),
      React.createElement(Button, { variant: 'destructive', size: 'lg', full: true, icon: 'logout', onClick: () => onLogout && onLogout() }, sx.logout)),
    React.createElement('div', { style: { textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 16 } }, 'Suma ' + sx.version + ' ' + s.version),
    // close shift sheet
    React.createElement(Sheet, { open: confirm, onClose: () => setConfirm(false) },
      React.createElement('div', { style: { textAlign: 'center', padding: '4px 4px 8px' } },
        React.createElement('div', { style: { width: 60, height: 60, borderRadius: '50%', background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center', margin: '0 auto 14px' } }, React.createElement(Icon, { name: 'clock', size: 28, color: 'var(--text-secondary)' })),
        React.createElement('h2', { style: { fontSize: 20, fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' } }, sx.closeShiftQ),
        React.createElement('p', { style: { fontSize: 14, color: 'var(--text-secondary)', margin: '0 auto 20px', maxWidth: 280, lineHeight: 1.5 } }, sx.closeShiftSub),
        React.createElement('div', { style: { display: 'flex', gap: 10 } },
          React.createElement(Button, { variant: 'secondary', full: true, onClick: () => setConfirm(false) }, t.cancel),
          React.createElement(LoadingButton, { variant: 'primary', loading: closing, label: sx.closeShift, loadingLabel: '…', onClick: () => { doClose(); setTimeout(() => setConfirm(false), 1150); } })))));
}

Object.assign(window, { StaffHistoryScreen, StaffTxDetail, StaffError, StaffSettings, Skel, StaffRowSkeleton });
