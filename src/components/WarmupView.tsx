import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Footprints,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { CoachTelemetryIcon, MobilityArcIcon, XpCoreIcon } from './icons/KinetixIcons';
import {
  CalibrationRecord,
  DayId,
  Language,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from '../types/workout';
import { EXERCISES_BY_ID, RECOVERY_EDUCATION } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';
import { evaluateProgression } from '../utils/coachingEngine';
import { formatWeightValue, generateDynamicWarmup } from '../utils/programEngine';

const ExerciseMotionDemo = lazy(() =>
  import('./ExerciseMotionDemo').then((m) => ({ default: m.ExerciseMotionDemo }))
);

interface WarmupViewProps {
  lang: Language;
  weightUnit: WeightUnit;
  program: WorkoutProgram;
  walksToGym: boolean;
  selectedDay: DayId;
  sessions: WorkoutSession[];
  calibrations: Record<string, CalibrationRecord>;
  onSelectDay: (dayId: DayId) => void;
  onStartWorkout: (dayId: DayId) => void;
  onWarmupCompleted?: () => void;
}

function roundToPlateStep(kg: number): number {
  return Math.max(0, Math.round(kg / 2.5) * 2.5);
}

export const WarmupView: React.FC<WarmupViewProps> = ({
  lang,
  weightUnit,
  program,
  walksToGym,
  selectedDay,
  sessions,
  calibrations,
  onSelectDay,
  onStartWorkout,
  onWarmupCompleted,
}) => {
  const [checkedByDay, setCheckedByDay] = useState<Record<string, string[]>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [showRecovery, setShowRecovery] = useState(false);
  const [claimedToday, setClaimedToday] = useState<Record<string, boolean>>({});

  const dayPlan = program.days.find((d) => d.id === selectedDay) ?? program.days[0];
  const dayKey = dayPlan?.id ?? 'default';

  const warmupItems = useMemo(
    () => generateDynamicWarmup(dayPlan, EXERCISES_BY_ID, walksToGym),
    [dayPlan, walksToGym]
  );

  const safeIndex = Math.min(activeIndex, Math.max(0, warmupItems.length - 1));
  const currentItem = warmupItems[safeIndex];
  const checkedIds = checkedByDay[dayKey] ?? [];
  const completedCount = warmupItems.filter((item) => checkedIds.includes(item.id)).length;
  const totalCount = warmupItems.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  // Reset active step & timer when day switches
  useEffect(() => {
    setActiveIndex(0);
    setTimerRunning(false);
    const first = warmupItems[0];
    setSecondsLeft(first?.recommendedSeconds ?? 45);
  }, [dayKey, warmupItems.length]);

  // Sync timer duration when switching steps
  useEffect(() => {
    if (!currentItem) return;
    setTimerRunning(false);
    setSecondsLeft(currentItem.recommendedSeconds);
  }, [currentItem?.id]);

  // Countdown tick with clean auto-completion
  useEffect(() => {
    if (!timerRunning || !currentItem) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setCheckedByDay((map) => {
            const cur = map[dayKey] ?? [];
            if (cur.includes(currentItem.id)) return map;
            return { ...map, [dayKey]: [...cur, currentItem.id] };
          });
          if (safeIndex < warmupItems.length - 1) {
            window.setTimeout(() => setActiveIndex((i) => Math.min(i + 1, warmupItems.length - 1)), 450);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, currentItem, dayKey, safeIndex, warmupItems.length]);

  // Award warm-up XP once per day when user completes all steps
  useEffect(() => {
    if (allDone && !claimedToday[dayKey]) {
      setClaimedToday((prev) => ({ ...prev, [dayKey]: true }));
      onWarmupCompleted?.();
    }
  }, [allDone, dayKey, claimedToday, onWarmupCompleted]);

  const toggleItem = (id: string) => {
    setCheckedByDay((prev) => {
      const current = prev[dayKey] ?? [];
      const exists = current.includes(id);
      return {
        ...prev,
        [dayKey]: exists ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  const handleMarkDoneAndNext = () => {
    if (!currentItem) return;
    setCheckedByDay((prev) => {
      const current = prev[dayKey] ?? [];
      if (current.includes(currentItem.id)) return prev;
      return { ...prev, [dayKey]: [...current, currentItem.id] };
    });
    setTimerRunning(false);
    if (safeIndex < warmupItems.length - 1) {
      setActiveIndex(safeIndex + 1);
    }
  };

  const resetDayChecks = () => {
    setCheckedByDay((prev) => ({ ...prev, [dayKey]: [] }));
    setActiveIndex(0);
    setTimerRunning(false);
    setSecondsLeft(warmupItems[0]?.recommendedSeconds ?? 45);
  };

  // Auto-calculate real 40% & 65% ramp-up loads for the day's opening compound exercise
  const rampCalc = useMemo(() => {
    if (!currentItem?.rampExerciseId) return null;
    const ex = EXERCISES_BY_ID[currentItem.rampExerciseId];
    if (!ex || ex.weightMode === 'bodyweight_only') return null;
    const prog = evaluateProgression(ex, sessions, calibrations[ex.id]);
    const targetKg = prog.recommendedWeightKg;
    if (!targetKg || targetKg <= 0) return { exercise: ex, targetKg: null, set1Kg: null, set2Kg: null };
    return {
      exercise: ex,
      targetKg,
      set1Kg: roundToPlateStep(targetKg * 0.4),
      set2Kg: roundToPlateStep(targetKg * 0.65),
    };
  }, [currentItem?.rampExerciseId, sessions, calibrations]);

  const phaseLabel = (phase: string) => {
    if (phase === 'general') return lang === 'fa' ? 'عمومی' : 'Pulse';
    if (phase === 'mobility') return lang === 'fa' ? 'تحرک مفصلی' : 'Mobility';
    if (phase === 'activation') return lang === 'fa' ? 'فعال‌سازی' : 'Activate';
    return lang === 'fa' ? 'ست آماده‌سازی' : 'Ramp-Up';
  };

  const totalStepSec = currentItem?.recommendedSeconds ?? 45;
  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - Math.max(0, Math.min(1, secondsLeft / totalStepSec)));
  const PrevIcon = lang === 'fa' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'fa' ? ChevronLeft : ChevronRight;
  const totalWarmupMins = Math.max(
    2,
    Math.round(warmupItems.reduce((sum, item) => sum + item.recommendedSeconds, 0) / 60)
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      {/* Calm Editorial Photo Banner */}
      <section className="relative h-[132px] overflow-hidden rounded-3xl border border-[#2DD4BF]/20 sm:h-[156px]">
        <img
          src="/images/hero-warmup.webp"
          alt=""
          className="kx-hero-photo absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="kx-hero-scrim absolute inset-0" />
        <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-6">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#2DD4BF]">
            <MobilityArcIcon className="h-3.5 w-3.5" />
            <span>{lang === 'fa' ? 'گرم‌کردن سه‌بعدی' : '3D Warm-Up'}</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                {dayPlan ? dayPlan.name[lang] : lang === 'fa' ? 'گرم‌کردن هوشمند' : 'Guided Warm-Up'}
              </h1>
              <p className="mt-0.5 text-xs text-[#B5BCC9]">
                {lang === 'fa'
                  ? `${fmtNum(totalCount, lang)} مرحله · حدود ${fmtNum(totalWarmupMins, lang)} دقیقه`
                  : `${totalCount} steps · ~${totalWarmupMins} min`}
                {walksToGym
                  ? lang === 'fa'
                    ? ' · بدون تردمیل'
                    : ' · Skip treadmill'
                  : ''}
              </p>
            </div>
            <span className="kx-badge-teal inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold">
              <Footprints className="h-3 w-3 shrink-0" />
              <span>{lang === 'fa' ? '+۲۵ امتیاز' : '+25 XP'}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Sleek Day Selector */}
      <div className="kx-no-scrollbar kx-fade-chips flex gap-1.5 overflow-x-auto pe-8 pb-1">
        {program.days.map((day, idx) => {
          const active = day.id === dayPlan?.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`min-h-[42px] shrink-0 rounded-full px-4 text-xs font-bold transition ${
                active
                  ? 'bg-[#C8F135] text-[#08090C]'
                  : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}: ` : `D${idx + 1}: `}
              {day.name[lang]}
            </button>
          );
        })}
      </div>

      {/* Main Guided Studio Grid (3D Stage + Timeline Deck) */}
      {currentItem && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Live 3D Mobility Stage & Countdown Cockpit */}
          <section className="space-y-4 lg:col-span-7">
            <Suspense
              fallback={
                <div className="kx-surface flex h-[300px] items-center justify-center rounded-3xl text-xs text-zinc-400">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#C8F135]/30 border-t-[#C8F135]" />
                </div>
              }
            >
              <ExerciseMotionDemo
                patternOverride={currentItem.motionPattern}
                primaryMusclesOverride={currentItem.primaryMuscles}
                secondaryMusclesOverride={currentItem.secondaryMuscles}
                badgeLabel={currentItem.phase === 'specific' ? (lang === 'fa' ? 'ست گرم‌کردن' : 'RAMP-UP 3D') : (lang === 'fa' ? 'تحرک ۳D' : 'MOBILITY 3D')}
                tempoOverride={currentItem.durationOrReps[lang]}
                lang={lang}
              />
            </Suspense>

            {/* Active Step Coaching Bar + Timer Ring */}
            <div className="kx-surface-warmup rounded-3xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold text-[#2DD4BF]">
                    <span className="font-num" dir="ltr">
                      {fmtNum(safeIndex + 1, lang)}/{fmtNum(totalCount, lang)}
                    </span>
                    <span>·</span>
                    <span>{phaseLabel(currentItem.phase)}</span>
                    <span>·</span>
                    <span>{currentItem.durationOrReps[lang]}</span>
                  </div>
                  <h2 className="text-lg font-extrabold text-white">{currentItem.title[lang]}</h2>
                  <p className="text-xs leading-relaxed text-zinc-300">{currentItem.detail[lang]}</p>
                </div>

                {/* Live Countdown Ring */}
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                  className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full transition active:scale-95"
                >
                  <svg width={64} height={64} className="-rotate-90">
                    <circle
                      cx={32}
                      cy={32}
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.09)"
                      strokeWidth={5}
                    />
                    <circle
                      cx={32}
                      cy={32}
                      r={ringRadius}
                      fill="none"
                      stroke="#2DD4BF"
                      strokeWidth={5}
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                      style={{ transition: 'stroke-dashoffset 0.35s linear' }}
                    />
                  </svg>
                  <span className="font-num absolute text-xs font-extrabold text-white">
                    {secondsLeft === 0 ? '✓' : `${fmtNum(secondsLeft, lang)}s`}
                  </span>
                </button>
              </div>

              {/* Calculated 40% & 65% Ramp-Up Loads Card */}
              {rampCalc && (
                <div className="kx-well p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C8F135]">
                    <CoachTelemetryIcon className="h-4 w-4" />
                    <span>
                      {lang === 'fa' ? 'وزنه پیشنهادی ست‌های آماده‌سازی' : 'Suggested Ramp-Up Loads'}
                    </span>
                  </div>
                  {rampCalc.set1Kg !== null && rampCalc.set2Kg !== null ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-[#0B0D12] px-3 py-2">
                        <div className="text-[10px] text-zinc-400">
                          {lang === 'fa' ? 'ست ۱ · ۴۰٪ × ۱۰ تکرار' : 'Set 1 · 40% × 10 reps'}
                        </div>
                        <div className="font-num mt-0.5 text-sm font-extrabold text-white">
                          {formatWeightValue(rampCalc.set1Kg, weightUnit, lang)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#0B0D12] px-3 py-2">
                        <div className="text-[10px] text-zinc-400">
                          {lang === 'fa' ? 'ست ۲ · ۶۵٪ × ۵ تکرار' : 'Set 2 · 65% × 5 reps'}
                        </div>
                        <div className="font-num mt-0.5 text-sm font-extrabold text-[#C8F135]">
                          {formatWeightValue(rampCalc.set2Kg, weightUnit, lang)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-zinc-400">
                      {lang === 'fa'
                        ? 'اولین ست کاری خود را ثبت کنید تا سیستم دفعه بعد وزنه‌های ۴۰٪ و ۶۵٪ را دقیق محاسبه کند.'
                        : 'Log or calibrate your working load once so future warm-ups auto-calculate exact 40% & 65% ramp sets.'}
                    </p>
                  )}
                </div>
              )}

              {/* Player Transport Controls */}
              <div className="grid grid-cols-[44px_1fr_1fr_44px] items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  disabled={safeIndex === 0}
                  aria-label={lang === 'fa' ? 'مرحله قبل' : 'Previous step'}
                  className="kx-btn-tonal flex h-11 w-11 items-center justify-center rounded-xl disabled:opacity-35"
                >
                  <PrevIcon className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="kx-btn-tonal inline-flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold"
                >
                  {timerRunning ? <Pause className="h-4 w-4 shrink-0" /> : <Play className="h-4 w-4 shrink-0 fill-current" />}
                  <span>
                    {timerRunning
                      ? lang === 'fa'
                        ? 'توقف'
                        : 'Pause'
                      : lang === 'fa'
                        ? 'شروع تایمر'
                        : 'Start'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleMarkDoneAndNext}
                  className="kx-btn-volt inline-flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs"
                >
                  {safeIndex < warmupItems.length - 1 ? (
                    <>
                      <SkipForward className="h-4 w-4 shrink-0" />
                      <span>{lang === 'fa' ? 'بعدی' : 'Done & Next'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 shrink-0 stroke-[3]" />
                      <span>{lang === 'fa' ? 'تکمیل' : 'Complete'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => Math.min(warmupItems.length - 1, i + 1))}
                  disabled={safeIndex >= warmupItems.length - 1}
                  aria-label={lang === 'fa' ? 'مرحله بعد' : 'Next step'}
                  className="kx-btn-tonal flex h-11 w-11 items-center justify-center rounded-xl disabled:opacity-35"
                >
                  <NextIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT: Guided Routine Stepper List + Launch Main Workout */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="kx-surface rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    {lang === 'fa' ? 'مراحل گرم‌کردن امروز' : 'Today’s Sequence'}
                  </h3>
                  <div className="text-[11px] text-zinc-400">
                    <span className="font-num font-bold text-[#2DD4BF]" dir="ltr">
                      {fmtNum(completedCount, lang)}/{fmtNum(totalCount, lang)}
                    </span>{' '}
                    {lang === 'fa' ? 'تکمیل شده' : 'completed'}
                  </div>
                </div>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={resetDayChecks}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:bg-white/[0.08]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{lang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
                  </button>
                )}
              </div>

              {/* Clean Progress Track */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="h-full rounded-full bg-[#2DD4BF]"
                  initial={false}
                  animate={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>

              {/* Hairline-separated Step Rows (NO box soup!) */}
              <div className="divide-y divide-white/[0.06]">
                {warmupItems.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  const checked = checkedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-start gap-3 py-3 first:pt-1 last:pb-1 transition ${
                        isActive ? 'opacity-100' : 'opacity-78 hover:opacity-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-label={item.title[lang]}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition ${
                          checked
                            ? 'bg-[#2DD4BF] text-[#08090C]'
                            : isActive
                              ? 'border border-[#C8F135] bg-[#C8F135]/10'
                              : 'border border-white/20 hover:border-white/40'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className="min-w-0 flex-1 text-start"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold ${
                              checked
                                ? 'text-[#2DD4BF] line-through'
                                : isActive
                                  ? 'text-[#C8F135]'
                                  : 'text-white'
                            }`}
                          >
                            {item.title[lang]}
                          </span>
                          <span className="text-[10px] font-semibold text-zinc-500">
                            {phaseLabel(item.phase)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-zinc-400">
                          {item.durationOrReps[lang]}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {allDone && (
                <div className="flex items-center gap-2 rounded-2xl bg-[#2DD4BF]/12 px-3.5 py-2.5 text-xs font-bold text-[#2DD4BF]">
                  <XpCoreIcon className="h-4 w-4 shrink-0" />
                  <span>
                    {lang === 'fa'
                      ? 'عالی! مفاصل آماده‌اند (+۲۵ امتیاز تجربه ثبت شد)'
                      : 'Primed and ready! (+25 XP earned)'}
                  </span>
                </div>
              )}

              {dayPlan && dayPlan.exercises.length > 0 && (
                <button
                  type="button"
                  onClick={() => onStartWorkout(dayPlan.id)}
                  className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl text-sm transition ${
                    allDone ? 'kx-btn-volt' : 'kx-btn-tonal font-bold hover:text-[#C8F135]'
                  }`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {allDone
                      ? lang === 'fa'
                        ? 'شروع تمرین اصلی!'
                        : 'Launch Main Workout!'
                      : lang === 'fa'
                        ? 'رد شدن و شروع تمرین'
                        : 'Skip to Main Workout'}
                  </span>
                </button>
              )}
            </div>

            {/* Collapsible Recovery Reference */}
            <section className="kx-surface rounded-2xl">
              <button
                type="button"
                onClick={() => setShowRecovery((v) => !v)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start"
              >
                <span className="inline-flex items-center gap-2 text-xs font-bold text-zinc-200">
                  <HeartPulse className="h-4 w-4 text-[#2DD4BF]" />
                  <span>{lang === 'fa' ? 'اصول ریکاوری و ایمنی' : 'Recovery & Safety Guide'}</span>
                </span>
                {showRecovery ? (
                  <ChevronUp className="h-4 w-4 text-zinc-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-zinc-500" />
                )}
              </button>

              {showRecovery && (
                <div className="divide-y divide-white/[0.06] border-t border-white/[0.06] px-4 pb-3">
                  {RECOVERY_EDUCATION.map((topic) => (
                    <div key={topic.id} className="space-y-1.5 py-3">
                      <h4 className="text-xs font-bold text-white">{topic.title[lang]}</h4>
                      <p className="text-[11px] leading-relaxed text-zinc-400">
                        {topic.summary[lang]}
                      </p>
                      <ul className="list-disc space-y-1 ps-4 text-[11px] text-zinc-300">
                        {topic.bullets.map((b, i) => (
                          <li key={i}>{b[lang]}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      )}
    </div>
  );
};
