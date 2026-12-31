import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  Check,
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
import { getExerciseThumbImage } from '../utils/exerciseMedia';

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
  const [detailsOpen, setDetailsOpen] = useState(false);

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

  const todayISO = getLocalDateISO();
  const warmedUpToday = warmupHistoryDates.includes(todayISO);
  const trainedToday = sessions.some((s) => s.dateISO === todayISO);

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

    return items.slice(-3).reverse();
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

  const primaryAction = () => {
    if (activeDraft) {
      onResumeDraft();
    } else if (nextPlan && nextPlanExercises.length > 0) {
      onStartWorkout(nextPlan.id);
    } else {
      onOpenBuilder();
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-8">
      {/* Calm Unfinished Draft Strip (only shown when mid-workout) */}
      {activeDraft && (
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-[#C8F135]/30 bg-[#C8F135]/10 px-4 py-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#C8F135]">
              {lang === 'fa' ? 'جلسه ناتمام' : 'In Progress'}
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

      {/* 1. EDITORIAL HERO — One Clear Subject, One Dominant Action */}
      <section className="relative min-h-[228px] overflow-hidden rounded-3xl border border-white/[0.1] sm:min-h-[268px]">
        <img
          src="/images/hero-training.webp"
          alt=""
          className="kx-hero-photo absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="kx-hero-scrim absolute inset-0" />

        <div className="relative z-10 flex min-h-[228px] flex-col justify-between p-5 sm:min-h-[268px] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#C8F135]">
              {nextPlan
                ? lang === 'fa'
                  ? `روز ${fmtNum(nextPlanIndex + 1, lang)} · حدود ${fmtNum(nextPlanEstimatedMinutes, lang)} دقیقه`
                  : `Day ${nextPlanIndex + 1} · ~${nextPlanEstimatedMinutes} min`
                : program.name[lang]}
            </span>

            {weekly.weekStreak > 0 && (
              <span className="kx-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#F59E0B]">
                <StreakFlameIcon className="h-3.5 w-3.5" />
                <span className="font-num">
                  {lang === 'fa'
                    ? `${fmtNum(weekly.weekStreak, lang)} هفته`
                    : `${weekly.weekStreak}w`}
                </span>
              </span>
            )}
          </div>

          <div className="mt-6 max-w-lg space-y-4">
            <div className="space-y-1">
              <h1 className="text-[26px] font-extrabold leading-[1.12] text-white sm:text-4xl">
                {nextPlan ? nextPlan.name[lang] : program.name[lang]}
              </h1>
              <p className="text-xs font-medium text-[#C5CBD6] sm:text-sm">
                {nextPlan
                  ? summarizeDaySubtitle(nextPlan, EXERCISES_BY_ID, lang)
                  : lang === 'fa'
                    ? 'اولین برنامه تمرینی خود را بسازید.'
                    : 'Create your first workout split to begin.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={primaryAction}
                className="kx-btn-volt inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-6 text-sm sm:flex-none sm:min-w-[190px]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {activeDraft
                    ? t(UI_TEXT.common.resumeWorkout, lang)
                    : nextPlan && nextPlanExercises.length > 0
                      ? lang === 'fa'
                        ? 'شروع تمرین امروز'
                        : 'Start Workout'
                      : lang === 'fa'
                        ? 'ساخت برنامه'
                        : 'Build Plan'}
                </span>
              </button>

              {nextPlan && (
                <button
                  type="button"
                  onClick={() => onOpenPlanDay(nextPlan.id)}
                  className="kx-btn-tonal inline-flex min-h-[48px] items-center justify-center gap-1 whitespace-nowrap rounded-2xl px-4 text-xs font-bold text-white"
                >
                  <span>{lang === 'fa' ? 'مشاهده حرکات' : 'View Moves'}</span>
                  <ChevronIcon className="h-4 w-4 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. TODAY'S 3-STEP FLOW — Answers "What do I do next?" Instantly */}
      <section className="space-y-2.5">
        <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#6F7788]">
          {lang === 'fa' ? 'مراحل امروز' : "Today's Flow"}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {/* Step 1: Warm-Up */}
          <button
            type="button"
            onClick={() => nextPlan && onOpenWarmup(nextPlan.id)}
            className="kx-card group flex flex-col justify-between gap-2.5 rounded-2xl p-3 text-start transition-colors hover:border-[#2DD4BF]/40 sm:p-4"
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  warmedUpToday
                    ? 'bg-[#2DD4BF] text-[#07080B]'
                    : 'bg-[#2DD4BF]/14 text-[#2DD4BF]'
                }`}
              >
                {warmedUpToday ? <Check className="h-3.5 w-3.5" /> : fmtNum(1, lang)}
              </span>
              <MobilityArcIcon className="h-4 w-4 text-[#2DD4BF]" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-white sm:text-sm">
                {lang === 'fa' ? 'گرم‌کردن' : 'Warm-Up'}
              </div>
              <div className="mt-0.5 text-[10.5px] text-[#8E97A8]">
                {warmedUpToday
                  ? lang === 'fa'
                    ? 'انجام شد'
                    : 'Done'
                  : lang === 'fa'
                    ? '۵ دقیقه · ۳D'
                    : '~5 min · 3D'}
              </div>
            </div>
          </button>

          {/* Step 2: Train */}
          <button
            type="button"
            onClick={primaryAction}
            className={`group flex flex-col justify-between gap-2.5 rounded-2xl border p-3 text-start transition-colors sm:p-4 ${
              trainedToday
                ? 'border-[#C8F135]/40 bg-[#C8F135]/[0.07]'
                : 'border-[#C8F135]/30 bg-[#141913] hover:border-[#C8F135]/55'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold ${
                  trainedToday
                    ? 'bg-[#C8F135] text-[#07080B]'
                    : 'bg-[#C8F135]/18 text-[#C8F135]'
                }`}
              >
                {trainedToday ? <Check className="h-3.5 w-3.5" /> : fmtNum(2, lang)}
              </span>
              <Play className="h-3.5 w-3.5 fill-current text-[#C8F135]" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-white sm:text-sm">
                {lang === 'fa' ? 'تمرین' : 'Train'}
              </div>
              <div className="mt-0.5 truncate text-[10.5px] text-[#B8C4A0]">
                {trainedToday
                  ? lang === 'fa'
                    ? 'ثبت شد'
                    : 'Logged'
                  : lang === 'fa'
                    ? `${fmtNum(nextPlanExercises.length, lang)} حرکت`
                    : `${nextPlanExercises.length} moves`}
              </div>
            </div>
          </button>

          {/* Step 3: Track Progress */}
          <button
            type="button"
            onClick={onOpenProgress}
            className="kx-card group flex flex-col justify-between gap-2.5 rounded-2xl p-3 text-start transition-colors hover:border-white/20 sm:p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-num flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.08] text-[11px] font-extrabold text-white">
                {fmtNum(3, lang)}
              </span>
              <span className="font-num text-[11px] font-extrabold text-[#C8F135]">
                {fmtPercent(weekly.weeklyCompletionRate, lang)}
              </span>
            </div>
            <div>
              <div className="text-xs font-extrabold text-white sm:text-sm">
                {lang === 'fa' ? 'پیشرفت' : 'Progress'}
              </div>
              <div className="font-num mt-0.5 text-[10.5px] text-[#8E97A8]">
                {lang === 'fa'
                  ? `${fmtNum(weekly.completedCount, lang)}/${fmtNum(weekly.daysPerWeekGoal, lang)} جلسه`
                  : `${weekly.completedCount}/${weekly.daysPerWeekGoal} this wk`}
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 3. YOUR WEEKLY SPLIT — Scannable Single-Line Day Rows */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-extrabold text-white">{program.name[lang]}</h2>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#C8F135] hover:underline"
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
          </button>
        </div>

        <div className="space-y-2">
          {program.days.map((day, idx) => {
            const doneThisWeek = weekly.completedDaysThisWeek.includes(day.id);
            const isNext = nextPlan?.id === day.id;
            const firstEx = resolveDayExercises(day, EXERCISES_BY_ID)[0];
            const thumb = getExerciseThumbImage(firstEx?.primaryMuscles ?? ['chest']);

            return (
              <div
                key={day.id}
                className={`flex items-center gap-3 rounded-2xl border p-2.5 transition-colors sm:p-3 ${
                  isNext
                    ? 'border-[#C8F135]/30 bg-[#131715]'
                    : 'border-white/[0.075] bg-[#11141C]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenPlanDay(day.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-start active:opacity-80"
                >
                  <img
                    src={thumb}
                    alt=""
                    width={52}
                    height={52}
                    loading="lazy"
                    decoding="async"
                    className="h-[52px] w-[52px] shrink-0 rounded-xl bg-[#0B0D12] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[10.5px] font-bold">
                      <span className="font-num text-[#7D8698]">
                        {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `DAY ${idx + 1}`}
                      </span>
                      {doneThisWeek ? (
                        <span className="inline-flex items-center gap-0.5 text-[#2DD4BF]">
                          <CheckCircle2 className="h-3 w-3" />
                          {t(UI_TEXT.common.completed, lang)}
                        </span>
                      ) : isNext ? (
                        <span className="text-[#C8F135]">
                          {lang === 'fa' ? 'بعدی' : 'Up Next'}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-0.5 truncate text-sm font-extrabold text-white">
                      {day.name[lang]}
                    </h3>
                    <p className="truncate text-[11px] text-[#8E97A8]">
                      {summarizeDaySubtitle(day, EXERCISES_BY_ID, lang)}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openQuickLogModal(day.id)}
                  aria-label={t(UI_TEXT.dashboard.markManualLog, lang)}
                  title={t(UI_TEXT.dashboard.markManualLog, lang)}
                  className="kx-btn-ghost flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. PROGRESSIVE DISCLOSURE — Coach, Momentum & PRs Tucked Cleanly */}
      <section className="kx-surface overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => setDetailsOpen((v) => !v)}
          aria-expanded={detailsOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors hover:bg-white/[0.03]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CoachTelemetryIcon className="h-4.5 w-4.5 shrink-0 text-[#C8F135]" />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white">
                {lang === 'fa' ? 'مربی هوشمند، ریتم و رکوردها' : 'Coach Notes, Streak & PRs'}
              </div>
              <div className="truncate text-[11px] text-[#7D8698]">
                {lang === 'fa'
                  ? `سطح ${fmtNum(motivation.rank.level, lang)} · ${fmtNum(motivation.totalXp, lang)} XP`
                  : `Lv.${motivation.rank.level} · ${motivation.totalXp} XP · ${motivation.unlockedCount}/${motivation.badges.length} badges`}
              </div>
            </div>
          </div>
          {detailsOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[#8E97A8]" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[#8E97A8]" />
          )}
        </button>

        {detailsOpen && (
          <div className="space-y-4 border-t border-white/[0.07] p-4">
            {/* Compact 14-day Rhythm */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#98A0AE]">
                  {lang === 'fa' ? 'ریتم ۱۴ روز اخیر' : '14-Day Rhythm'}
                </span>
                <span className="font-num text-[#C8F135]">
                  {fmtNum(planAnalysis.balanceScore, lang)}/{fmtNum(100, lang)}{' '}
                  {lang === 'fa' ? 'تعادل' : 'balance'}
                </span>
              </div>
              <div className="grid grid-cols-14 gap-1" dir="ltr">
                {motivation.momentumDays.map((d) => (
                  <div key={d.dateISO} className="flex flex-col items-center gap-1">
                    <div
                      title={d.dateISO}
                      className={`h-5 w-full max-w-[24px] rounded ${
                        d.trained
                          ? 'bg-[#C8F135]'
                          : d.warmedUp
                            ? 'bg-[#2DD4BF]/40'
                            : d.isToday
                              ? 'border border-dashed border-white/35 bg-white/[0.05]'
                              : 'bg-white/[0.05]'
                      }`}
                    />
                    <span className={`text-[8.5px] font-bold ${d.isToday ? 'text-[#C8F135]' : 'text-[#6F7788]'}`}>
                      {d.dayShort[lang]}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#8E97A8]">
                {lang === 'fa' ? toFaDigits(motivation.nextNudge.fa) : motivation.nextNudge.en}
              </p>
            </div>

            {/* Smart Coach Insight */}
            {insights.length > 0 && (
              <div className="divide-y divide-white/[0.06] border-t border-white/[0.06] pt-2">
                {insights.slice(0, 2).map((ins) => (
                  <div key={ins.id} className="flex items-start gap-2.5 py-2">
                    {ins.severity === 'caution' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                    ) : ins.severity === 'positive' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F135]" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-white">{ins.title[lang]}</h3>
                        {ins.exerciseId && (
                          <button
                            type="button"
                            onClick={() => onOpenExercise(ins.exerciseId!)}
                            className="text-[11px] font-bold text-[#C8F135] hover:underline"
                          >
                            {lang === 'fa' ? 'باز کردن' : 'Open'}
                          </button>
                        )}
                      </div>
                      <p className="text-[11.5px] leading-relaxed text-[#98A0AE]">
                        {ins.message[lang]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recent PRs */}
            <div className="border-t border-white/[0.06] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <PrMedallionIcon className="h-4 w-4 text-[#F59E0B]" />
                  {t(UI_TEXT.dashboard.recentPrs, lang)}
                </span>
                <button
                  type="button"
                  onClick={onOpenProgress}
                  className="text-[11px] font-bold text-[#C8F135] hover:underline"
                >
                  {lang === 'fa' ? 'مشاهده همه' : 'See all'}
                </button>
              </div>
              {recentPrs.length === 0 ? (
                <p className="text-xs text-[#8E97A8]">{t(UI_TEXT.dashboard.noPrsYet, lang)}</p>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {recentPrs.map((pr, idx) => {
                    const ex = EXERCISES_BY_ID[pr.exerciseId];
                    if (!ex) return null;
                    return (
                      <div key={idx} className="flex items-center justify-between gap-2 py-2">
                        <button
                          type="button"
                          onClick={() => onOpenExercise(ex.id)}
                          className="truncate text-xs font-bold text-white hover:text-[#C8F135]"
                        >
                          {lang === 'fa' ? ex.nameFa : ex.nameEn}
                        </button>
                        <span className="font-num shrink-0 text-xs font-extrabold text-[#C8F135]">
                          {pr.type === 'max_weight'
                            ? formatWeightValue(pr.value, weightUnit, lang)
                            : `${fmtNum(pr.value, lang)} ${t(UI_TEXT.common.reps, lang)}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Quick Manual Date & Duration Completion Modal */}
      {quickLogDay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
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
