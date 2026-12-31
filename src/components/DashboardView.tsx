import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Award,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Info,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CoachTelemetryIcon,
  MobilityArcIcon,
  PrMedallionIcon,
  StreakFlameIcon,
  XpCoreIcon,
} from './icons/KinetixIcons';
import {
  ActiveWorkoutDraft,
  CalibrationRecord,
  DayId,
  Language,
  RestSettings,
  UserProfile,
  WeekStartDay,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, fmtPercent, t, toFaDigits } from '../data/i18n';
import {
  calculateSessionMetrics,
  calculateWeeklyStats,
  estimateDayDurationMinutes,
  generateSmartInsights,
  getLocalDateISO,
} from '../utils/coachingEngine';
import {
  analyzeProgramBalance,
  formatWeightValue,
  resolveDayExercises,
  summarizeDaySubtitle,
} from '../utils/programEngine';
import { computeMotivationSnapshot } from '../utils/motivationEngine';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardViewProps {
  lang: Language;
  weightUnit: WeightUnit;
  weekStartDay: WeekStartDay;
  program: WorkoutProgram;
  profile: UserProfile;
  restSettings: RestSettings;
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  calibrations: Record<string, CalibrationRecord>;
  completedWarmupsCount: number;
  warmupHistoryDates: string[];
  onStartWorkout: (dayId: DayId) => void;
  onResumeDraft: () => void;
  onOpenPlanDay: (dayId: DayId) => void;
  onOpenBuilder: () => void;
  onOpenWarmup: (dayId: DayId) => void;
  onOpenExercise: (exerciseId: string) => void;
  onOpenProgress: () => void;
  onQuickLogCompletedDay: (dayId: DayId, dateISO: string, durationMinutes?: number) => void;
}

