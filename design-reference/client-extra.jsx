/* ============================================================
   SUMA — Client app (secondary screens)
   Pay with points · Referrals · Edit profile · Settings ·
   Notifications · Help/FAQ · About/Terms
   Loaded AFTER client-screens.jsx — overrides Notifications.
   ============================================================ */

/* ===================== PAY WITH POINTS ===================== */
function PayWithPointsScreen({ t, balance, onPay, nav }) {
  const cx = t.cx;
  const [step, setStep] = React.useState('ticket'); // ticket | choose
  const [total, setTotal] = React.useState('');
  const [pts, setPts] = React.useState(0);
  const totalNum = parseFloat(total) || 0;
  const maxApplicable = Math.min(balance, Math.floor(totalNum));
  const press = (k) => {
    if (k === 'del') setTotal(s => s.slice(0, -1));
    else if (k === '.') { if (!total.includes('.')) setTotal(s => s + '.'); }
    else setTotal(s => { const n = s + k; if (s.includes('.') && s.split('.')[1].length >= 2) return s; return n.slice(0, 7); });
  };
  const remaining = Math.max(0, totalNum - pts);

  if (step === 'ticket') {
    return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', height: '100%' } },
      React.createElement('div', { style: { padding: '0 18px' } }, React.createElement(TopBar, { title: cx.payTitle, onBack: () => nav('home') })),
      React.createElement('div', { style: { padding: '0 18px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14, marginBottom: 8 } }, cx.paySub),
      React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 18px' } },
        React.createElement('button', { onClick: () => {}, style: { width: '100%', maxWidth: 280, border: '1.5px dashed var(--border-strong)', borderRadius: 'var(--r-card)', background: 'var(--bg-surface)', padding: '22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, cursor: 'pointer', fontFamily: 'var(--font)', marginBottom: 22 } },
          React.createElement('div', { style: { width: 52, height: 52, borderRadius: 14, background: 'var(--primary-soft)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: 'scan', size: 26, color: 'var(--primary)' })),
          React.createElement('span', { style: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' } }, cx.scanTicket)),
        React.createElement('div', { style: { fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 } }, cx.ticketTotal),
        React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'center' } },
          React.createElement('span', { style: { fontSize: 30, fontWeight: 700, color: 'var(--text-muted)', marginRight: 4 } }, '$'),
          React.createElement('span', { className: 't-num', style: { fontSize: 52, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 } }, total || '0'))),
      React.createElement(Keypad, { onPress: press, decimal: true }),
      React.createElement('div', { style: { padding: '8px 18px 18px' } },
        React.createElement(Button, { variant: 'primary', size: 'lg', full: true, disabled: totalNum <= 0, iconRight: 'chevronRight', onClick: () => { setPts(Math.min(balance, Math.floor(totalNum))); setStep('choose'); } }, t.continue)));
  }

  // choose how many points to apply
  return React.createElement('div', { className: 'phone-scroll', style: { position: 'absolute', inset: 0, overflowY: 'auto', padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: cx.payTitle, onBack: () => setStep('ticket') }),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 18, marginBottom: 16 } },
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 } },
        React.createElement('span', { style: { fontSize: 14, color: 'var(--text-secondary)' } }, cx.ticketTotal),
        React.createElement('span', { className: 't-num', style: { fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' } }, pesos(totalNum)))),
    // points slider
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 18, marginBottom: 16 } },
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 } },
        React.createElement('span', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' } }, cx.pointsToApply),
        React.createElement('button', { onClick: () => setPts(maxApplicable), style: { background: 'var(--primary-soft)', border: 'none', borderRadius: 999, padding: '5px 12px', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)' } }, cx.applyMax)),
      React.createElement('div', { style: { textAlign: 'center', marginBottom: 14 } },
        React.createElement('span', { className: 't-num', style: { fontSize: 44, fontWeight: 800, color: 'var(--accent)', lineHeight: 1 } }, pts.toLocaleString('es-MX')),
        React.createElement('span', { style: { fontSize: 16, fontWeight: 700, color: 'var(--text-muted)', marginLeft: 6 } }, t.pts),
        React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 } }, '= ' + pesos(pts))),
      React.createElement('input', { type: 'range', min: 0, max: maxApplicable, value: pts, onChange: e => setPts(parseInt(e.target.value)),
        style: { width: '100%', accentColor: 'var(--accent)', height: 6 } }),
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginTop: 4 } },
        React.createElement('span', null, '0'), React.createElement('span', { className: 't-num' }, maxApplicable.toLocaleString('es-MX') + ' ' + t.pts))),
    // live breakdown
    React.createElement('div', { style: { background: 'var(--accent-soft)', borderRadius: 'var(--r-card)', padding: 18, marginBottom: 18 } },
      React.createElement(PayRow, { label: cx.coveredByPts, value: '− ' + pesos(pts), accent: true }),
      React.createElement('div', { style: { height: 1, background: 'rgba(0,0,0,0.06)', margin: '12px 0' } }),
      React.createElement(PayRow, { label: cx.youPay, value: pesos(remaining), big: true })),
    React.createElement(Button, { variant: 'accent', size: 'lg', full: true, disabled: pts <= 0, icon: 'star', onClick: () => onPay(pts, totalNum) }, cx.payConfirm + ' · ' + pts + ' ' + t.pts));
}
function PayRow({ label, value, accent, big }) {
  return React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' } },
    React.createElement('span', { style: { fontSize: big ? 15 : 14, fontWeight: big ? 700 : 500, color: 'var(--text-primary)' } }, label),
    React.createElement('span', { className: 't-num', style: { fontSize: big ? 22 : 15, fontWeight: 800, color: accent ? 'var(--accent-dark)' : 'var(--text-primary)' } }, value));
}

