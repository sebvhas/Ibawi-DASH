/* ============================================================
   SUMA — App shell: phone frame, navigation, tab bars, tweaks
   ============================================================ */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "homeVariant": "b",
  "lang": "es",
  "dark": false,
  "accentStyle": "terracota"
}/*EDITMODE-END*/;

const HOME_VARIANTS = { a: 'Tarjeta terracota', b: 'Tarjeta salvia', c: 'Minimal' };

/* ---------- Phone frame ---------- */
function PhoneFrame({ children, dark }) {
  return React.createElement('div', { style: {
    width: 390, height: 844, borderRadius: 46, background: '#0c0b09', padding: 11,
    boxShadow: '0 40px 90px rgba(43,41,37,0.28), 0 8px 24px rgba(43,41,37,0.14)', flexShrink: 0, position: 'relative',
  } },
    React.createElement('div', { 'data-theme': dark ? 'dark' : 'light', style: {
      width: '100%', height: '100%', borderRadius: 36, overflow: 'hidden', background: 'var(--bg-base)', position: 'relative', display: 'flex', flexDirection: 'column',
    } },
      // status bar
      React.createElement('div', { style: { height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', flexShrink: 0, position: 'relative', zIndex: 10 } },
        React.createElement('span', { className: 't-num', style: { fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' } }, '9:41'),
        React.createElement('div', { style: { position: 'absolute', left: '50%', top: 8, transform: 'translateX(-50%)', width: 110, height: 28, background: '#0c0b09', borderRadius: 999 } }),
        React.createElement('div', { style: { display: 'flex', gap: 6, alignItems: 'center', color: 'var(--text-primary)' } },
          React.createElement('span', { style: { fontSize: 12, fontWeight: 700 } }, '5G'),
          React.createElement('svg', { width: 22, height: 12, viewBox: '0 0 24 12' }, React.createElement('rect', { x: 1, y: 1, width: 20, height: 10, rx: 3, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2, opacity: 0.5 }), React.createElement('rect', { x: 3, y: 3, width: 15, height: 6, rx: 1.5, fill: 'currentColor' }), React.createElement('rect', { x: 22, y: 4, width: 1.6, height: 4, rx: 1, fill: 'currentColor', opacity: 0.5 })))),
      children)) ;
}

/* ---------- Client tab bar ---------- */
function ClientTabBar({ t, active, nav }) {
  const tabs = [
    { id: 'home', icon: 'home', label: t.navHome },
    { id: 'rewards', icon: 'gift', label: t.navRewards },
    { id: 'qr', icon: 'qr', label: t.navQR, center: true },
    { id: 'history', icon: 'clock', label: t.navHistory },
    { id: 'profile', icon: 'user', label: t.navProfile },
  ];
  return React.createElement('div', { style: {
    display: 'flex', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '8px 8px 22px', flexShrink: 0, position: 'relative', zIndex: 10,
  } },
    tabs.map(tab => tab.center
      ? React.createElement('button', { key: tab.id, onClick: () => nav('qr'), style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)' } },
          React.createElement('div', { style: { width: 50, height: 38, marginTop: -16, borderRadius: 14, background: 'var(--primary)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-md)' } },
            React.createElement(Icon, { name: 'qr', size: 24, color: '#fff' })),
          React.createElement('span', { style: { fontSize: 10, fontWeight: 700, color: active === 'qr' ? 'var(--primary-dark)' : 'var(--text-muted)' } }, tab.label))
      : React.createElement(TabBtn, { key: tab.id, tab, active, nav }))
  );
}
function TabBtn({ tab, active, nav }) {
  const on = active === tab.id;
  return React.createElement('button', { onClick: () => nav(tab.id), style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', padding: '4px 0' } },
    React.createElement(Icon, { name: tab.icon, size: 23, color: on ? 'var(--primary)' : 'var(--text-muted)' }),
    React.createElement('span', { style: { fontSize: 10, fontWeight: on ? 700 : 600, color: on ? 'var(--primary-dark)' : 'var(--text-muted)' } }, tab.label));
}

/* ---------- Staff tab bar ---------- */
function StaffTabBar({ t, active, nav }) {
  const tabs = [
    { id: 'staffHome', icon: 'home', label: t.navHome },
    { id: 'staffHistory', icon: 'clock', label: t.staffHistory },
    { id: 'scan', icon: 'scan', label: t.staffScan, center: true },
    { id: 'staffSettings', icon: 'settings', label: t.staffSettings },
  ];
  return React.createElement('div', { style: { display: 'flex', borderTop: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '8px 8px 22px', flexShrink: 0, position: 'relative', zIndex: 10 } },
    tabs.map(tab => tab.center
      ? React.createElement('button', { key: tab.id, onClick: () => nav('scan'), style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)' } },
          React.createElement('div', { style: { width: 54, height: 40, marginTop: -16, borderRadius: 14, background: 'var(--primary)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-md)' } },
            React.createElement(Icon, { name: 'scan', size: 26, color: '#fff' })),
          React.createElement('span', { style: { fontSize: 10, fontWeight: 700, color: active === 'scan' ? 'var(--primary-dark)' : 'var(--text-muted)' } }, tab.label))
      : React.createElement(TabBtn, { key: tab.id, tab: { ...tab, id: tab.id }, active, nav })));
}

/* ---------- Profile (client) ---------- */
function ProfileScreen({ t, data, nav, dark, onLogout }) {
  const u = data.user;
  const cx = t.cx;
  const groups = [
    { label: cx.activity_s, items: [
      { icon: 'star', label: cx.menuPay, sub: u.points.toLocaleString('es-MX') + ' ' + t.pts, go: 'payPoints' },
      { icon: 'trophy', label: cx.menuLevels, sub: t[u.tier], go: 'levels' },
      { icon: 'share', label: cx.menuReferrals, sub: u.friendsInvited + ' · +' + u.referralPoints + ' ' + t.pts, go: 'referrals' },
      { icon: 'bell', label: cx.menuNotifs, sub: '', go: 'notifications' },
    ]},
    { label: cx.account_s, items: [
      { icon: 'edit', label: cx.menuEdit, sub: '', go: 'editProfile' },
      { icon: 'settings', label: cx.menuSettings, sub: '', go: 'clientSettings' },
    ]},
    { label: cx.support_s, items: [
      { icon: 'bell', label: cx.menuHelp, sub: '', go: 'help' },
      { icon: 'star', label: cx.menuAbout, sub: '', go: 'about' },
    ]},
  ];
  return React.createElement('div', { className: 'phone-scroll', style: { padding: '0 18px 24px' } },
    React.createElement('div', { style: { textAlign: 'center', padding: '24px 0 20px' } },
      React.createElement(Avatar, { initial: u.initial, size: 84 }),
      React.createElement('div', { style: { fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '14px 0 4px' } }, u.firstName + ' ' + u.lastName),
      React.createElement('div', { style: { display: 'flex', justifyContent: 'center', gap: 8, alignItems: 'center' } },
        React.createElement(TierBadge, { tier: u.tier, t }),
        React.createElement('span', { className: 't-num', style: { fontSize: 13, color: 'var(--text-muted)' } }, u.membership))),
    React.createElement('div', { style: { display: 'flex', gap: 12, marginBottom: 22 } },
      React.createElement(InfoTile, { label: t.balance, value: u.points.toLocaleString('es-MX') + ' ' + t.pts, accent: true }),
      React.createElement(InfoTile, { label: t.lifetime, value: u.lifetime.toLocaleString('es-MX') + ' ' + t.pts })),
    groups.map((grp, gi) => React.createElement('div', { key: gi, style: { marginBottom: 18 } },
      React.createElement('div', { style: { fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: '0 4px 8px' } }, grp.label),
      React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' } },
        grp.items.map((it, i) => React.createElement('button', { key: i, onClick: () => nav(it.go), style: { width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: 15, background: 'transparent', border: 'none', borderBottom: i < grp.items.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left' } },
          React.createElement('div', { style: { width: 40, height: 40, borderRadius: 11, background: 'var(--bg-surface-alt)', display: 'grid', placeItems: 'center', flexShrink: 0 } }, React.createElement(Icon, { name: it.icon, size: 20, color: 'var(--primary)' })),
          React.createElement('div', { style: { flex: 1, minWidth: 0 } },
            React.createElement('div', { style: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' } }, it.label),
            it.sub && React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)' } }, it.sub)),
          React.createElement(Icon, { name: 'chevronRight', size: 20, color: 'var(--text-muted)' })))))),
    React.createElement(Button, { variant: 'destructive', full: true, icon: 'logout', onClick: () => onLogout && onLogout() }, t.auth.logout));
}

/* ---------- Levels ---------- */
function LevelsScreen({ t, data, nav }) {
  const u = data.user;
  const tiers = [
    { id: 'bronce', range: '0 – 1,499 pts', benefits: ['1 punto por cada $10', 'Regalo de bienvenida'], c: 'var(--tier-bronce)', s: 'var(--tier-bronce-soft)' },
    { id: 'plata', range: '1,500 – 3,999 pts', benefits: ['Todo lo de Bronce', 'Promo de cumpleaños', 'Acceso anticipado a promos'], c: 'var(--tier-plata)', s: 'var(--tier-plata-soft)' },
    { id: 'oro', range: '4,000+ pts', benefits: ['Todo lo de Plata', '1.5× puntos en visitas', 'Recompensa mensual sorpresa'], c: 'var(--tier-oro)', s: 'var(--tier-oro-soft)' },
  ];
  return React.createElement('div', { style: { padding: '0 18px 24px' } },
    React.createElement(TopBar, { title: t.level, onBack: () => nav('profile') }),
    // current progress header
    (() => {
      const prog = tierProgress(u.lifetime, data.tiers, u.tier);
      return React.createElement('div', { style: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 18, marginBottom: 16, boxShadow: 'var(--shadow-sm)' } },
        React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 } },
          React.createElement('div', null,
            React.createElement('div', { style: { fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 } }, t.level),
            React.createElement('div', { style: { fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' } }, t[u.tier])),
          React.createElement('div', { style: { textAlign: 'right' } },
            React.createElement('div', { className: 't-num', style: { fontSize: 20, fontWeight: 800, color: 'var(--accent)' } }, u.lifetime.toLocaleString('es-MX')),
            React.createElement('div', { style: { fontSize: 11, color: 'var(--text-muted)' } }, t.pts + ' ' + t.lifetime))),
        prog.nextLabel && React.createElement('div', null,
          React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6, color: 'var(--text-secondary)', fontWeight: 600 } },
            React.createElement('span', null, prog.remain + ' ' + t.pts + ' ' + t.toNextLevel + ' ' + t[prog.nextLabel]),
            React.createElement('span', null, Math.round(prog.pct) + '%')),
          React.createElement(Progress, { value: prog.pct, color: 'var(--accent)' })));
    })(),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
      tiers.map(tier => {
        const current = tier.id === u.tier;
        return React.createElement('div', { key: tier.id, style: { background: 'var(--bg-surface)', border: current ? '2px solid ' + tier.c : '1px solid var(--border)', borderRadius: 'var(--r-card)', padding: 18, boxShadow: current ? 'var(--shadow-md)' : 'var(--shadow-sm)' } },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 } },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
              React.createElement('div', { style: { width: 40, height: 40, borderRadius: 12, background: tier.s, display: 'grid', placeItems: 'center' } }, React.createElement(Icon, { name: 'star', size: 22, color: tier.c, fill: tier.c, stroke: 0 })),
              React.createElement('div', null,
                React.createElement('div', { style: { fontSize: 17, fontWeight: 800, color: 'var(--text-primary)' } }, t[tier.id]),
                React.createElement('div', { className: 't-num', style: { fontSize: 12, color: 'var(--text-muted)' } }, tier.range))),
            current && React.createElement('span', { style: { fontSize: 11, fontWeight: 700, color: '#fff', background: tier.c, padding: '4px 10px', borderRadius: 999 } }, 'Tu nivel')),
          React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 7 } },
            tier.benefits.map((b, i) => React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'var(--text-secondary)' } },
              React.createElement(Icon, { name: 'check', size: 16, color: tier.c, stroke: 2.2 }), b)))); })));
}

