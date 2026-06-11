/* ============================================================
   SUMA — Client auth flow
   Splash · Onboarding · Landing · Register · OTP · Login ·
   Forgot/Reset · Welcome gift
   ============================================================ */

/* ---------- Form field with live validation ---------- */
function AuthField({ label, type = 'text', value, onChange, onBlur, error, touched, placeholder, prefix, hint, autoFocus, rightSlot, t }) {
  const [focus, setFocus] = React.useState(false);
  const showErr = touched && error;
  const borderColor = showErr ? 'var(--error)' : focus ? 'var(--primary)' : 'var(--border-strong)';
  return React.createElement('div', { style: { marginBottom: 14 } },
    React.createElement('label', { style: { display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 } }, label,
      hint && React.createElement('span', { style: { fontWeight: 500, color: 'var(--text-muted)', marginLeft: 6 } }, hint)),
    React.createElement('div', { style: {
      display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-surface)', borderRadius: 'var(--r-input)',
      border: '1.5px solid ' + borderColor, padding: '0 14px', transition: 'border-color .15s ease',
      boxShadow: focus ? '0 0 0 3px ' + (showErr ? 'var(--error-soft)' : 'var(--primary-soft)') : 'none',
    } },
      prefix && React.createElement('span', { style: { fontSize: 15, fontWeight: 700, color: 'var(--text-muted)' } }, prefix),
      React.createElement('input', {
        type, value, placeholder, autoFocus,
        onChange: e => onChange(e.target.value),
        onFocus: () => setFocus(true),
        onBlur: () => { setFocus(false); onBlur && onBlur(); },
        style: { flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font)', fontSize: 16, fontWeight: 500, color: 'var(--text-primary)', padding: '14px 0', minWidth: 0 },
      }),
      rightSlot),
    showErr && React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--error)', marginTop: 5 } },
      React.createElement(Icon, { name: 'x', size: 13, color: 'var(--error)', stroke: 2.4 }), error));
}
function PassToggle({ show, onToggle, t }) {
  return React.createElement('button', { type: 'button', onClick: onToggle, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 700, color: 'var(--primary-dark)', padding: '4px 2px', whiteSpace: 'nowrap' } }, show ? t.auth.hide : t.auth.show);
}
function AuthHeader({ title, sub, onBack }) {
  return React.createElement('div', { style: { marginBottom: 22 } },
    onBack && React.createElement('button', { onClick: onBack, style: { width: 40, height: 40, marginLeft: -8, marginBottom: 6, borderRadius: 'var(--r-pill)', border: 'none', background: 'transparent', display: 'grid', placeItems: 'center', cursor: 'pointer' } },
      React.createElement(Icon, { name: 'chevronLeft', size: 24, color: 'var(--text-primary)' })),
    React.createElement('h1', { style: { fontSize: 27, fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-primary)', margin: '0 0 6px' } }, title),
    sub && React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 } }, sub));
}
function AuthScroll({ children }) {
  return React.createElement('div', { className: 'phone-scroll', style: { position: 'absolute', inset: 0, overflowY: 'auto', padding: '20px 22px 28px', display: 'flex', flexDirection: 'column' } }, children);
}
function BigLogo({ size = 56 }) {
  return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 } },
    React.createElement('div', { style: { width: size, height: size, borderRadius: size * 0.3, background: 'var(--primary)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-md)' } },
      React.createElement('svg', { width: size * 0.56, height: size * 0.56, viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' }, React.createElement('path', { d: 'M6 13l4 4 8-9' }))));
}

/* ===================== SPLASH ===================== */
function SplashScreen({ t, onDone }) {
  React.useEffect(() => { const id = setTimeout(onDone, 2100); return () => clearTimeout(id); }, []);
  return React.createElement('div', { onClick: onDone, style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, cursor: 'pointer', background: 'var(--bg-base)' } },
    React.createElement('div', { style: { animation: 'sumaPop .6s cubic-bezier(.2,1.2,.4,1)' } }, React.createElement(BigLogo, { size: 76 })),
    React.createElement('div', { style: { textAlign: 'center', animation: 'sumaFadeUp .6s .2s both' } },
      React.createElement('div', { style: { fontSize: 36, fontWeight: 800, letterSpacing: '-0.035em', color: 'var(--text-primary)' } }, 'Suma'),
      React.createElement('div', { style: { fontSize: 15, color: 'var(--text-secondary)', marginTop: 2, fontWeight: 500 } }, t.auth.tagline)),
    React.createElement('div', { style: { position: 'absolute', bottom: 56, display: 'flex', gap: 6 } },
      [0, 1, 2].map(i => React.createElement('span', { key: i, style: { width: 7, height: 7, borderRadius: 999, background: 'var(--primary)', opacity: 0.3, animation: `sumaBlink 1.2s ${i * 0.18}s infinite` } }))));
}

/* ===================== ONBOARDING ===================== */
function OnboardingScreen({ t, onDone }) {
  const [i, setI] = React.useState(0);
  const slides = t.auth.slides;
  const visuals = [
    { icon: 'star', c: 'var(--accent)', s: 'var(--accent-soft)', emoji: '✦' },
    { icon: 'gift', c: 'var(--primary)', s: 'var(--primary-soft)', emoji: '🎁' },
    { icon: 'qr', c: 'var(--accent)', s: 'var(--accent-soft)', emoji: '▣' },
  ];
  const last = i === slides.length - 1;
  const v = visuals[i];
  return React.createElement('div', { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '16px 22px 28px' } },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'flex-end', minHeight: 40 } },
      !last && React.createElement('button', { onClick: onDone, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 15, fontWeight: 700, color: 'var(--text-secondary)', padding: 8 } }, t.auth.skip)),
    React.createElement('div', { key: i, className: 'suma-screen', style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 6 } },
      React.createElement('div', { style: { width: 168, height: 168, borderRadius: '50%', background: v.s, display: 'grid', placeItems: 'center', marginBottom: 26, position: 'relative' } },
        React.createElement(Icon, { name: v.icon, size: 76, color: v.c, stroke: 1.5 }),
        React.createElement('div', { style: { position: 'absolute', top: 18, right: 24, fontSize: 28 } }, v.emoji)),
      React.createElement('h1', { style: { width: '100%', fontSize: 28, fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-primary)', margin: '0 0 10px' } }, slides[i].t),
      React.createElement('p', { style: { fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0 auto', maxWidth: 290 } }, slides[i].s)),
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 22 } },
      slides.map((_, k) => React.createElement('button', { key: k, onClick: () => setI(k), style: { width: k === i ? 26 : 8, height: 8, borderRadius: 999, border: 'none', cursor: 'pointer', background: k === i ? 'var(--primary)' : 'var(--border-strong)', transition: 'all .25s ease', padding: 0 } }))),
    React.createElement(Button, { variant: 'primary', size: 'lg', full: true, iconRight: last ? null : 'chevronRight', onClick: () => last ? onDone() : setI(i + 1) }, last ? t.auth.start : t.auth.next));
}

