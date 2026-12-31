import React from 'react';
import { Clock, Lock, PlayCircle, BadgeCheck, ArrowRight, BookOpen, Flame, ShieldCheck } from 'lucide-react';
import { SafeImg, ProgressBar } from './ui';
import TrackBadge from './TrackBadge';
import { cleanText, displayTitle, shortText } from '../utils/textUtils';
import { hoursOf, TRACKS } from '../data/meta';

// Certificate-style card art (1600x1000, 16:10) in public/course-cards/, by course id. Other courses
// keep their own thumbnail.
const CARD_ART = new Set(['python-programming', 'sql-mastery', 'web-development', 'data-science-ai', 'cyber-security', 'java-programming', 'postgresql', 'mongodb', 'google-ads', 'meta-ads', 'chatgpt-ai-tools', 'microsoft-excel', 'ai-resume']);
/** The course's card image: certificate-style art when available, otherwise its thumbnail. */
export const courseArt = (course) => (CARD_ART.has(course.id) ? `/course-cards/${course.id}.webp` : course.thumbnail);
/** Rupees for this course (0 when courses are free); the server sets it. */
export const priceOf = (course) => Number(course?.price) || 0;
/** Price as shown on cards: '₹299', or 'Free' when courses are free. */
export const priceLabel = (course) => (priceOf(course) > 0 ? `₹${priceOf(course)}` : 'Free');
/** Text of the enrol button. */
// the price is already shown on the card, so the button says only what it does
export const enrolLabel = (course) => (priceOf(course) > 0 ? 'Enroll now' : 'Enroll for free');

/** The gold "Bestseller" ribbon on the highlighted course. */
export function BestSellerBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F6D27A] to-[#E0B54A] px-2.5 py-1 font-display text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#3D2A05] shadow-[0_6px_14px_-6px_rgba(120,80,0,.8)] ${className}`}>
      <Flame className="w-3 h-3 fill-current" /> Bestseller
    </span>
  );
}
/** The "New" tag on the newest courses (PostgreSQL, Cyber Security): dark with a signal-green edge. */
export function NewBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#0B0521] px-2.5 py-1 font-display text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#39FF88] ring-1 ring-[#39FF88]/60 shadow-[0_6px_14px_-6px_rgba(10,60,30,.8)] ${className}`}>
      <ShieldCheck className="w-3 h-3" /> New
    </span>
  );
}
/** The course's tag, if it has one: Bestseller or New. */
export function CourseTag({ course, className = '' }) {
  if (course?.bestSeller) return <BestSellerBadge className={className} />;
  if (course?.isNew) return <NewBadge className={className} />;
  return null;
}
const hasTag = (course) => Boolean(course?.bestSeller || course?.isNew);
const tagRing = (course) => (course?.bestSeller ? 'ring-2 ring-[#E0B54A] shadow-[0_24px_48px_-26px_rgba(160,110,10,.65)]' : course?.isNew ? 'ring-2 ring-[#39FF88]/70 shadow-[0_24px_48px_-26px_rgba(20,120,60,.55)]' : '');