/* ---------- Pay success ---------- */
function PaySuccessScreen({ t, pts, code, nav }) {
  const cx = t.cx;
  const [confetti, setConfetti] = React.useState(true);
  React.useEffect(() => { const id = setTimeout(() => setConfetti(false), 1700); return () => clearTimeout(id); }, []);
  return React.createElement('div', { style: { padding: '0 18px 24px', position: 'relative', minHeight: '100%' } },
    React.createElement(Confetti, { run: confetti }),
    React.createElement('div', { style: { textAlign: 'center', paddingTop: 30 } },
      React.createElement('div', { style: { width: 76, height: 76, borderRadius: '50%', background: 'var(--accent-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 18px', animation: 'sumaPop .5s cubic-bezier(.2,1.2,.4,1)' } },
        React.createElement(Icon, { name: 'star', size: 36, color: 'var(--accent)', fill: 'var(--accent)', stroke: 0 })),
      React.createElement('h1', { style: { width: '100%', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px' } }, cx.paySuccess),
      React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 280, marginLeft: 'auto', marginRight: 'auto' } }, cx.paySuccessSub)),
    React.createElement('div', { style: { background: 'var(--bg-surface)', borderRadius: 'var(--r-qr)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)', padding: 24, textAlign: 'center' } },
      React.createElement('div', { style: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--accent-soft)', padding: '6px 14px', borderRadius: 999, marginBottom: 16 } },
        React.createElement(Icon, { name: 'star', size: 15, color: 'var(--accent)', fill: 'var(--accent)', stroke: 0 }),
        React.createElement('span', { className: 't-num', style: { fontSize: 14, fontWeight: 800, color: 'var(--accent-dark)' } }, cx.pointsApplied + ': ' + pts + ' ' + t.pts)),
      React.createElement('div', { style: { background: '#fff', borderRadius: 14, padding: 12, display: 'inline-block', border: '1px solid var(--border)' } },
        React.createElement(QRVisual, { seed: code, size: 150, fg: '#2B2925' })),
      React.createElement('div', { style: { marginTop: 16 } },
        React.createElement('div', { style: { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' } }, cx.payCode),
        React.createElement('div', { className: 't-num', style: { fontSize: 22, fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.12em', marginTop: 2 } }, code))),
    React.createElement('div', { style: { marginTop: 18 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, onClick: () => nav('home') }, t.done)));
}

/* ===================== REFERRALS ===================== */
function ReferralsScreen({ t, data, nav }) {
  const cx = t.cx;
  const u = data.user;
  const [copied, setCopied] = React.useState(false);
  const doCopy = () => { try { navigator.clipboard && navigator.clipboard.writeText(u.referralCode); } catch (e) {} setCopied(true); setTimeout(() => setCopied(false), 1600); };
  return React.createElement('div', { style: { padding: '0 18px 24px', position: 'relative' } },
    React.createElement(TopBar, { title: cx.refTitle, onBack: () => nav('profile') }),
    React.createElement('div', { style: { textAlign: 'center', padding: '4px 0 18px' } },
      React.createElement('div', { style: { width: 84, height: 84, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 14px', fontSize: 38 } }, '🎉'),
      React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: 300, margin: '0 auto' } }, cx.refSub)),
    // code card
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 18, marginBottom: 14, boxShadow: 'var(--shadow-sm)' } },
      React.createElement('div', { style: { fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8, textAlign: 'center' } }, cx.yourCode),
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, background: 'var(--bg-surface-alt)', borderRadius: 'var(--r-input)', padding: '12px 16px', border: '1.5px dashed var(--border-strong)' } },
        React.createElement('span', { className: 't-num', style: { fontSize: 22, fontWeight: 800, color: 'var(--primary-dark)', letterSpacing: '0.08em' } }, u.referralCode),
        React.createElement('button', { onClick: doCopy, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: copied ? 'var(--primary)' : 'var(--primary-dark)', display: 'flex', alignItems: 'center', gap: 5 } },
          React.createElement(Icon, { name: copied ? 'check' : 'tag', size: 16, color: copied ? 'var(--primary)' : 'var(--primary-dark)' }), copied ? cx.copied : cx.copy))),
    React.createElement('div', { style: { marginBottom: 18 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, icon: 'share', onClick: doCopy }, cx.shareCode)),
    // stats
    React.createElement('div', { style: { display: 'flex', gap: 12, marginBottom: 20 } },
      React.createElement(InfoTile, { label: cx.friendsInvited, value: String(u.friendsInvited) }),
      React.createElement(InfoTile, { label: cx.pointsEarned, value: '+' + u.referralPoints + ' ' + t.pts, accent: true })),
    // how it works
    React.createElement('div', { style: { fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 } }, cx.howItWorks),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
      [cx.rStep1, cx.rStep2, cx.rStep3].map((s, i) => React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 14 } },
        React.createElement('div', { style: { width: 30, height: 30, borderRadius: 999, background: i === 2 ? 'var(--accent)' : 'var(--primary)', color: '#fff', fontWeight: 800, fontSize: 14, display: 'grid', placeItems: 'center', flexShrink: 0 } }, i + 1),
        React.createElement('span', { style: { fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.4 } }, s)))),
    React.createElement(Toast, { show: copied, icon: 'check' }, cx.copied));
}

