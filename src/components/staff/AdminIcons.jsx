import React from 'react';

// CodeLekho's own admin sidebar icons: a soft tinted shape under a thin outline, drawn on a 24px grid.
// Both layers use currentColor, so the active (white) and hover colours of the sidebar still apply.
const Base = ({ className = '', children }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
const Tint = (props) => <path fill="currentColor" stroke="none" opacity=".2" {...props} />;

export const DashboardIcon = (p) => (
  <Base {...p}>
    <rect x="3" y="3" width="8" height="10" rx="2.2" fill="currentColor" fillOpacity=".2" />
    <rect x="13" y="3" width="8" height="6" rx="2.2" />
    <rect x="13" y="11" width="8" height="10" rx="2.2" fill="currentColor" fillOpacity=".2" />
    <rect x="3" y="15" width="8" height="6" rx="2.2" />
  </Base>
);

export const StudentsIcon = (p) => (
  <Base {...p}>
    <Tint d="M5 21c0-3.6 3.1-6 7-6s7 2.4 7 6z" />
    <path d="M5 21c0-3.6 3.1-6 7-6s7 2.4 7 6" />
    <circle cx="12" cy="10" r="3.2" />
    <path d="M6.5 5.6 12 3l5.5 2.6L12 8.2z" fill="currentColor" fillOpacity=".2" />
    <path d="M17.5 5.6v2.6" />
  </Base>
);

export const ProgressIcon = (p) => (
  <Base {...p}>
    <rect x="4" y="13" width="3.6" height="7" rx="1.2" fill="currentColor" fillOpacity=".2" />
    <rect x="10.2" y="9.5" width="3.6" height="10.5" rx="1.2" fill="currentColor" fillOpacity=".2" />
    <rect x="16.4" y="6" width="3.6" height="14" rx="1.2" fill="currentColor" fillOpacity=".2" />
    <path d="M4.5 9.5 10 5.5l3 2 6-4.5" />
    <path d="M16.2 3H19v2.8" />
  </Base>
);

export const ProjectsIcon = (p) => (
  <Base {...p}>
    <Tint d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
    <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
    <path d="m8.8 13.4 2.2 2.2 4.2-4.4" />
  </Base>
);

export const CertificateIcon = (p) => (
  <Base {...p}>
    <Tint d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 14.5z" />
    <rect x="4" y="4" width="16" height="12" rx="1.5" />
    <path d="M7.5 8h6M7.5 11h4" />
    <circle cx="16" cy="15.5" r="2.6" fill="currentColor" fillOpacity=".2" />
    <path d="m14.6 17.6-.8 3.4 2.2-1.1 2.2 1.1-.8-3.4" />
  </Base>
);

export const PaymentsIcon = (p) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity=".2" />
    <path d="M8.5 7.5h7M8.5 10.5h7" />
    <path d="M10.5 7.5c2.6 0 3.6 1.3 3.6 2.9s-1.4 3-3.9 3H9l5 4.6" />
  </Base>
);

export const ReferIcon = (p) => (
  <Base {...p}>
    <Tint d="M4.5 11h15v8a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z" />
    <rect x="3" y="7.5" width="18" height="4" rx="1.3" />
    <path d="M4.5 11.5V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7.5M12 7.5V21" />
    <path d="M12 7.5C10.8 4.6 7.5 3.8 7 5.7c-.4 1.6 2.2 1.8 5 1.8zM12 7.5c1.2-2.9 4.5-3.7 5-1.8.4 1.6-2.2 1.8-5 1.8z" />
  </Base>
);

export const CampusIcon = (p) => (
  <Base {...p}>
    <Tint d="M3.5 9 12 4l8.5 5z" />
    <path d="M3.5 9 12 4l8.5 5z" />
    <path d="M5.5 9.5v8M9.8 9.5v8M14.2 9.5v8M18.5 9.5v8" />
    <path d="M3 20.5h18M4 17.5h16" />
  </Base>
);

export const AmbassadorIcon = (p) => (
  <Base {...p}>
    <Tint d="M3 20c0-3 2.5-5 6-5s6 2 6 5z" />
    <path d="M3 20c0-3 2.5-5 6-5s6 2 6 5" />
    <circle cx="9" cy="9.5" r="3" />
    <path d="m17.5 4 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="currentColor" fillOpacity=".2" />
    <path d="M16.5 14.5c2.6.3 4.5 2.1 4.5 4.5" />
  </Base>
);

export const ExportIcon = (p) => (
  <Base {...p}>
    <Tint d="M6 3h8l5 5v11.5A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z" />
    <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
    <path d="M14 3v5h5" />
    <path d="M12 11v6M9.5 14.6 12 17l2.5-2.4" />
  </Base>
);

export const CoursesIcon = (p) => (
  <Base {...p}>
    <Tint d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5z" />
    <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5M12 6.5c2-1.5 5-2 8.5-1.5v13c-3.5-.5-6.5 0-8.5 1.5M12 6.5v13" />
    <path d="M6 8.5c1.4 0 2.6.2 3.6.7M14.4 9.2c1-.5 2.2-.7 3.6-.7" />
  </Base>
);

export const SettingsIcon = (p) => (
  <Base {...p}>
    <path d="M4 6h8.6M17.4 6H20M4 12h1.6M10.4 12H20M4 18h6.6M15.4 18H20" />
    <circle cx="15" cy="6" r="2.4" fill="currentColor" fillOpacity=".2" />
    <circle cx="8" cy="12" r="2.4" fill="currentColor" fillOpacity=".2" />
    <circle cx="13" cy="18" r="2.4" fill="currentColor" fillOpacity=".2" />
  </Base>
);
