import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Code2, Laptop, X } from 'lucide-react';
import { paths } from '../../router';

const SHEET_KEY = 'arb_welcome_card_v4';
// shown once per visit (browser tab session), the first time a phone opens the site
const seen = () => { try { return sessionStorage.getItem(SHEET_KEY) === '1'; } catch { return true; } };
const mark = () => { try { sessionStorage.setItem(SHEET_KEY, '1'); } catch { /* ignore */ } };
const isPhone = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 767px)').matches;

/** The welcome card's own palette (lime to deep forest). The rest of the site keeps its colours. */
export const PALETTE = { cream: '#FFFDEE', mint: '#E2FBCE', lime: '#E3EF26', green: '#076653', forest: '#0C342C', night: '#06231D' };
const P = PALETTE;

/* ------------------------------------------------------------------ */
/* The story: four scenes that loop, like a product promo sheet         */
/* ------------------------------------------------------------------ */

const SCENES = 4;
const SCENE_MS = 3200;
// every scene is laid out to fit inside this height, so nothing is cut off
const STAGE = 'h-[236px]';

/** Scene 1: two things that go together, in a zig-zag with a "+" between them. */
function ScenePair() {
  return (
    <div className="ws-scene h-full flex flex-col justify-center gap-2.5">
      <div className="ws-from-left flex items-center gap-3.5">
        <img src="/course-cards/python-programming.webp" alt="" className="w-[124px] aspect-[16/10] shrink-0 rounded-xl object-cover border border-white/15" />
        <span className="min-w-0 text-left">
          <span className="block font-display text-[18px] font-bold leading-tight">Courses from ₹299</span>
          <span className="block mt-0.5 text-[13px] text-white/70">Learn step by step</span>
        </span>
      </div>
      <span className="ws-fade self-center w-7 h-7 rounded-full flex items-center justify-center text-[18px] font-bold leading-none" style={{ background: P.lime, color: P.night }}>+</span>
      <div className="ws-from-right flex items-center justify-end gap-3.5">
        <span className="min-w-0 text-right">
          <span className="block font-display text-[18px] font-bold leading-tight">Interview Prep</span>
          <span className="block mt-0.5 text-[13px] text-white/70">Free with any 3 courses</span>
        </span>
        <span className="w-[124px] aspect-[16/10] shrink-0 rounded-xl flex flex-col items-center justify-center gap-1" style={{ background: P.mint, color: P.forest }}>
          <Code2 className="w-6 h-6" strokeWidth={2.2} />
          <span className="text-[11.5px] font-bold">400+ questions</span>
        </span>
      </div>
    </div>
  );
}

