import React, { useEffect, useState } from 'react';
import { AlertCircle, Eye, EyeOff, X } from 'lucide-react';
import { readAccount } from '../utils/session';
import { api, setAdminToken } from '../services/api';
import { storedReferral } from '../utils/referral';

/**
 * Full-page Login / Register screen (routes: /login and /register): one centred card with a large
 * title, labelled fields, a full-width primary button and a button to switch between the two modes.
 * Accounts live on the server; a new account is signed in as soon as it is created.
 */
export default function AuthPage({ asModal = false, mode = 'login', onSwitchMode, onBack, onHome, onSuccess, onNeedVerification, onForgotPassword }) {
  const isSignup = mode === 'signup';
  // an invite link (/ref/CODE, or /register?ref=CODE) fills in the referral code
  const urlRef = (() => { try { return (new URLSearchParams(window.location.search).get('ref') || '').trim().toUpperCase().slice(0, 16); } catch { return ''; } })();
  const remembered = storedReferral();
  const fromLink = urlRef ? (remembered?.code === urlRef ? remembered : { code: urlRef, referrerName: '' }) : remembered;
  // a college link (/register?college=VJIT-7K2P9XQM) fills in the college code
  const urlCollege = (() => { try { return (new URLSearchParams(window.location.search).get('college') || '').trim().toUpperCase().slice(0, 20); } catch { return ''; } })();
  const [form, setForm] = useState({ name: '', regNo: '', phone: '', email: '', password: '', confirm: '', referral: fromLink?.code || '', collegeCode: urlCollege });
  const collegeMode = isSignup && !!form.collegeCode.trim();
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { setError(''); }, [mode]);

  const set = (key) => (e) => {
    const v = key === 'regNo' || key === 'referral' || key === 'collegeCode' ? e.target.value.toUpperCase() : e.target.value;
    setForm(f => ({ ...f, [key]: v }));
    setError('');
  };

  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const email = form.email.trim().toLowerCase();
    const regNo = form.regNo.trim().toUpperCase();
    const name = form.name.trim();
    const phone = form.phone.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Please enter a valid email address.');
    if (!form.password) return setError('Password is required.');

    if (isSignup) {
      if (!regNo) return setError('Enter your registration / ID number.');
      if (name.length < 2) return setError('Please enter your full name.');
      if (phone.replace(/\D/g, '').length < 10) return setError('Please enter a valid phone number (at least 10 digits).');
      if (form.password.length < 6) return setError('Password must be at least 6 characters.');
      if (form.password !== form.confirm) return setError('Passwords do not match.');
    }

    setBusy(true);
    try {
      if (isSignup) {
        const referralCode = form.referral.trim();
        const collegeCode = form.collegeCode.trim();
        const res = await api.learnerRegister({ name, regNo, phone, email, password: form.password, ...(collegeCode ? { collegeCode } : {}), ...(referralCode ? { referralCode, referralSource: fromLink?.code === referralCode ? 'link' : 'code' } : {}) });
        // The new account is signed in straight away (no email code at sign-up).
        onSuccess({ ...res.learner, token: res.token }, { isNew: true });
        return;
      }
      try {
        const res = await api.learnerLogin({ email, regNo, password: form.password });
        if (res.staffToken) {
          setAdminToken(res.staffToken);
          onSuccess({ ...res.learner, staff: true });
        } else {
          onSuccess({ ...res.learner, token: res.token });
        }
      } catch (err) {
        // One-time migration for accounts created by the old browser-only login.
        const saved = readAccount(email);
        if (err.data?.code === 'NOT_FOUND' && saved && saved.password === form.password && (!saved.regNo || saved.regNo.toUpperCase() === regNo)) {
          const res = await api.learnerRegister({ name: saved.name || email.split('@')[0], regNo, phone: saved.phone || '0000000000', email, password: form.password });
          onSuccess({ ...res.learner, token: res.token });
          return;
        }
        if (err.data?.code === 'EMAIL_NOT_VERIFIED') { onNeedVerification(email, null); return; }
        throw err;
      }
    } catch (err) {
      setError(err.status ? err.message : 'Could not reach the server. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const card = (
      <div className={`${asModal ? 'auth-modal landing-type' : ''} relative w-full ${isSignup ? 'auth-compact max-w-[440px]' : (asModal ? 'max-w-[430px]' : 'max-w-[460px]')} bg-white rounded-2xl ${asModal ? 'shadow-[0_40px_100px_-30px_rgba(0,0,0,.55)]' : 'shadow-[0_30px_80px_-30px_rgba(1,58,43,.35)]'} ${isSignup ? 'px-5 sm:px-7 pt-6 pb-6' : asModal ? 'px-6 sm:px-8 pt-8 pb-7' : 'px-6 sm:px-10 pt-9 pb-8'} ring-1 ring-black/5 animate-fade-up`}>
        <button onClick={onBack} className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-charcoal/70 hover:bg-slate-100 hover:text-charcoal transition" aria-label="Close">
          <X className="w-5 h-5" />
        </button>

        <h1 className={`${isSignup ? 'text-[22px] sm:text-[24px]' : asModal ? 'text-[24px] sm:text-[26px]' : 'text-[28px] sm:text-[30px]'} font-bold leading-tight text-charcoal pr-8`}>{isSignup ? 'Create your account' : 'Log in to your account'}</h1>
        <p className={`${isSignup ? 'mt-1.5 text-[14px]' : asModal ? 'mt-2 text-[15px]' : 'mt-2 text-[16px]'} leading-relaxed text-charcoal/65`}>
          {isSignup
            ? 'Mentor-written courses and a QR-verified certificate.'
            : 'Welcome back. Log in to continue your courses.'}
        </p>

        {error && (
          <div role="alert" className="mt-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={`${isSignup ? 'mt-4 grid gap-x-3 gap-y-3 grid-cols-2' : 'mt-6 grid gap-4'}`} noValidate>
          {isSignup && (
            <Field id="auth-name" className="col-span-2" label="Full name" hint="Printed on your certificate exactly as typed.">
              <input id="auth-name" className="auth-input" autoComplete="name" value={form.name} onChange={set('name')} />
            </Field>
          )}
          <Field id="auth-email" label="Email" className={isSignup ? 'col-span-2' : ''}>
            <input id="auth-email" className="auth-input" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
          </Field>
          <Field
            id="auth-reg"
            label={collegeMode ? 'College roll number' : isSignup ? 'Reg. or ID number' : 'Registration or ID number'}
            hint={collegeMode
              ? 'As on your college ID card · needed to log in'
              : isSignup
              ? 'Roll no. or any ID · needed to log in'
              : 'The registration or ID number you entered when you signed up.'}
          >
            <input id="auth-reg" className="auth-input uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal" value={form.regNo} onChange={set('regNo')} />
          </Field>
          {isSignup && (
            <Field id="auth-phone" label="Phone number">
              <input id="auth-phone" className="auth-input" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />
            </Field>
          )}
          <Field
            id="auth-password"
            label="Password"
            aside={!isSignup && (
              <button type="button" onClick={() => onForgotPassword(form.email.trim())} className="text-[14px] font-semibold text-brand-900 underline underline-offset-2 hover:text-forest">Forgot password?</button>
            )}
          >
            <span className="relative block">
              <input id="auth-password" className="auth-input pr-12" type={showPw ? 'text' : 'password'} autoComplete={isSignup ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
              <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-md text-charcoal/50 hover:text-brand-900" aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </span>
          </Field>
          {isSignup && (
            <Field id="auth-confirm" label="Confirm password">
              <input id="auth-confirm" className="auth-input" type={showPw ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
            </Field>
          )}
          {isSignup && (
            <div className="col-span-2">
              <label className="block text-[13.5px] font-bold text-charcoal mb-1" htmlFor="college-code">College code <span className="font-normal text-charcoal/50">(only if your college gave you one)</span></label>
              <input id="college-code" className="auth-input font-mono tracking-wider" value={form.collegeCode} onChange={set('collegeCode')} maxLength={20} placeholder="e.g. VJIT-7K2P9XQM" autoComplete="off" />
              {collegeMode && <span className="block mt-1.5 text-[12.5px] leading-snug text-forest">Your courses will be free with your college plan, one course at a time.</span>}
            </div>
          )}
          {isSignup && (
            <div className="col-span-2">
              <label className="block text-[13.5px] font-bold text-charcoal mb-1" htmlFor="ref-code">Referral code <span className="font-normal text-charcoal/50">(optional)</span></label>
              <input id="ref-code" className="auth-input font-mono tracking-wider" value={form.referral} onChange={set('referral')} maxLength={16} placeholder="e.g. YASH123" autoComplete="off" />
            </div>
          )}

          <button type="submit" disabled={busy} className={`${isSignup ? 'col-span-2 h-11' : 'h-12'} mt-1 rounded-lg bg-brand-900 text-ivory text-[16px] font-bold hover:bg-forest active:scale-[.99] disabled:opacity-70 transition shadow-[0_10px_24px_-12px_rgba(1,58,43,.7)]`}>
            {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
          </button>
          {isSignup && (
            <p className="col-span-2 text-center text-[12px] text-charcoal/60">
              By creating an account you agree to our <a href="/terms" target="_blank" rel="noopener" className="font-semibold text-forest underline">Terms of Use</a> and <a href="/privacy" target="_blank" rel="noopener" className="font-semibold text-forest underline">Privacy Policy</a>.
            </p>
          )}
        </form>

        <div className={`${isSignup ? 'my-3.5' : 'my-5'} flex items-center gap-3 text-[13px] text-charcoal/50`} aria-hidden="true">
          <span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" />
        </div>

        <button type="button" onClick={() => onSwitchMode(isSignup ? 'login' : 'signup')} className={`w-full ${isSignup ? 'h-11 text-[15px]' : 'h-12 text-[16px]'} rounded-lg border border-charcoal/80 bg-white font-bold text-charcoal hover:bg-slate-50 transition`}>
          {isSignup ? 'Log in instead' : 'Sign up'}
        </button>

        {!isSignup && (
          <p className={`${asModal ? 'mt-5 text-[12.5px]' : 'mt-6 text-[13px]'} leading-relaxed text-charcoal/60`}>
            Having trouble? Use “Forgot password?” to reset it.
          </p>
        )}
      </div>
  );

  if (asModal) return card;
  return (
    <div className="landing-type min-h-screen relative overflow-hidden bg-ivory flex flex-col items-center px-4 py-8 sm:py-12">
      {/* soft brand backdrop */}
      <div className="absolute inset-0 texture-dots opacity-50 pointer-events-none" aria-hidden="true" />
      <button onClick={onHome} className="relative mb-6" aria-label="CodeLekho home">
        <img src="/codelekho-logo.svg" alt="CodeLekho" className="h-7 w-auto" />
      </button>
      {card}
      <p className="relative mt-6 text-[12px] text-charcoal/45">© {new Date().getFullYear()} CodeLekho</p>
    </div>
  );
}

// A plain wrapper, not a <label>: a label around the whole field passed stray taps (for example
// just beside the show-password eye) on to the first button inside it, "Forgot password?".
function Field({ label, id, className = '', hint, aside, children }) {
  return (
    <div className={`block ${className}`}>
      <span className="flex items-baseline justify-between gap-3 mb-1.5">
        <label htmlFor={id} className="text-[15px] font-bold text-charcoal">{label} <span className="text-rose-600" aria-hidden="true">*</span></label>
        {aside}
      </span>
      {children}
      {hint && <span className="block mt-1.5 text-[12.5px] leading-snug text-charcoal/55">{hint}</span>}
    </div>
  );
}
