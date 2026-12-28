import React, { useEffect, useRef } from 'react';

// Plays a Lottie animation from /public. The player (lottie-web light, SVG only) and the JSON load
// only when a component that uses it appears, so ordinary pages do not pay for it. People who ask
// their device for less motion see one still frame instead.
let playerPromise = null;
const loadPlayer = () => (playerPromise ||= import('lottie-web/build/player/lottie_light').then(m => m.default || m));
const dataCache = new Map();
const loadData = (src) => {
  if (!dataCache.has(src)) dataCache.set(src, fetch(src).then(r => { if (!r.ok) throw new Error(`Could not load ${src}`); return r.json(); }).catch((e) => { dataCache.delete(src); throw e; }));
  return dataCache.get(src);
};
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function LottiePlayer({ src, loop = true, autoplay = true, speed = 1, stillFrame = 0, className = '', label, onComplete }) {
  const box = useRef(null);
  const done = useRef(onComplete);
  done.current = onComplete;

  useEffect(() => {
    let anim = null;
    let live = true;
    Promise.all([loadPlayer(), loadData(src)]).then(([lottie, data]) => {
      if (!live || !box.current) return;
      const still = reducedMotion();
      anim = lottie.loadAnimation({
        container: box.current,
        renderer: 'svg',
        loop: still ? false : loop,
        autoplay: still ? false : autoplay,
        // each player gets its own copy: lottie changes the data while it plays
        animationData: JSON.parse(JSON.stringify(data)),
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true }
      });
      anim.setSpeed(speed);
      if (still) anim.goToAndStop(stillFrame, true);
      anim.addEventListener('complete', () => done.current?.());
    }).catch(() => { /* the art is decoration: the page works without it */ });
    return () => { live = false; anim?.destroy(); };
  }, [src, loop, autoplay, speed, stillFrame]);

  return <div ref={box} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