/* ===================== AUTH LANDING ===================== */
function AuthLanding({ t, nav }) {
  return React.createElement('div', { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '28px 22px 28px' } },
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' } },
      React.createElement(BigLogo, { size: 72 }),
      React.createElement('h1', { style: { width: '100%', fontSize: 28, fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-primary)', margin: '22px 0 10px' } }, t.auth.landingTitle),
      React.createElement('p', { style: { fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0 auto', maxWidth: 300 } }, t.auth.landingSub)),
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, onClick: () => nav('register') }, t.auth.createAccount),
      React.createElement(Button, { variant: 'secondary', size: 'lg', full: true, onClick: () => nav('login') }, t.auth.signIn)));
}

/* ===================== REGISTER ===================== */
function RegisterScreen({ t, onSuccess, nav }) {
  const a = t.auth;
  const [f, setF] = React.useState({ first: '', last: '', email: '', phone: '', pass: '', bday: '', ref: '' });
  const [touched, setTouched] = React.useState({});
  const [terms, setTerms] = React.useState(false);
  const [showPass, setShowPass] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const touch = (k) => setTouched(s => ({ ...s, [k]: true }));
  const errs = {
    first: !f.first ? a.vRequired : '',
    last: !f.last ? a.vRequired : '',
    email: !f.email ? a.vRequired : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) ? a.vEmail : '',
    phone: !f.phone ? a.vRequired : !/^\d{10}$/.test(f.phone.replace(/\D/g, '')) ? a.vPhone : '',
    pass: !f.pass ? a.vRequired : f.pass.length < 8 ? a.vPass : '',
    bday: !f.bday ? a.vRequired : '',
    terms: !terms ? a.vTerms : '',
  };
  const valid = Object.values(errs).every(e => !e);
  const submit = () => {
    setSubmitted(true);
    setTouched({ first: 1, last: 1, email: 1, phone: 1, pass: 1, bday: 1, terms: 1 });
    if (!valid) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onSuccess(f.email || 'mariana@correo.com', f.first || 'Mariana'); }, 1300);
  };
  const showT = (k) => touched[k] || submitted;
  return React.createElement(AuthScroll, null,
    React.createElement(AuthHeader, { title: a.registerTitle, sub: a.registerSub, onBack: () => nav('landing') }),
    React.createElement('div', { style: { display: 'flex', gap: 10 } },
      React.createElement('div', { style: { flex: 1 } }, React.createElement(AuthField, { t, label: a.firstName, value: f.first, onChange: v => set('first', v), onBlur: () => touch('first'), error: errs.first, touched: showT('first'), placeholder: 'Mariana' })),
      React.createElement('div', { style: { flex: 1 } }, React.createElement(AuthField, { t, label: a.lastName, value: f.last, onChange: v => set('last', v), onBlur: () => touch('last'), error: errs.last, touched: showT('last'), placeholder: 'Rangel' }))),
    React.createElement(AuthField, { t, label: a.email, type: 'email', value: f.email, onChange: v => set('email', v), onBlur: () => touch('email'), error: errs.email, touched: showT('email'), placeholder: 'tu@correo.com' }),
    React.createElement(AuthField, { t, label: a.phone, type: 'tel', value: f.phone, onChange: v => set('phone', v.replace(/[^\d]/g, '').slice(0, 10)), onBlur: () => touch('phone'), error: errs.phone, touched: showT('phone'), prefix: '+52', placeholder: '771 123 4567' }),
    React.createElement(AuthField, { t, label: a.password, type: showPass ? 'text' : 'password', value: f.pass, onChange: v => set('pass', v), onBlur: () => touch('pass'), error: errs.pass, touched: showT('pass'), placeholder: '••••••••', rightSlot: React.createElement(PassToggle, { show: showPass, onToggle: () => setShowPass(s => !s), t }) }),
    React.createElement(AuthField, { t, label: a.birthdate, type: 'date', value: f.bday, onChange: v => set('bday', v), onBlur: () => touch('bday'), error: errs.bday, touched: showT('bday'), hint: a.birthdateHint }),
    React.createElement(AuthField, { t, label: a.referral, value: f.ref, onChange: v => set('ref', v.toUpperCase().slice(0, 10)), placeholder: 'SUMA-XXXX', hint: '· ' + a.optional }),
    // terms
    React.createElement('button', { onClick: () => { setTerms(x => !x); touch('terms'); }, style: { display: 'flex', alignItems: 'flex-start', gap: 11, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: '4px 0 0', marginBottom: showT('terms') && errs.terms ? 4 : 14, fontFamily: 'var(--font)' } },
      React.createElement('div', { style: { width: 24, height: 24, borderRadius: 7, flexShrink: 0, marginTop: 1, border: '1.5px solid ' + (terms ? 'var(--primary)' : 'var(--border-strong)'), background: terms ? 'var(--primary)' : 'transparent', display: 'grid', placeItems: 'center', transition: 'all .15s ease' } },
        terms && React.createElement(Icon, { name: 'check', size: 16, color: '#fff', stroke: 2.6 })),
      React.createElement('span', { style: { fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.45 } }, a.terms,
        React.createElement('span', { style: { color: 'var(--primary-dark)', fontWeight: 700 } }, a.termsLink), a.and,
        React.createElement('span', { style: { color: 'var(--primary-dark)', fontWeight: 700 } }, a.privacyLink))),
    showT('terms') && errs.terms && React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--error)', margin: '0 0 14px 35px' } },
      React.createElement(Icon, { name: 'x', size: 13, color: 'var(--error)', stroke: 2.4 }), errs.terms),
    React.createElement(LoadingButton, { variant: 'primary', loading, label: a.createBtn, loadingLabel: a.creating, onClick: submit }),
    React.createElement('div', { style: { textAlign: 'center', marginTop: 16, fontSize: 14, color: 'var(--text-secondary)' } }, a.haveAccount + ' ',
      React.createElement('button', { onClick: () => nav('login'), style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: 'var(--primary-dark)', padding: 0 } }, a.signInHere)));
}

