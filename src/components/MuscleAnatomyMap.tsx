// Interactive front and back muscle activation SVG map.
import React, { useMemo } from 'react';
import { Language, MuscleId } from '../types/workout';
import { VolumeBand } from '../utils/programEngine';
import { MUSCLE_LABELS } from '../data/workoutPlan';

interface MuscleAnatomyMapProps {
  primaryMuscles?: MuscleId[];
  secondaryMuscles?: MuscleId[];
  lang: Language;
  compact?: boolean;
  mode?: 'activation' | 'heatmap';
  heatBands?: Partial<Record<MuscleId, VolumeBand>>;
}

function getBandColor(band?: VolumeBand): { fill: string; opacity: number } {
  switch (band) {
    case 'excessive':
      return { fill: '#F87171', opacity: 0.94 };
    case 'high':
      return { fill: '#F59E0B', opacity: 0.9 };
    case 'optimal':
      return { fill: '#C8F135', opacity: 0.92 };
    case 'low':
      return { fill: '#38BDF8', opacity: 0.72 };
    default:
      return { fill: '#262B36', opacity: 0.5 };
  }
}

export const MuscleAnatomyMap: React.FC<MuscleAnatomyMapProps> = React.memo(({
  primaryMuscles = [],
  secondaryMuscles = [],
  lang,
  compact = false,
  mode = 'activation',
  heatBands = {},
}) => {
  const isHeatmap = mode === 'heatmap';
  const primarySet = useMemo(() => new Set(primaryMuscles), [primaryMuscles]);
  const secondarySet = useMemo(() => new Set(secondaryMuscles), [secondaryMuscles]);

  const getMuscleFill = (id: MuscleId) => {
    if (isHeatmap) return getBandColor(heatBands[id]).fill;
    if (primarySet.has(id)) return '#C8F135';
    if (secondarySet.has(id)) return '#F59E0B';
    return '#262B36';
  };

  const getMuscleOpacity = (id: MuscleId) => {
    if (isHeatmap) return getBandColor(heatBands[id]).opacity;
    if (primarySet.has(id)) return 0.95;
    if (secondarySet.has(id)) return 0.72;
    return 0.55;
  };

  const chestFill = isHeatmap
    ? getMuscleFill('chest')
    : primarySet.has('chest') || primarySet.has('upper_chest')
      ? '#C8F135'
      : secondarySet.has('chest') || secondarySet.has('upper_chest')
        ? '#F59E0B'
        : '#262B36';

  const upperChestFill = isHeatmap
    ? heatBands.upper_chest && heatBands.upper_chest !== 'none'
      ? getMuscleFill('upper_chest')
      : chestFill
    : primarySet.has('upper_chest')
      ? '#C8F135'
      : secondarySet.has('upper_chest')
        ? '#F59E0B'
        : chestFill;

  const frontDeltFill = isHeatmap
    ? getBandColor(
        heatBands.front_delts && heatBands.front_delts !== 'none'
          ? heatBands.front_delts
          : heatBands.side_delts
      ).fill
    : primarySet.has('front_delts') || primarySet.has('side_delts')
      ? '#C8F135'
      : secondarySet.has('front_delts') || secondarySet.has('side_delts')
        ? '#F59E0B'
        : '#262B36';

  const rearDeltFill = isHeatmap
    ? getBandColor(
        heatBands.rear_delts && heatBands.rear_delts !== 'none'
          ? heatBands.rear_delts
          : heatBands.side_delts
      ).fill
    : primarySet.has('rear_delts') || primarySet.has('side_delts')
      ? '#C8F135'
      : secondarySet.has('rear_delts') || secondarySet.has('side_delts')
        ? '#F59E0B'
        : '#262B36';

  const bicepsFill = isHeatmap
    ? getBandColor(
        heatBands.biceps && heatBands.biceps !== 'none' ? heatBands.biceps : heatBands.brachialis
      ).fill
    : primarySet.has('biceps') || primarySet.has('brachialis')
      ? '#C8F135'
      : secondarySet.has('biceps') || secondarySet.has('brachialis')
        ? '#F59E0B'
        : '#262B36';

  return (
    <div className="flex flex-col gap-4">
      {isHeatmap ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-400" />
              {lang === 'fa' ? 'کم' : 'Low'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#C8F135]" />
              {lang === 'fa' ? 'ایده‌آل' : 'Optimal'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" />
              {lang === 'fa' ? 'زیاد' : 'High'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-red-400" />
              {lang === 'fa' ? 'بیش از حد' : 'Over'}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#C8F135]" />
              {lang === 'fa' ? 'عضله اصلی' : 'Primary'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
              {lang === 'fa' ? 'عضله کمکی' : 'Secondary'}
            </span>
          </div>
          <span className="text-[11px] text-zinc-500">
            {lang === 'fa' ? 'نمای جلو و پشت' : 'Anterior & Posterior'}
          </span>
        </div>
      )}

      <div
        className={`grid grid-cols-2 gap-3 rounded-xl border border-white/8 bg-[#0E1015] ${
          compact ? 'p-3' : 'p-4'
        }`}
      >
        {/* ANTERIOR (FRONT) */}
        <div className="flex flex-col items-center">
          <span className="mb-1.5 text-[11px] font-medium text-zinc-500">
            {lang === 'fa' ? 'نمای روبه‌رو' : 'Front'}
          </span>
          <svg
            viewBox="0 0 140 245"
            className={compact ? 'h-44 w-auto' : 'h-56 w-auto'}
            role="img"
            aria-label={lang === 'fa' ? 'نقشه عضلات نمای روبه‌رو' : 'Anterior muscle anatomy map'}
          >
            {/* Base body silhouette */}
            <circle cx="70" cy="22" r="13" fill="#1C2029" stroke="#363C4A" strokeWidth="1.2" />
            <rect x="64" y="34" width="12" height="8" rx="3" fill="#1C2029" />
            {/* Torso outline */}
            <path
              d="M46 44 L94 44 L90 116 L50 116 Z"
              fill="#171A22"
              stroke="#2C313E"
              strokeWidth="1"
            />

            {/* Traps (Front collar) */}
            <path
              d="M52 44 L64 38 L76 38 L88 44 L78 48 L62 48 Z"
              fill={getMuscleFill('traps')}
              opacity={getMuscleOpacity('traps')}
            />

            {/* Upper Chest */}
            <path
              d="M49 51 Q60 47 69 52 L69 58 L50 58 Z M91 51 Q80 47 71 52 L71 58 L90 58 Z"
              fill={upperChestFill}
              opacity={
                isHeatmap
                  ? heatBands.upper_chest && heatBands.upper_chest !== 'none'
                    ? getMuscleOpacity('upper_chest')
                    : getMuscleOpacity('chest')
                  : primarySet.has('upper_chest') || primarySet.has('chest')
                    ? 0.95
                    : 0.6
              }
            />

            {/* Chest (Pecs) */}
            <path
              d="M50 58 L69 58 L69 73 Q58 75 51 69 Z M90 58 L71 58 L71 73 Q82 75 89 69 Z"
              fill={chestFill}
              opacity={
                isHeatmap
                  ? getMuscleOpacity('chest')
                  : primarySet.has('chest') || primarySet.has('upper_chest')
                    ? 0.95
                    : secondarySet.has('chest')
                      ? 0.72
                      : 0.55
              }
            />

            {/* Front / Side Delts */}
            <ellipse
              cx="42"
              cy="55"
              rx="8.5"
              ry="11"
              fill={frontDeltFill}
              opacity={primarySet.has('front_delts') || primarySet.has('side_delts') ? 0.95 : 0.65}
            />
            <ellipse
              cx="98"
              cy="55"
              rx="8.5"
              ry="11"
              fill={frontDeltFill}
              opacity={primarySet.has('front_delts') || primarySet.has('side_delts') ? 0.95 : 0.65}
            />

            {/* Biceps */}
            <rect
              x="34"
              y="66"
              width="11"
              height="26"
              rx="5.5"
              fill={bicepsFill}
              opacity={primarySet.has('biceps') || primarySet.has('brachialis') ? 0.95 : 0.65}
            />
            <rect
              x="95"
              y="66"
              width="11"
              height="26"
              rx="5.5"
              fill={bicepsFill}
              opacity={primarySet.has('biceps') || primarySet.has('brachialis') ? 0.95 : 0.65}
            />

            {/* Forearms */}
            <rect
              x="31"
              y="94"
              width="10"
              height="29"
              rx="4.5"
              fill={getMuscleFill('forearms')}
              opacity={getMuscleOpacity('forearms')}
            />
            <rect
              x="99"
              y="94"
              width="10"
              height="29"
              rx="4.5"
              fill={getMuscleFill('forearms')}
              opacity={getMuscleOpacity('forearms')}
            />

            {/* Abs (6-pack segments) */}
            <g fill={getMuscleFill('abs')} opacity={getMuscleOpacity('abs')}>
              <rect x="59" y="76" width="9.5" height="9" rx="2.5" />
              <rect x="71.5" y="76" width="9.5" height="9" rx="2.5" />
              <rect x="59" y="87" width="9.5" height="9" rx="2.5" />
              <rect x="71.5" y="87" width="9.5" height="9" rx="2.5" />
              <rect x="60" y="98" width="8.5" height="12" rx="2.5" />
              <rect x="71.5" y="98" width="8.5" height="12" rx="2.5" />
            </g>

            {/* Hip Flexors */}
            <path
              d="M50 112 L62 122 L53 128 L47 118 Z M90 112 L78 122 L87 128 L93 118 Z"
              fill={getMuscleFill('hip_flexors')}
              opacity={getMuscleOpacity('hip_flexors')}
            />

            {/* Quads */}
            <path
              d="M49 124 Q58 120 67 126 L65 174 Q57 177 51 172 Z"
              fill={getMuscleFill('quads')}
              opacity={getMuscleOpacity('quads')}
            />
            <path
              d="M91 124 Q82 120 73 126 L75 174 Q83 177 89 172 Z"
              fill={getMuscleFill('quads')}
              opacity={getMuscleOpacity('quads')}
            />

            {/* Knees */}
            <circle cx="58" cy="180" r="6" fill="#1C2029" />
            <circle cx="82" cy="180" r="6" fill="#1C2029" />

            {/* Lower legs / front calves */}
            <rect
              x="53"
              y="188"
              width="10"
              height="40"
              rx="4.5"
              fill={getMuscleFill('calves')}
              opacity={primarySet.has('calves') ? 0.85 : 0.45}
            />
            <rect
              x="77"
              y="188"
              width="10"
              height="40"
              rx="4.5"
              fill={getMuscleFill('calves')}
              opacity={primarySet.has('calves') ? 0.85 : 0.45}
            />
            <ellipse cx="57" cy="233" rx="7" ry="4" fill="#1C2029" />
            <ellipse cx="83" cy="233" rx="7" ry="4" fill="#1C2029" />
          </svg>
        </div>

        {/* POSTERIOR (BACK) */}
        <div className="flex flex-col items-center">
          <span className="mb-1.5 text-[11px] font-medium text-zinc-500">
            {lang === 'fa' ? 'نمای پشت' : 'Back'}
          </span>
          <svg
            viewBox="0 0 140 245"
            className={compact ? 'h-44 w-auto' : 'h-56 w-auto'}
            role="img"
            aria-label={lang === 'fa' ? 'نقشه عضلات نمای پشت' : 'Posterior muscle anatomy map'}
          >
            {/* Head & Neck */}
            <circle cx="70" cy="22" r="13" fill="#1C2029" stroke="#363C4A" strokeWidth="1.2" />
            <rect x="64" y="34" width="12" height="8" rx="3" fill="#1C2029" />
            {/* Torso base */}
            <path
              d="M46 44 L94 44 L90 116 L50 116 Z"
              fill="#171A22"
              stroke="#2C313E"
              strokeWidth="1"
            />

            {/* Traps */}
            <path
              d="M52 46 L70 36 L88 46 L77 68 L70 76 L63 68 Z"
              fill={getMuscleFill('traps')}
              opacity={getMuscleOpacity('traps')}
            />

            {/* Mid-Back (Rhomboids / Mid-Traps) */}
            <path
              d="M55 58 L70 54 L85 58 L81 82 L70 86 L59 82 Z"
              fill={getMuscleFill('mid_back')}
              opacity={getMuscleOpacity('mid_back')}
            />

            {/* Rear Delts */}
            <ellipse
              cx="42"
              cy="55"
              rx="8.5"
              ry="11"
              fill={rearDeltFill}
              opacity={primarySet.has('rear_delts') ? 0.95 : 0.65}
            />
            <ellipse
              cx="98"
              cy="55"
              rx="8.5"
              ry="11"
              fill={rearDeltFill}
              opacity={primarySet.has('rear_delts') ? 0.95 : 0.65}
            />

            {/* Lats */}
            <path
              d="M48 64 L58 68 L61 98 L51 94 Z"
              fill={getMuscleFill('lats')}
              opacity={getMuscleOpacity('lats')}
            />
            <path
              d="M92 64 L82 68 L79 98 L89 94 Z"
              fill={getMuscleFill('lats')}
              opacity={getMuscleOpacity('lats')}
            />

            {/* Lower Back (Erectors) */}
            <rect
              x="60"
              y="88"
              width="8.5"
              height="24"
              rx="3.5"
              fill={getMuscleFill('lower_back')}
              opacity={getMuscleOpacity('lower_back')}
            />
            <rect
              x="71.5"
              y="88"
              width="8.5"
              height="24"
              rx="3.5"
              fill={getMuscleFill('lower_back')}
              opacity={getMuscleOpacity('lower_back')}
            />

            {/* Triceps */}
            <rect
              x="34"
              y="66"
              width="11"
              height="27"
              rx="5.5"
              fill={getMuscleFill('triceps')}
              opacity={getMuscleOpacity('triceps')}
            />
            <rect
              x="95"
              y="66"
              width="11"
              height="27"
              rx="5.5"
              fill={getMuscleFill('triceps')}
              opacity={getMuscleOpacity('triceps')}
            />

            {/* Forearms (Back) */}
            <rect
              x="31"
              y="95"
              width="10"
              height="28"
              rx="4.5"
              fill={getMuscleFill('forearms')}
              opacity={getMuscleOpacity('forearms')}
            />
            <rect
              x="99"
              y="95"
              width="10"
              height="28"
              rx="4.5"
              fill={getMuscleFill('forearms')}
              opacity={getMuscleOpacity('forearms')}
            />

            {/* Glutes */}
            <ellipse
              cx="59"
              cy="126"
              rx="11"
              ry="13"
              fill={getMuscleFill('glutes')}
              opacity={getMuscleOpacity('glutes')}
            />
            <ellipse
              cx="81"
              cy="126"
              rx="11"
              ry="13"
              fill={getMuscleFill('glutes')}
              opacity={getMuscleOpacity('glutes')}
            />

            {/* Hamstrings */}
            <rect
              x="51"
              y="140"
              width="15"
              height="36"
              rx="7"
              fill={getMuscleFill('hamstrings')}
              opacity={getMuscleOpacity('hamstrings')}
            />
            <rect
              x="74"
              y="140"
              width="15"
              height="36"
              rx="7"
              fill={getMuscleFill('hamstrings')}
              opacity={getMuscleOpacity('hamstrings')}
            />

            {/* Calves */}
            <ellipse
              cx="58"
              cy="202"
              rx="7.5"
              ry="18"
              fill={getMuscleFill('calves')}
              opacity={getMuscleOpacity('calves')}
            />
            <ellipse
              cx="82"
              cy="202"
              rx="7.5"
              ry="18"
              fill={getMuscleFill('calves')}
              opacity={getMuscleOpacity('calves')}
            />
            <ellipse cx="57" cy="233" rx="6" ry="4" fill="#1C2029" />
            <ellipse cx="83" cy="233" rx="6" ry="4" fill="#1C2029" />
          </svg>
        </div>
      </div>

      {/* Clean unboxed typographic muscle breakdown (activation mode only) */}
      {!isHeatmap && (
        <div className="space-y-1.5 text-xs">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-semibold text-[#C8F135]">
              {lang === 'fa' ? 'اصلی:' : 'Primary:'}
            </span>
            <span className="text-zinc-200">
              {primaryMuscles.map((m) => MUSCLE_LABELS[m][lang]).join(' · ')}
            </span>
          </div>
          {secondaryMuscles.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-semibold text-amber-400">
                {lang === 'fa' ? 'کمکی:' : 'Secondary:'}
              </span>
              <span className="text-zinc-400">
                {secondaryMuscles.map((m) => MUSCLE_LABELS[m][lang]).join(' · ')}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