/* ===================== EDIT PROFILE ===================== */
function EditProfileScreen({ t, data, onSaved, nav }) {
  const cx = t.cx, a = t.auth, u = data.user;
  const [f, setF] = React.useState({ first: u.firstName, last: u.lastName, email: 'mariana@correo.com', phone: '7711234567', bday: u.bday || '1990-06-15' });
  const [touched, setTouched] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const touch = (k) => setTouched(s => ({ ...s, [k]: true }));
  const errs = {
    first: !f.first ? a.vRequired : '', last: !f.last ? a.vRequired : '',
    email: !f.email ? a.vRequired : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) ? a.vEmail : '',
    phone: !/^\d{10}$/.test(f.phone.replace(/\D/g, '')) ? a.vPhone : '',
  };
  const valid = Object.values(errs).every(e => !e);
  const save = () => { setTouched({ first: 1, last: 1, email: 1, phone: 1 }); if (!valid) return; setLoading(true); setTimeout(() => { setLoading(false); onSaved(f); }, 1200); };
  return React.createElement('div', { className: 'phone-scroll', style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: cx.editTitle, onBack: () => nav('profile') }),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 } },
      React.createElement('div', { style: { position: 'relative' } },
        React.createElement(Avatar, { initial: f.first[0] || 'M', size: 88 }),
        React.createElement('div', { style: { position: 'absolute', bottom: -2, right: -2, width: 32, height: 32, borderRadius: 999, background: 'var(--primary)', display: 'grid', placeItems: 'center', border: '3px solid var(--bg-base)' } },
          React.createElement(Icon, { name: 'edit', size: 15, color: '#fff' }))),
      React.createElement('button', { style: { marginTop: 10, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: 'var(--primary-dark)' } }, cx.changePhoto)),
    React.createElement('div', { style: { display: 'flex', gap: 10 } },
      React.createElement('div', { style: { flex: 1 } }, React.createElement(AuthField, { t, label: a.firstName, value: f.first, onChange: v => set('first', v), onBlur: () => touch('first'), error: errs.first, touched: touched.first })),
      React.createElement('div', { style: { flex: 1 } }, React.createElement(AuthField, { t, label: a.lastName, value: f.last, onChange: v => set('last', v), onBlur: () => touch('last'), error: errs.last, touched: touched.last }))),
    React.createElement(AuthField, { t, label: a.email, type: 'email', value: f.email, onChange: v => set('email', v), onBlur: () => touch('email'), error: errs.email, touched: touched.email }),
    React.createElement(AuthField, { t, label: a.phone, type: 'tel', value: f.phone, onChange: v => set('phone', v.replace(/[^\d]/g, '').slice(0, 10)), onBlur: () => touch('phone'), error: errs.phone, touched: touched.phone, prefix: '+52' }),
    React.createElement(AuthField, { t, label: a.birthdate, type: 'date', value: f.bday, onChange: v => set('bday', v), hint: a.birthdateHint }),
    React.createElement('div', { style: { height: 6 } }),
    React.createElement(LoadingButton, { variant: 'primary', loading, label: cx.save, loadingLabel: cx.saving, onClick: save }));
}