/* ---------- Loading button ---------- */
function LoadingButton({ variant, loading, label, loadingLabel, onClick, disabled }) {
  return React.createElement('button', { onClick: loading || disabled ? null : onClick, disabled: loading || disabled, style: {
    width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 56, padding: '17px 24px',
    borderRadius: 'var(--r-input)', border: 'none', cursor: loading || disabled ? 'default' : 'pointer', fontFamily: 'var(--font)', fontWeight: 700, fontSize: 17,
    background: variant === 'accent' ? 'var(--accent)' : 'var(--primary)', color: '#fff', opacity: disabled ? 0.5 : 1,
    boxShadow: 'var(--shadow-sm)', transition: 'opacity .2s ease',
  } },
    loading && React.createElement('span', { style: { width: 18, height: 18, borderRadius: '50%', border: '2.4px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', animation: 'sumaSpin .7s linear infinite' } }),
    loading ? loadingLabel : label);
}

/* ===================== OTP ===================== */
function OtpScreen({ t, email, onVerified, nav }) {
  const a = t.auth;
  const [digits, setDigits] = React.useState(['', '', '', '', '', '']);
  const [count, setCount] = React.useState(30);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(false);
  const refs = React.useRef([]);
  React.useEffect(() => { if (count <= 0) return; const id = setTimeout(() => setCount(c => c - 1), 1000); return () => clearTimeout(id); }, [count]);
  React.useEffect(() => { refs.current[0] && refs.current[0].focus(); }, []);
  const code = digits.join('');
  const setDigit = (i, v) => {
    v = v.replace(/\D/g, '');
    setError(false);
    if (v.length > 1) { // paste
      const arr = v.slice(0, 6).split('');
      const next = [...digits];
      for (let k = 0; k < 6; k++) next[k] = arr[k] || '';
      setDigits(next);
      refs.current[Math.min(arr.length, 5)] && refs.current[Math.min(arr.length, 5)].focus();
      return;
    }
    const next = [...digits]; next[i] = v; setDigits(next);
    if (v && i < 5) refs.current[i + 1].focus();
  };
  const onKey = (i, e) => { if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1].focus(); };
  const verify = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (code === '000000') { setError(true); } // demo error path
      else onVerified();
    }, 1100);
  };
  return React.createElement(AuthScroll, null,
    React.createElement(AuthHeader, { title: a.otpTitle, onBack: () => nav('register') }),
    React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', margin: '-12px 0 26px', lineHeight: 1.5 } }, a.otpSub + ' ',
      React.createElement('strong', { style: { color: 'var(--text-primary)' } }, email)),
    React.createElement('div', { style: { display: 'flex', gap: 9, justifyContent: 'space-between', marginBottom: error ? 8 : 18 } },
      digits.map((d, i) => React.createElement('input', {
        key: i, ref: el => refs.current[i] = el, value: d, inputMode: 'numeric', maxLength: 6,
        onChange: e => setDigit(i, e.target.value), onKeyDown: e => onKey(i, e),
        style: {
          width: 48, height: 58, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 24, fontWeight: 800,
          color: 'var(--text-primary)', background: 'var(--bg-surface)', borderRadius: 'var(--r-input)',
          border: '1.5px solid ' + (error ? 'var(--error)' : d ? 'var(--primary)' : 'var(--border-strong)'), outline: 'none',
          transition: 'border-color .15s ease',
        },
      }))),
    error && React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600, color: 'var(--error)', marginBottom: 18, justifyContent: 'center' } },
      React.createElement(Icon, { name: 'x', size: 14, color: 'var(--error)', stroke: 2.4 }), a.otpError),
    React.createElement('div', { style: { textAlign: 'center', marginBottom: 24, fontSize: 14, color: 'var(--text-secondary)' } },
      count > 0
        ? React.createElement('span', null, a.resendIn + ' ', React.createElement('strong', { className: 't-num', style: { color: 'var(--text-primary)' } }, '0:' + String(count).padStart(2, '0')))
        : React.createElement('button', { onClick: () => { setCount(30); setError(false); }, style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: 'var(--primary-dark)' } }, a.resend)),
    React.createElement(LoadingButton, { variant: 'primary', loading, label: a.verify, loadingLabel: a.verifying, onClick: verify, disabled: code.length < 6 }),
    React.createElement('div', { style: { fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 14 } }, 'Demo: cualquier código de 6 dígitos funciona · 000000 = error'));
}

