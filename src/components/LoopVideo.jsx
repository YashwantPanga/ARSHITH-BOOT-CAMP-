import React, { useEffect, useRef, useState } from 'react';

/** True when the visitor should see the still picture only (reduced motion or data saver). */
export const stillOnly = () => {
  try { return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData); } catch { return false; }
};

/**
 * A silent, looping decorative video. The poster shows first; the video itself is downloaded only when
 * it is about to scroll into view (a smaller file on phones), and it pauses when off screen. People who
 * ask their device for less motion, or use data saver, keep the still picture. `paused` stops it by hand.
 */
export default function LoopVideo({ src, smallSrc, poster, label, paused = false, className = '' }) {
  const ref = useRef(null);
  const [file, setFile] = useState('');
  const pausedRef = useRef(paused);
  const syncRef = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || !('IntersectionObserver' in window)) return undefined;
    if (stillOnly()) return undefined;
    v.muted = true; // React does not write the muted attribute, and phones only autoplay muted video
    const small = smallSrc && window.matchMedia?.('(max-width: 639px)').matches;
    const load = new IntersectionObserver((list) => { if (list.some(e => e.isIntersecting)) { setFile(small ? smallSrc : src); load.disconnect(); } }, { rootMargin: '300px' });
    // fast scrolling can deliver several changes at once: only the newest one counts
    let onScreen = false;
    const sync = () => { if (onScreen && !document.hidden && !pausedRef.current) v.play?.()?.catch?.(() => {}); else v.pause?.(); };
    syncRef.current = sync;
    const play = new IntersectionObserver((list) => { onScreen = list[list.length - 1].isIntersecting; sync(); }, { threshold: 0.1 });
    v.addEventListener('canplay', sync);
    document.addEventListener('visibilitychange', sync); // back to this tab: carry on playing
    load.observe(v);
    play.observe(v);
    return () => { load.disconnect(); play.disconnect(); v.removeEventListener('canplay', sync); document.removeEventListener('visibilitychange', sync); };
  }, [src, smallSrc]);

  useEffect(() => {
    if (pausedRef.current === paused) return;
    pausedRef.current = paused;
    syncRef.current?.();
  }, [paused]);

  return <video ref={ref} src={file || undefined} poster={poster} autoPlay muted loop playsInline preload="none" disablePictureInPicture aria-label={label} className={className} />;
}
