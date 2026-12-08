import React from 'react';

export default function StadiumBackdrop() {
  return (
    <div className="pitch-lines-overlay" aria-hidden="true">
      <svg
        className="pitch-lines-svg"
        viewBox="0 0 1200 900"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer touchlines & goal lines */}
        <rect
          x="36"
          y="28"
          width="1128"
          height="844"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="3"
        />
        {/* Halfway line */}
        <line
          x1="36"
          y1="450"
          x2="1164"
          y2="450"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="3"
        />
        {/* Center circle & spot */}
        <circle
          cx="600"
          cy="450"
          r="115"
          fill="none"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="3"
        />
        <circle cx="600" cy="450" r="6" fill="rgba(255,255,255,0.65)" />

        {/* Top penalty area & goal box */}
        <rect
          x="330"
          y="28"
          width="540"
          height="145"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="3"
        />
        <rect
          x="455"
          y="28"
          width="290"
          height="58"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="3"
        />
        <path
          d="M 505 173 A 110 90 0 0 0 695 173"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="3"
        />

        {/* Bottom penalty area & goal box */}
        <rect
          x="330"
          y="727"
          width="540"
          height="145"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="3"
        />
        <rect
          x="455"
          y="814"
          width="290"
          height="58"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="3"
        />
        <path
          d="M 505 727 A 110 90 0 0 1 695 727"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="3"
        />

        {/* Corner arcs */}
        <path d="M 36 58 A 30 30 0 0 0 66 28" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
        <path d="M 1134 28 A 30 30 0 0 0 1164 58" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
        <path d="M 36 842 A 30 30 0 0 1 66 872" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
        <path d="M 1134 872 A 30 30 0 0 1 1164 842" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />
      </svg>
    </div>
  );
}
