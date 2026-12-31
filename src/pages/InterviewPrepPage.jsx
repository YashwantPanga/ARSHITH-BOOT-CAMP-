import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Award, CheckCircle2, ChevronLeft, ChevronRight, Circle, Eye, FileText, Flame, Lightbulb,
  Loader2, Lock, Play, RotateCcw, Search, Send, Table2, Trophy, XCircle
} from 'lucide-react';
import { INTERVIEW_SETS, findInterviewSet } from '../../shared/interview/index.js';
import { INTERVIEW_SQL_SCHEMA } from '../../shared/interview/sqlSchema.js';
import { RESULT_MARK, buildPythonCheck, parsePythonCheck, pyRepr, pythonStarter } from '../../shared/interview/pyHarness.js';
import { TICK_MARK, buildJsCheck, jsRepr, jsStarter } from '../../shared/interview/jsHarness.js';
import CodeEditor from '../components/CodeEditor';
import AnswerText from '../components/interview/AnswerText';
import { CodePanel, ComplexityTiles, CopyButton, LangSwitch, PANEL_BTN, PANEL_PRIMARY, PANEL_RUN, QuestionHeader, StaticCode, Tabs, fileNameFor } from '../components/interview/CodePanel';
import { codeLang } from '../../shared/interview/codeLang.js';
import { runJavaScript, runPython, runSqlFresh } from '../utils/runners';
import { noteCoding } from '../utils/activity';
import { MyPlanCard, PlanModal, planStats } from '../components/interview/StudyPlan';
import { QUEST, QuestCard, QuestHero } from '../components/interview/QuestArt';
import Approaches from '../components/interview/Approaches';
import { api } from '../services/api';
import { paths } from '../router';
import { BrandLoader, RevealText } from '../components/ui';
import PaymentNotice from '../components/PaymentNotice';
import InterviewHero from '../components/interview/InterviewHero';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const THEMES = {
  forest: { card: 'from-[#0F4636] via-[#013A2B] to-[#0C2D26]', tile: 'from-[#1E5141] to-[#0C2D26]', glow: '#7DB59A' },
  teal: { card: 'from-[#1C5E66] via-[#0F4A52] to-[#0C2D26]', tile: 'from-[#2A7079] to-[#0C2D26]', glow: '#8FD3D0' },
  gold: { card: 'from-[#9A7222] via-[#6E4F17] to-[#3A2A0E]', tile: 'from-[#B8862B] to-[#4A3510]', glow: '#F2D27A' },
  jade: { card: 'from-[#2F7A5C] via-[#1D6049] to-[#0C2D26]', tile: 'from-[#3C8E6C] to-[#0C2D26]', glow: '#A8E6C1' },
  ember: { card: 'from-[#C47A1E] via-[#8E4E12] to-[#3D2108]', tile: 'from-[#D98A26] to-[#4A2A0A]', glow: '#FFD580' }
};
const DIFF_STYLE = {
  Easy: 'bg-mint-50 text-mint-500 border-mint-200',
  Medium: 'bg-[#FBF3DF] text-[#8A6414] border-[#EBD7A4]',
  Hard: 'bg-rose-50 text-rose-600 border-rose-200'
};

/** Line-art badge for a set: a database, a target, a JS 30 mark or speech bubbles. */
function SetIcon({ icon, className = 'w-24 h-24', glow = '#7DB59A' }) {
  const stroke = { stroke: glow, strokeWidth: 5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (icon === 'code') {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <path d="M34 26L12 50l22 24" {...stroke} strokeWidth={7} />
        <path d="M66 26l22 24-22 24" {...stroke} strokeWidth={7} />
        <path d="M57 18L43 82" {...stroke} strokeWidth={6} opacity=".7" />
        <circle cx="12" cy="50" r="6" fill={glow} />
        <circle cx="88" cy="50" r="6" fill={glow} />
      </svg>
    );
  }
  if (icon === 'js') {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <rect x="8" y="14" width="66" height="66" rx="16" {...stroke} />
        <text x="41" y="64" textAnchor="middle" fontFamily="Jost, sans-serif" fontWeight="800" fontSize="34" fill={glow}>JS</text>
        <circle cx="76" cy="74" r="17" fill={glow} />
        <text x="76" y="80" textAnchor="middle" fontFamily="Jost, sans-serif" fontWeight="800" fontSize="16" fill="#3D2108">30</text>
      </svg>
    );
  }
  if (icon === 'database') {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <ellipse cx="50" cy="24" rx="30" ry="11" {...stroke} />
        <path d="M20 24v18c0 6 13 11 30 11s30-5 30-11V24" {...stroke} />
        <path d="M20 42v18c0 6 13 11 30 11s30-5 30-11V42" {...stroke} />
        <path d="M20 60v16c0 6 13 11 30 11s30-5 30-11V60" {...stroke} />
        <text x="50" y="68" textAnchor="middle" fontFamily="Jost, sans-serif" fontWeight="800" fontSize="17" fill={glow}>SQL</text>
      </svg>
    );
  }
  if (icon === 'target') {
    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        <circle cx="46" cy="50" r="34" {...stroke} opacity=".55" />
        <circle cx="46" cy="50" r="22" {...stroke} opacity=".8" />
        <circle cx="46" cy="50" r="9" fill={glow} />
        <path d="M58 60l26 10-11 4-4 11z" fill={glow} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect x="10" y="14" width="58" height="40" rx="10" {...stroke} />
      <path d="M24 54l-6 14 18-14" {...stroke} />
      <rect x="40" y="46" width="50" height="34" rx="10" fill={glow} opacity=".9" />
      <text x="39" y="41" textAnchor="middle" fontFamily="Jost, sans-serif" fontWeight="800" fontSize="20" fill={glow}>Q</text>
      <text x="65" y="70" textAnchor="middle" fontFamily="Jost, sans-serif" fontWeight="800" fontSize="18" fill="#2A1F0A">A</text>
    </svg>
  );
}

