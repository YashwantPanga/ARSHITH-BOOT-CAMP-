import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Search, Menu, X, LogOut, ChevronDown, ShieldCheck, Info, Mail, Grid3X3, BookOpen, Target, Gift, Megaphone, Crown } from 'lucide-react';
import { Logo } from './ui';
import { TrackMark } from './TrackBadge';
import { paths } from '../router';
import { cleanText, displayTitle } from '../utils/textUtils';
import MobileMenu from './MobileMenu';

const NAV = [
  { name: 'Home', id: 'home', to: paths.home(), icon: BookOpen },
  { name: 'All courses', id: 'courses', to: paths.courses(), icon: BookOpen },
  { name: 'Interview Prep', id: 'interview', to: paths.interview(), icon: Target },
  { name: 'Membership', id: 'lifetime', to: paths.lifetime(), icon: Crown },
  { name: 'Refer & Earn', id: 'refer', to: paths.refer(), icon: Gift },
  { name: 'Student Ambassador', id: 'student-ambassador', to: paths.studentAmbassador(), icon: Megaphone },
  { name: 'Categories', id: 'categories', to: paths.categories(), icon: Grid3X3 },
  { name: 'Verify certificate', id: 'verify', to: paths.verify(), icon: ShieldCheck },
  { name: 'About', id: 'about', to: paths.about(), icon: Info },
  { name: 'Contact', id: 'contact', to: paths.contact(), icon: Mail }
];

