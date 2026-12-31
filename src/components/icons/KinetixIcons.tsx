// Bespoke geometric SVG icon library crafted for Kinetix Coach (Obsidian Studio aesthetic).
// Crisp 24×24 viewBox, rounded athletic geometry, RTL-safe (neutral or explicitly mirrored by caller),
// and zero external asset overhead for fast offline PWA & Android APK loading.
import React from 'react';
import { EquipmentCategory } from '../../types/workout';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

const baseProps = (className?: string): React.SVGProps<SVGSVGElement> => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className,
});

/** Geometric Kinetix brand emblem (angular K formed from barbell plate + kinetic chevron). */
export const KinetixBrandMark: React.FC<IconProps> = ({ className = 'h-5 w-5', ...rest }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
    <rect x="3.9" y="4.25" width="3.2" height="15.5" rx="1.6" fill="currentColor" />
    <path
      d="M16.85 5.45L9.75 12L16.85 18.55"
      stroke="currentColor"
      strokeWidth="3.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="18.25" cy="12" r="1.85" fill="currentColor" />
  </svg>
);

/** Olympic barbell with inner & outer calibrated bumper plates. */
export const BarbellPlateIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <line x1="2" y1="12" x2="22" y2="12" />
    <rect x="5" y="6.5" width="2.6" height="11" rx="1.1" fill="currentColor" fillOpacity="0.2" />
    <rect x="16.4" y="6.5" width="2.6" height="11" rx="1.1" fill="currentColor" fillOpacity="0.2" />
    <rect x="2.8" y="8.5" width="2.2" height="7" rx="0.9" />
    <rect x="19" y="8.5" width="2.2" height="7" rx="0.9" />
  </svg>
);

/** Knurled hex dumbbell angled dynamically. */
export const HexDumbbellIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <line x1="7.5" y1="16.5" x2="16.5" y2="7.5" strokeWidth={2.2} />
    <path d="M4.2 13.8l6 6a1.4 1.4 0 0 0 2 0l0.6-0.6-7.4-7.4-0.6 0.6a1.4 1.4 0 0 0-0.6 1.4Z" fill="currentColor" fillOpacity="0.2" />
    <path d="M19.8 10.2l-6-6a1.4 1.4 0 0 0-2 0l-0.6 0.6 7.4 7.4 0.6-0.6a1.4 1.4 0 0 0 0.6-1.4Z" fill="currentColor" fillOpacity="0.2" />
    <line x1="3.4" y1="19.6" x2="4.9" y2="18.1" />
    <line x1="19.1" y1="5.9" x2="20.6" y2="4.4" />
  </svg>
);

/** Dual-pulley cable tower with handle attachment. */
export const CablePulleyIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <rect x="4" y="3.5" width="4" height="17" rx="1" fill="currentColor" fillOpacity="0.16" />
    <circle cx="13.5" cy="6.2" r="2.2" />
    <path d="M8 6.2h3.3" />
    <path d="M15.7 6.2L19.5 14" />
    <path d="M17.2 14h4.2l-2.1 4-2.1-4Z" fill="currentColor" fillOpacity="0.22" />
    <line x1="3" y1="20.5" x2="9" y2="20.5" />
    <line x1="5.2" y1="10" x2="6.8" y2="10" />
    <line x1="5.2" y1="13" x2="6.8" y2="13" />
    <line x1="5.2" y1="16" x2="6.8" y2="16" />
  </svg>
);

/** Selectorized gym press machine with seat, upright backpad, and pivot arm. */
export const GymMachineIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path d="M5 19.5h14" />
    <path d="M8 19.5V5.5a1.5 1.5 0 0 1 1.5-1.5h2" />
    <rect x="13" y="6.5" width="4.5" height="9" rx="1" fill="currentColor" fillOpacity="0.18" />
    <path d="M13 10h-2.5" />
    <path d="M13 13h-2.5" />
    <path d="M8 12.5H4.5v-3" />
    <path d="M8 15.5h3.5" strokeWidth={2.2} />
    <circle cx="8" cy="12.5" r="1.2" fill="currentColor" />
  </svg>
);

/** Smith machine vertical guided rail rack. */
export const SmithRackIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <line x1="6" y1="3.5" x2="6" y2="20.5" />
    <line x1="18" y1="3.5" x2="18" y2="20.5" />
    <line x1="4" y1="20.5" x2="20" y2="20.5" />
    <line x1="4.5" y1="4" x2="19.5" y2="4" />
    <line x1="2.5" y1="11" x2="21.5" y2="11" strokeWidth={2.2} />
    <rect x="3" y="8.3" width="2.1" height="5.4" rx="0.7" fill="currentColor" fillOpacity="0.25" />
    <rect x="18.9" y="8.3" width="2.1" height="5.4" rx="0.7" fill="currentColor" fillOpacity="0.25" />
    <circle cx="6" cy="11" r="1.2" fill="currentColor" />
    <circle cx="18" cy="11" r="1.2" fill="currentColor" />
  </svg>
);

/** Pull-up / bodyweight athletic frame icon. */
export const BodyweightFrameIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <circle cx="12" cy="5.5" r="2.2" fill="currentColor" fillOpacity="0.2" />
    <path d="M6 10.5l6-1.5 6 1.5" />
    <path d="M12 9v6.2" />
    <path d="M12 15.2l-3.6 5.3" />
    <path d="M12 15.2l3.6 5.3" />
    <path d="M6 10.5l-1.5 4" />
    <path d="M18 10.5l1.5 4" />
  </svg>
);

