import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import LoopVideo, { stillOnly } from './LoopVideo';

/*
 * The video at the top of a course page. Files are in public/course-videos/, named by course id:
 * <id>.mp4 (1280x720), <id>-small.mp4 (phones) and <id>.webp (the still picture).
 */
const VIDEOS = {
  'python-programming': 'The word Python glowing over a field of data',
  'java-programming': 'The word Java in gold blocks on a digital circuit',
  'sql-mastery': 'The letters SQL in gold blocks on a digital circuit',
  'web-development': 'A rotating globe with the words Web Development',
  'data-science-ai': 'The words Data Science over moving data',
  'cyber-security': 'Hands typing on a keyboard at night in front of a terminal'
};

export const hasCourseVideo = (courseId) => Object.hasOwn(VIDEOS, courseId);

export default function CourseVideo({ courseId }) {
  const [paused, setPaused] = useState(false);
  const [still] = useState(stillOnly);
  if (!hasCourseVideo(courseId)) return null;
  const base = `/course-videos/${courseId}`;
  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-[18px] sm:rounded-[24px] bg-[#06122b] shadow-[0_26px_50px_-28px_rgba(6,35,29,.55)]">
      <LoopVideo src={`${base}.mp4`} smallSrc={`${base}-small.mp4`} poster={`${base}.webp`} label={VIDEOS[courseId]} paused={paused} className="absolute inset-0 block w-full h-full object-cover" />
      {!still && (
        <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play video' : 'Pause video'}
          className="absolute left-3 bottom-3 w-9 h-9 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors">
          {paused ? <Play className="w-4 h-4 ml-0.5" fill="currentColor" /> : <Pause className="w-4 h-4" fill="currentColor" />}
        </button>
      )}
    </div>
  );
}
