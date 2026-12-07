import React from 'react';
import { DayId } from '../types/workout';

interface DayCoverGraphicProps {
  dayId: DayId;
  className?: string;
}

/**
 * Crisp dark architectural SVG equipment illustration for each workout day.
 * Zero external image dependencies, razor-sharp at any viewport.
 */
export const DayCoverGraphic: React.FC<DayCoverGraphicProps> = ({ dayId, className = 'h-28 w-full' }) => {
  return (
    <svg
      viewBox="0 0 360 120"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`day-grad-${dayId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1A1F2B" />
          <stop offset="100%" stopColor="#0D0F14" />
        </linearGradient>
        <radialGradient id={`day-spot-${dayId}`} cx="78%" cy="25%" r="65%">
          <stop offset="0%" stopColor="#C8F135" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0D0F14" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="360" height="120" fill={`url(#day-grad-${dayId})`} />
      <rect width="360" height="120" fill={`url(#day-spot-${dayId})`} />

      {/* Subtle architectural grid lines */}
      <g stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1">
        <line x1="0" y1="96" x2="360" y2="96" />
        <line x1="60" y1="0" x2="60" y2="120" />
        <line x1="180" y1="0" x2="180" y2="120" />
        <line x1="300" y1="0" x2="300" y2="120" />
      </g>

      {dayId === 'day1' && (
        /* Barbell & Bench Silhouette */
        <g strokeLinecap="round">
          <line x1="168" y1="44" x2="334" y2="44" stroke="#9CA3AF" strokeWidth="3.5" />
          <rect x="184" y="24" width="10" height="40" rx="2.5" fill="#2A303E" stroke="#C8F135" strokeWidth="1.2" />
          <rect x="197" y="30" width="7" height="28" rx="2" fill="#222734" stroke="#64748B" strokeWidth="1" />
          <rect x="308" y="24" width="10" height="40" rx="2.5" fill="#2A303E" stroke="#C8F135" strokeWidth="1.2" />
          <rect x="298" y="30" width="7" height="28" rx="2" fill="#222734" stroke="#64748B" strokeWidth="1" />
          <rect x="216" y="76" width="70" height="9" rx="3" fill="#262C39" />
          <line x1="228" y1="85" x2="224" y2="104" stroke="#3B4354" strokeWidth="3" />
          <line x1="274" y1="85" x2="278" y2="104" stroke="#3B4354" strokeWidth="3" />
        </g>
      )}

      {dayId === 'day2' && (
        /* Pull-up Rig & Cable Lat Pulldown Silhouette */
        <g strokeLinecap="round">
          <line x1="196" y1="22" x2="328" y2="22" stroke="#C8F135" strokeWidth="3" />
          <line x1="206" y1="22" x2="206" y2="104" stroke="#3B4354" strokeWidth="4" />
          <line x1="318" y1="22" x2="318" y2="104" stroke="#3B4354" strokeWidth="4" />
          <line x1="262" y1="22" x2="262" y2="56" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M236 56 L262 52 L288 56" fill="none" stroke="#9CA3AF" strokeWidth="3.5" />
          <rect x="242" y="84" width="40" height="7" rx="2.5" fill="#262C39" />
        </g>
      )}

      {dayId === 'day3' && (
        /* Calibrated Plates & Dumbbells Silhouette */
        <g strokeLinecap="round">
          <circle cx="242" cy="60" r="32" fill="#181C26" stroke="#C8F135" strokeOpacity="0.65" strokeWidth="2.5" />
          <circle cx="242" cy="60" r="22" fill="none" stroke="#3B4354" strokeWidth="1.5" />
          <circle cx="242" cy="60" r="7" fill="#0D0F14" stroke="#9CA3AF" strokeWidth="2" />
          {/* Dumbbell pair */}
          <line x1="292" y1="76" x2="334" y2="76" stroke="#9CA3AF" strokeWidth="3.5" />
          <rect x="292" y="64" width="9" height="24" rx="2" fill="#2A303E" stroke="#64748B" />
          <rect x="325" y="64" width="9" height="24" rx="2" fill="#2A303E" stroke="#64748B" />
        </g>
      )}
    </svg>
  );
};