/* ===================== SETTINGS ===================== */
function ClientSettingsScreen({ t, lang, onLang, nav, onLogout }) {
  const cx = t.cx;
  const [push, setPush] = React.useState({ points: true, promos: true, level: true });
  const [confirm, setConfirm] = React.useState(false);
  const tog = (k) => setPush(s => ({ ...s, [k]: !s[k] }));
  return React.createElement('div', { className: 'phone-scroll', style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: cx.settingsTitle, onBack: () => nav('profile') }),
    // notifications
    React.createElement(SettingsGroup, { label: cx.notifications },
      React.createElement(SettingsToggleRow, { icon: 'star', label: cx.pushPoints, on: push.points, onToggle: () => tog('points') }),
      React.createElement(SettingsToggleRow, { icon: 'gift', label: cx.pushPromos, on: push.promos, onToggle: () => tog('promos') }),
      React.createElement(SettingsToggleRow, { icon: 'trophy', label: cx.pushLevel, on: push.level, onToggle: () => tog('level'), last: true })),
    // preferences
    React.createElement(SettingsGroup, { label: cx.preferences },
      React.createElement('div', { style: { padding: '14px 16px' } },
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 } },
          React.createElement('div', { style: { width: 34, height: 34, borderRadius: 9, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: 'globe', size: 18, color: 'var(--text-secondary)' })),
          React.createElement('span', { style: { fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' } }, cx.language)),
        React.createElement('div', { style: { display: 'flex', gap: 8 } },
          [['es', 'Español'], ['en', 'English'], ['fr', 'Français']].map(([id, label]) =>
            React.createElement('button', { key: id, onClick: () => onLang(id), style: { flex: 1, padding: '10px 6px', borderRadius: 'var(--r-input)', border: '1.5px solid ' + (lang === id ? 'var(--primary)' : 'var(--border)'), background: lang === id ? 'var(--primary-soft)' : 'transparent', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: lang === id ? 'var(--primary-dark)' : 'var(--text-secondary)' } }, label)))),
      React.createElement(SettingsNavRow, { icon: 'user', label: cx.privacy, onClick: () => nav('about'), last: true })),
    // account
    React.createElement(SettingsGroup, { label: cx.account },
      React.createElement('button', { onClick: () => setConfirm(true), style: { width: '100%', display: 'flex', alignItems: 'center', gap: 13, padding: '14px 16px', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left' } },
        React.createElement('div', { style: { width: 34, height: 34, borderRadius: 9, background: 'var(--error-soft)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: 'x', size: 17, color: 'var(--error)' })),
        React.createElement('span', { style: { flex: 1, fontSize: 15, fontWeight: 700, color: 'var(--error)' } }, cx.deleteAccount))),
    React.createElement(Sheet, { open: confirm, onClose: () => setConfirm(false) },
      React.createElement('div', { style: { textAlign: 'center', padding: '4px 4px 8px' } },
        React.createElement('div', { style: { width: 60, height: 60, borderRadius: '50%', background: 'var(--error-soft)', display: 'grid', placeItems: 'center', margin: '0 auto 14px' } }, React.createElement(Icon, { name: 'x', size: 28, color: 'var(--error)' })),
        React.createElement('h2', { style: { fontSize: 20, fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' } }, cx.deleteQ),
        React.createElement('p', { style: { fontSize: 14, color: 'var(--text-secondary)', margin: '0 auto 20px', maxWidth: 280, lineHeight: 1.5 } }, cx.deleteSub),
        React.createElement('div', { style: { display: 'flex', gap: 10 } },
          React.createElement(Button, { variant: 'secondary', full: true, onClick: () => setConfirm(false) }, t.cancel),
          React.createElement(Button, { variant: 'destructive', full: true, onClick: () => { setConfirm(false); onLogout && onLogout(); } }, cx.deleteConfirm)))));
}
function SettingsGroup({ label, children }) {
  return React.createElement('div', { style: { marginBottom: 18 } },
    React.createElement('div', { style: { fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '0 4px 8px' } }, label),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' } }, children));
}
function SettingsToggleRow({ icon, label, on, onToggle, last }) {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 13, padding: '14px 16px', borderBottom: last ? 'none' : '1px solid var(--border)' } },
    React.createElement('div', { style: { width: 34, height: 34, borderRadius: 9, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: icon, size: 17, color: 'var(--text-secondary)' })),
    React.createElement('span', { style: { flex: 1, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' } }, label),
    React.createElement(Switch, { on, onToggle }));
}
function SettingsNavRow({ icon, label, onClick, last }) {
  return React.createElement('button', { onClick, style: { width: '100%', display: 'flex', alignItems: 'center', gap: 13, padding: '14px 16px', background: 'transparent', border: 'none', borderBottom: last ? 'none' : '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left' } },
    React.createElement('div', { style: { width: 34, height: 34, borderRadius: 9, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: icon, size: 17, color: 'var(--text-secondary)' })),
    React.createElement('span', { style: { flex: 1, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' } }, label),
    React.createElement(Icon, { name: 'chevronRight', size: 18, color: 'var(--text-muted)' }));
}

/* ===================== NOTIFICATIONS (enhanced) ===================== */
function NotificationsScreen({ t, nav }) {
  const cx = t.cx;
  const seed = [
    { icon: 'star', tone: 'primary', title: 'Ganaste 28 puntos', sub: 'En Sushi Naka — Centro', time: 'Hace 2 h', unread: true, group: 'new' },
    { icon: 'trophy', tone: 'tier', title: '¡Subiste a Plata!', sub: 'Desbloqueaste nuevos beneficios', time: 'Hace 5 h', unread: true, group: 'new' },
    { icon: 'gift', tone: 'accent', title: 'Nueva promo: 2x1 en rollos', sub: 'Válida todos los martes', time: 'Ayer', unread: false, group: 'earlier' },
    { icon: 'sparkle', tone: 'accent', title: 'Tu regalo de cumpleaños te espera', sub: 'Canjéalo antes de fin de mes', time: '5 jun', unread: false, group: 'earlier' },
    { icon: 'share', tone: 'primary', title: 'Renata usó tu código', sub: 'Ganaste 100 puntos por referido', time: '2 jun', unread: false, group: 'earlier' },
  ];
  const [items, setItems] = React.useState(seed);
  const [empty, setEmpty] = React.useState(false);
  const unreadCount = items.filter(n => n.unread).length;
  const markAll = () => setItems(items.map(n => ({ ...n, unread: false })));
  const list = empty ? [] : items;
  const groups = [['new', cx.newLabel], ['earlier', cx.earlier]];
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: cx.notifsTitle, onBack: () => nav('home'),
      right: !empty && unreadCount > 0 && React.createElement('button', { onClick: markAll, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, fontWeight: 700, color: 'var(--primary-dark)', whiteSpace: 'nowrap' } }, cx.markAllRead) }),
    // demo toggle empty
    React.createElement('div', { style: { display: 'flex', justifyContent: 'flex-end', marginBottom: 6 } },
      React.createElement('button', { onClick: () => setEmpty(e => !e), style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' } }, empty ? '↺ demo' : '○ ' + (cx.emptyNotifsTitle))),
    list.length === 0
      ? React.createElement(EmptyState, { emoji: '🔔', title: cx.emptyNotifsTitle, sub: cx.emptyNotifsSub })
      : groups.map(([g, glabel]) => {
          const gi = list.filter(n => n.group === g);
          if (gi.length === 0) return null;
          return React.createElement('div', { key: g, style: { marginBottom: 8 } },
            React.createElement('div', { style: { fontSize: 12, fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '12px 4px 8px' } }, glabel),
            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              gi.map((n, i) => {
                const c = n.tone === 'accent' ? 'var(--accent)' : n.tone === 'tier' ? 'var(--tier-oro)' : 'var(--primary)';
                const s = n.tone === 'accent' ? 'var(--accent-soft)' : n.tone === 'tier' ? 'var(--tier-oro-soft)' : 'var(--primary-soft)';
                return React.createElement('div', { key: i, style: { display: 'flex', gap: 12, padding: 14, background: n.unread ? 'var(--bg-surface)' : 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', position: 'relative' } },
                  React.createElement('div', { style: { width: 42, height: 42, borderRadius: 12, background: s, display: 'grid', placeItems: 'center', flexShrink: 0 } }, React.createElement(Icon, { name: n.icon, size: 20, color: c })),
                  React.createElement('div', { style: { flex: 1, paddingRight: n.unread ? 12 : 0 } },
                    React.createElement('div', { style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' } }, n.title),
                    React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', marginTop: 1 } }, n.sub),
                    React.createElement('div', { style: { fontSize: 11, color: 'var(--text-muted)', marginTop: 4 } }, n.time)),
                  n.unread && React.createElement('span', { style: { position: 'absolute', top: 16, right: 14, width: 8, height: 8, borderRadius: 999, background: 'var(--accent)' } })); }))); }));
}

/* ===================== HELP / FAQ ===================== */
function HelpScreen({ t, nav }) {
  const cx = t.cx;
  const [open, setOpen] = React.useState(0);
  const [q, setQ] = React.useState('');
  const faqs = cx.faqs.filter(f => !q || f.q.toLowerCase().includes(q.toLowerCase()) || f.a.toLowerCase().includes(q.toLowerCase()));
  return React.createElement('div', { className: 'phone-scroll', style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: cx.helpTitle, onBack: () => nav('profile') }),
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-input)', padding: '13px 14px', marginBottom: 18 } },
      React.createElement(Icon, { name: 'search', size: 19, color: 'var(--text-muted)' }),
      React.createElement('input', { value: q, onChange: e => setQ(e.target.value), placeholder: cx.searchHelp, style: { flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font)', fontSize: 15, color: 'var(--text-primary)' } })),
    React.createElement('div', { style: { fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 } }, cx.faqTitle),
    faqs.length === 0
      ? React.createElement(EmptyState, { emoji: '🔍', title: cx.noResults, sub: '' })
      : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          faqs.map((f, i) => React.createElement('div', { key: i, style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' } },
            React.createElement('button', { onClick: () => setOpen(open === i ? -1 : i), style: { width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '15px 16px', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left' } },
              React.createElement('span', { style: { flex: 1, fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' } }, f.q),
              React.createElement('div', { style: { transform: open === i ? 'rotate(90deg)' : 'none', transition: 'transform .2s ease' } }, React.createElement(Icon, { name: 'chevronRight', size: 18, color: 'var(--text-muted)' }))),
            open === i && React.createElement('div', { style: { padding: '0 16px 16px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.55 } }, f.a)))),
    // contact
    React.createElement('div', { style: { marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, background: 'var(--primary-soft)', borderRadius: 'var(--r-card)', padding: 16, cursor: 'pointer' } },
      React.createElement('div', { style: { width: 44, height: 44, borderRadius: 12, background: 'var(--bg-surface)', display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: 'bell', size: 22, color: 'var(--primary)' })),
      React.createElement('div', { style: { flex: 1 } },
        React.createElement('div', { style: { fontSize: 15, fontWeight: 700, color: 'var(--primary-dark)' } }, cx.contactUs),
        React.createElement('div', { style: { fontSize: 13, color: 'var(--primary-dark)', opacity: 0.8 } }, cx.contactSub)),
      React.createElement(Icon, { name: 'chevronRight', size: 20, color: 'var(--primary-dark)' })));
}

/* ===================== ABOUT / TERMS ===================== */
function AboutScreen({ t, nav }) {
  const cx = t.cx;
  return React.createElement('div', { className: 'phone-scroll', style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: cx.menuAbout, onBack: () => nav('profile') }),
    React.createElement('div', { style: { textAlign: 'center', padding: '12px 0 24px' } },
      React.createElement('div', { style: { display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 14 } },
        React.createElement('div', { style: { width: 72, height: 72, borderRadius: 22, background: 'var(--primary)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-md)' } },
          React.createElement('svg', { width: 40, height: 40, viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('path', { d: 'M6 13l4 4 8-9' }))),
        React.createElement('div', null,
          React.createElement('div', { style: { fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' } }, 'Suma'),
          React.createElement('div', { className: 't-num', style: { fontSize: 13, color: 'var(--text-muted)', marginTop: 2 } }, cx.version + ' 1.0.0')))),
    React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6, textAlign: 'center', maxWidth: 320, margin: '0 auto 24px' } }, cx.aboutText),
    React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden', marginBottom: 18 } },
      React.createElement(SettingsNavRow, { icon: 'receipt', label: cx.termsTitle, onClick: () => {} }),
      React.createElement(SettingsNavRow, { icon: 'user', label: cx.privacyTitle, onClick: () => {}, last: true })),
    React.createElement('div', { style: { textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 } },
      '🍣 ' + cx.madeIn,
      React.createElement('div', { style: { marginTop: 2 } }, '© 2026 Suma')));
}

Object.assign(window, { PayWithPointsScreen, PaySuccessScreen, ReferralsScreen, EditProfileScreen, ClientSettingsScreen, NotificationsScreen, HelpScreen, AboutScreen, PayRow, SettingsGroup, SettingsToggleRow, SettingsNavRow });