/** Split-program bento calendar/grid icon. */
export const SplitPlanIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <rect x="3.5" y="4" width="7.2" height="7.2" rx="1.8" fill="currentColor" fillOpacity="0.22" />
    <rect x="13.3" y="4" width="7.2" height="7.2" rx="1.8" />
    <rect x="3.5" y="13.3" width="7.2" height="6.7" rx="1.8" />
    <path d="M13.3 16.6h7.2M16.9 13v7.2" />
  </svg>
);

/** Kinetic energy / XP nucleus core icon. */
export const XpCoreIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <polygon
      points="12,2.5 20.2,7.2 20.2,16.8 12,21.5 3.8,16.8 3.8,7.2"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M13.2 6.8L8.4 12.6h3.5l-1.1 4.6 4.8-5.8h-3.5l1.1-4.6Z" fill="currentColor" stroke="none" />
  </svg>
);

/** Dynamic joint mobility & warm-up arc icon. */
export const MobilityArcIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path d="M12 3.5a8.5 8.5 0 1 1-7.4 4.3" />
    <path d="M4.2 3.8v4.2h4.2" />
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.25" />
    <path d="M12 15v2.5" />
  </svg>
);

/** AI / Smart Coach telemetry pulse hexagon icon. */
export const CoachTelemetryIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path
      d="M4.5 12h3l2-4.8 3.2 9.6 2.3-4.8h4.5"
      strokeWidth={2}
    />
    <circle cx="12" cy="12" r="9.2" strokeOpacity="0.35" strokeDasharray="3 3" />
  </svg>
);

/** Personal Record laurel medallion icon. */
export const PrMedallionIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <circle cx="12" cy="10" r="6" fill="currentColor" fillOpacity="0.18" />
    <path d="M12 6.8l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3 1-2.1Z" fill="currentColor" stroke="none" />
    <path d="M8.5 15.2L7 21l5-2.6 5 2.6-1.5-5.8" />
  </svg>
);

/** Weight plate stack calibration gauge icon. */
export const CalibrationPlatesIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <rect x="3" y="6.5" width="4" height="11" rx="1.4" fill="currentColor" fillOpacity="0.18" />
    <rect x="8" y="4.5" width="4" height="15" rx="1.4" fill="currentColor" fillOpacity="0.28" />
    <path d="M14.5 12H21" />
    <path d="M18 8.5L21.5 12 18 15.5" />
  </svg>
);

/** Muscle balance symmetry radar icon. */
export const BalanceRadarIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <polygon points="12,3 20,9.2 17,19.5 7,19.5 4,9.2" strokeOpacity="0.45" />
    <polygon
      points="12,6.5 17.2,10.5 15.2,16.8 8.8,16.8 6.8,10.5"
      fill="currentColor"
      fillOpacity="0.24"
    />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

/** Adjustable incline/flat gym bench icon. */
export const BenchPadIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path d="M3.5 14.5h17" strokeWidth={2.3} />
    <path d="M6.5 14.5v5M17.5 14.5v5" />
    <path d="M4.5 19.5h4M15.5 19.5h4" />
    <path d="M6 12l6.5-5" strokeWidth={2.2} />
    <path d="M9.8 10.6l0.9 3.9" />
  </svg>
);

/** Maps any Exercise equipment category to a bespoke domain SVG icon. */
export const EquipmentIcon: React.FC<{
  category: EquipmentCategory;
  isSmith?: boolean;
  className?: string;
}> = ({ category, isSmith, className = 'h-3.5 w-3.5' }) => {
  if (isSmith) return <SmithRackIcon className={className} />;
  switch (category) {
    case 'barbell':
      return <BarbellPlateIcon className={className} />;
    case 'dumbbell':
      return <HexDumbbellIcon className={className} />;
    case 'cable':
      return <CablePulleyIcon className={className} />;
    case 'machine':
      return <GymMachineIcon className={className} />;
    case 'bench':
      return <BenchPadIcon className={className} />;
    case 'bodyweight':
    default:
      return <BodyweightFrameIcon className={className} />;
  }
};

/** Precision stopwatch icon for rest timer & workout session tracking. */
export const StopwatchIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <circle cx="12" cy="13.5" r="7.5" fill="currentColor" fillOpacity="0.14" />
    <path d="M9.5 3h5M12 3v3" />
    <path d="M12 13.5l3.2-2.4" strokeWidth={2.1} />
    <path d="M18.2 7.2l1.4-1.4" />
  </svg>
);

/** Flame streak emblem with clean athletic cutout. */
export const StreakFlameIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path
      d="M12.6 2.8c.4 3-1.4 4.8-2.6 6.2-1.8 2-2.5 3.4-2.5 5.4a4.8 4.8 0 0 0 9.6 0c0-3.2-1.8-5.7-3.4-7.4-.2 1.7-.9 2.6-1.8 3 1.2-2.2 1.4-4.7.7-7.2Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <path
      d="M12.1 12.6c-.9.9-1.3 1.7-1.3 2.6a1.5 1.5 0 0 0 3 0c0-.9-.6-1.8-1.7-2.6Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

/** Shield + checkmark for safety, recovery, and offline reliability. */
export const SafetyShieldIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path
      d="M12 3l7.5 3.2v5.4c0 4.5-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.3-7.5-9.8V6.2L12 3Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M8.8 12.3l2.2 2.2 4.4-4.6" strokeWidth={2} />
  </svg>
);

/** Progress chart trendline icon. */
export const TrendPulseIcon: React.FC<IconProps> = ({ className, ...rest }) => (
  <svg {...baseProps(className)} {...rest}>
    <path d="M3.5 18.5h17" strokeOpacity="0.4" />
    <path d="M4.5 15l4.8-4.8 3.6 3.2L19 6.8" strokeWidth={2.1} />
    <path d="M14.8 6.8H19v4.2" />
    <circle cx="9.3" cy="10.2" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12.9" cy="13.4" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
