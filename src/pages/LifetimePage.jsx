import React, { useState } from 'react';
import { ArrowRight, Crown, Check, X, BookOpen, Sparkles, Award, Target, Code2, ShieldCheck, Infinity as InfinityIcon, UserPlus, CreditCard, Rocket, ChevronDown, Layers, Clock } from 'lucide-react';
import { Reveal } from '../components/ui';
import { TrackMark } from '../components/TrackBadge';
import { LIFETIME_PRICE } from '../../shared/lifetime.js';
import { FREELANCE_COURSES as FREELANCE } from '../data/meta';
import { displayTitle } from '../utils/textUtils';

const PRICE = `₹${LIFETIME_PRICE.toLocaleString('en-IN')}`;
const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** The green strip on the home and courses pages that leads to /lifetime. */
export function LifetimeBanner({ count, onOpen, className = '' }) {
  return (
    <button onClick={onOpen} className={`group w-full rounded-2xl bg-forest text-ivory text-left px-5 py-5 sm:px-8 sm:py-6 flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-6 hover:bg-sage transition-colors ${className}`}>
      <span className="w-12 h-12 rounded-full bg-[#F3E8B2] text-forest flex items-center justify-center shrink-0"><Crown className="w-6 h-6" /></span>
      <span className="flex-1 min-w-[200px]">
        <span className="block font-display text-[19px] sm:text-[22px] font-bold leading-tight">CodeLekho Lifetime Membership</span>
        <span className="block mt-1 text-[14.5px] text-ivory/80">Pay {PRICE} once for lifetime access to every course and Interview Prep. Every new course is free.</span>
      </span>
      <span className="font-display inline-flex items-center gap-2 h-11 px-5 rounded-md bg-ivory text-forest text-[15px] font-semibold shrink-0">
        View membership <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </span>
    </button>
  );
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-brand-900/10">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full flex items-center justify-between gap-4 py-4 text-left">
        <span className="font-display text-[16px] sm:text-[17px] font-semibold text-evergreen">{q}</span>
        <ChevronDown className={`w-5 h-5 text-sage shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="pb-5 -mt-1 text-[15px] leading-relaxed text-charcoal/70">{a}</p>}
    </div>
  );
}

export default function LifetimePage({ courses = [], owned = false, onBuy, onBrowse, onSelectCourse, onHome }) {
  const n = courses.length;
  const modules = courses.reduce((s, c) => s + (c.modules?.length || 0), 0);
  const separate = courses.reduce((s, c) => s + (Number(c.price) > 0 ? Number(c.price) : 299), 0) + 599; // every course + Interview Prep
  const saving = Math.max(0, separate - LIFETIME_PRICE);
  const cta = owned ? onBrowse : onBuy;
  const ctaLabel = owned ? 'Browse your courses' : `Get Lifetime Access for ${PRICE}`;

  const perks = [
    [BookOpen, 'All certificate courses', 'Technical and freelancing courses: programming, data, AI, cyber security, digital marketing, Excel and careers. Start any course, any time.'],
    [Sparkles, 'Every future course, free', 'New courses open in your account the day they launch. You never pay again.'],
    [Target, 'Interview Prep included', 'Coding problems, SQL and DSA sets, daily study plans and 200+ interview questions with answers.'],
    [Award, 'Verified certificates', 'Pass a course’s proctored final to earn a QR-verified certificate you can share with employers.'],
    [Code2, 'Hands-on practice', 'Live code practice, quizzes after every module and real projects for your GitHub portfolio.'],
    [InfinityIcon, 'Learn at your own pace', 'No monthly fee, no expiry. Study as many courses as you like, side by side.']
  ];
  const steps = [
    [UserPlus, 'Create your free account', 'Sign up with your email in under a minute.'],
    [CreditCard, `Pay ${PRICE} once`, 'Secure checkout with UPI, cards or net banking through Cashfree.'],
    [Rocket, 'Start learning', 'Every course and Interview Prep open straight away in your dashboard.']
  ];
  const compare = [
    ['All technical & freelancing courses', 'One course per payment', true],
    ['Courses added later', 'Pay for each one', true],
    ['Interview Prep', '₹599 extra', true],
    ['Restart a failed course', 'Pay again', true],
    ['Verified certificates', true, true]
  ];
  const faqs = [
    ['Is it really a one-time payment?', `Yes. You pay ${PRICE} once. There is no monthly or yearly fee, and your access does not expire.`],
    ['Do I get courses that are added later?', 'Yes. Every new CodeLekho course opens in your account automatically, at no extra cost.'],
    ['Is Interview Prep included?', 'Yes. All Interview Prep study plans, coding problems and interview questions are unlocked with your membership.'],
    ['Do I still need to pass the final to get a certificate?', 'Yes. Each course has its own proctored final assessment. Pass it to earn that course’s certificate. If you fail a course, you can start it again without paying.'],
    ['Can I share my membership?', 'No. The membership is for one learner account. Certificates carry your name and are issued to that account only.'],
    ['Can I get a refund?', 'Payments follow our Refund Policy. Write to codelekho@arshithgroup.com with your order ID if anything goes wrong with your payment.']
  ];

  return (
    <div className="bg-ivory">
      {/* hero */}
      <section className="relative overflow-hidden bg-forest text-ivory">
        <div className="absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full bg-white/[.04]" aria-hidden="true" />
        <div className="absolute -left-32 bottom-[-180px] w-[380px] h-[380px] rounded-full bg-white/[.04]" aria-hidden="true" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 grid lg:grid-cols-[1fr_380px] gap-10 items-center">
          <div>
            <nav aria-label="Breadcrumb" className="font-display text-[14.5px] text-ivory/60">
              {onHome ? <button onClick={onHome} className="font-semibold text-ivory/80 hover:text-white">Home</button> : 'Home'}<span className="mx-2 text-ivory/30">/</span>Membership
            </nav>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F3E8B2] text-forest px-3.5 py-1.5 font-display text-[13px] font-bold uppercase tracking-[0.16em]"><Crown className="w-4 h-4" /> Lifetime Membership</p>
            <h1 className="mt-5 text-[34px] sm:text-[52px] font-bold leading-[1.08]">One payment.<br /><span className="text-[#BCD1C6]">Every course, for lifetime.</span></h1>
            <p className="mt-5 text-[16px] sm:text-[18px] leading-relaxed text-ivory/80 max-w-xl">Get lifetime access to every CodeLekho certificate course and Interview Prep. Every new course we launch is free for you. No subscriptions, no renewals, no limits.</p>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              {[[InfinityIcon, 'Lifetime access'], [Sparkles, 'Next, every new course free'], [Target, 'Interview Prep'], [Award, 'Verified certificates']].map(([I, t]) => (
                <span key={t} className="inline-flex items-center gap-2 text-[15px] font-medium text-ivory/90"><I className="w-5 h-5 text-[#F3E8B2]" />{t}</span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-ivory text-charcoal p-7 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]">
            <p className="flex items-center gap-2 font-display text-[16px] font-semibold text-evergreen"><Crown className="w-5 h-5 text-[#B8892E]" /> Lifetime Membership</p>
            {owned ? (
              <>
                <p className="mt-4 font-display text-[34px] font-bold leading-none text-evergreen">You’re a member</p>
                <p className="mt-2 text-[14.5px] text-charcoal/65">Every course and Interview Prep are open for you.</p>
              </>
            ) : (
              <>
                <p className="mt-4 flex items-end gap-3">
                  <span className="font-display text-[44px] font-bold leading-none text-evergreen">{PRICE}</span>
                  {saving > 0 && <s className="pb-1 text-[18px] text-charcoal/40">{rupees(separate)}</s>}
                </p>
                <p className="mt-2 text-[14.5px] text-charcoal/65">One-time payment · No renewal</p>
                {saving > 0 && <p className="mt-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-[13px] font-semibold text-forest">Save {rupees(saving)} compared with buying separately</p>}
              </>
            )}
            <ul className="mt-6 space-y-2.5 p-0 list-none">
              {['All technical & freelancing courses', 'Next, every new course free', 'Interview Prep', 'Verified certificates', 'Restart any course for free'].map((t) => (
                <li key={t} className="flex items-center gap-2.5 text-[15px]"><Check className="w-4 h-4 text-sage shrink-0" />{t}</li>
              ))}
            </ul>
            <button onClick={cta} className="btn-3d font-display mt-7 w-full h-12 rounded-xl text-[15.5px] font-semibold inline-flex items-center justify-center gap-2">{owned ? 'Browse your courses' : 'Get Lifetime Access'} <ArrowRight className="w-4 h-4" /></button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] text-charcoal/55"><ShieldCheck className="w-3.5 h-3.5" /> Secure payment by Cashfree · UPI, cards, net banking</p>
          </div>
        </div>
      </section>

      {/* what you get */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-sage">What you get</p>
        <h2 className="mt-2 text-[28px] sm:text-[38px] font-bold leading-tight text-evergreen max-w-2xl">Everything CodeLekho offers, in one membership</h2>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {perks.map(([Icon, title, text], i) => (
            <Reveal key={title} delay={i * 60} className="rounded-2xl bg-white border border-brand-900/10 p-6">
              <span className="w-12 h-12 rounded-xl bg-brand-50 text-forest flex items-center justify-center"><Icon className="w-6 h-6" /></span>
              <p className="mt-4 font-display text-[18px] font-semibold text-evergreen">{title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-charcoal/70">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* compare */}
      <section className="bg-white border-y border-brand-900/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-sage text-center">Compare</p>
          <h2 className="mt-2 text-[28px] sm:text-[38px] font-bold leading-tight text-evergreen text-center">Single course or Lifetime Membership</h2>
          <div className="mt-10 overflow-x-auto thin-scroll rounded-2xl border border-brand-900/10">
            <table className="w-full min-w-[520px] text-[15px]">
              <thead>
                <tr className="bg-cream">
                  <th className="px-5 py-4 text-left font-display font-semibold text-evergreen" />
                  <th className="px-5 py-4 text-left font-display font-semibold text-charcoal/70">Single course<span className="block text-[13px] font-medium text-charcoal/50">from ₹299 each</span></th>
                  <th className="px-5 py-4 text-left font-display font-semibold text-forest bg-brand-50"><span className="inline-flex items-center gap-1.5"><Crown className="w-4 h-4 text-[#B8892E]" /> Lifetime</span><span className="block text-[13px] font-medium text-forest/70">{PRICE} once</span></th>
                </tr>
              </thead>
              <tbody>
                {compare.map(([row, single, life]) => (
                  <tr key={row} className="border-t border-brand-900/10">
                    <td className="px-5 py-4 font-medium text-charcoal">{row}</td>
                    <td className="px-5 py-4 text-charcoal/65">{single === true ? <Check className="w-5 h-5 text-sage" /> : <span className="inline-flex items-center gap-2"><X className="w-4 h-4 text-rose-400 shrink-0" />{single}</span>}</td>
                    <td className="px-5 py-4 bg-brand-50/60">{life === true && <Check className="w-5 h-5 text-forest" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* courses included */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-sage">Included courses</p>
            <h2 className="mt-2 text-[28px] sm:text-[38px] font-bold leading-tight text-evergreen">Technical and freelancing courses</h2>
          </div>
          <p className="text-[15px] text-charcoal/60">New courses are added to your membership automatically.</p>
        </div>
        {[['Technical courses', 'Programming, databases, web, AI and cyber security', (c) => !FREELANCE.has(c.id)], ['Freelancing courses', 'Digital marketing, AI tools, Excel and career skills to earn on your own', (c) => FREELANCE.has(c.id)]].map(([group, sub, keep]) => (
          <div key={group} className="mt-9">
            <h3 className="font-display text-[20px] sm:text-[22px] font-bold text-evergreen">{group}</h3>
            <p className="mt-1 text-[14.5px] text-charcoal/60">{sub}</p>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {courses.filter(keep).map((c) => (
              <button key={c.id} onClick={() => onSelectCourse(c.id)} className="group flex items-center gap-3 rounded-xl bg-white border border-brand-900/10 px-4 py-3.5 text-left hover:border-sage transition-colors">
                <TrackMark type={c.iconType} className="w-9 h-9 shrink-0" />
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-charcoal truncate">{displayTitle(c.title)}</span><span className="block text-[13px] text-charcoal/55">{c.level}</span></span>
                <ArrowRight className="w-4 h-4 text-sage opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
            </div>
        ))}
      </section>

      {/* how it works */}
      <section className="bg-cream/60 border-y border-brand-900/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-sage text-center">How it works</p>
          <h2 className="mt-2 text-[28px] sm:text-[38px] font-bold leading-tight text-evergreen text-center">Start learning in three steps</h2>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {steps.map(([Icon, title, text], i) => (
              <div key={title} className="rounded-2xl bg-white border border-brand-900/10 p-6 text-center">
                <span className="mx-auto w-14 h-14 rounded-full bg-forest text-ivory flex items-center justify-center"><Icon className="w-6 h-6" /></span>
                <p className="mt-4 text-[13px] font-semibold text-sage">Step {i + 1}</p>
                <p className="mt-1 font-display text-[18px] font-semibold text-evergreen">{title}</p>
                <p className="mt-1.5 text-[15px] text-charcoal/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* faq */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-sage text-center">FAQ</p>
        <h2 className="mt-2 text-[28px] sm:text-[38px] font-bold leading-tight text-evergreen text-center">Questions about the membership</h2>
        <div className="mt-8 border-t border-brand-900/10">{faqs.map(([q, a]) => <Faq key={q} q={q} a={a} />)}</div>
      </section>

      {/* closing call to action */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="rounded-3xl bg-forest text-ivory px-6 py-10 sm:px-12 sm:py-14 text-center">
          <Crown className="mx-auto w-10 h-10 text-[#F3E8B2]" />
          <h2 className="mt-4 text-[26px] sm:text-[36px] font-bold leading-tight">{owned ? 'Your membership is active' : 'Invest once in your career'}</h2>
          <p className="mt-3 text-[16px] text-ivory/80 max-w-xl mx-auto">{owned ? 'Pick a course and keep learning. New courses appear in your account as soon as they launch.' : `Lifetime access to every course and Interview Prep for a single payment of ${PRICE}. Every new course is free.`}</p>
          <button onClick={cta} className="font-display mt-7 inline-flex items-center gap-2 h-12 px-7 rounded-md bg-ivory text-forest text-[15.5px] font-semibold hover:bg-white transition-colors">{ctaLabel} <ArrowRight className="w-4 h-4" /></button>
        </div>
      </section>
    </div>
  );
}