/** Scene 2: the learner's plan on a phone screen (the whole phone is visible). */
function ScenePhone() {
  const rows = [
    { t: 'Python course', s: '15 modules', c: P.green },
    { t: 'SQL Interview 50', s: 'Interview Prep', c: P.forest },
    { t: 'Certificate', s: 'QR-verified', c: '#C08A2B' }
  ];
  return (
    <div className="ws-scene h-full flex items-center justify-center">
      <div className="ws-rise w-[216px] rounded-[22px] border-[5px] border-[#111] px-2.5 pt-2.5 pb-3" style={{ background: P.cream }}>
        <p className="text-[11.5px] font-bold" style={{ color: P.forest }}>My learning</p>
        {rows.map((r, i) => (
          <div key={r.t} className="ws-row mt-2 flex items-center gap-2 rounded-xl bg-white border border-black/5 px-2 py-1.5" style={{ animationDelay: `${150 + i * 120}ms` }}>
            <span className="w-6 h-6 rounded-lg shrink-0" style={{ background: r.c }} />
            <span className="flex-1 min-w-0">
              <span className="block text-[11.5px] font-bold leading-tight text-[#1d2b26] truncate">{r.t}</span>
              <span className="block text-[10px] leading-tight text-[#1d2b26]/60">{r.s}</span>
            </span>
            <span className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center" style={{ background: P.green }}><Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} /></span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Scene 3: at work in the first job, with a "Hired" badge. */
const OFFICE_ART = '/illustrations/office-worker.svg';
function SceneHired() {
  return (
    <div className="ws-scene h-full flex flex-col justify-center text-center">
      <div className="ws-rise relative rounded-2xl bg-white px-2 pt-3 pb-2">
        <img src={OFFICE_ART} alt="A person working at an office desk" width="1370" height="735" className="block w-full h-auto" />
        <span className="ws-badge absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 h-7 pl-1.5 pr-3 rounded-full text-[13px] font-bold text-white" style={{ background: P.green }}>
          <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center"><Check className="w-3 h-3" style={{ color: P.green }} strokeWidth={3.5} /></span>
          Hired
        </span>
      </div>
      <p className="mt-2.5 font-display text-[17px] font-bold leading-tight">From practice to your first job</p>
    </div>
  );
}

/** Scene 4: the certificate at the end. */
function SceneDone() {
  return (
    <div className="ws-scene h-full flex flex-col items-center justify-center text-center">
      <span className="ws-fade w-[88px] h-[88px] rounded-full flex items-center justify-center" style={{ background: P.lime }}>
        <Check className="ws-check w-11 h-11" style={{ color: P.night }} strokeWidth={3.2} />
      </span>
      <p className="mt-4 font-display text-[18px] font-bold leading-tight">Earn your certificate</p>
      <p className="mt-1 text-[13px] text-white/70">Anyone can verify it with the QR code</p>
    </div>
  );
}

function Stage({ scene }) {
  if (scene === 0) return <ScenePair />;
  if (scene === 1) return <ScenePhone />;
  if (scene === 2) return <SceneHired />;
  return <SceneDone />;
}

function WelcomeCard({ onClose, navigate, signedIn }) {
  const [scene, setScene] = useState(0);
  useEffect(() => { new Image().src = OFFICE_ART; }, []); // ready before its scene comes up
  useEffect(() => {
    const t = setInterval(() => setScene(s => (s + 1) % SCENES), SCENE_MS);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => { clearInterval(t); document.body.style.overflow = prev; window.removeEventListener('keydown', esc); };
  }, [onClose]);
  const go = (to) => { onClose(); navigate(to); };

  return (
    <div className="fixed inset-0 z-[125] flex items-center justify-center px-4 py-3" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div className="welcome-sheet relative w-full max-w-[350px] max-h-[94dvh] overflow-y-auto overflow-x-hidden no-scrollbar rounded-[24px] text-white pb-4"
        style={{ background: P.forest }}>
        <button onClick={onClose} className="absolute right-3 top-3 z-20 w-8 h-8 rounded-full flex items-center justify-center active:scale-95 transition" style={{ background: P.cream, color: P.night }} aria-label="Close"><X className="w-4 h-4" strokeWidth={2.6} /></button>

        <p className="pt-5 px-12 text-center text-[13px] font-semibold text-white/75">Learn, practice, get hired</p>
        <h2 id="welcome-title" className="mt-1 text-center font-display text-[24px] font-bold leading-tight px-8">Prepare for your first tech job</h2>

        <div className={`relative mt-2 mx-5 ${STAGE}`}>
          <Stage key={scene} scene={scene} />
        </div>
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {Array.from({ length: SCENES }).map((_, i) => <span key={i} className="h-1.5 rounded-full transition-all duration-300" style={{ width: i === scene ? 20 : 6, background: i === scene ? P.lime : 'rgba(255,255,255,.25)' }} />)}
        </div>

        <div className="px-5 mt-4">
          <button onClick={() => go(signedIn ? paths.dashboard() : paths.register())}
            className="w-full h-[48px] rounded-xl font-display font-bold text-[16px] active:opacity-90 transition"
            style={{ background: P.lime, color: P.night }}>
            {signedIn ? 'Continue learning' : 'Enroll now'}
          </button>
        </div>
        <p className="mt-3 px-6 flex items-center justify-center gap-1.5 text-[12px] text-white/70">
          <Laptop className="w-3.5 h-3.5 shrink-0" /> The proctored final needs a laptop and webcam.
        </p>
      </div>
    </div>
  );
}

/** Phones, first page of a visit: the animated welcome card. */
export default function PromoStory({ navigate, signedIn = false, enabled = true }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!enabled || !isPhone() || seen()) return undefined;
    const t = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(t);
  }, [enabled]);
  const close = useCallback(() => { mark(); setOpen(false); }, []);
  // rendered on <body>: the page wrapper animates (transform), which would trap a fixed overlay
  return open ? createPortal(<WelcomeCard navigate={navigate} signedIn={signedIn} onClose={close} />, document.body) : null;
}
