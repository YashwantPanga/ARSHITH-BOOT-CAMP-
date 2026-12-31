import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Lock, BookOpen } from 'lucide-react';
import { CourseTile } from '../components/CourseCard';
import { CourseRow } from '../components/PopularCourses';
import { Reveal, RevealText } from '../components/ui';
import { LifetimeBanner } from './LifetimePage';
import { displayTitle } from '../utils/textUtils';

import { CATEGORIES, categoryOf, categoryLabel, categoryFromSlug, COURSE_GROUPS, courseGroup } from '../data/meta';

export default function CoursesPage({ courses, enrolledCourseId, onSelectCourse, onEnrollCourse, initialSearch = '', initialCategory = 'All Categories', onHome, offer, onLifetime, initialFocus = false }) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(categoryFromSlug(initialCategory));
  const [sort, setSort] = useState('popular');
  const [group, setGroup] = useState('All'); // All | Technical | Freelancing
  const inGroup = (c) => group === 'All' || courseGroup(c) === group;
  // category chips: only the categories that have a course in the chosen group
  const chips = CATEGORIES.filter(cat => cat === 'All Categories' || courses.some(c => inGroup(c) && categoryOf(c) === cat));
  const pickGroup = (g) => { setGroup(g); setCategory('All Categories'); };

  const enrolledTitles = (offer?.enrolledIds || (enrolledCourseId ? [enrolledCourseId] : [])).map(id => displayTitle(courses.find(c => c.id === id)?.title || id));

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    let out = courses.filter(c =>
      inGroup(c) &&
      (category === 'All Categories' || categoryOf(c) === category) &&
      (!q || [c.title, c.description, c.category, c.level].join(' ').toLowerCase().includes(q))
    );
    if (sort === 'title') out = [...out].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'popular') out = [...out].sort((a, b) => (b.studentsNumeric || 0) - (a.studentsNumeric || 0));
    return out;
  }, [courses, search, category, sort, group]);

  return (
    <div className="bg-ivory">
      {/* eduleb "section-top" banner */}
      <section className="relative overflow-hidden bg-white border-b border-brand-900/10">
        {/* two coding illustrations fill the banner's sides on wide screens, floating gently */}
        <HeroArt src="/illustrations/coder-laptop.svg" className="hidden xl:flex absolute left-[1.5%] 2xl:left-[4%] top-1/2 -translate-y-1/2 w-[270px] 2xl:w-[330px]" />
        <HeroArt src="/illustrations/coder-web.svg" delay className="hidden xl:flex absolute right-[1.5%] 2xl:right-[4%] top-1/2 -translate-y-1/2 w-[300px] 2xl:w-[370px]" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 sm:pt-20 xl:pb-20 text-left sm:text-center">
          <p className="font-display text-[13px] font-semibold uppercase tracking-[0.22em] text-sage">Our courses</p>
          <RevealText as="h1" className="mt-2 text-[28px] sm:text-[48px] font-bold leading-tight text-evergreen">Online courses for focused learners</RevealText>
          <p className="mt-3 text-[15px] sm:text-base text-charcoal/70 max-w-2xl sm:mx-auto">{offer?.allFree ? 'Every course is free. Learn, pass the final assessment and earn your certificate.' : offer?.college && !offer.college.mustPay && !offer.college.activeCourseId ? `Free for ${offer.college.college?.name || 'your college'} students: study one course at a time, pass its final and earn your certificate.` : 'Courses from ₹299. Learn, pass the final assessment and earn your certificate.'}</p>
          <nav aria-label="Breadcrumb" className="mt-5 font-display text-[15.5px] text-evergreen">
            {onHome ? <button onClick={onHome} className="font-semibold text-sage hover:underline">Home</button> : <span className="font-semibold text-sage">Home</span>}
            <span className="mx-2 text-charcoal/40">/</span>Courses{category !== 'All Categories' && <><span className="mx-2 text-charcoal/40">/</span>{category}</>}
          </nav>
          <div className="hidden sm:flex xl:hidden mt-6 items-center justify-center gap-6">
            <HeroArt src="/illustrations/coder-laptop.svg" className="w-[42%] max-w-[220px]" />
            <HeroArt src="/illustrations/coder-web.svg" delay className="w-[50%] max-w-[260px]" />
          </div>
        </div>
      </section>

      {/* eduleb "home_course" section: toolbar, then the course grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-12 sm:pb-20">
        {onLifetime && courses.length > 0 && <LifetimeBanner count={courses.length} onOpen={onLifetime} className="mb-6" />}
        <div className="edu-card p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <input type="search" autoFocus={initialFocus} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Python, SQL, Web Development, AI…" className="w-full h-12 pl-11 pr-4 rounded-md text-charcoal bg-cream border border-brand-900/10 outline-none focus:bg-white focus:border-sage focus:ring-4 focus:ring-brand-100" />
              <Search className="w-5 h-5 text-charcoal/40 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
            <div className="relative">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="appearance-none w-full lg:w-52 h-12 pl-11 pr-4 rounded-md bg-cream border border-brand-900/10 text-charcoal/80 outline-none focus:bg-white focus:border-sage focus:ring-4 focus:ring-brand-100">
                <option value="popular">Recommended</option>
                <option value="title">A – Z</option>
              </select>
              <SlidersHorizontal className="w-4 h-4 text-charcoal/40 absolute left-4 top-1/2 -translate-y-1/2" />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3" role="tablist" aria-label="Course type">
            {COURSE_GROUPS.map(g => {
              const n = g.id === 'All' ? courses.length : courses.filter(c => courseGroup(c) === g.id).length;
              const on = group === g.id;
              return (
                <button key={g.id} role="tab" aria-selected={on} onClick={() => pickGroup(g.id)} className={`rounded-xl border px-3 sm:px-5 py-2.5 sm:py-3 text-left transition ${on ? 'bg-forest border-forest text-ivory' : 'bg-white border-brand-900/15 text-charcoal hover:border-sage'}`}>
                  <span className="block font-display text-[14px] sm:text-[16px] font-semibold leading-tight">{g.label} <span className={on ? 'text-ivory/70' : 'text-charcoal/45'}>({n})</span></span>
                  <span className={`hidden sm:block mt-0.5 text-[12.5px] ${on ? 'text-ivory/75' : 'text-charcoal/55'}`}>{g.text}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar">
            {chips.map(c => (
              <button key={c} onClick={() => setCategory(c)} className={`font-display whitespace-nowrap rounded-full px-5 h-11 text-[14.5px] font-medium border transition ${category === c ? 'bg-forest text-ivory border-forest' : 'bg-white text-charcoal/75 border-brand-900/15 hover:border-sage hover:text-forest'}`}>
                {categoryLabel(c)}
              </button>
            ))}
          </div>
        </div>

        {enrolledTitles.length > 0 && !offer?.admin && (
          <div className="mt-5 flex items-start gap-3 p-4 rounded-2xl bg-brand-50 border border-brand-200 text-sm text-brand-900">
            <BookOpen className="w-4 h-4 mt-0.5 text-sage shrink-0" />
            <p>Your courses: <strong>{enrolledTitles.join(', ')}</strong>.{offer?.allFree ? ' Every course is free – pick as many as you like.' : offer?.college ? (offer.college.mustPay ? ' Your college\'s free access is paused after a failed course: pay for one course and pass it to make your next course free again.' : offer.college.activeCourseId ? ' Pass your free course to get the next one free, or buy another course now and study both.' : ' Pick your next course: it is free with your college plan.') : ' Add another course any time, from ₹299.'}</p>
          </div>
        )}

        <div className="mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <RevealText key={category + group} as="h2" className="edu-title text-[28px] sm:text-[34px] leading-tight">{category !== 'All Categories' ? <>{category} <b>courses</b></> : group === 'All' ? <>Our <b>certificate</b> courses</> : <>{group} <b>courses</b></>}</RevealText>
          <p className="flex items-center gap-2 text-[15px] text-charcoal/65"><BookOpen className="w-4 h-4 text-sage" />{list.length} course{list.length !== 1 ? 's' : ''} found</p>
        </div>

        {list.length === 0 ? (
          <div className="mt-8 edu-card p-12 text-center">
            <p className="font-display text-lg font-semibold text-evergreen">No courses match your search.</p>
            <button className="btn font-display !rounded-md bg-forest text-ivory hover:bg-sage mt-4 px-6 py-3" onClick={() => { setSearch(''); setCategory('All Categories'); }}>Clear filters</button>
          </div>
        ) : (
          <>
          {/* phones: medium cards, two per row; larger screens: tiles */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:hidden">
            {list.map(c => <CourseRow key={c.id} course={c} enrolledCourseId={enrolledCourseId} offer={offer} onSelect={onSelectCourse} />)}
          </div>
          <div className="mt-8 hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5">
            {list.map((c, i) => (
              <Reveal key={c.id} delay={(i % 4) * 80} className="h-full">
                <CourseTile course={c} enrolledCourseId={enrolledCourseId} offer={offer} onSelect={onSelectCourse} onEnroll={onEnrollCourse} />
              </Reveal>
            ))}
          </div>
          </>
        )}
      </section>
    </div>
  );
}

/** A banner illustration with a soft shadow that floats up and down slowly (still for reduced motion). */
function HeroArt({ src, className = '', delay = false }) {
  return (
    <div className={`pointer-events-none items-center justify-center ${className}`} aria-hidden="true">
      <div className={`hero-float relative w-full ${delay ? 'hero-float-late' : ''}`}>
        <img src={src} alt="" className="relative w-full h-auto select-none" loading="eager" decoding="async" draggable="false" />
      </div>
    </div>
  );
}