/* ===================== LOGIN ===================== */
function LoginScreen({ t, onLogin, nav }) {
  const a = t.auth;
  const [email, setEmail] = React.useState('');
  const [pass, setPass] = React.useState('');
  const [touched, setTouched] = React.useState({});
  const [showPass, setShowPass] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const errs = {
    email: !email ? a.vRequired : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? a.vEmail : '',
    pass: !pass ? a.vRequired : '',
  };
  const valid = !errs.email && !errs.pass;
  const submit = () => {
    setSubmitted(true); setTouched({ email: 1, pass: 1 });
    if (!valid) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1100);
  };
  const showT = (k) => touched[k] || submitted;
  return React.createElement(AuthScroll, null,
    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '8px 0 24px' } },
      React.createElement(BigLogo, { size: 60 }),
      React.createElement('h1', { style: { width: '100%', fontSize: 27, fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-primary)', margin: '18px 0 6px' } }, a.loginTitle),
      React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', margin: 0 } }, a.loginSub)),
    React.createElement(AuthField, { t, label: a.email, type: 'email', value: email, onChange: setEmail, onBlur: () => setTouched(s => ({ ...s, email: 1 })), error: errs.email, touched: showT('email'), placeholder: 'tu@correo.com' }),
    React.createElement(AuthField, { t, label: a.password, type: showPass ? 'text' : 'password', value: pass, onChange: setPass, onBlur: () => setTouched(s => ({ ...s, pass: 1 })), error: errs.pass, touched: showT('pass'), placeholder: '••••••••', rightSlot: React.createElement(PassToggle, { show: showPass, onToggle: () => setShowPass(s => !s), t }) }),
    React.createElement('div', { style: { textAlign: 'right', marginBottom: 20, marginTop: -4 } },
      React.createElement('button', { onClick: () => nav('forgot'), style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13.5, fontWeight: 700, color: 'var(--primary-dark)', padding: 4 } }, a.forgot)),
    React.createElement(LoadingButton, { variant: 'primary', loading, label: a.enter, loadingLabel: a.verifying, onClick: submit }),
    React.createElement('div', { style: { textAlign: 'center', marginTop: 18, fontSize: 14, color: 'var(--text-secondary)' } }, a.noAccount + ' ',
      React.createElement('button', { onClick: () => nav('register'), style: { background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 14, fontWeight: 700, color: 'var(--primary-dark)', padding: 0 } }, a.createOne)));
}