export default function Header({ route, navigate, studentUser, onLogout, courses = [] }) {
  const [open, setOpen] = useState(false);
  const [searchFirst, setSearchFirst] = useState(false);
  const [explore, setExplore] = useState(false);
  const [query, setQuery] = useState(route.query?.q || '');
  const [scrolled, setScrolled] = useState(false);
  const exploreRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); setExplore(false); }, [route.name]);
  const closeMenu = useCallback(() => setOpen(false), []);
  const openMenu = (withSearch = false) => { setSearchFirst(withSearch); setOpen(true); };

  useEffect(() => {
    if (!explore) return undefined;
    const onDown = (e) => { if (exploreRef.current && !exploreRef.current.contains(e.target)) setExplore(false); };
    const onKey = (e) => { if (e.key === 'Escape') setExplore(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [explore]);

  const isActive = (id) => route.name === id || (id === 'courses' && route.name === 'course-details');
  const go = (to) => { setOpen(false); setExplore(false); navigate(to); };

  // Explore opens on hover with a mouse (short delay before closing so the pointer can travel into
  // the menu); click / tap / keyboard still toggle it.
  const hoverTimer = useRef(null);
  const openedByHover = useRef(false);
  const canHover = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
  const hoverIn = () => { if (!canHover()) return; clearTimeout(hoverTimer.current); openedByHover.current = true; setExplore(true); };
  const hoverOut = () => { if (!canHover()) return; clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => { openedByHover.current = false; setExplore(false); }, 180); };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const submitSearch = (e) => {
    e.preventDefault();
    setOpen(false);
    navigate(paths.courses(query.trim() ? { q: query.trim() } : undefined));
  };
  const initials = (studentUser?.name || studentUser?.email || '?').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? 'shadow-[0_8px_28px_-14px_rgba(1,58,43,.35)]' : 'border-b border-brand-900/5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 lg:h-[78px] gap-2 sm:gap-4 lg:gap-4 2xl:gap-6">
          {/* phones: menu button on the left of the logo (Coursera-style mobile header) */}
          <button onClick={() => (open ? setOpen(false) : openMenu())} className="lg:hidden -ml-1.5 p-2.5 rounded-xl text-brand-900 hover:bg-brand-50" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <Logo onClick={() => go(paths.home())} />

          {/* Explore mega-menu */}
          <div ref={exploreRef} className="relative hidden md:block" onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
            <button onClick={() => setExplore(v => (openedByHover.current ? true : !v))} aria-expanded={explore} className={`edu-nav h-12 px-1 flex items-center gap-1.5 transition-colors ${explore ? 'text-sage' : 'text-evergreen hover:text-sage'}`}>
              Explore <ChevronDown className={`w-4 h-4 transition-transform ${explore ? 'rotate-180' : ''}`} />
            </button>
            {explore && (
              <div className="absolute left-0 top-[calc(100%+10px)] before:absolute before:-top-3 before:inset-x-0 before:h-3 before:content-[''] w-[720px] xl:w-[860px] max-h-[calc(100vh-100px)] overflow-y-auto bg-white rounded-2xl shadow-floating border border-brand-900/10 p-5 grid grid-cols-7 gap-5 animate-scale-in origin-top-left">
                <div className="col-span-5">
                  <p className="eyebrow mb-3">Courses</p>
                  <div className="grid grid-cols-2 gap-1">
                    {courses.map(c => (
                      <button key={c.id} onClick={() => go(paths.course(c.id))} className="w-full min-w-0 flex items-center gap-3 p-2.5 rounded-xl hover:bg-cream text-left transition">
                        <TrackMark type={c.iconType} className="w-8 h-8 shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-charcoal truncate">{displayTitle(c.title)}</span>
                          <span className="block text-xs text-charcoal/50">{c.modules?.length || 0} modules · {c.level}</span>
                        </span>
                      </button>
                    ))}
                    {courses.length === 0 && <p className="text-sm text-charcoal/50">Loading courses…</p>}
                  </div>
                </div>
                <div className="col-span-2 border-l border-brand-900/10 pl-5">
                  <p className="eyebrow mb-3">Navigate</p>
                  <div className="space-y-0.5">
                    {NAV.map(link => (
                      <button key={link.id} onClick={() => go(link.to)} className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-left transition ${isActive(link.id) ? 'bg-brand-50 text-brand-900 font-semibold' : 'text-charcoal/75 hover:bg-cream hover:text-brand-900'}`}>
                        <link.icon className="w-4 h-4 text-sage" />{link.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <nav className="hidden xl:flex items-center gap-4 2xl:gap-6 whitespace-nowrap" aria-label="Main">
            {NAV.filter(l => ['home', 'courses', 'interview', 'refer', 'student-ambassador', 'about', 'contact'].includes(l.id)).map(l => (
              <button key={l.id} onClick={() => go(l.to)} className={`edu-nav relative py-2 transition-colors ${['about', 'contact'].includes(l.id) ? 'hidden ' : ''}${l.id === 'refer' ? 'inline-flex items-center gap-1.5 ' : ''}${isActive(l.id) ? 'text-sage after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-leaf' : l.id === 'refer' ? 'text-[#9A7330] hover:text-[#7A5A1E]' : 'text-evergreen hover:text-sage'}`}>
                {l.id === 'refer' && <Gift className="w-4 h-4" />}{l.id === 'courses' ? 'Courses' : l.name}
              </button>
            ))}
          </nav>

          <form onSubmit={submitSearch} className="relative flex-1 hidden md:block max-w-xl xl:max-w-[260px] xl:min-w-[118px] xl:ml-auto">
            <Search className="w-5 h-5 text-charcoal/40 absolute left-4 xl:left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-12 pl-12 xl:pl-10 pr-4 xl:pr-2 text-[15px] bg-cream border border-brand-900/10 rounded-full outline-none placeholder:text-charcoal/45 focus:bg-white focus:border-sage focus:ring-4 focus:ring-brand-100 transition"
            />
          </form>

          <div className="hidden lg:flex items-center gap-5 ml-auto xl:ml-2">
            {studentUser ? (
              <div className="flex items-center gap-2">
                <button onClick={() => go(paths.dashboard())} className={`flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full border transition ${route.name === 'dashboard' ? 'border-brand-900 bg-brand-50' : 'border-brand-900/15 hover:border-brand-300'}`}>
                  <span className="w-9 h-9 rounded-full bg-brand-900 text-ivory text-xs font-bold flex items-center justify-center">{initials}</span>
                  <span className="text-sm font-semibold text-brand-900 max-w-[120px] truncate">{studentUser.name || 'Dashboard'}</span>
                </button>
                <button onClick={onLogout} title="Sign out" className="p-2.5 rounded-full text-charcoal/50 hover:text-rose-700 hover:bg-rose-50 transition">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <button onClick={() => go(paths.login())} className="whitespace-nowrap font-display text-[17px] font-semibold text-evergreen hover:text-sage transition-colors">Log in</button>
                <button onClick={() => go(paths.register())} className="whitespace-nowrap font-display h-12 px-7 rounded-md bg-forest text-ivory text-[15.5px] font-semibold border border-forest hover:bg-sage hover:border-sage transition-colors">Sign up</button>
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-1 ml-auto">
            <button onClick={() => openMenu(true)} className="max-[420px]:hidden p-2.5 rounded-xl text-brand-900 hover:bg-brand-50" aria-label="Search courses">
              <Search className="w-[22px] h-[22px]" />
            </button>
            {studentUser ? (
              <button onClick={() => openMenu()} className="w-9 h-9 rounded-full bg-brand-900 text-ivory text-xs font-bold flex items-center justify-center active:scale-95 transition" aria-label="Open account menu">
                {initials}
              </button>
            ) : (
              <>
                {/* phones: Log in and Join now right in the header, not hidden in the menu */}
                <button onClick={() => go(paths.login())} className="h-9 px-2 max-[370px]:px-1 rounded-lg font-display text-[14px] font-semibold text-evergreen whitespace-nowrap active:bg-brand-50">Log in</button>
                <button onClick={() => go(paths.register())} className="btn-3d h-9 px-3.5 max-[370px]:px-2 rounded-lg font-display text-[14px] max-[370px]:text-[13px] font-semibold whitespace-nowrap">Join now</button>
              </>
            )}
          </div>
        </div>
      </div>

      <MobileMenu
        open={open}
        focusSearch={searchFirst}
        onClose={closeMenu}
        route={route}
        navigate={navigate}
        studentUser={studentUser}
        onLogout={onLogout}
        courses={courses}
      />
    </header>
  );
}