/* ============================================================
   MAIN APP
   ============================================================ */
function App() {
  const [tw, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const t = window.SUMA_I18N[tw.lang] || window.SUMA_I18N.es;
  window.__sumaT = t;

  const [mode, setMode] = React.useState('client'); // client | staff
  const [route, setRoute] = React.useState('home');
  const [payload, setPayload] = React.useState(null);
  const [data, setData] = React.useState(() => JSON.parse(JSON.stringify(window.SUMA_DATA)));
  const [redeemCode, setRedeemCode] = React.useState('');
  const [lastTx, setLastTx] = React.useState({ kind: 'earn', pts: 0, newBalance: 0 });
  const [toast, setToast] = React.useState('');

  // ---- auth phase ----
  const [authed, setAuthed] = React.useState(() => localStorage.getItem('suma_authed') === '1');
  const [authRoute, setAuthRoute] = React.useState(() => localStorage.getItem('suma_authed') === '1' ? 'done' : 'splash');
  const [authEmail, setAuthEmail] = React.useState('mariana@correo.com');
  const [authName, setAuthName] = React.useState('Mariana');
  React.useEffect(() => { localStorage.setItem('suma_authed', authed ? '1' : '0'); }, [authed]);
  const aNav = (r) => setAuthRoute(r);
  const finishAuth = (withGift) => {
    if (withGift) setData(d => ({ ...d, user: { ...d.user, points: d.user.points + t.auth.welcomePts, lifetime: d.user.lifetime + t.auth.welcomePts } }));
    setAuthed(true); setAuthRoute('done'); setMode('client'); setRoute('home');
  };
  const logout = () => { setAuthed(false); setAuthRoute('landing'); setMode('client'); setRoute('home'); setData(JSON.parse(JSON.stringify(window.SUMA_DATA))); };
  const replayAuth = () => { setAuthed(false); setAuthRoute('splash'); setMode('client'); setRoute('home'); };

  const nav = (r, p) => { setRoute(r); if (p !== undefined) setPayload(p); window.scrollTo && null; };
  const switchMode = (m) => { setMode(m); setRoute(m === 'client' ? 'home' : 'staffHome'); };

  // accent style swap
  React.useEffect(() => {
    const root = document.documentElement;
    if (tw.accentStyle === 'oro') { root.style.setProperty('--accent', '#C99A45'); root.style.setProperty('--accent-dark', '#A57E2E'); root.style.setProperty('--accent-soft', '#F4ECD4'); }
    else if (tw.accentStyle === 'rosa') { root.style.setProperty('--accent', '#C16B72'); root.style.setProperty('--accent-dark', '#A04F56'); root.style.setProperty('--accent-soft', '#F4E0E1'); }
    else { root.style.removeProperty('--accent'); root.style.removeProperty('--accent-dark'); root.style.removeProperty('--accent-soft'); }
  }, [tw.accentStyle]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2000); };

  // client redeem
  const doRedeem = (reward) => {
    setData(d => ({ ...d, user: { ...d.user, points: d.user.points - reward.cost } }));
    setRedeemCode('NK' + Math.floor(1000 + Math.random() * 8999));
    nav('redeemSuccess', reward);
  };
  // pay with points
  const [payInfo, setPayInfo] = React.useState({ pts: 0, code: '' });
  const doPay = (pts, total) => {
    setData(d => ({ ...d, user: { ...d.user, points: d.user.points - pts } }));
    setPayInfo({ pts, code: 'PG' + Math.floor(1000 + Math.random() * 8999) });
    nav('paySuccess');
  };
  const doSaveProfile = (f) => {
    setData(d => ({ ...d, user: { ...d.user, firstName: f.first, lastName: f.last, initial: (f.first[0] || 'M').toUpperCase(), bday: f.bday } }));
    showToast(t.cx.saved);
    nav('profile');
  };
  // staff actions
  const staffCustomer = data.user;
  const doStaffEarn = (pts, amt) => {
    const nb = staffCustomer.points + pts;
    setData(d => ({ ...d, user: { ...d.user, points: nb, lifetime: d.user.lifetime + pts } }));
    setLastTx({ kind: 'earn', pts, newBalance: nb });
    nav('staffConfirm');
  };
  const doStaffRedeem = (pts) => {
    const nb = staffCustomer.points - pts;
    setData(d => ({ ...d, user: { ...d.user, points: nb } }));
    setLastTx({ kind: 'redeem', pts, newBalance: nb });
    nav('staffConfirm');
  };

  // ----- route rendering -----
  let screen, tabBar = null, fullBleed = false;
  if (mode === 'client') {
    const clientTabs = ['home', 'rewards', 'qr', 'history', 'profile'];
    switch (route) {
      case 'home': screen = React.createElement(HomeScreen, { t, data, lang: tw.lang, homeVariant: tw.homeVariant, nav }); break;
      case 'qr': screen = React.createElement(QRScreen, { t, data, nav }); break;
      case 'rewards': screen = React.createElement(RewardsScreen, { t, data, balance: data.user.points, nav }); break;
      case 'rewardDetail': screen = React.createElement(RewardDetailScreen, { t, reward: payload, balance: data.user.points, onRedeem: doRedeem, nav }); break;
      case 'redeemSuccess': screen = React.createElement(RedeemSuccessScreen, { t, reward: payload, code: redeemCode, nav }); break;
      case 'history': screen = React.createElement(HistoryScreen, { t, data, nav }); break;
      case 'txDetail': screen = React.createElement(TxDetailScreen, { t, tx: payload, balance: data.user.points, nav }); break;
      case 'promos': screen = React.createElement(PromosScreen, { t, data, nav }); break;
      case 'promoDetail': screen = React.createElement(PromoDetailScreen, { t, promo: payload, nav }); break;
      case 'profile': screen = React.createElement(ProfileScreen, { t, data, nav, dark: tw.dark, onLogout: logout }); break;
      case 'levels': screen = React.createElement(LevelsScreen, { t, data, nav }); break;
      case 'notifications': screen = React.createElement(NotificationsScreen, { t, nav }); break;
      case 'payPoints': screen = React.createElement(PayWithPointsScreen, { t, balance: data.user.points, onPay: doPay, nav }); fullBleed = true; break;
      case 'paySuccess': screen = React.createElement(PaySuccessScreen, { t, pts: payInfo.pts, code: payInfo.code, nav }); break;
      case 'referrals': screen = React.createElement(ReferralsScreen, { t, data, nav }); break;
      case 'editProfile': screen = React.createElement(EditProfileScreen, { t, data, onSaved: doSaveProfile, nav }); break;
      case 'clientSettings': screen = React.createElement(ClientSettingsScreen, { t, lang: tw.lang, onLang: v => setTweak('lang', v), nav, onLogout: logout }); break;
      case 'help': screen = React.createElement(HelpScreen, { t, nav }); break;
      case 'about': screen = React.createElement(AboutScreen, { t, nav }); break;
      default: screen = React.createElement(HomeScreen, { t, data, lang: tw.lang, homeVariant: tw.homeVariant, nav });
    }
    if (clientTabs.includes(route)) tabBar = React.createElement(ClientTabBar, { t, active: route, nav });
  } else {
    const staffTabs = ['staffHome', 'staffHistory', 'staffSettings'];
    switch (route) {
      case 'staffHome': screen = React.createElement(StaffDashboard, { t, nav }); break;
      case 'scan': screen = React.createElement(StaffScanScreen, { t, nav }); fullBleed = true; break;
      case 'customerFound': screen = React.createElement(StaffCustomerFound, { t, customer: staffCustomer, nav }); break;
      case 'register': screen = React.createElement(StaffRegister, { t, customer: staffCustomer, onConfirm: doStaffEarn, nav }); fullBleed = true; break;
      case 'staffRedeem': screen = React.createElement(StaffRedeem, { t, customer: staffCustomer, onConfirm: doStaffRedeem, nav }); fullBleed = true; break;
      case 'staffConfirm': screen = React.createElement(StaffConfirm, { t, kind: lastTx.kind, pts: lastTx.pts, newBalance: lastTx.newBalance, nav }); fullBleed = true; break;
      case 'staffHistory': screen = React.createElement(StaffHistoryScreen, { t, data, nav }); break;
      case 'staffTxDetail': screen = React.createElement(StaffTxDetail, { t, tx: payload, nav }); break;
      case 'staffSettings': screen = React.createElement(StaffSettings, { t, nav, onLogout: logout }); break;
      case 'staffError': screen = React.createElement(StaffError, { t, variant: payload && payload.variant, nav,
        onRetry: () => nav((payload && payload.variant === 'register') ? 'register' : 'scan'),
        onSecondary: () => nav('scan') }); fullBleed = true; break;
      default: screen = React.createElement(StaffDashboard, { t, nav });
    }
    if (staffTabs.includes(route)) tabBar = React.createElement(StaffTabBar, { t, active: route, nav });
  }

  const phoneInner = React.createElement('div', { 'data-screen-label': mode + ':' + route, style: { flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, position: 'relative' } },
    fullBleed
      ? React.createElement('div', { key: route, className: 'suma-screen', style: { position: 'absolute', inset: 0 } }, screen)
      : React.createElement('div', { key: route, className: 'suma-screen phone-scroll', style: { flex: 1, overflowY: 'auto', overflowX: 'hidden', minHeight: 0 } }, screen),
    tabBar,
    React.createElement(Toast, { show: !!toast }, toast));

  // ---- auth phase: full-bleed screens, no tab bar ----
  let authScreen = null;
  if (!authed) {
    switch (authRoute) {
      case 'splash': authScreen = React.createElement(SplashScreen, { t, onDone: () => aNav('onboarding') }); break;
      case 'onboarding': authScreen = React.createElement(OnboardingScreen, { t, onDone: () => aNav('landing') }); break;
      case 'landing': authScreen = React.createElement(AuthLanding, { t, nav: aNav }); break;
      case 'register': authScreen = React.createElement(RegisterScreen, { t, nav: aNav, onSuccess: (email, name) => { setAuthEmail(email); setAuthName(name); aNav('otp'); } }); break;
      case 'otp': authScreen = React.createElement(OtpScreen, { t, email: authEmail, nav: aNav, onVerified: () => aNav('welcome') }); break;
      case 'login': authScreen = React.createElement(LoginScreen, { t, nav: aNav, onLogin: () => finishAuth(false) }); break;
      case 'forgot': authScreen = React.createElement(ForgotScreen, { t, nav: aNav, onResetDone: () => aNav('login') }); break;
      case 'welcome': authScreen = React.createElement(WelcomeScreen, { t, firstName: authName, onEnter: () => finishAuth(true) }); break;
      default: authScreen = React.createElement(SplashScreen, { t, onDone: () => aNav('onboarding') });
    }
  }
  const authInner = React.createElement('div', { 'data-screen-label': 'auth:' + authRoute, style: { flex: 1, position: 'relative', minHeight: 0 } },
    React.createElement('div', { key: authRoute, className: 'suma-screen', style: { position: 'absolute', inset: 0 } }, authScreen));

  const caption = !authed
    ? 'Flujo de bienvenida · Splash → Onboarding → Registro/Login'
    : (mode === 'staff' && route === 'scan' ? '📷 Toca el visor para simular un escaneo exitoso.' : 'Prototipo interactivo · contenido de ejemplo');

  return React.createElement('div', { 'data-theme': tw.dark ? 'dark' : 'light', style: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, padding: '34px 20px 40px' } },
    // brand + app switcher (switcher only once authed)
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 } },
      React.createElement(BrandMark, null),
      authed && React.createElement(AppSwitcher, { mode, onSwitch: switchMode, t })),
    React.createElement(PhoneFrame, { dark: tw.dark }, authed ? phoneInner : authInner),
    React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)', maxWidth: 340, textAlign: 'center', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' } },
      React.createElement('span', null, caption),
      authed && React.createElement('button', { onClick: replayAuth, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)', display: 'inline-flex', alignItems: 'center', gap: 5 } },
        '↻ ', t.auth.replay)),
    // tweaks
    React.createElement(TweaksPanel, null,
      React.createElement(TweakSection, { label: 'Apariencia' }),
      React.createElement(TweakToggle, { label: 'Modo oscuro', value: tw.dark, onChange: v => setTweak('dark', v) }),
      React.createElement(TweakSelect, { label: 'Idioma', value: tw.lang, options: [{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }], onChange: v => setTweak('lang', v) }),
      React.createElement(TweakSection, { label: 'Pantalla estrella (Home)' }),
      React.createElement(TweakRadio, { label: 'Tarjeta de saldo', value: tw.homeVariant, options: [{ value: 'a', label: 'Terracota' }, { value: 'b', label: 'Salvia' }, { value: 'c', label: 'Minimal' }], onChange: v => { setTweak('homeVariant', v); if (mode === 'client') nav('home'); } }),
      React.createElement(TweakSection, { label: 'Acento de marca' }),
      React.createElement(TweakRadio, { label: 'Color de puntos', value: tw.accentStyle, options: [{ value: 'terracota', label: 'Terracota' }, { value: 'oro', label: 'Oro' }, { value: 'rosa', label: 'Rosa' }], onChange: v => setTweak('accentStyle', v) })));
}

function BrandMark() {
  return React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
    React.createElement('div', { style: { width: 34, height: 34, borderRadius: 10, background: 'var(--primary)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-sm)' } },
      React.createElement('svg', { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' },
        React.createElement('path', { d: 'M6 13l4 4 8-9' }))),
    React.createElement('span', { style: { fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' } }, 'Suma'));
}

function AppSwitcher({ mode, onSwitch, t }) {
  return React.createElement('div', { style: { display: 'inline-flex', background: 'var(--bg-surface-alt)', borderRadius: 'var(--r-pill)', padding: 4, gap: 2 } },
    [['client', t.clientApp], ['staff', t.staffApp]].map(([id, label]) =>
      React.createElement('button', { key: id, onClick: () => onSwitch(id), style: {
        padding: '9px 20px', borderRadius: 'var(--r-pill)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)',
        fontSize: 14, fontWeight: 700, transition: 'all .2s ease',
        background: mode === id ? 'var(--bg-surface)' : 'transparent',
        color: mode === id ? 'var(--text-primary)' : 'var(--text-secondary)',
        boxShadow: mode === id ? 'var(--shadow-sm)' : 'none',
      } }, label)));
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
