import React from 'react';
import { TRACKS } from '../data/meta';

/** Small brand mark for a track (Python / SQL / Web / AI), drawn in the site palette. */
export function TrackMark({ type, className = 'w-7 h-7' }) {
  switch (TRACKS[type]?.mark) {
    case 'py':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M15.8 3c-5.6 0-5.3 2.4-5.3 2.4v2.5h5.4v.8H8.4S4.8 8.3 4.8 14s3.1 5.5 3.1 5.5h1.9v-2.7s-.1-3.1 3.1-3.1h5.3s3 0 3-2.9V5.9S21.7 3 15.8 3Zm-3 1.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" fill="#013A2B" />
          <path d="M16.2 29c5.6 0 5.3-2.4 5.3-2.4v-2.5h-5.4v-.8h7.5s3.6.4 3.6-5.3-3.1-5.5-3.1-5.5h-1.9v2.7s.1 3.1-3.1 3.1h-5.3s-3 0-3 2.9v4.9S10.3 29 16.2 29Zm3-1.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" fill="#426557" />
        </svg>
      );
    case 'sql':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="7.5" rx="10" ry="3.8" fill="#013A2B" />
          <path d="M6 7.5v6c0 2.1 4.5 3.8 10 3.8s10-1.7 10-3.8v-6c0 2.1-4.5 3.8-10 3.8S6 9.6 6 7.5Z" fill="#426557" />
          <path d="M6 15.5v6c0 2.1 4.5 3.8 10 3.8s10-1.7 10-3.8v-6c0 2.1-4.5 3.8-10 3.8S6 17.6 6 15.5Z" fill="#013A2B" />
        </svg>
      );
    case 'web':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="3" y="5" width="26" height="22" rx="4" fill="#013A2B" />
          <circle cx="7.5" cy="9" r="1.2" fill="#BCD1C6" /><circle cx="11" cy="9" r="1.2" fill="#BCD1C6" />
          <path d="m12.5 15-3.5 3.5 3.5 3.5M19.5 15l3.5 3.5-3.5 3.5M17.2 13.5l-2.4 10" stroke="#FBF8F1" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ai':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="12.5" fill="#013A2B" />
          <g stroke="#BCD1C6" strokeWidth="1.4"><path d="M10 12l6 4 6-4M10 20l6-4 6 4M16 9v14" /></g>
          {[[10, 12], [22, 12], [10, 20], [22, 20], [16, 9], [16, 23], [16, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.9" fill="#FBF8F1" />)}
        </svg>
      );
    case 'cs':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 3 5.5 7v8.2c0 6.6 4.4 11.8 10.5 13.8 6.1-2 10.5-7.2 10.5-13.8V7L16 3Z" fill="#013A2B" />
          <path d="M16 6.2v19.6c4.4-1.8 7.4-5.7 7.4-10.6V9.1L16 6.2Z" fill="#426557" />
          <rect x="11.6" y="14.4" width="8.8" height="7" rx="1.6" fill="#FBF8F1" />
          <path d="M13.4 14.4v-1.8a2.6 2.6 0 0 1 5.2 0v1.8" stroke="#FBF8F1" strokeWidth="1.6" fill="none" />
          <circle cx="16" cy="17.6" r="1.1" fill="#013A2B" />
        </svg>
      );
    case 'jv':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8.5 13.5h13.2v8.2a5.6 5.6 0 0 1-5.6 5.6h-2a5.6 5.6 0 0 1-5.6-5.6v-8.2Z" fill="#013A2B" />
          <path d="M21.7 15.4h1.6a2.9 2.9 0 0 1 0 5.8h-1.9" stroke="#013A2B" strokeWidth="1.9" fill="none" />
          <path d="M6.5 28.4h17.4" stroke="#426557" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12.6 4.6c-1.6 1.6 1.6 2.6 0 4.6M16.4 3.4c-1.8 1.8 1.8 3 0 5.6M20 4.6c-1.6 1.6 1.6 2.6 0 4.6" stroke="#426557" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M11.4 17.6h7.6" stroke="#FBF8F1" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'pg':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="14" cy="8" rx="9" ry="3.6" fill="#013A2B" />
          <path d="M5 8v6c0 2 4 3.6 9 3.6s9-1.6 9-3.6V8c0 2-4 3.6-9 3.6S5 10 5 8Z" fill="#426557" />
          <path d="M5 16v6c0 2 4 3.6 9 3.6s9-1.6 9-3.6v-6c0 2-4 3.6-9 3.6S5 18 5 16Z" fill="#013A2B" />
          <path d="M23 12.5c3.2.4 4.6 2.6 3.6 6.2-.6 2.2-.2 4.4 1.2 6.3" stroke="#426557" strokeWidth="1.9" fill="none" strokeLinecap="round" />
          <circle cx="10.5" cy="21.6" r="1.1" fill="#FBF8F1" />
        </svg>
      );
    case 'mdb':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 3c4.6 4.4 7.4 9.2 7.4 14 0 5.2-3.2 8.6-6.4 9.8L16.6 29h-1.2l-.4-2.2C11.8 25.6 8.6 22.2 8.6 17 8.6 12.2 11.4 7.4 16 3Z" fill="#013A2B" />
          <path d="M16 6.5v19.8" stroke="#426557" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16 12.5c2.1 1.4 3.4 3.2 3.4 5.6" stroke="#FBF8F1" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'xl': // a worksheet grid with one selected cell
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="4" y="5" width="24" height="22" rx="4" fill="#013A2B" />
          <path d="M4 12h24M4 19.5h24M12 5v22M20 5v22" stroke="#FBF8F1" strokeWidth="1.4" />
          <rect x="12" y="12" width="8" height="7.5" fill="#8FC7AE" />
        </svg>
      );
    case 'mk':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M22.5 5.5v17L11 18.4H7.4A3.4 3.4 0 0 1 4 15v-2a3.4 3.4 0 0 1 3.4-3.4H11L22.5 5.5Z" fill="#013A2B" />
          <path d="M9 18.6h4l1.4 6.6a1.6 1.6 0 0 1-1.6 1.9h-1.1a1.6 1.6 0 0 1-1.6-1.3L9 18.6Z" fill="#426557" />
          <path d="M25.6 10.4a5.2 5.2 0 0 1 0 7.2" stroke="#426557" strokeWidth="1.9" fill="none" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="6" fill="#013A2B" /></svg>
      );
  }
}

/** The white logo plate that overlaps the course image – mirrors the partner badges in the reference design. */
export default function TrackBadge({ type, label, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 bg-white rounded-xl px-3.5 py-2.5 shadow-[0_10px_24px_-12px_rgba(12,45,38,.45)] ring-1 ring-brand-900/5 ${className}`}>
      <TrackMark type={type} className="w-7 h-7 shrink-0" />
      <span className="font-display text-[19px] font-semibold text-brand-900 leading-none tracking-tight">{label || TRACKS[type]?.label || 'Course'}</span>
    </span>
  );
}