/* ===================== FORGOT / RESET ===================== */
function ForgotScreen({ t, onResetDone, nav }) {
  const a = t.auth;
  const [step, setStep] = React.useState('request'); // request | sent | reset
  const [email, setEmail] = React.useState('');
  const [touched, setTouched] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const emailErr = !email ? a.vRequired : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? a.vEmail : '';
  const sendLink = () => {
    setTouched(true);
    if (emailErr) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep('sent'); }, 1100);
  };
  // reset sub-form
  const [p1, setP1] = React.useState('');
  const [p2, setP2] = React.useState('');
  const [showPass, setShowPass] = React.useState(false);
  const [rt, setRt] = React.useState({});
  const [rsub, setRsub] = React.useState(false);
  const [rload, setRload] = React.useState(false);
  const rerrs = { p1: !p1 ? a.vRequired : p1.length < 8 ? a.vPass : '', p2: !p2 ? a.vRequired : p2 !== p1 ? a.vMatch : '' };
  const doReset = () => { setRsub(true); setRt({ p1: 1, p2: 1 }); if (rerrs.p1 || rerrs.p2) return; setRload(true); setTimeout(() => { setRload(false); onResetDone(); }, 1100); };

  if (step === 'sent') {
    return React.createElement(AuthScroll, null,
      React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' } },
        React.createElement('div', { style: { width: 76, height: 76, borderRadius: '50%', background: 'var(--primary-soft)', display: 'grid', placeItems: 'center', marginBottom: 20, animation: 'sumaPop .5s cubic-bezier(.2,1.2,.4,1)' } },
          React.createElement(Icon, { name: 'bell', size: 36, color: 'var(--primary)' })),
        React.createElement('h1', { style: { width: '100%', fontSize: 25, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' } }, a.checkEmailTitle),
        React.createElement('p', { style: { fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: 280, margin: '0 auto' } }, a.checkEmailSub + ' ', React.createElement('strong', { style: { color: 'var(--text-primary)' } }, email))),
      React.createElement(Button, { variant: 'primary', size: 'lg', full: true, onClick: () => setStep('reset') }, a.resetBtn),
      React.createElement('div', { style: { height: 10 } }),
      React.createElement(Button, { variant: 'tertiary', full: true, onClick: () => nav('login') }, a.backToLogin));
  }
  if (step === 'reset') {
    return React.createElement(AuthScroll, null,
      React.createElement(AuthHeader, { title: a.resetTitle, sub: a.resetSub, onBack: () => setStep('sent') }),
      React.createElement(AuthField, { t, label: a.newPass, type: showPass ? 'text' : 'password', value: p1, onChange: setP1, onBlur: () => setRt(s => ({ ...s, p1: 1 })), error: rerrs.p1, touched: rt.p1 || rsub, placeholder: '••••••••', rightSlot: React.createElement(PassToggle, { show: showPass, onToggle: () => setShowPass(s => !s), t }) }),
      React.createElement(AuthField, { t, label: a.confirmPass, type: showPass ? 'text' : 'password', value: p2, onChange: setP2, onBlur: () => setRt(s => ({ ...s, p2: 1 })), error: rerrs.p2, touched: rt.p2 || rsub, placeholder: '••••••••' }),
      React.createElement('div', { style: { height: 6 } }),
      React.createElement(LoadingButton, { variant: 'primary', loading: rload, label: a.resetBtn, loadingLabel: a.resetting, onClick: doReset }));
  }
  return React.createElement(AuthScroll, null,
    React.createElement(AuthHeader, { title: a.forgotTitle, sub: a.forgotSub, onBack: () => nav('login') }),
    React.createElement(AuthField, { t, label: a.email, type: 'email', value: email, onChange: setEmail, onBlur: () => setTouched(true), error: emailErr, touched, placeholder: 'tu@correo.com', autoFocus: true }),
    React.createElement('div', { style: { height: 6 } }),
    React.createElement(LoadingButton, { variant: 'primary', loading, label: a.sendLink, loadingLabel: a.sending, onClick: sendLink }));
}

/* ===================== WELCOME GIFT ===================== */
function WelcomeScreen({ t, firstName, onEnter }) {
  const a = t.auth;
  const [confetti, setConfetti] = React.useState(true);
  React.useEffect(() => { const id = setTimeout(() => setConfetti(false), 1900); return () => clearTimeout(id); }, []);
  return React.createElement('div', { style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', padding: '28px 22px', overflow: 'hidden' } },
    React.createElement(Confetti, { run: confetti }),
    React.createElement('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' } },
      React.createElement('div', { style: { width: 96, height: 96, borderRadius: '50%', background: 'var(--accent-soft)', display: 'grid', placeItems: 'center', marginBottom: 22, fontSize: 46, animation: 'sumaPop .55s cubic-bezier(.2,1.2,.4,1)' } }, '🎁'),
      React.createElement('h1', { style: { width: '100%', fontSize: 27, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: '0 0 8px' } }, a.welcomeTitle + firstName + '!'),
      React.createElement('p', { style: { fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: 290, margin: '0 auto 26px' } }, a.welcomeSub),
      // gift card
      React.createElement('div', { style: { width: '100%', background: 'linear-gradient(150deg, var(--accent) 0%, var(--accent-dark) 100%)', borderRadius: 'var(--r-card)', padding: 24, color: '#fff', boxShadow: 'var(--shadow-md)', position: 'relative', overflow: 'hidden' } },
        React.createElement('div', { style: { position: 'absolute', right: -28, top: -28, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.12)' } }),
        React.createElement('div', { style: { fontSize: 13, fontWeight: 700, opacity: 0.9, letterSpacing: '0.04em', textTransform: 'uppercase' } }, a.welcomeGiftLabel),
        React.createElement('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: 'center', margin: '8px 0 4px' } },
          React.createElement('span', { className: 't-num', style: { fontSize: 52, fontWeight: 800, lineHeight: 1 } }, '+' + a.welcomePts),
          React.createElement('span', { style: { fontSize: 17, fontWeight: 700, opacity: 0.9 } }, t.pts)),
        React.createElement('div', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, opacity: 0.92, background: 'rgba(255,255,255,0.16)', padding: '4px 12px', borderRadius: 999, marginTop: 6 } },
          React.createElement(Icon, { name: 'check', size: 14, color: '#fff', stroke: 2.6 }), a.credited))),
    React.createElement(Button, { variant: 'primary', size: 'lg', full: true, iconRight: 'chevronRight', onClick: onEnter }, a.goHome));
}

Object.assign(window, { SplashScreen, OnboardingScreen, AuthLanding, RegisterScreen, OtpScreen, LoginScreen, ForgotScreen, WelcomeScreen, LoadingButton, AuthField });