const WeeklyProgressRing: React.FC<{
  completed: number;
  goal: number;
  rate: number;
  lang: Language;
}> = ({ completed, goal, rate, lang }) => {
  const size = 86;
  const stroke = 6.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(1, rate / 100));

  return (
    <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.075)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#C8F135"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <span className="font-num text-base font-extrabold text-white leading-none" dir="ltr">
          {fmtNum(completed, lang)}/{fmtNum(goal, lang)}
        </span>
        <span className="font-num text-[10px] font-semibold text-[#C8F135]">
          {fmtPercent(rate, lang)}
        </span>
      </div>
    </div>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  weightUnit,
  weekStartDay,
  program,
  profile,
  restSettings,
  sessions,
  activeDraft,
  calibrations,
  completedWarmupsCount,
  warmupHistoryDates,
  onStartWorkout,
  onResumeDraft,
  onOpenPlanDay,
  onOpenBuilder,
  onOpenWarmup,
  onOpenExercise,
  onOpenProgress,
  onQuickLogCompletedDay,
}) => {
  const [quickLogDayId, setQuickLogDayId] = useState<DayId | null>(null);
  const [quickLogDate, setQuickLogDate] = useState<string>(() => getLocalDateISO());
  const [quickLogDuration, setQuickLogDuration] = useState<string>('60');
  const [showAllInsights, setShowAllInsights] = useState(false);

  const orderedDayIds = useMemo(() => program.days.map((d) => d.id), [program.days]);
  const weekly = useMemo(
    () =>
      calculateWeeklyStats(sessions, new Date(), {
        orderedDayIds,
        daysPerWeekGoal: program.daysPerWeekGoal,
        weekStartDay,
      }),
    [sessions, orderedDayIds, program.daysPerWeekGoal, weekStartDay]
  );

  const planAnalysis = useMemo(
    () => analyzeProgramBalance(program, EXERCISES_BY_ID),
    [program]
  );

  const motivation = useMemo(
    () =>
      computeMotivationSnapshot({
        sessions,
        exercisesById: EXERCISES_BY_ID,
        program,
        balanceScore: planAnalysis.balanceScore,
        weekStreak: weekly.weekStreak,
        weeklyCompletedCount: weekly.completedCount,
        weeklyGoal: weekly.daysPerWeekGoal,
        completedWarmupsCount,
        warmupHistoryDates,
      }),
    [
      sessions,
      program,
      planAnalysis.balanceScore,
      weekly.weekStreak,
      weekly.completedCount,
      weekly.daysPerWeekGoal,
      completedWarmupsCount,
      warmupHistoryDates,
    ]
  );

  const insights = useMemo(
    () =>
      generateSmartInsights(
        sessions,
        ALL_EXERCISES,
        calibrations,
        profile,
        planAnalysis.insights
      ),
    [sessions, calibrations, profile, planAnalysis.insights]
  );

  const visibleInsights = showAllInsights ? insights : insights.slice(0, 1);
  const nextPlan = program.days.find((d) => d.id === weekly.nextPlannedDay) ?? program.days[0];
  const nextPlanIndex = program.days.findIndex((d) => d.id === nextPlan?.id);
  const nextPlanExercises = useMemo(
    () => resolveDayExercises(nextPlan, EXERCISES_BY_ID),
    [nextPlan]
  );
  const nextPlanEstimatedMinutes = estimateDayDurationMinutes(nextPlanExercises, restSettings);
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  const quickLogDay = quickLogDayId ? program.days.find((d) => d.id === quickLogDayId) : null;

  const openQuickLogModal = (dayId: DayId) => {
    const day = program.days.find((d) => d.id === dayId);
    const est = estimateDayDurationMinutes(resolveDayExercises(day, EXERCISES_BY_ID), restSettings);
    setQuickLogDate(getLocalDateISO());
    setQuickLogDuration(String(est || 45));
    setQuickLogDayId(dayId);
  };

  const recentPrs = useMemo(() => {
    const sortedAsc = [...sessions].sort(
      (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );
    const items: {
      sessionDate: string;
      exerciseId: string;
      type: 'max_weight' | 'max_reps' | 'best_volume';
      value: number;
    }[] = [];

    sortedAsc.forEach((sess, idx) => {
      const prior = sortedAsc.slice(0, idx);
      const dayMatch = program.days.find((d) => d.id === sess.dayId);
      const summary = calculateSessionMetrics(
        sess,
        prior,
        EXERCISES_BY_ID,
        dayMatch ? dayMatch.exercises.length : sess.exercises.length
      );
      summary.personalRecords.forEach((pr) => {
        items.push({
          sessionDate: sess.dateISO,
          exerciseId: pr.exerciseId,
          type: pr.type,
          value: pr.value,
        });
      });
    });

    return items.slice(-4).reverse();
  }, [sessions, program.days]);

  const handleConfirmQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickLogDayId || !quickLogDate) return;
    const mins = Math.max(1, Math.min(360, parseInt(quickLogDuration, 10) || 60));
    onQuickLogCompletedDay(quickLogDayId, quickLogDate, mins);
    setQuickLogDayId(null);
  };

  const draftDayTitle = activeDraft
    ? program.days.find((d) => d.id === activeDraft.dayId)?.name[lang] ??
      activeDraft.dayNameSnapshot?.[lang] ??
      (lang === 'fa' ? 'تمرین فعال' : 'Active Session')
    : '';

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      {/* Unfinished Workout Resume Strip */}
      {activeDraft && (
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-[#C8F135]/30 bg-[#C8F135]/10 px-4 py-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#C8F135]">
              {lang === 'fa' ? 'جلسه ناتمام ذخیره شده' : 'Session in Progress'}
            </div>
            <p className="truncate text-sm font-bold text-white">{draftDayTitle}</p>
          </div>
          <button
            type="button"
            onClick={onResumeDraft}
            className="kx-btn-volt inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{t(UI_TEXT.common.resumeWorkout, lang)}</span>
          </button>
        </section>
      )}

      {/* Primary Hero Cockpit — Obsidian Studio Focal Point */}
      <section className="kx-surface-hero rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#98A0AE]">
              <span className="font-bold text-[#C8F135]">
                {profile.name
                  ? lang === 'fa'
                    ? `سلام ${profile.name}`
                    : `Welcome back, ${profile.name}`
                  : program.name[lang]}
              </span>
              <span className="text-[#616878]">·</span>
              <span>
                {lang === 'fa' ? `هفته ${fmtNum(weekly.currentTrainingWeek, lang)}` : `Week ${weekly.currentTrainingWeek}`}
              </span>
              {nextPlan && (
                <>
                  <span className="text-[#616878]">·</span>
                  <span className="text-[#F4F5F7]">
                    {lang === 'fa' ? (
                      <span className="font-num" dir="rtl">
                        حدود {fmtNum(nextPlanEstimatedMinutes, lang)}
                      </span>
                    ) : (
                      <span className="font-num" dir="ltr">
                        ~{nextPlanEstimatedMinutes}
                      </span>
                    )}{' '}
                    {t(UI_TEXT.common.minutes, lang)}
                  </span>
                </>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-extrabold leading-[1.12] text-white sm:text-[34px]">
                {nextPlan ? nextPlan.name[lang] : program.name[lang]}
              </h1>
              <p className="mt-1.5 text-xs font-medium text-[#98A0AE] sm:text-sm">
                {nextPlan
                  ? summarizeDaySubtitle(nextPlan, EXERCISES_BY_ID, lang)
                  : lang === 'fa'
                    ? 'برنامه خود را در سازنده تنظیم کنید'
                    : 'Configure your split in the Plan Builder'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              {nextPlan && nextPlanExercises.length > 0 && (
                <button
                  type="button"
                  onClick={() => onStartWorkout(nextPlan.id)}
                  className="kx-btn-volt col-span-2 inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-5 text-sm sm:w-auto sm:min-w-[160px]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {lang === 'fa'
                      ? `شروع روز ${fmtNum(nextPlanIndex + 1, lang)}`
                      : `Start Day ${nextPlanIndex + 1}`}
                  </span>
                </button>
              )}

              {nextPlan && (
                <button
                  type="button"
                  onClick={() => onOpenPlanDay(nextPlan.id)}
                  className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-2xl px-4 text-xs font-bold sm:min-h-[46px] sm:w-auto sm:min-w-[112px]"
                >
                  <span>{lang === 'fa' ? 'مرور' : 'Preview'}</span>
                  <ChevronIcon className="h-4 w-4 shrink-0" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenBuilder}
                className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-4 text-xs font-bold text-[#98A0AE] hover:text-white sm:min-h-[46px] sm:w-auto sm:min-w-[112px]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
              </button>
            </div>
          </div>

          <div className="kx-well flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:flex-col sm:justify-center sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0">
            <WeeklyProgressRing
              completed={weekly.completedCount}
              goal={weekly.daysPerWeekGoal}
              rate={weekly.weeklyCompletionRate}
              lang={lang}
            />
            <div className="flex flex-1 flex-col items-end gap-1.5 sm:flex-none sm:items-center sm:text-center">
              <div className="text-xs font-extrabold text-white sm:text-[11px]">
                {lang === 'fa' ? 'هدف هفتگی' : 'Weekly Ring'}
              </div>
              <div className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/25 bg-[#F59E0B]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#F59E0B]">
                <StreakFlameIcon className="h-3.5 w-3.5" />
                <span className="font-num">
                  {lang === 'fa'
                    ? `${fmtNum(weekly.weekStreak, lang)} هفته تداوم`
                    : `${weekly.weekStreak}w streak`}
                </span>
              </div>
              <div className="text-[11px] text-[#A1A9B8] sm:hidden">
                {weekly.completedCount >= weekly.daysPerWeekGoal
                  ? lang === 'fa'
                    ? 'هدف این هفته تکمیل شد!'
                    : 'Weekly goal closed!'
                  : lang === 'fa'
                    ? `${fmtNum(weekly.daysPerWeekGoal - weekly.completedCount, lang)} جلسه باقی‌مانده`
                    : `${weekly.daysPerWeekGoal - weekly.completedCount} session${weekly.daysPerWeekGoal - weekly.completedCount === 1 ? '' : 's'} left this week`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Rank & 14-Day Momentum Strip */}
      <section className="kx-surface space-y-3 rounded-3xl p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
          <div className="space-y-2 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F59E0B]/14 text-[#F59E0B]">
                  <XpCoreIcon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <div className="text-xs font-extrabold text-white">
                    {lang === 'fa'
                      ? `سطح ${fmtNum(motivation.rank.level, lang)} · ${motivation.rank.title.fa}`
                      : `Lv.${motivation.rank.level} · ${motivation.rank.title.en}`}
                  </div>
                  <div className="font-num text-[10px] text-[#98A0AE]" dir="ltr">
                    {fmtNum(motivation.totalXp, lang)} XP
                    {motivation.nextRank && ` / ${fmtNum(motivation.nextRank.minXp, lang)}`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenProgress}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#C8F135] hover:bg-white/[0.04]"
              >
                <Award className="h-3.5 w-3.5" />
                <span className="font-num" dir="ltr">
                  {fmtNum(motivation.unlockedCount, lang)}/{fmtNum(motivation.badges.length, lang)}
                </span>
              </button>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]" dir="ltr">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#C8F135]"
                initial={false}
                animate={{ width: `${Math.max(4, motivation.levelProgressPct)}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <p className="text-[11px] text-[#98A0AE]">
              {lang === 'fa' ? toFaDigits(motivation.nextNudge.fa) : motivation.nextNudge.en}
            </p>
          </div>

          <div className="space-y-2 lg:col-span-7 lg:border-s lg:border-white/[0.06] lg:ps-5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="kx-eyebrow">
                {lang === 'fa' ? 'ریتم ۱۴ روز اخیر' : '14-Day Momentum'}
              </span>
              <span className="text-[#98A0AE]">
                <span className="font-num font-bold text-white">{fmtNum(sessions.length, lang)}</span>{' '}
                {lang === 'fa' ? 'جلسه' : 'sessions'} ·{' '}
                <span className="font-num font-bold text-[#C8F135]">
                  {fmtNum(planAnalysis.balanceScore, lang)}
                </span>
                /{fmtNum(100, lang)} {lang === 'fa' ? 'تعادل' : 'balance'}
              </span>
            </div>

            <div className="grid grid-cols-14 gap-1.5" dir="ltr">
              {motivation.momentumDays.map((d) => (
                <div key={d.dateISO} className="flex flex-col items-center gap-1">
                  <div
                    title={d.dateISO}
                    className={`h-6 w-full max-w-[26px] rounded-md ${
                      d.trained
                        ? 'bg-[#C8F135]'
                        : d.warmedUp
                          ? 'border border-[#2DD4BF]/60 bg-[#2DD4BF]/30'
                          : d.isToday
                            ? 'border border-dashed border-white/35 bg-white/[0.05]'
                            : 'bg-white/[0.04]'
                    }`}
                  />
                  <span
                    className={`text-[9px] font-bold ${
                      d.isToday ? 'text-[#C8F135]' : 'text-[#616878]'
                    }`}
                  >
                    {d.dayShort[lang]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Your Weekly Split (Primary Navigation Hub) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-base font-extrabold text-white">{program.name[lang]}</h2>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="text-xs font-semibold text-[#C8F135] hover:underline"
          >
            {lang === 'fa' ? 'ویرایش / تعویض برنامه' : 'Edit Split'}
          </button>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 ${
            program.days.length === 1
              ? 'md:grid-cols-1'
              : program.days.length === 2
                ? 'md:grid-cols-2'
                : program.days.length === 4
                  ? 'md:grid-cols-2 lg:grid-cols-4'
                  : 'md:grid-cols-3'
          }`}
        >
          {program.days.map((day, idx) => {
            const doneThisWeek = weekly.completedDaysThisWeek.includes(day.id);
            const isNext = nextPlan?.id === day.id;
            return (
              <article
                key={day.id}
                className={`flex flex-col justify-between rounded-2xl p-4 transition ${
                  isNext
                    ? 'border border-[#C8F135]/35 bg-[#171A22]'
                    : 'kx-surface hover:bg-[#171A22]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="font-num text-[#616878]">
                        {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `DAY ${idx + 1}`}
                      </span>
                      {doneThisWeek ? (
                        <span className="inline-flex items-center gap-1 text-[#2DD4BF]">
                          <CheckCircle2 className="h-3 w-3" />
                          {t(UI_TEXT.common.completed, lang)}
                        </span>
                      ) : isNext ? (
                        <span className="text-[#C8F135]">
                          {lang === 'fa' ? 'نوبت بعدی' : 'Up Next'}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-1 truncate text-base font-extrabold text-white">
                      {day.name[lang]}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#98A0AE]">
                      {summarizeDaySubtitle(day, EXERCISES_BY_ID, lang)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openQuickLogModal(day.id)}
                    aria-label={t(UI_TEXT.dashboard.markManualLog, lang)}
                    title={t(UI_TEXT.dashboard.markManualLog, lang)}
                    className="kx-btn-ghost flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  >
                    <CalendarCheck2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3.5 grid grid-cols-[1.35fr_1fr] gap-2">
                  <button
                    type="button"
                    onClick={() => onStartWorkout(day.id)}
                    disabled={day.exercises.length === 0}
                    className={`inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-xl px-3 text-xs transition disabled:opacity-40 ${
                      isNext ? 'kx-btn-volt' : 'kx-btn-tonal font-bold'
                    }`}
                  >
                    {t(UI_TEXT.common.startWorkout, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPlanDay(day.id)}
                    className="kx-btn-tonal inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-xl px-3 text-xs font-bold text-[#98A0AE] hover:text-white"
                  >
                    {lang === 'fa' ? 'حرکات' : 'Moves'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Guided 3D Warm-Up Launch Strip (compact tonal invite) */}
      {nextPlan && (
        <button
          type="button"
          onClick={() => onOpenWarmup(nextPlan.id)}
          className="kx-surface-warmup group flex w-full items-center gap-3.5 rounded-2xl p-4 text-start transition hover:border-[#2DD4BF]/45 active:scale-[0.995]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2DD4BF]/14 text-[#2DD4BF]">
            <MobilityArcIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-sm font-extrabold text-white">
                {lang === 'fa'
                  ? `گرم‌کردن سه‌بعدی: ${nextPlan.name.fa}`
                  : `3D Warm-Up: ${nextPlan.name.en}`}
              </span>
              <span className="kx-badge-teal rounded-full px-2 py-0.5 text-[10px] font-bold">
                {lang === 'fa' ? '+۲۵ امتیاز' : '+25 XP'}
              </span>
            </div>
            <p className="text-xs text-[#98A0AE]">
              {profile.walksToGym
                ? lang === 'fa'
                  ? 'نرمش مفصلی سه‌بعدی و ست آماده‌سازی'
                  : '3D mobility & ramp-up sets'
                : lang === 'fa'
                  ? 'تایمر زنده، نرمش ۳D و ست آماده‌سازی'
                  : 'Timer, 3D mobility & ramp-up sets'}
            </p>
          </div>
          <ChevronIcon className="h-4.5 w-4.5 shrink-0 text-[#2DD4BF] transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </button>
      )}

      {/* Bottom Row: Hairline Smart Coach + Recent PRs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="kx-surface space-y-3 rounded-3xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CoachTelemetryIcon className="h-4.5 w-4.5 text-[#C8F135]" />
              <h2 className="text-sm font-extrabold text-white">
                {t(UI_TEXT.dashboard.smartCoachTitle, lang)}
              </h2>
            </div>
            {insights.length > 1 && (
              <button
                type="button"
                onClick={() => setShowAllInsights((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8F135] hover:underline"
              >
                <span>
                  {showAllInsights
                    ? lang === 'fa'
                      ? 'کمتر'
                      : 'Less'
                    : lang === 'fa'
                      ? `همه (${fmtNum(insights.length, lang)})`
                      : `All (${insights.length})`}
                </span>
                {showAllInsights ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>

          <div className="divide-y divide-white/[0.06]">
            {visibleInsights.map((ins) => (
              <div key={ins.id} className="flex items-start gap-3 py-2.5 first:pt-1 last:pb-1">
                {ins.severity === 'caution' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                ) : ins.severity === 'positive' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F135]" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                )}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-white">{ins.title[lang]}</h3>
                    {ins.exerciseId && (
                      <button
                        type="button"
                        onClick={() => onOpenExercise(ins.exerciseId!)}
                        className="text-[11px] font-semibold text-[#C8F135] hover:underline"
                      >
                        {lang === 'fa' ? 'مشاهده' : 'Open'}
                      </button>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#98A0AE]">{ins.message[lang]}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="kx-surface space-y-3 rounded-3xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PrMedallionIcon className="h-4.5 w-4.5 text-[#F59E0B]" />
              <h2 className="text-sm font-extrabold text-white">
                {t(UI_TEXT.dashboard.recentPrs, lang)}
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenProgress}
              className="text-[11px] font-semibold text-[#98A0AE] hover:text-white"
            >
              {lang === 'fa' ? 'نشان‌ها و آمار' : 'All stats'}
            </button>
          </div>

          {recentPrs.length === 0 ? (
            <div className="kx-well p-4 text-xs leading-relaxed text-[#98A0AE]">
              {t(UI_TEXT.dashboard.noPrsYet, lang)}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {recentPrs.map((pr, idx) => {
                const ex = EXERCISES_BY_ID[pr.exerciseId];
                if (!ex) return null;
                return (
                  <div key={idx} className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenExercise(ex.id)}
                        className="truncate text-xs font-bold text-white hover:text-[#C8F135]"
                      >
                        {lang === 'fa' ? ex.nameFa : ex.nameEn}
                      </button>
                      <div className="font-num text-[10px] text-[#616878]">
                        {fmtNum(pr.sessionDate, lang)}
                      </div>
                    </div>
                    <div className="font-num shrink-0 text-sm font-bold text-[#C8F135]">
                      {pr.type === 'max_weight'
                        ? formatWeightValue(pr.value, weightUnit, lang)
                        : `${fmtNum(pr.value, lang)} ${t(UI_TEXT.common.reps, lang)}`}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <PWAInstallButton lang={lang} variant="card" />

      {/* Quick Manual Date & Duration Completion Modal */}
      {quickLogDay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmQuickLog}
            className="kx-modal-panel w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <h3 className="text-base font-extrabold text-white">
              {lang === 'fa' ? 'ثبت سریع تکمیل جلسه تمرین' : 'Quick Log Completed Workout'}
            </h3>
            <p className="text-xs leading-relaxed text-[#98A0AE]">{quickLogDay.name[lang]}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="quick-log-date" className="mb-1.5 block text-xs font-medium text-zinc-300">
                  {lang === 'fa' ? 'تاریخ تمرین' : 'Training Date'}
                </label>
                <input
                  id="quick-log-date"
                  type="date"
                  required
                  value={quickLogDate}
                  onChange={(e) => setQuickLogDate(e.target.value)}
                  className="kx-input font-num w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="quick-log-duration" className="mb-1.5 block text-xs font-medium text-zinc-300">
                  {lang === 'fa' ? 'مدت زمان (دقیقه)' : 'Duration (min)'}
                </label>
                <input
                  id="quick-log-duration"
                  type="number"
                  min={5}
                  max={360}
                  inputMode="numeric"
                  required
                  value={quickLogDuration}
                  onChange={(e) => setQuickLogDuration(e.target.value)}
                  className="kx-input font-num w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setQuickLogDayId(null)}
                className="kx-btn-tonal min-h-[44px] w-full rounded-xl px-4 text-xs font-bold"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
              <button
                type="submit"
                className="kx-btn-volt min-h-[44px] w-full rounded-xl px-4 text-xs"
              >
                {t(UI_TEXT.common.save, lang)}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
