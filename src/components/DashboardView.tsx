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
  Flame,
  Info,
  Play,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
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

  const visibleInsights = showAllInsights ? insights : insights.slice(0, 2);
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
        <section className="flex items-center justify-between gap-3 rounded-2xl bg-[#C8F135]/10 px-4 py-3 border border-[#C8F135]/30">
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
      <section className="kx-surface-hero rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-400">
              <span className="text-[#C8F135] font-bold">
                {profile.name
                  ? lang === 'fa'
                    ? `سلام ${profile.name}`
                    : `Welcome back, ${profile.name}`
                  : program.name[lang]}
              </span>
              <span className="text-zinc-600">·</span>
              <span>
                {lang === 'fa' ? `هفته ${fmtNum(weekly.currentTrainingWeek, lang)}` : `Week ${weekly.currentTrainingWeek}`}
              </span>
              {nextPlan && (
                <>
                  <span className="text-zinc-600">·</span>
                  <span className="text-zinc-300">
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
              <h1 className="text-2xl font-extrabold text-white sm:text-[34px] leading-[1.12]">
                {nextPlan ? nextPlan.name[lang] : program.name[lang]}
              </h1>
              <p className="mt-1.5 text-xs font-medium text-zinc-400 sm:text-sm">
                {nextPlan
                  ? summarizeDaySubtitle(nextPlan, EXERCISES_BY_ID, lang)
                  : lang === 'fa'
                    ? 'برنامه خود را در سازنده تنظیم کنید'
                    : 'Configure your split in the Plan Builder'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {nextPlan && nextPlanExercises.length > 0 && (
                <button
                  type="button"
                  onClick={() => onStartWorkout(nextPlan.id)}
                  className="kx-btn-volt inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-6 text-sm"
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
                  className="kx-btn-tonal inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-semibold"
                >
                  <span>{lang === 'fa' ? 'مرور حرکات' : 'Preview'}</span>
                  <ChevronIcon className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenBuilder}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl px-3.5 text-xs font-semibold text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{lang === 'fa' ? 'ویرایش برنامه' : 'Customize'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:flex-col sm:gap-2 shrink-0">
            <WeeklyProgressRing
              completed={weekly.completedCount}
              goal={weekly.daysPerWeekGoal}
              rate={weekly.weeklyCompletionRate}
              lang={lang}
            />
            <div className="sm:text-center">
              <div className="text-[11px] font-bold text-white">
                {lang === 'fa' ? 'هدف هفتگی' : 'Weekly Ring'}
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                <span className="font-num">
                  {lang === 'fa'
                    ? `${fmtNum(weekly.weekStreak, lang)} هفته`
                    : `${weekly.weekStreak}w streak`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Motivation & Habit Bar: Athlete Rank XP + 14-Day Momentum Strip */}
      <section className="kx-surface rounded-3xl p-5 space-y-4">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
          {/* Athlete Rank & XP */}
          <div className="space-y-2.5 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/14 text-amber-400">
                  <Zap className="h-4.5 w-4.5" />
                </span>
                <div>
                  <div className="text-xs font-extrabold text-white">
                    {lang === 'fa'
                      ? `سطح ${fmtNum(motivation.rank.level, lang)} · ${motivation.rank.title.fa}`
                      : `Lv.${motivation.rank.level} · ${motivation.rank.title.en}`}
                  </div>
                  <div className="font-num text-[11px] text-zinc-400" dir="ltr">
                    {fmtNum(motivation.totalXp, lang)} XP
                    {motivation.nextRank && ` / ${fmtNum(motivation.nextRank.minXp, lang)}`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenProgress}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8F135] hover:underline"
              >
                <Award className="h-3.5 w-3.5" />
                <span className="font-num" dir="ltr">
                  {fmtNum(motivation.unlockedCount, lang)}/{fmtNum(motivation.badges.length, lang)}
                </span>
              </button>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]" dir="ltr">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-[#C8F135]"
                initial={false}
                animate={{ width: `${Math.max(4, motivation.levelProgressPct)}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <p className="text-[11px] leading-relaxed text-zinc-400">
              {lang === 'fa' ? toFaDigits(motivation.nextNudge.fa) : motivation.nextNudge.en}
            </p>
          </div>

          {/* 14-Day Visual Consistency Strip */}
          <div className="space-y-2.5 lg:col-span-7 lg:border-s lg:border-white/[0.06] lg:ps-5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="kx-eyebrow">
                {lang === 'fa' ? 'ریتم ۱۴ روز اخیر' : '14-Day Momentum'}
              </span>
              <span className="text-zinc-400">
                <span className="font-num font-bold text-white">{fmtNum(sessions.length, lang)}</span>{' '}
                {lang === 'fa' ? 'جلسه ثبت‌شده' : 'total sessions'} ·{' '}
                <span className="font-num font-bold text-[#C8F135]">
                  {fmtNum(planAnalysis.balanceScore, lang)}
                </span>
                /{fmtNum(100, lang)} {lang === 'fa' ? 'تعادل' : 'balance'}
              </span>
            </div>

            <div className="grid grid-cols-14 gap-1.5" dir="ltr">
              {motivation.momentumDays.map((d) => (
                <div key={d.dateISO} className="flex flex-col items-center gap-1.5">
                  <div
                    title={d.dateISO}
                    className={`h-7 w-full max-w-[26px] rounded-lg transition-transform ${
                      d.trained
                        ? 'bg-[#C8F135] shadow-[0_2px_8px_-2px_rgba(200,241,53,0.45)]'
                        : d.warmedUp
                          ? 'bg-[#2DD4BF]/35 border border-[#2DD4BF]/60'
                          : d.isToday
                            ? 'bg-white/[0.06] border border-dashed border-white/35'
                            : 'bg-white/[0.04]'
                    }`}
                  />
                  <span
                    className={`text-[9px] font-bold ${
                      d.isToday ? 'text-[#C8F135]' : 'text-zinc-500'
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

      {/* Guided 3D Warm-Up Launch Strip */}
      {nextPlan && (
        <button
          type="button"
          onClick={() => onOpenWarmup(nextPlan.id)}
          className="kx-surface-warmup group flex w-full items-center gap-4 rounded-3xl p-4 sm:p-5 text-start transition hover:border-[#2DD4BF]/45 active:scale-[0.995]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2DD4BF]/14 text-[#2DD4BF]">
            <Flame className="h-5.5 w-5.5" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-white">
                {lang === 'fa'
                  ? `استودیوی گرم‌کردن سه‌بعدی: ${nextPlan.name.fa}`
                  : `3D Warm-Up Studio: ${nextPlan.name.en}`}
              </span>
              <span className="rounded-full bg-[#2DD4BF]/14 px-2 py-0.5 text-[10px] font-bold text-[#2DD4BF]">
                {lang === 'fa' ? '+۲۵ امتیاز' : '+25 XP'}
              </span>
            </div>
            <p className="truncate text-xs text-zinc-400">
              {profile.walksToGym
                ? lang === 'fa'
                  ? 'نرمش مفصلی هدایت‌شده با مدل سه‌بعدی + محاسبه وزنه ست آماده‌سازی (بدون تردمیل)'
                  : 'Guided 3D joint prep + auto-calculated 40%/65% ramp-up sets (treadmill skipped)'
                : lang === 'fa'
                  ? 'تایمر زنده، نمایش سه‌بعدی تحرک مفصلی و ست‌های آماده‌سازی قبل از اولین حرکت سنگین'
                  : 'Live timer, interactive 3D mobility loops, and ramp-up sets tailored to today’s split'}
            </p>
          </div>
          <ChevronIcon className="h-5 w-5 shrink-0 text-[#2DD4BF] transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </button>
      )}

      {/* Your Weekly Split (Clean Tonal Cards — zero nested border soup) */}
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
                className={`flex flex-col justify-between rounded-2xl p-4.5 transition ${
                  isNext
                    ? 'bg-[#151A24] border border-[#C8F135]/35 shadow-[0_14px_30px_-20px_rgba(200,241,53,0.3)]'
                    : 'kx-surface hover:bg-[#151820]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="font-num text-zinc-500">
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
                    <h3 className="mt-1.5 truncate text-base font-extrabold text-white">
                      {day.name[lang]}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {summarizeDaySubtitle(day, EXERCISES_BY_ID, lang)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openQuickLogModal(day.id)}
                    aria-label={t(UI_TEXT.dashboard.markManualLog, lang)}
                    title={t(UI_TEXT.dashboard.markManualLog, lang)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <CalendarCheck2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartWorkout(day.id)}
                    disabled={day.exercises.length === 0}
                    className={`min-h-[40px] flex-1 rounded-xl px-3 text-xs transition disabled:opacity-40 ${
                      isNext ? 'kx-btn-volt' : 'kx-btn-tonal font-bold'
                    }`}
                  >
                    {t(UI_TEXT.common.startWorkout, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPlanDay(day.id)}
                    className="min-h-[40px] rounded-xl px-3 text-xs font-semibold text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    {lang === 'fa' ? 'حرکات' : 'Moves'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom Row: Hairline Smart Coach + Recent PRs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="kx-surface rounded-3xl p-5 space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#C8F135]" />
              <h2 className="text-sm font-extrabold text-white">
                {t(UI_TEXT.dashboard.smartCoachTitle, lang)}
              </h2>
            </div>
            {insights.length > 2 && (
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
              <div key={ins.id} className="flex items-start gap-3 py-3 first:pt-1 last:pb-1">
                {ins.severity === 'caution' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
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
                  <p className="text-xs leading-relaxed text-zinc-400">{ins.message[lang]}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="kx-surface rounded-3xl p-5 space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-extrabold text-white">
                {t(UI_TEXT.dashboard.recentPrs, lang)}
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenProgress}
              className="text-[11px] font-semibold text-zinc-400 hover:text-white"
            >
              {lang === 'fa' ? 'نشان‌ها و آمار' : 'All stats'}
            </button>
          </div>

          {recentPrs.length === 0 ? (
            <div className="kx-well p-4 text-xs leading-relaxed text-zinc-400">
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
                      <div className="font-num text-[10px] text-zinc-500">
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
            className="kx-surface w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <h3 className="text-base font-extrabold text-white">
              {lang === 'fa' ? 'ثبت سریع تکمیل جلسه تمرین' : 'Quick Log Completed Workout'}
            </h3>
            <p className="text-xs leading-relaxed text-zinc-400">{quickLogDay.name[lang]}</p>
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
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickLogDayId(null)}
                className="kx-btn-tonal min-h-[42px] rounded-xl px-4 text-xs font-semibold"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
              <button
                type="submit"
                className="kx-btn-volt min-h-[42px] rounded-xl px-5 text-xs"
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
