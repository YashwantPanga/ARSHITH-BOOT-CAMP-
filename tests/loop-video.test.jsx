// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import LoopVideo from '../src/components/LoopVideo.jsx';

// The home page video: downloaded only near the screen, plays in view, pauses away, resumes with the tab.
let observers; let hidden; let play; let pause; let reduced;
const fire = (o, ...states) => act(() => { o.cb(states.map(isIntersecting => ({ isIntersecting }))); });
beforeEach(() => {
  observers = []; hidden = false; reduced = false;
  vi.stubGlobal('IntersectionObserver', class { constructor(cb, opts) { this.cb = cb; this.opts = opts; observers.push(this); } observe() {} disconnect() { this.off = true; } });
  window.matchMedia = (q) => ({ matches: q.includes('reduced-motion') ? reduced : false });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); delete document.hidden; });
const show = () => render(<LoopVideo src="/big.mp4" smallSrc="/small.mp4" poster="/p.webp" label="Demo" />).container.querySelector('video');

describe('LoopVideo', () => {
  it('downloads nothing until it is near the screen', () => {
    const v = show();
    expect(v.getAttribute('src')).toBe(null);
    fire(observers[0], true);
    expect(v.getAttribute('src')).toBe('/big.mp4');
  });

  it('uses the newest position after fast scrolling', () => {
    show();
    fire(observers[1], false, true);
    expect(play).toHaveBeenCalledTimes(1);
    fire(observers[1], true, false);
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('stops in a hidden tab and carries on when the visitor comes back', () => {
    show();
    fire(observers[1], true);
    hidden = true; document.dispatchEvent(new Event('visibilitychange'));
    expect(pause).toHaveBeenCalledTimes(1);
    hidden = false; document.dispatchEvent(new Event('visibilitychange'));
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('keeps the still picture for people who prefer less motion', () => {
    reduced = true;
    const v = show();
    expect(observers).toHaveLength(0);
    expect(v.getAttribute('poster')).toBe('/p.webp');
  });
});

describe('course page videos', () => {
  it('has a video, a phone video and a still picture for every course', async () => {
    const fs = await import('node:fs'); const path = await import('node:path');
    const { hasCourseVideo } = await import('../src/components/CourseVideo.jsx');
    for (const id of ['python-programming', 'java-programming', 'sql-mastery', 'web-development', 'data-science-ai', 'cyber-security']) {
      expect(hasCourseVideo(id), id).toBe(true);
      for (const [end, max] of [['.mp4', 3e6], ['-small.mp4', 1.2e6], ['.webp', 3e5]]) {
        const { size } = fs.statSync(path.join(__dirname, '..', 'public', 'course-videos', id + end));
        expect(size, id + end).toBeGreaterThan(5000);
        expect(size, id + end).toBeLessThan(max); // keep pages light
      }
    }
    expect(hasCourseVideo('something-else')).toBe(false);
  });

  it('can be paused and played again by hand', async () => {
    const { default: CourseVideo } = await import('../src/components/CourseVideo.jsx');
    const { fireEvent } = await import('@testing-library/react');
    const r = render(<CourseVideo courseId="sql-mastery" />);
    fire(observers[1], true);
    fireEvent.click(r.getByLabelText('Pause video'));
    expect(pause).toHaveBeenCalledTimes(1);
    fire(observers[1], true); // scrolling does not restart a video the visitor paused
    expect(play).toHaveBeenCalledTimes(1);
    fireEvent.click(r.getByLabelText('Play video'));
    expect(play).toHaveBeenCalledTimes(2);
  });
});