function DifficultyPill({ level }) {
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11.5px] font-semibold ${DIFF_STYLE[level]}`}>{level}</span>;
}

function ProgressBar({ value, total, light = false }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className={`h-1.5 rounded-full overflow-hidden ${light ? 'bg-white/20' : 'bg-brand-100'}`}>
      <div className={`h-full rounded-full transition-all duration-500 ${light ? 'bg-[#F2D27A]' : 'bg-forest'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const draftKey = (id) => `arb_iv_draft_${id}`;
const readDraft = (id) => { try { return localStorage.getItem(draftKey(id)); } catch { return null; } };
const writeDraft = (id, code) => { try { localStorage.setItem(draftKey(id), code); } catch { /* storage unavailable */ } };
const clearDraft = (id) => { try { localStorage.removeItem(draftKey(id)); } catch { /* storage unavailable */ } };

/* ------------------------------------------------------------------ */
/* Progress (server for signed-in learners)                            */
/* ------------------------------------------------------------------ */

let progressCache = { user: null, data: null };

function useInterviewProgress(studentUser, isAdmin = false) {
  const email = studentUser?.email || null;
  const cached = progressCache.user === email;
  const [progress, setProgress] = useState(cached ? progressCache.data || {} : {});
  const [plans, setPlans] = useState(cached ? progressCache.plans || {} : {});
  // Interview Prep unlocks once the learner holds 3 certificates: null while checking.
  const [unlocked, setUnlocked] = useState(cached ? progressCache.unlocked ?? null : null);
  const [certificates, setCertificates] = useState(cached ? progressCache.certificates || null : null);
  const [purchase, setPurchase] = useState(cached ? progressCache.purchase || null : null); // { price, paid, paymentsEnabled }
  useEffect(() => {
    // Admins (signed in to the staff portal, no learner session) can always open Interview Prep to review it.
    if (!email) { setProgress({}); setPlans({}); setUnlocked(!!isAdmin); setCertificates(null); return; }
    let live = true;
    api.getInterviewProgress().then(r => {
      if (!live) return;
      progressCache = { user: email, data: r.progress || {}, plans: r.plans || {}, unlocked: r.unlocked !== false, certificates: r.certificates || null, purchase: r.purchase || null };
      setProgress(r.progress || {});
      setPlans(r.plans || {});
      setUnlocked(r.unlocked !== false);
      setCertificates(r.certificates || null);
      setPurchase(r.purchase || null);
    }).catch(() => { if (live) setUnlocked(!!isAdmin); });
    return () => { live = false; };
  }, [email, isAdmin]);
  const mark = useCallback(async (setId, itemId, solved = true) => {
    if (!email) return false;
    setProgress(p => ({ ...p, [setId]: { ...(p[setId] || {}), ...(solved ? { [itemId]: new Date().toISOString() } : {}) } }));
    try {
      const r = await api.markInterview(setId, itemId, solved);
      progressCache = { ...progressCache, user: email, data: r.progress };
      setProgress(r.progress);
      return true;
    } catch {
      return false;
    }
  }, [email]);
  const savePlan = useCallback(async (setId, plan) => {
    if (!email) return false;
    try {
      const r = await api.saveInterviewPlan(setId, plan);
      progressCache = { ...progressCache, plans: r.plans };
      setPlans(r.plans);
      return true;
    } catch {
      return false;
    }
  }, [email]);
  // after paying for Interview Prep: open it straight away
  const unlockPaid = useCallback(() => { progressCache = { ...progressCache, unlocked: true }; setUnlocked(true); }, []);
  return { progress, plans, mark, savePlan, unlocked, certificates, purchase, unlockPaid, signedIn: !!email };
}

/* ------------------------------------------------------------------ */
/* Page router                                                         */
/* ------------------------------------------------------------------ */

export default function InterviewPrepPage({ setId, itemId, tab, studentUser, isAdmin = false, navigate, toast }) {
  const state = useInterviewProgress(studentUser, isAdmin);
  const set = setId ? findInterviewSet(setId) : null;
  const item = set && itemId ? set.items.find(i => i.id === itemId) : null;
  const props = { ...state, navigate, toast, studentUser, startTab: tab };

  if (state.unlocked === null) return <div className="bg-ivory min-h-[60vh] flex items-center justify-center"><BrandLoader label="Checking access" /></div>;
  if (!state.unlocked) return <LockedPrep signedIn={state.signedIn} certificates={state.certificates} purchase={state.purchase} onPaid={() => { state.unlockPaid(); toast?.('Payment received – Interview Prep is unlocked.', 'success', 5000); }} navigate={navigate} />;
  if (setId && !set) return <NotFound navigate={navigate} what="This study plan" />;
  if (itemId && !item) return <NotFound navigate={navigate} what="This question" back={paths.interview(set.id)} />;
  if (item) return set.kind === 'concept' ? <ConceptCard key={item.id} set={set} item={item} {...props} /> : <Workspace key={item.id} set={set} item={item} {...props} />;
  if (set) return <SetPage set={set} {...props} />;
  return <PrepHome {...props} />;
}

/** Shown until the learner has paid or holds every course certificate: what is inside, the price and the free route. */
function LockedPrep({ signedIn, certificates, purchase, onPaid, navigate }) {
  const [paying, setPaying] = useState(false);
  const price = purchase?.price || 599;
  const required = certificates?.required || 3;
  const earned = Math.min(certificates?.earned || 0, required);
  const total = INTERVIEW_SETS.reduce((n, s) => n + s.items.length, 0);
  return (
    <div className="bg-ivory min-h-screen">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-5 sm:pt-14 pb-12 sm:pb-20">
        <InterviewHero
          price={price}
          total={total}
          signedIn={signedIn}
          earned={earned}
          required={required}
          onUnlock={() => (signedIn ? setPaying(true) : navigate(paths.login(paths.interview())))}
          onBrowse={() => navigate(paths.courses())}
          onContinue={() => navigate(paths.dashboard())}
        />
        {paying && <PaymentNotice product="interview" price={price} paymentsEnabled={purchase ? purchase.paymentsEnabled : undefined} onPaid={() => { setPaying(false); onPaid?.(); }} onClose={() => setPaying(false)} />}

        <section className="mt-7 sm:mt-12">
          <RevealText as="h2" className="font-display text-[19px] sm:text-[22px] font-bold text-evergreen">What’s included</RevealText>
          {/* phones: one row that scrolls sideways */}
          <div className="mt-3 sm:mt-4 flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x scroll-px-5 -mx-5 px-5 sm:mx-0 sm:px-0 pb-1" aria-hidden="true">
            {INTERVIEW_SETS.map(s => (
              <div key={s.id} className="relative h-full pointer-events-none select-none shrink-0 snap-start">
                <div className="h-full grayscale-[.35] opacity-75"><QuestCard set={s} solved={0} signedIn={false} onOpen={() => {}} locked /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function NotFound({ navigate, what, back = paths.interview() }) {
  return (
    <div className="bg-ivory min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="font-display text-2xl font-bold text-evergreen">{what} was not found.</p>
        <button onClick={() => navigate(back)} className="btn-primary mt-5"><ArrowLeft className="w-4 h-4" /> Back to Interview Prep</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Home: ongoing + featured plans                                      */
/* ------------------------------------------------------------------ */

function PrepHome({ progress, signedIn, navigate }) {
  const ongoing = INTERVIEW_SETS.filter(s => Object.keys(progress[s.id] || {}).length > 0);
  const total = INTERVIEW_SETS.reduce((n, s) => n + s.items.length, 0);
  const done = INTERVIEW_SETS.reduce((n, s) => n + Object.keys(progress[s.id] || {}).length, 0);
  return (
    <div className="bg-ivory min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 justify-between">
          <div>
            <p className="eyebrow">Interview Prep</p>
            <RevealText as="h1" className="font-display text-[34px] sm:text-[44px] font-bold text-evergreen leading-tight mt-2">Study plans for your interviews</RevealText>
            <p className="mt-3 text-[15.5px] text-charcoal/70 max-w-2xl">Practice the questions placement and job interviews really ask. Write real SQL, Python and JavaScript in your browser, check your answer instantly, and learn from a worked solution for every problem.</p>
          </div>
          {signedIn
            ? <div className="edu-card px-5 py-3.5 shrink-0"><p className="text-[12px] text-charcoal/55">Solved so far</p><p className="font-display text-[26px] font-bold text-forest leading-none mt-1">{done}<span className="text-charcoal/40 text-[16px]"> / {total}</span></p></div>
            : <button onClick={() => navigate(paths.login(paths.interview()))} className="btn-outline shrink-0">Sign in to save progress <ArrowRight className="w-4 h-4" /></button>}
        </div>

        {ongoing.length > 0 && (
          <section className="mt-12">
            <RevealText as="h2" className="font-display text-[22px] font-bold text-evergreen">Ongoing</RevealText>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {ongoing.map(s => {
                const solved = Object.keys(progress[s.id] || {}).length;
                const theme = THEMES[s.theme];
                return (
                  <button key={s.id} onClick={() => navigate(paths.interview(s.id))} className="edu-card p-3 flex items-center gap-4 text-left hover:border-sage/50 hover:-translate-y-0.5 transition">
                    <span className="w-[72px] h-[72px] rounded-xl flex items-center justify-center shrink-0 shadow-[0_8px_18px_-10px_rgba(20,10,60,.8)]" style={{ background: QUEST[s.id]?.bg }}><SetIcon icon={s.icon} glow={theme.glow} className="w-12 h-12" /></span>
                    <span className="flex-1 min-w-0 pr-2">
                      <span className="block font-display text-[16px] font-semibold text-evergreen truncate">{s.title}</span>
                      <span className="block mt-2.5"><ProgressBar value={solved} total={s.items.length} /></span>
                      <span className="mt-2 flex justify-between text-[12.5px] text-charcoal/55"><span>Total progress</span><span><b className="text-charcoal">{solved}</b> / {s.items.length}</span></span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="mt-12">
          <RevealText as="h2" className="font-display text-[22px] font-bold text-evergreen">Featured</RevealText>
          <div className="mt-4 -mx-4 px-4 flex gap-3.5 overflow-x-auto no-scrollbar snap-x scroll-px-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 sm:overflow-visible">
            {INTERVIEW_SETS.map(s => (
              <QuestCard key={s.id} set={s} solved={Object.keys(progress[s.id] || {}).length} signedIn={signedIn} onOpen={() => navigate(paths.interview(s.id))} />
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-[22px] font-bold text-evergreen flex items-center gap-2"><Flame className="w-5 h-5 text-[#C47A1E]" /> 30-Day Challenge</h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {INTERVIEW_SETS.filter(s => s.challenge).map(s => {
              const theme = THEMES[s.theme];
              const solved = Object.keys(progress[s.id] || {}).length;
              return (
                <button key={s.id} onClick={() => navigate(paths.interview(s.id))} className="edu-card p-3 flex items-center gap-4 text-left hover:border-sage/50 hover:-translate-y-0.5 transition">
                  <span className="w-[76px] h-[76px] rounded-xl flex items-center justify-center shrink-0 shadow-[0_8px_18px_-10px_rgba(20,10,60,.8)]" style={{ background: QUEST[s.id]?.bg }}><SetIcon icon={s.icon} glow={theme.glow} className="w-14 h-14" /></span>
                  <span className="flex-1 min-w-0 pr-2">
                    <span className="block font-display text-[17px] font-semibold text-evergreen">{s.title}</span>
                    <span className="block text-[13px] text-charcoal/60 mt-0.5">{s.tagline}</span>
                    <span className="block text-[12.5px] text-[#9C5A12] font-semibold mt-1.5">{solved ? `Day ${Math.min(solved + 1, s.items.length)} of ${s.items.length}` : `${s.items.length} days · start today`}</span>
                  </span>
                  <ArrowRight className="w-5 h-5 text-charcoal/35 shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            [Play, 'Write and run', 'A real editor with SQL, Python and JavaScript running right in your browser. Nothing to install.'],
            [CheckCircle2, 'Check instantly', 'Run the examples, then submit against hidden tests or the expected result table.'],
            [Lightbulb, 'Learn the pattern', 'Every problem has a worked solution, a plain-English explanation and its complexity.']
          ].map(([Icon, t, d]) => (
            <div key={t} className="edu-card p-5">
              <span className="w-10 h-10 rounded-xl bg-brand-50 text-forest flex items-center justify-center"><Icon className="w-5 h-5" /></span>
              <p className="mt-3 font-display text-[17px] font-semibold text-evergreen">{t}</p>
              <p className="mt-1 text-[14px] text-charcoal/65">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One plan: progress + filterable list                                */
/* ------------------------------------------------------------------ */

function SetPage({ set, progress, plans, savePlan, signedIn, navigate, studentUser }) {
  const solvedMap = progress[set.id] || {};
  const solved = Object.keys(solvedMap).length;
  const theme = THEMES[set.theme];
  const topics = useMemo(() => [...new Set(set.items.map(i => i.topic))], [set]);
  const [topic, setTopic] = useState('All');
  const [diff, setDiff] = useState('All');
  const [status, setStatus] = useState('All');
  const [q, setQ] = useState('');
  const [showTags, setShowTags] = useState(false);
  const list = set.items.filter(i =>
    (topic === 'All' || i.topic === topic) && (diff === 'All' || i.difficulty === diff)
    && (status === 'All' || (status === 'Solved') === !!solvedMap[i.id])
    && (!q.trim() || i.title.toLowerCase().includes(q.trim().toLowerCase())));
  const next = set.items.find(i => !solvedMap[i.id]) || set.items[0];
  const noun = set.kind === 'concept' ? 'questions' : 'problems';
  const plan = plans?.[set.id] || null;
  const [planOpen, setPlanOpen] = useState(false);
  const openPlan = () => (signedIn ? setPlanOpen(true) : navigate(paths.login(paths.interview(set.id))));
  const planProps = { set, plan, solvedMap, signedIn, onSetUp: openPlan, onEdit: openPlan };

  return (
    <div className="bg-ivory min-h-screen">
      {planOpen && <PlanModal set={set} initial={plan} solvedCount={solved} onSave={(p) => savePlan(set.id, p)} onClose={() => setPlanOpen(false)} />}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-20">
        <nav className="text-[13.5px] text-charcoal/55 flex items-center gap-1.5">
          <button onClick={() => navigate(paths.interview())} className="hover:text-forest">Interview Prep</button><ChevronRight className="w-3.5 h-3.5" /><span className="text-charcoal">{set.title}</span>
        </nav>

        <div className="mt-4">
          <QuestHero set={set} solvedMap={solvedMap} signedIn={signedIn} playerName={studentUser?.name} next={next} topics={topics}
            onStart={() => navigate(paths.interview(set.id, next.id))} onPlan={set.kind !== 'concept' ? openPlan : null} hasPlan={!!plan} />
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-7 items-start">
          <div className="min-w-0">
            {set.kind !== 'concept' && <div className="lg:hidden mb-5"><MyPlanCard {...planProps} compact /></div>}
            <div className="flex flex-col gap-3">
              <div className="flex gap-2 overflow-x-auto overscroll-x-contain snap-x scroll-px-4 sm:scroll-px-0 thin-scroll pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                {['All', ...topics].map(t => (
                  <button key={t} onClick={() => setTopic(t)} className={`shrink-0 snap-start px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition ${topic === t ? 'bg-forest text-ivory border-forest' : 'bg-white text-charcoal/75 border-brand-900/15 hover:border-sage'}`}>{t}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-4 h-4 text-charcoal/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${noun}`} className="w-full h-10 pl-9 pr-3 rounded-lg border border-brand-900/15 bg-white text-[14px] outline-none focus:border-sage" />
                </div>
                <select value={diff} onChange={e => setDiff(e.target.value)} className="h-10 px-2.5 rounded-lg border border-brand-900/15 bg-white text-[14px]" aria-label="Difficulty">
                  {['All', 'Easy', 'Medium', 'Hard'].map(d => <option key={d} value={d}>{d === 'All' ? 'Any level' : d}</option>)}
                </select>
                <select value={status} onChange={e => setStatus(e.target.value)} className="h-10 px-2.5 rounded-lg border border-brand-900/15 bg-white text-[14px]" aria-label="Status">
                  {['All', 'Solved', 'Unsolved'].map(d => <option key={d} value={d}>{d === 'All' ? 'Any status' : d}</option>)}
                </select>
                <label className="ml-auto inline-flex items-center gap-2 text-[13px] text-charcoal/65 cursor-pointer select-none">
                  <input type="checkbox" checked={showTags} onChange={e => setShowTags(e.target.checked)} className="accent-[#013A2B] w-4 h-4" /> Show tags
                </label>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {list.length === 0 && <p className="edu-card p-8 text-center text-charcoal/55">No {noun} match these filters.</p>}
              {[...new Set(list.map(i => i.topic))].map(tp => (
                <div key={tp} className="edu-card overflow-hidden">
                  <div className="px-5 py-2.5 bg-cream border-b border-brand-900/[.08] flex items-center justify-between">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-sage">{tp}</span>
                    <span className="text-[12px] text-charcoal/45">{list.filter(i => i.topic === tp && solvedMap[i.id]).length} / {list.filter(i => i.topic === tp).length}</span>
                  </div>
                  {list.filter(i => i.topic === tp).map(i => {
                    const isDone = !!solvedMap[i.id];
                    return (
                      <div key={i.id} className="flex items-center gap-3 px-5 py-3 border-b border-brand-900/[.08] last:border-b-0 hover:bg-brand-50/50 transition">
                        {isDone ? <CheckCircle2 className="w-5 h-5 text-mint-400 shrink-0" /> : <Circle className="w-5 h-5 text-charcoal/20 shrink-0" />}
                        <button onClick={() => navigate(paths.interview(set.id, i.id))} className="flex-1 min-w-0 text-left">
                          <span className="block text-[15px] text-charcoal truncate hover:text-forest">{i.no}. {i.title}</span>
                          {showTags && <span className="block text-[12px] text-charcoal/45 mt-0.5">{i.topic}{i.fn ? ` · ${i.fn}` : ''}</span>}
                        </button>
                        <button onClick={() => navigate(`${paths.interview(set.id, i.id)}?tab=solution`)} className="hidden sm:inline-flex items-center gap-1 text-[12.5px] text-charcoal/55 hover:text-forest shrink-0">
                          <FileText className="w-3.5 h-3.5" /> {set.kind === 'concept' ? 'Answer' : 'Solution'}
                        </button>
                        <span className="w-[68px] flex justify-end shrink-0"><DifficultyPill level={i.difficulty} /></span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <PlanSidebar set={set} solved={solved} navigate={navigate} progress={progress}
            planCard={set.kind !== 'concept' ? <div className="hidden lg:block"><MyPlanCard {...planProps} /></div> : null} />
        </div>
      </div>
    </div>
  );
}

/** Right column of a plan: summary, completion award and related plans. */
function PlanSidebar({ set, solved, navigate, progress, planCard }) {
  const theme = THEMES[set.theme];
  const earned = solved >= set.items.length;
  return (
    <aside className="grid gap-5 md:grid-cols-2 lg:grid-cols-1">
      {planCard}
      <div className="edu-card p-5">
        <h3 className="font-display text-[18px] font-semibold text-evergreen">Summary</h3>
        <ul className="mt-3 space-y-2">
          {(set.summary || []).map(s => <li key={s} className="flex gap-2 text-[14px] text-charcoal/75"><CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />{s}</li>)}
        </ul>
        <p className="mt-3 text-[12.5px] text-charcoal/50">{set.items.length} {set.kind === 'concept' ? 'questions' : 'problems'} · {[...new Set(set.items.map(i => i.topic))].length} topics</p>
      </div>

      <div className="edu-card p-5">
        <h3 className="font-display text-[18px] font-semibold text-evergreen flex items-center gap-2"><Award className="w-5 h-5 text-sage" /> Award</h3>
        <div className="mt-3 flex items-center gap-3.5">
          <span className={`relative w-16 h-16 rounded-full bg-gradient-to-br ${theme.tile} flex items-center justify-center shrink-0 ${earned ? 'ring-4 ring-[#F2D27A]/60' : 'opacity-75'}`}>
            <SetIcon icon={set.icon} glow={theme.glow} className="w-10 h-10" />
            {earned && <CheckCircle2 className="absolute -right-1 -bottom-1 w-6 h-6 text-mint-400 bg-white rounded-full" />}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-[14.5px] text-charcoal">{set.title} badge</p>
            <p className="text-[12.5px] text-charcoal/60">{earned ? 'Earned. Well done!' : `Complete all ${set.items.length} to earn it · ${set.items.length - solved} to go`}</p>
          </div>
        </div>
      </div>

      <div className="edu-card p-5">
        <h3 className="font-display text-[18px] font-semibold text-evergreen">Related</h3>
        <div className="mt-3 space-y-2.5">
          {INTERVIEW_SETS.filter(s => s.id !== set.id).map(s => {
            const th = THEMES[s.theme];
            const done = Object.keys(progress[s.id] || {}).length;
            return (
              <button key={s.id} onClick={() => navigate(paths.interview(s.id))} className="w-full flex items-center gap-3 text-left group">
                <span className={`w-11 h-11 rounded-lg bg-gradient-to-br ${th.tile} flex items-center justify-center shrink-0`}><SetIcon icon={s.icon} glow={th.glow} className="w-7 h-7" /></span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-charcoal group-hover:text-forest truncate">{s.title}</span>
                  <span className="block text-[12px] text-charcoal/50 truncate">{done ? `${done} / ${s.items.length} solved` : s.tagline}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Problem workspace (SQL, Python and JavaScript)                                  */
/* ------------------------------------------------------------------ */

function TopBar({ set, item, navigate, solved }) {
  const idx = set.items.indexOf(item);
  const prev = set.items[idx - 1];
  const next = set.items[idx + 1];
  return (
    <div className="bg-white border-b border-brand-900/10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
        <button onClick={() => navigate(paths.interview(set.id))} className="flex items-center gap-1.5 text-[14px] text-charcoal/70 hover:text-forest min-w-0">
          <ArrowLeft className="w-4 h-4 shrink-0" /><span className="truncate">{set.title}</span>
        </button>
        <span className="ml-auto text-[13px] text-charcoal/50 tabular-nums whitespace-nowrap">{idx + 1} / {set.items.length}</span>
        {solved && <span className="hidden sm:inline-flex items-center gap-1 text-[12.5px] font-semibold text-mint-400"><CheckCircle2 className="w-4 h-4" /> Solved</span>}
        <button disabled={!prev} onClick={() => navigate(paths.interview(set.id, prev.id))} className="w-9 h-9 rounded-lg border border-brand-900/15 flex items-center justify-center disabled:opacity-30 hover:border-sage" aria-label="Previous"><ChevronLeft className="w-4 h-4" /></button>
        <button disabled={!next} onClick={() => navigate(paths.interview(set.id, next.id))} className="w-9 h-9 rounded-lg border border-brand-900/15 flex items-center justify-center disabled:opacity-30 hover:border-sage" aria-label="Next"><ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

/** Problem statements and model answers: paragraphs, lists, fenced code and tips (see AnswerText). */
const Paragraphs = AnswerText;

/** Last result set of a sql.js run as rows of plain values. */
const lastRows = (res) => {
  const r = res.results?.[res.results.length - 1];
  return r ? { columns: r.columns, values: r.values } : { columns: [], values: [] };
};
const normCell = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
const rowKey = (row) => JSON.stringify(row.map(normCell));
function sameRows(a, b, ordered) {
  if (a.length !== b.length || (a[0] && b[0] && a[0].length !== b[0].length)) return false;
  const ka = a.map(rowKey);
  const kb = b.map(rowKey);
  if (!ordered) { ka.sort(); kb.sort(); }
  return ka.every((k, i) => k === kb[i]);
}

function ResultTable({ columns, values, max = 50 }) {
  if (!columns.length) return <p className="text-[13.5px] text-charcoal/55">The query ran but returned no table.</p>;
  return (
    <div className="overflow-auto thin-scroll max-h-72 rounded-lg border border-brand-900/10">
      <table className="w-full text-[13px]">
        <thead className="bg-cream sticky top-0"><tr>{columns.map((c, i) => <th key={i} className="text-left font-semibold text-evergreen px-3 py-2 border-b border-brand-900/10 whitespace-nowrap">{c}</th>)}</tr></thead>
        <tbody>
          {values.slice(0, max).map((r, i) => <tr key={i} className="odd:bg-white even:bg-ivory/60">{r.map((v, j) => <td key={j} className="px-3 py-1.5 border-b border-brand-900/5 whitespace-nowrap font-mono text-[12.5px]">{v === null ? <span className="text-charcoal/35">NULL</span> : String(v)}</td>)}</tr>)}
        </tbody>
      </table>
      {values.length > max && <p className="px-3 py-1.5 text-[12px] text-charcoal/50">Showing {max} of {values.length} rows.</p>}
    </div>
  );
}

function TablePreview({ tables }) {
  const [open, setOpen] = useState(null);
  const [data, setData] = useState({});
  const show = async (t) => {
    setOpen(open === t ? null : t);
    if (!data[t]) {
      try { const r = await runSqlFresh(INTERVIEW_SQL_SCHEMA, `SELECT * FROM ${t};`); setData(d => ({ ...d, [t]: lastRows(r) })); }
      catch { setData(d => ({ ...d, [t]: { columns: [], values: [] } })); }
    }
  };
  return (
    <div className="mt-6">
      <p className="eyebrow mb-2">Tables used</p>
      <div className="flex flex-wrap gap-2">
        {tables.map(t => <button key={t} onClick={() => show(t)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[13px] font-mono transition ${open === t ? 'bg-forest text-ivory border-forest' : 'bg-white border-brand-900/15 hover:border-sage'}`}><Table2 className="w-3.5 h-3.5" />{t}</button>)}
      </div>
      {open && data[open] && <div className="mt-3"><ResultTable {...data[open]} /></div>}
    </div>
  );
}

function Workspace({ set, item, progress, plans, mark, signedIn, navigate, toast, startTab }) {
  const isSql = set.kind === 'sql';
  const isJs = set.kind === 'javascript';
  const starter = isSql ? `-- Write your SQL query here\nSELECT ` : isJs ? jsStarter(item) : pythonStarter(item);
  const [code, setCode] = useState(() => readDraft(item.id) ?? starter);
  const [tab, setTab] = useState(startTab === 'solution' ? 'solution' : 'problem');
  const [busy, setBusy] = useState(null);       // 'run' | 'submit'
  const [out, setOut] = useState(null);         // what the output panel shows
  const [reveal, setReveal] = useState(startTab === 'solution');
  const stopRef = useRef(null);
  const solved = !!progress[set.id]?.[item.id];

  useEffect(() => () => stopRef.current?.(), []);
  const edit = (v) => { setCode(v); writeDraft(item.id, v); };
  const reset = () => { setCode(starter); clearDraft(item.id); setOut(null); };

  const accept = async () => {
    if (!signedIn || solved) return;
    const plan = plans?.[set.id];
    const before = planStats(plan, progress[set.id]);
    const ok = await mark(set.id, item.id, true);
    if (!ok) return;
    if (plan && before.todayPlanned && before.doneToday + 1 === plan.perDay) {
      toast?.(`Today's goal done! ${plan.perDay} of ${plan.perDay} solved. Keep your plan streak going.`, 'success', 5200);
    } else {
      toast?.('Accepted! Saved to your progress.', 'success', 3200);
    }
  };

  const runSql = async (submit) => {
    setBusy(submit ? 'submit' : 'run');
    try {
      const mine = lastRows(await runSqlFresh(INTERVIEW_SQL_SCHEMA, code));
      if (!submit) { setOut({ kind: 'sql', mine }); return; }
      const expected = lastRows(await runSqlFresh(INTERVIEW_SQL_SCHEMA, item.solution));
      const ok = sameRows(mine.values, expected.values, !!item.ordered);
      setOut({ kind: 'sql', mine, expected, verdict: ok ? 'accepted' : 'wrong' });
      if (ok) accept();
    } catch (e) {
      setOut({ kind: 'error', text: String(e.message || e) });
    } finally {
      setBusy(null);
    }
  };

  const runPy = (submit) => {
    setBusy(submit ? 'submit' : 'run');
    setOut({ kind: 'status', text: 'Starting Python…' });
    let text = '';
    const limit = submit ? Infinity : 2;
    const timer = setTimeout(() => stopRef.current?.(), 15000);
    stopRef.current = runPython(buildPythonCheck(item, code, limit), '', (e) => {
      if (e.type === 'status') setOut(o => (o?.kind === 'status' ? { kind: 'status', text: e.text } : o));
      if (e.type === 'out' || e.type === 'err') text += `${e.text}\n`;
      if (e.type === 'done') {
        clearTimeout(timer);
        stopRef.current = null;
        setBusy(null);
        const { printed, result } = parsePythonCheck(text);
        if (!result) { setOut({ kind: 'error', text: printed.trim() || 'Your code stopped before it could be tested (it took too long or crashed).' }); return; }
        if (result.error) { setOut({ kind: 'error', text: result.error, printed }); return; }
        const all = result.results.every(r => r.ok);
        setOut({ kind: 'py', results: result.results, printed, submit, verdict: submit ? (all ? 'accepted' : 'wrong') : null });
        if (submit && all) accept();
      }
    });
  };

  const runJs = async (submit) => {
    setBusy(submit ? 'submit' : 'run');
    setOut({ kind: 'status', text: 'Running your code…' });
    const { output, errors: raw } = await runJavaScript(buildJsCheck(item, code, submit ? Infinity : 2), { quietMs: 3500, maxMs: 20000, doneMark: RESULT_MARK });
    setBusy(null);
    const errors = raw.map(e => e.replace(/ \(line \d+\)$/, ''));   // line numbers point into the test wrapper
    const { printed, result } = parsePythonCheck(output.split('\n').filter(l => l !== TICK_MARK).join('\n'));
    if (!result) { setOut({ kind: 'error', text: errors.join('\n') || 'Your code stopped before it could be tested (it took too long or has a syntax error).', printed }); return; }
    const all = result.results.every(r => r.ok);
    setOut({ kind: 'py', results: result.results, printed: [printed, ...errors].filter(Boolean).join('\n'), submit, verdict: submit ? (all ? 'accepted' : 'wrong') : null });
    if (submit && all) accept();
  };

  const run = (submit) => {
    if (busy) return;
    noteCoding('interview');
    if (isSql) runSql(submit);
    else if (isJs) runJs(submit);
    else runPy(submit);
  };

  const [view, setView] = useState(startTab === 'solution' ? 'solution' : 'problem');   // phone tabs
  const [cursor, setCursor] = useState(null);
  const showView = (v) => { setView(v); if (v === 'problem' || v === 'solution') setTab(v); };
  const runFromBar = (submit) => { setView('code'); run(submit); };
  const lang = set.kind;
  const open = reveal || solved;
  const passed = out?.kind === 'py' ? out.results.filter(r => r.ok).length : 0;
  const status = !out ? null
    : out.kind === 'status' ? { tone: 'wait', text: out.text }
    : out.kind === 'error' ? { tone: 'bad', text: 'Error: see the output below' }
    : out.kind === 'sql' ? (out.verdict ? { tone: out.verdict === 'accepted' ? 'ok' : 'bad', text: out.verdict === 'accepted' ? 'Accepted: result matches' : 'Result does not match yet' } : { tone: 'ok', text: `Query ran: ${out.mine.values.length} row${out.mine.values.length === 1 ? '' : 's'}` })
    : { tone: passed === out.results.length ? 'ok' : 'bad', text: `${passed} of ${out.results.length} ${out.submit ? 'tests' : 'examples'} passed` };
  const toneDot = { ok: 'bg-[#8FD9A8]', bad: 'bg-[#F3A39A]', wait: 'bg-[#F2D27A] animate-pulse' };

  return (
    <div className="bg-ivory min-h-screen pb-[92px] lg:pb-0">
      <TopBar set={set} item={item} navigate={navigate} solved={solved} />
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        <QuestionHeader n={item.no} eyebrow="Problem" difficulty={item.difficulty} tags={[item.topic]} title={item.title}
          right={<LangSwitch langs={[lang]} active={lang} />} />
        <Tabs className="mt-5 lg:hidden" active={view} onChange={showView}
          tabs={[['problem', 'Problem'], ['solution', 'Solution'], ['code', 'Code'], ['explanation', 'Explanation']]} />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-5 items-start">
        {/* left: problem / solution approach */}
        <div className={`${view === 'problem' || view === 'solution' ? 'flex' : 'hidden'} lg:flex edu-card !rounded-[22px] overflow-hidden flex-col min-w-0 lg:max-h-[calc(100vh-110px)] lg:sticky lg:top-[76px]`}>
          <div className="hidden lg:flex items-center gap-3 px-5 pt-4">
            <span className="w-8 h-8 rounded-lg bg-[#EEF7F1] text-forest flex items-center justify-center shrink-0"><CheckCircle2 className="w-4 h-4" /></span>
            <Tabs className="flex-1 !border-b-0" active={tab} onChange={showView} tabs={[['problem', 'Problem'], ['solution', 'Solution approach']]} />
          </div>
          <div className="hidden lg:block mx-5 border-b border-dashed border-brand-900/15" />
          <div className="p-4 sm:p-6 overflow-y-auto thin-scroll">
            {tab === 'problem' ? (
              <>
                <div className="space-y-3"><Paragraphs text={item.prompt} /></div>
                {isSql && item.ordered && <p className="mt-3 text-[13px] text-charcoal/60">Row order matters for this one.</p>}
                {isSql && <p className="mt-3 text-[13px] text-charcoal/60">Column names do not matter; the values in each row do.</p>}
                {isJs && item.tests.slice(0, 2).map((tc, i) => (
                  <div key={i} className="mt-5">
                    <p className="text-[13.5px] font-semibold text-evergreen">Example {i + 1}</p>
                    <pre className="mt-1.5 p-3 sm:p-3.5 max-w-full rounded-xl bg-cream border border-brand-900/[.08] text-[12px] sm:text-[13px] leading-[1.65] sm:leading-6 overflow-x-auto thin-scroll font-mono text-charcoal">{`${tc.code}\n// returns ${jsRepr(tc.expected)}`}</pre>
                  </div>
                ))}
                {set.kind === 'python' && item.tests.slice(0, 2).map(([args, exp], i) => (
                  <div key={i} className="mt-5">
                    <p className="text-[13.5px] font-semibold text-evergreen">Example {i + 1}</p>
                    <pre className="mt-1.5 p-3 sm:p-3.5 max-w-full rounded-xl bg-cream border border-brand-900/[.08] text-[12px] sm:text-[13px] leading-[1.65] sm:leading-6 overflow-x-auto thin-scroll font-mono text-charcoal">{`Input:  ${item.fn}(${args.map(pyRepr).join(', ')})\nOutput: ${pyRepr(exp)}`}</pre>
                  </div>
                ))}
                {!isSql && <p className="mt-4 text-[13px] text-charcoal/60">Submit also runs {item.tests.length - 2} hidden test{item.tests.length - 2 === 1 ? '' : 's'}.{item.compare ? ' Any order of the answer is accepted.' : ''}</p>}
                {isSql && <TablePreview tables={item.tables} />}
              </>
            ) : !open ? (
              <SolutionGate onShow={() => setReveal(true)} />
            ) : (
              <Approaches item={item} lang={lang} onCopy={(c) => { edit(c); setTab('problem'); setView('code'); }} />
            )}
          </div>
        </div>

        {/* right: code snippet panel + output */}
        <div className={`${view === 'code' ? 'flex' : 'hidden'} lg:flex min-w-0 flex-col gap-4`}>
          <CodePanel fileName={fileNameFor(item, lang)}
            actions={<>
              <CopyButton text={() => code} />
              <button onClick={reset} className={PANEL_BTN}><RotateCcw className="w-4 h-4" /> Reset</button>
              <button onClick={() => run(false)} disabled={!!busy} className={`hidden lg:inline-flex ${PANEL_RUN}`}>{busy === 'run' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />} Run</button>
              <button onClick={() => run(true)} disabled={!!busy} className={`hidden lg:inline-flex ${PANEL_PRIMARY}`}>{busy === 'submit' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Submit</button>
            </>}
            footer={<>
              {status ? <span className="inline-flex items-center gap-2 text-ivory/85"><span className={`w-2 h-2 rounded-full ${toneDot[status.tone]}`} />{status.text}</span>
                : <span className="hidden lg:inline">Ctrl + Enter runs</span>}
              {solved && <span className="text-[#8FD9A8]">Solved</span>}
              {cursor && <span className="ml-auto hidden lg:inline tabular-nums">Ln {cursor.line}, Col {cursor.col}</span>}
            </>}>
            <CodeEditor value={code} onChange={edit} lang={set.kind} onRun={() => run(false)} minHeight={isSql ? 240 : 340}
              label={`${item.title} answer`} className="!bg-[#0C2D26]" highlightLine onCursor={setCursor} />
          </CodePanel>
          <OutputPanel out={out} item={item} isSql={isSql} isJs={isJs} signedIn={signedIn} navigate={navigate} set={set} />
        </div>
      </div>

      <div className={`${view === 'explanation' ? 'block' : 'hidden'} lg:block max-w-[1400px] mx-auto px-4 sm:px-6 pb-10`}>
        <ExplanationCard item={item} set={set} out={out} open={open} onShow={() => setReveal(true)} />
      </div>

      {/* phone: run and submit stay within reach */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-[60] bg-white/95 backdrop-blur border-t border-brand-900/10 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] flex gap-3">
        <button onClick={() => runFromBar(false)} disabled={!!busy} className="flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-2xl bg-[#EEF7F1] border border-[#CDE5D6] text-evergreen font-bold text-[15.5px] disabled:opacity-60">
          {busy === 'run' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />} Run
        </button>
        <button onClick={() => runFromBar(true)} disabled={!!busy} className="flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-2xl bg-forest text-ivory font-bold text-[15.5px] disabled:opacity-60">
          {busy === 'submit' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Submit
        </button>
      </div>
    </div>
  );
}

function SolutionGate({ onShow }) {
  return (
    <div className="py-10 text-center">
      <span className="mx-auto w-14 h-14 rounded-full bg-[#EEF7F1] text-forest flex items-center justify-center"><Lock className="w-6 h-6" /></span>
      <p className="mt-4 font-display text-[19px] font-semibold text-evergreen">Give it a real try first</p>
      <p className="mt-1.5 text-[14px] text-charcoal/65 max-w-sm mx-auto">You learn most from struggling a little. Stuck after a few attempts? Open the solution and study how it works.</p>
      <button onClick={onShow} className="btn-outline mt-5"><Eye className="w-4 h-4" /> Show the solution</button>
    </div>
  );
}

/** Walkthrough, complexity and the visible test cases, each shown only when the problem has it. */
function ExplanationCard({ item, set, out, open, onShow }) {
  const tests = set.kind === 'python' || set.kind === 'javascript' ? item.tests.slice(0, 2) : [];
  const resultOf = (i) => (out?.kind === 'py' ? out.results[i] : null);
  const label = (t) => (set.kind === 'javascript' ? t.code : `${item.fn}(${t[0].map(pyRepr).join(', ')})`);
  const expected = (t) => (set.kind === 'javascript' ? jsRepr(t.expected) : pyRepr(t[1]));
  const cols = [item.explanation && 'walk', item.complexity && 'complexity', tests.length && 'tests'].filter(Boolean);
  if (!cols.length) return null;
  const grid = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-[1.4fr_1fr]', 3: 'lg:grid-cols-[1.3fr_1fr_1fr]' }[cols.length];
  const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.14em] text-charcoal/50 mb-3';
  return (
    <section className="edu-card !rounded-[22px] overflow-hidden">
      <header className="flex flex-wrap items-center gap-3 px-5 sm:px-6 py-4 border-b border-dashed border-brand-900/15">
        <span className="w-8 h-8 rounded-lg bg-[#EEF7F1] text-forest flex items-center justify-center font-display font-bold">i</span>
        <h2 className="font-display text-[18px] font-bold text-evergreen">Explanation</h2>
        {tests[0] && set.kind === 'python' && <span className="ml-auto hidden md:inline font-mono text-[12.5px] text-charcoal/50 truncate max-w-[50%]">Example: {label(tests[0])}</span>}
      </header>
      <div className={`grid grid-cols-1 ${grid} divide-y lg:divide-y-0 lg:divide-x divide-brand-900/10`}>
        {cols.includes('walk') && (
          <div className="p-5 sm:p-6 min-w-0">
            <p className={eyebrow}>Walkthrough</p>
            {open ? <div className="space-y-3"><Paragraphs text={item.explanation} /></div>
              : <p className="text-[14px] text-charcoal/60">The walkthrough gives the solution away. <button onClick={onShow} className="font-semibold text-forest hover:underline">Show it</button> when you are ready.</p>}
          </div>
        )}
        {cols.includes('complexity') && (
          <div className="p-5 sm:p-6 min-w-0">
            <p className={eyebrow}>Complexity</p>
            {open ? <ComplexityTiles text={item.complexity} /> : <p className="text-[14px] text-charcoal/60">Shown with the solution.</p>}
          </div>
        )}
        {cols.includes('tests') && (
          <div className="p-5 sm:p-6 min-w-0">
            <p className={eyebrow}>Test cases</p>
            <ul className="space-y-2.5">
              {tests.map((t, i) => {
                const r = resultOf(i);
                return (
                  <li key={i} className="rounded-xl bg-[#F3F8F4] border border-brand-900/[.06] px-3.5 py-2.5">
                    <div className="flex items-start gap-2">
                      <code className="flex-1 min-w-0 font-mono text-[12.5px] text-charcoal/85 break-all whitespace-pre-wrap">{label(t)}</code>
                      {r && <span className={`shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wide ${r.ok ? 'bg-[#DDF0E3] text-[#1E6A45]' : 'bg-[#FCE8E6] text-[#A3352B]'}`}>{r.ok ? 'PASS' : 'FAIL'}</span>}
                    </div>
                    <p className="mt-1 font-mono text-[12px] text-charcoal/55 break-all">returns {expected(t)}</p>
                  </li>
                );
              })}
            </ul>
            {!out && <p className="mt-3 text-[12.5px] text-charcoal/50">Run your code to check these.</p>}
          </div>
        )}
      </div>
    </section>
  );
}

function Verdict({ ok, signedIn, navigate, set, item }) {
  const idx = set.items.indexOf(item);
  const next = set.items[idx + 1];
  return ok ? (
    <div className="rounded-xl bg-mint-50 border border-mint-200 p-4 flex flex-wrap items-center gap-3">
      <Trophy className="w-6 h-6 text-mint-400" />
      <div className="flex-1 min-w-[180px]">
        <p className="font-display text-[18px] font-bold text-mint-500">Accepted</p>
        <p className="text-[13px] text-charcoal/65">{signedIn ? 'Nice work. It is saved to your progress.' : 'Nice work. Sign in to keep track of what you have solved.'}</p>
      </div>
      {!signedIn && <button onClick={() => navigate(paths.login(paths.interview(set.id, item.id)))} className="btn-outline !py-2">Sign in</button>}
      {next && <button onClick={() => navigate(paths.interview(set.id, next.id))} className="btn-primary !py-2">Next problem <ArrowRight className="w-4 h-4" /></button>}
    </div>
  ) : (
    <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3">
      <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
      <div><p className="font-display text-[18px] font-bold text-rose-600">Not quite</p><p className="text-[13px] text-charcoal/65">Compare your result with the expected one below, fix your code and submit again.</p></div>
    </div>
  );
}

function OutputPanel({ out, item, isSql, isJs, signedIn, navigate, set }) {
  return (
    <div className="edu-card p-4 sm:p-5 min-h-[160px]">
      <p className="eyebrow mb-3">Output</p>
      {!out && <p className="text-[14px] text-charcoal/50">{isSql ? 'Run your query to see its result table. Submit compares it with the expected result.' : 'Run checks your code against the two examples. Submit runs every test, including hidden ones.'}</p>}
      {out?.kind === 'status' && <p className="flex items-center gap-2 text-[14px] text-charcoal/65"><Loader2 className="w-4 h-4 animate-spin" /> {out.text}</p>}
      {out?.kind === 'error' && (
        <>
          {out.printed && <pre className="mb-3 p-3 rounded-lg bg-cream text-[12.5px] font-mono whitespace-pre-wrap">{out.printed}</pre>}
          <pre className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[12.5px] font-mono whitespace-pre-wrap overflow-x-auto">{out.text}</pre>
        </>
      )}
      {out?.kind === 'sql' && (
        <div className="space-y-4">
          {out.verdict && <Verdict ok={out.verdict === 'accepted'} signedIn={signedIn} navigate={navigate} set={set} item={item} />}
          <div><p className="text-[13px] font-semibold text-evergreen mb-1.5">Your result <span className="font-normal text-charcoal/50">({out.mine.values.length} rows)</span></p><ResultTable {...out.mine} /></div>
          {out.verdict === 'wrong' && <div><p className="text-[13px] font-semibold text-evergreen mb-1.5">Expected result <span className="font-normal text-charcoal/50">({out.expected.values.length} rows)</span></p><ResultTable {...out.expected} /></div>}
        </div>
      )}
      {out?.kind === 'py' && (
        <div className="space-y-3">
          {out.verdict && <Verdict ok={out.verdict === 'accepted'} signedIn={signedIn} navigate={navigate} set={set} item={item} />}
          {!out.verdict && <p className={`text-[14px] font-semibold ${out.results.every(r => r.ok) ? 'text-mint-500' : 'text-rose-600'}`}>{out.results.filter(r => r.ok).length} of {out.results.length} examples passed{out.results.every(r => r.ok) ? ' - now Submit to run the hidden tests.' : ''}</p>}
          {out.verdict && <p className="text-[13.5px] text-charcoal/65">{out.results.filter(r => r.ok).length} of {out.results.length} tests passed.</p>}
          <div className="space-y-2">
            {out.results.map((r, i) => {
              const hidden = i >= 2;
              if (r.ok && hidden) return null;
              const [args, exp] = isJs ? [null, item.tests[i].expected] : item.tests[i];
              const show = isJs ? jsRepr : pyRepr;
              return (
                <div key={i} className={`rounded-lg border p-3 text-[12.5px] font-mono ${r.ok ? 'border-mint-200 bg-mint-50/50' : 'border-rose-200 bg-rose-50/60'}`}>
                  <p className={`font-sans font-semibold text-[13px] ${r.ok ? 'text-mint-500' : 'text-rose-600'}`}>{r.ok ? '✓' : '✗'} {hidden ? `Hidden test ${i - 1}` : `Example ${i + 1}`}</p>
                  {isJs
                    ? <pre className="mt-1 text-charcoal/75 whitespace-pre-wrap break-words">{item.tests[i].code}</pre>
                    : <p className="mt-1 text-charcoal/75 break-all">Input: {item.fn}({args.map(pyRepr).join(', ')})</p>}
                  <p className="text-charcoal/75 break-all">Expected: {show(exp)}</p>
                  {!r.ok && <p className="text-rose-700 break-all">{r.error ? r.error : `Got: ${show(r.got)}`}</p>}
                </div>
              );
            })}
          </div>
          {out.printed && <div><p className="text-[13px] font-semibold text-evergreen mb-1">Printed output</p><pre className="p-3 rounded-lg bg-cream text-[12.5px] font-mono whitespace-pre-wrap max-h-48 overflow-auto thin-scroll">{out.printed}</pre></div>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Concept question card                                               */
/* ------------------------------------------------------------------ */

function ConceptCard({ set, item, progress, mark, signedIn, navigate, toast, startTab }) {
  const [open, setOpen] = useState(startTab === 'solution');
  const [view, setView] = useState('answer');          // phone tabs
  const known = !!progress[set.id]?.[item.id];
  const idx = set.items.indexOf(item);
  const next = set.items[idx + 1];
  const lang = item.code ? codeLang(item) : null;
  const toggleKnown = async () => {
    if (!signedIn) { navigate(paths.login(paths.interview(set.id, item.id))); return; }
    await mark(set.id, item.id, !known);
    if (!known) {
      toast?.('Marked as known.', 'success', 2200);
      if (next) navigate(paths.interview(set.id, next.id));
    }
  };
  const knownLabel = known ? 'Known (undo)' : signedIn ? 'I knew this' : 'Sign in to track';
  const goNext = () => next && navigate(paths.interview(set.id, next.id));
  return (
    <div className={`bg-ivory min-h-screen ${open ? 'pb-[92px] lg:pb-0' : ''}`}>
      <TopBar set={set} item={item} navigate={navigate} solved={known} />
      <div className={`${lang ? 'max-w-[1300px]' : 'max-w-3xl'} mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-10`}>
        <QuestionHeader n={item.no} difficulty={item.difficulty} tags={[item.topic]} title={item.title}
          right={lang ? <LangSwitch langs={[lang]} active={lang} /> : null} />

        {!open ? (
          <div className="mt-7 edu-card !rounded-[22px] p-7 sm:p-9 text-center max-w-3xl">
            <span className="mx-auto w-12 h-12 rounded-full bg-[#EEF7F1] text-forest flex items-center justify-center"><Eye className="w-5 h-5" /></span>
            <p className="mt-3 text-[15px] text-charcoal/70 max-w-md mx-auto">Say your answer out loud as if you were in the interview, then compare it with ours.</p>
            <button onClick={() => setOpen(true)} className="btn-primary mt-5"><Eye className="w-4 h-4" /> Show the answer</button>
          </div>
        ) : (
          <>
            {lang && <Tabs className="mt-5 lg:hidden" active={view} onChange={setView} tabs={[['answer', 'Answer'], ['code', 'Code']]} />}
            <div className={`mt-5 sm:mt-6 grid grid-cols-1 gap-5 items-start ${lang ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : ''}`}>
              <article className={`${!lang || view === 'answer' ? 'block' : 'hidden'} lg:block edu-card !rounded-[22px] p-5 sm:p-8 min-w-0 animate-fade-up`}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-8 h-8 rounded-lg bg-[#EEF7F1] text-forest flex items-center justify-center"><CheckCircle2 className="w-4 h-4" /></span>
                  <h2 className="font-display text-[18px] font-bold text-evergreen">Model answer</h2>
                </div>
                <div className="space-y-4"><Paragraphs text={item.answer} /></div>
                <div className="mt-7 hidden lg:flex flex-wrap gap-3">
                  <button onClick={toggleKnown} className={known ? 'btn-outline' : 'btn-primary'}><CheckCircle2 className="w-4 h-4" /> {knownLabel}</button>
                  {next && <button onClick={goNext} className="btn-outline">Next question <ArrowRight className="w-4 h-4" /></button>}
                </div>
              </article>
              {lang && (
                <div className={`${view === 'code' ? 'block' : 'hidden'} lg:block min-w-0 lg:sticky lg:top-[76px]`}>
                  <CodePanel fileName={fileNameFor(item, lang)} actions={<CopyButton text={() => item.code} />}>
                    <StaticCode code={item.code} lang={lang} maxHeight="calc(100vh - 190px)" />
                  </CodePanel>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {open && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-[60] bg-white/95 backdrop-blur border-t border-brand-900/10 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] flex gap-3">
          {next && <button onClick={goNext} className="flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-2xl bg-[#EEF7F1] border border-[#CDE5D6] text-evergreen font-bold text-[15px]">Next <ArrowRight className="w-4 h-4" /></button>}
          <button onClick={toggleKnown} className={`flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-2xl font-bold text-[15px] ${known ? 'bg-white border border-forest/40 text-forest' : 'bg-forest text-ivory'}`}><CheckCircle2 className="w-4 h-4" /> {knownLabel}</button>
        </div>
      )}
    </div>
  );
}