export default function CourseCard({ course, enrolledCourseId, onSelect, onEnroll, offer, index = 0 }) {
  const isMine = offer?.enrolledIds ? offer.enrolledIds.includes(course.id) : enrolledCourseId === course.id;
  const isLocked = false;
  const modules = course.modules?.length || 0;
  const art = CARD_ART.has(course.id) ? `/course-cards/${course.id}.webp` : null;

  return (
    <article
      className={`edu-card group relative flex flex-col h-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgba(1,58,43,.4)] hover:border-sage/50 ${hasTag(course) && !isMine ? tagRing(course) : ''} ${isLocked ? 'opacity-80' : ''}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Image with the overlapping track plate */}
      <button onClick={() => onSelect(course.id)} className="relative block text-left" aria-label={`View ${course.title}`}>
        <div className="relative aspect-[16/10] lg:aspect-[16/8.5] overflow-hidden bg-forest">
          <SafeImg src={art || course.thumbnail} alt="" className="w-full h-full object-cover object-[44%_50%] transition-transform duration-700 group-hover:scale-[1.04]" />
          {!art && <div className="absolute inset-0 bg-gradient-to-t from-evergreen/55 via-evergreen/5 to-transparent" />}
          <CourseTag course={course} className="absolute top-2.5 left-2.5" />
          {isMine && <span className="absolute top-2.5 right-2.5 chip bg-ivory text-brand-900">{offer?.admin ? 'Full access' : 'Enrolled'}</span>}
          {isLocked && <span className="absolute top-2.5 right-2.5 chip bg-white/90 text-charcoal/70"><Lock className="w-3 h-3" /> Locked</span>}
        </div>
        <TrackBadge type={course.iconType} className="absolute left-5 lg:left-4 -bottom-5" />
      </button>

      <div className="px-5 pt-8 pb-5 lg:px-4 lg:pt-7 lg:pb-4 flex flex-col flex-1">
        <h3 className="font-display text-[19px] lg:text-[17px] font-semibold text-evergreen leading-snug">
          <button onClick={() => onSelect(course.id)} className="text-left hover:text-sage transition-colors">{displayTitle(course.title)}</button>
        </h3>
        <p className="mt-1.5 text-sm lg:text-[13px] text-charcoal/60 line-clamp-2">{shortText(course.shortDescription || course.description, 90)}</p>

        <div className="mt-auto pt-5 lg:pt-3.5">
          <p className="flex items-center gap-2 text-sm text-charcoal/70"><BadgeCheck className="w-4 h-4 text-sage" /> Professional Certificate · {modules} modules</p>
          <div className="mt-2 flex items-center gap-2 text-sm text-charcoal/70">
            <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-sage" />{hoursOf(course)}</span>
          </div>

          {isMine && !offer?.admin && (
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1.5"><span className="text-charcoal/60">Your progress</span><span className="font-semibold text-brand-900">{course.progress || 0}%</span></div>
              <ProgressBar value={course.progress || 0} />
            </div>
          )}

          <div className="mt-4 pt-4 lg:mt-3 lg:pt-3 border-t border-brand-900/10">
            {isMine ? (
              <button onClick={() => onEnroll(course.id)} className="btn-primary font-display w-full py-3 lg:py-2.5 !rounded-md"><PlayCircle className="w-4 h-4" /> {offer?.admin ? 'Open course' : 'Continue learning'}</button>
            ) : isLocked ? (
              <button disabled className="btn font-display w-full py-3 lg:py-2.5 !rounded-md bg-cream text-charcoal/50 border border-brand-900/10" title="Finish your current course first">
                <Lock className="w-4 h-4" /> Finish current course first
              </button>
            ) : (
              <button onClick={() => onEnroll(course.id)} className="btn-3d btn font-display w-full py-3 lg:py-2.5 !rounded-xl group/btn">
                {enrolLabel(course)} <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Courses page card in the eduleb "single_course" style: image with a vertical category tag,
 *  centered stars, title and facts, a course-fee strip and the enrol action. */
export function CourseTile({ course, enrolledCourseId, onSelect, onEnroll, offer }) {
  const isMine = offer?.enrolledIds ? offer.enrolledIds.includes(course.id) : enrolledCourseId === course.id;
  const isLocked = false;
  const modules = course.modules?.length || 0;

  return (
    <article className={`edu-card group relative flex flex-col h-full overflow-hidden text-center transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_48px_-26px_rgba(1,58,43,.45)] ${hasTag(course) && !isMine ? tagRing(course) : ''} ${isLocked ? 'opacity-80' : ''}`}>
      <button onClick={() => onSelect(course.id)} className="relative block" aria-label={`View ${course.title}`}>
        <div className="relative aspect-[16/10] lg:aspect-[16/8.5] overflow-hidden bg-forest">
          <SafeImg src={courseArt(course)} alt="" className="w-full h-full object-cover object-[44%_50%] transition-transform duration-700 group-hover:scale-[1.05]" />
          <CourseTag course={course} className="absolute top-3 left-3" />
          {isMine && <span className="absolute top-3 right-3 chip bg-ivory text-brand-900">{offer?.admin ? 'Full access' : 'Enrolled'}</span>}
          {isLocked && <span className="absolute top-3 right-3 chip bg-white/90 text-charcoal/70"><Lock className="w-3 h-3" /> Locked</span>}
        </div>
        {/* vertical category tag on the image's left edge */}
        <span className="absolute left-0 bottom-5 [writing-mode:vertical-rl] rotate-180 rounded-l-md bg-sage group-hover:bg-forest transition-colors text-ivory font-display text-[11.5px] font-medium tracking-wide whitespace-nowrap px-1 py-2.5">
          {TRACKS[course.iconType]?.label || course.category}
        </span>
      </button>

      <div className="px-5 pt-4 pb-5 lg:px-4 lg:pt-3 lg:pb-4 flex flex-col flex-1 items-center">
        <h3 className="font-display text-[18px] lg:text-[16.5px] font-semibold text-evergreen leading-snug">
          <button onClick={() => onSelect(course.id)} className="hover:text-sage transition-colors">{displayTitle(course.title)}</button>
        </h3>
        <p className="mt-1.5 text-[13.5px] lg:text-[13px] leading-relaxed text-charcoal/60 line-clamp-2">{shortText(course.shortDescription || course.description, 80)}</p>

        <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[12.5px] text-charcoal/65">
          <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-sage" />{modules} modules</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-sage" />{hoursOf(course)}</span>
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-[12.5px] text-charcoal/55"><BadgeCheck className="w-3.5 h-3.5 text-leaf" /> Professional Certificate</p>

        {isMine && !offer?.admin && (
          <div className="mt-3 w-full text-left">
            <div className="flex justify-between text-[11.5px] mb-1"><span className="text-charcoal/60">Your progress</span><span className="font-semibold text-brand-900">{course.progress || 0}%</span></div>
            <ProgressBar value={course.progress || 0} />
          </div>
        )}

        <div className="mt-auto pt-4 lg:pt-3 w-full">
          {isMine
            ? <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-charcoal/50">{offer?.admin ? 'Admin · full access' : 'Unlocked · yours to learn'}</p>
            : <p className="font-display text-[26px] lg:text-[22px] font-bold leading-none text-evergreen">{priceLabel(course)}</p>}
          <div className="mt-2">
            {isMine ? (
              <button onClick={() => onEnroll(course.id)} className="btn-primary font-display w-full py-2.5 lg:py-2 text-[14px] !rounded-md"><PlayCircle className="w-4 h-4" /> {offer?.admin ? 'Open course' : 'Continue learning'}</button>
            ) : isLocked ? (
              <button disabled className="btn font-display w-full py-2.5 lg:py-2 text-[14px] !rounded-md bg-cream text-charcoal/50 border border-brand-900/10" title="Finish your current course first">
                <Lock className="w-4 h-4" /> Finish current course first
              </button>
            ) : (
              <button onClick={() => onEnroll(course.id)} className="btn-3d btn font-display w-full py-2.5 lg:py-2 text-[14px] !rounded-xl group/btn">
                {enrolLabel(course)} <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
