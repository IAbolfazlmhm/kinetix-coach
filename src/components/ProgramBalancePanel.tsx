import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { BalanceRadarIcon } from './icons/KinetixIcons';
import { Exercise, Language, MuscleId, WorkoutProgram } from '../types/workout';
import { MUSCLE_LABELS } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';
import { analyzeProgramBalance, VolumeBand } from '../utils/programEngine';
import { MuscleAnatomyMap } from './MuscleAnatomyMap';

interface ProgramBalancePanelProps {
  program: WorkoutProgram;
  exercisesById: Record<string, Exercise>;
  lang: Language;
  compact?: boolean;
}

const DISPLAY_ORDER: MuscleId[] = [
  'chest',
  'lats',
  'mid_back',
  'front_delts',
  'side_delts',
  'rear_delts',
  'quads',
  'hamstrings',
  'glutes',
  'biceps',
  'triceps',
  'calves',
  'abs',
];

function getBandBadgeCls(band: VolumeBand): string {
  switch (band) {
    case 'excessive':
      return 'bg-red-500/15 text-red-300';
    case 'high':
      return 'bg-amber-500/15 text-amber-300';
    case 'optimal':
      return 'bg-[#C8F135]/15 text-[#C8F135]';
    case 'low':
      return 'bg-sky-500/15 text-sky-300';
    default:
      return 'bg-white/5 text-zinc-500';
  }
}

export const ProgramBalancePanel: React.FC<ProgramBalancePanelProps> = ({
  program,
  exercisesById,
  lang,
  compact = false,
}) => {
  const analysis = useMemo(
    () => analyzeProgramBalance(program, exercisesById),
    [program, exercisesById]
  );

  const heatBands = useMemo(() => {
    const out: Partial<Record<MuscleId, VolumeBand>> = {};
    (Object.keys(analysis.muscleStats) as MuscleId[]).forEach((m) => {
      out[m] = analysis.muscleStats[m].band;
    });
    return out;
  }, [analysis]);

  const totalPushPull = Math.max(1, analysis.pushSets + analysis.pullSets);
  const totalUpperLower = Math.max(1, analysis.upperSets + analysis.lowerSets);
  const scoreColor =
    analysis.balanceScore >= 80
      ? 'text-[#C8F135]'
      : analysis.balanceScore >= 55
        ? 'text-amber-300'
        : 'text-zinc-300';

  return (
    <section className="kx-surface space-y-4 rounded-3xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BalanceRadarIcon className="h-4 w-4 text-[#C8F135]" />
            <h3 className="text-sm font-extrabold text-white">
              {lang === 'fa' ? 'تحلیل هوشمند تعادل عضلانی' : 'Live Program Balance Audit'}
            </h3>
          </div>
          <p className="mt-0.5 text-[11px] text-[#98A0AE]">
            {lang === 'fa'
              ? `${fmtNum(analysis.totalWeeklySets, lang)} ست کاری هفتگی در ${fmtNum(program.days.length, lang)} روز`
              : `${analysis.totalWeeklySets} weekly working sets across ${program.days.length} days`}
          </p>
        </div>
        <div className="kx-well flex items-baseline gap-1 px-3 py-1.5" dir="ltr">
          <span className={`font-num text-xl font-black ${scoreColor}`}>
            {fmtNum(analysis.balanceScore, lang)}
          </span>
          <span className="font-num text-[10px] font-semibold text-[#616878]">
            /{fmtNum(100, lang)}
          </span>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${compact ? '' : 'lg:grid-cols-12'}`}>
        {/* Heatmap Silhouette */}
        <div className={compact ? '' : 'lg:col-span-5'}>
          <MuscleAnatomyMap mode="heatmap" heatBands={heatBands} lang={lang} compact />
        </div>

        {/* Ratio Bars + Muscle Set Table */}
        <div className={`space-y-4 ${compact ? '' : 'lg:col-span-7'}`}>
          {/* Push / Pull and Upper / Lower Balance Bars */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="kx-well p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-zinc-200">
                  {lang === 'fa' ? 'فشار / کشش' : 'Push / Pull'}
                </span>
                <span className="font-num text-[#98A0AE]" dir="ltr">
                  {fmtNum(analysis.pushSets, lang)} : {fmtNum(analysis.pullSets, lang)}
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.08]" dir="ltr">
                <div
                  className="bg-[#C8F135] transition-all"
                  style={{ width: `${(analysis.pushSets / totalPushPull) * 100}%` }}
                />
                <div
                  className="bg-[#2DD4BF] transition-all"
                  style={{ width: `${(analysis.pullSets / totalPushPull) * 100}%` }}
                />
              </div>
            </div>

            <div className="kx-well p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-zinc-200">
                  {lang === 'fa' ? 'بالاتنه / پایین‌تنه' : 'Upper / Lower'}
                </span>
                <span className="font-num text-[#98A0AE]" dir="ltr">
                  {fmtNum(analysis.upperSets, lang)} : {fmtNum(analysis.lowerSets, lang)}
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.08]" dir="ltr">
                <div
                  className="bg-[#F59E0B] transition-all"
                  style={{ width: `${(analysis.upperSets / totalUpperLower) * 100}%` }}
                />
                <div
                  className="bg-[#2DD4BF] transition-all"
                  style={{ width: `${(analysis.lowerSets / totalUpperLower) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Per-Muscle Weekly Effective Sets */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {DISPLAY_ORDER.map((m) => {
              const stat = analysis.muscleStats[m];
              return (
                <div
                  key={m}
                  className="kx-well flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5"
                >
                  <span className="truncate text-[11px] text-zinc-300">
                    {MUSCLE_LABELS[m][lang].split(' (')[0]}
                  </span>
                  <span
                    className={`font-num shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${getBandBadgeCls(
                      stat.band
                    )}`}
                  >
                    {fmtNum(stat.effectiveSets, lang)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dynamic Coach Insights */}
      <div className="divide-y divide-white/[0.055] border-t border-white/[0.06] pt-2">
        {analysis.insights.slice(0, 3).map((ins) => (
          <div key={ins.id} className="flex items-start gap-2.5 py-2.5">
            {ins.severity === 'caution' ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            ) : ins.severity === 'positive' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F135]" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">{ins.title[lang]}</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#98A0AE]">
                {ins.message[lang]}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
