import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Footprints,
  Info,
  Play,
  SlidersHorizontal,
  Trophy,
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
import { UI_TEXT, fmtNum, fmtPercent, t } from '../data/i18n';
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
  onStartWorkout: (dayId: DayId) => void;
  onResumeDraft: () => void;
  onOpenPlanDay: (dayId: DayId) => void;
  onOpenBuilder: () => void;
  onOpenWarmup: (dayId: DayId) => void;
  onOpenExercise: (exerciseId: string) => void;
  onQuickLogCompletedDay: (dayId: DayId, dateISO: string, durationMinutes?: number) => void;
}

const WeeklyProgressRing: React.FC<{
  completed: number;
  goal: number;
  rate: number;
  lang: Language;
}> = ({ completed, goal, rate, lang }) => {
  const size = 68;
  const stroke = 6;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(1, rate / 100));

  return (
    <div className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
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
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-num text-sm font-black text-white leading-none" dir="ltr">
          {fmtNum(completed, lang)}/{fmtNum(goal, lang)}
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
  onStartWorkout,
  onResumeDraft,
  onOpenPlanDay,
  onOpenBuilder,
  onOpenWarmup,
  onOpenExercise,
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

  const getLastSessionLabel = () => {
    const last = weekly.lastSession;
    if (!last) return '—';
    const match = program.days.find((d) => d.id === last.dayId);
    if (match) return match.name[lang];
    if (last.dayNameSnapshot) return last.dayNameSnapshot[lang];
    return lang === 'fa' ? 'جلسه قبلی' : 'Logged';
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
    <div className="mx-auto max-w-5xl space-y-5 pb-8">
      {/* Unfinished Workout Resume Banner */}
      {activeDraft && (
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-[#C8F135]/40 bg-[#C8F135]/10 p-4">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#C8F135]">
              {lang === 'fa' ? 'جلسه ناتمام ذخیره شده' : 'Workout in Progress'}
            </div>
            <p className="mt-0.5 truncate text-sm font-bold text-white">{draftDayTitle}</p>
          </div>
          <button
            type="button"
            onClick={onResumeDraft}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-bold text-[#090B0E] transition hover:brightness-105"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{t(UI_TEXT.common.resumeWorkout, lang)}</span>
          </button>
        </section>
      )}

      {/* Command-Center Focal Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#171C28] via-[#121620] to-[#0C0F16] p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full bg-[#C8F135]/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-400">
              <span className="text-[#C8F135] font-bold">
                {profile.name
                  ? lang === 'fa'
                    ? `سلام ${profile.name}`
                    : `Hi ${profile.name}`
                  : program.name[lang]}
              </span>
              <span>·</span>
              <span>
                {lang === 'fa' ? 'تمرین بعدی' : 'Up Next'}
              </span>
              {nextPlan && (
                <>
                  <span>·</span>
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
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {nextPlan ? nextPlan.name[lang] : program.name[lang]}
              </h1>
              <p className="mt-1 text-xs font-medium text-zinc-400">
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
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C8F135] px-6 py-3 text-sm font-extrabold text-[#090B0E] transition hover:brightness-105 active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {lang === 'fa'
                      ? `شروع تمرین روز ${fmtNum(nextPlanIndex + 1, lang)}`
                      : `Start Day ${nextPlanIndex + 1}`}
                  </span>
                </button>
              )}

              {nextPlan && (
                <button
                  type="button"
                  onClick={() => onOpenPlanDay(nextPlan.id)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.08]"
                >
                  <span>{lang === 'fa' ? 'مرور حرکات' : 'Preview'}</span>
                  <ChevronIcon className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenBuilder}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-transparent px-3.5 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{lang === 'fa' ? 'ساخت / ویرایش برنامه' : 'Customize Plan'}</span>
              </button>
            </div>
          </div>

          {/* Sleek Weekly Goal Ring */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/8 bg-[#0B0E14]/80 px-4 py-3 sm:flex-col sm:gap-2 sm:py-4 shrink-0">
            <WeeklyProgressRing
              completed={weekly.completedCount}
              goal={weekly.daysPerWeekGoal}
              rate={weekly.weeklyCompletionRate}
              lang={lang}
            />
            <div className="sm:text-center">
              <div className="text-[11px] font-bold text-white">
                {lang === 'fa' ? 'هدف هفتگی' : 'Weekly Goal'}
              </div>
              <div className="font-num text-[11px] text-[#C8F135]">
                {fmtPercent(weekly.weeklyCompletionRate, lang)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Warm-Up Entry Card */}
      {nextPlan && (
        <button
          type="button"
          onClick={() => onOpenWarmup(nextPlan.id)}
          className="group flex w-full items-center gap-3.5 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#0F1A16] to-[#12161F] p-4 text-start transition hover:border-emerald-400/45 active:scale-[0.99]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Footprints className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white">
              {lang === 'fa'
                ? `گرم‌کردن هوشمند: ${nextPlan.name.fa}`
                : `Smart Warm-Up: ${nextPlan.name.en}`}
            </div>
            <p className="mt-0.5 truncate text-[11px] text-emerald-300/90">
              {profile.walksToGym
                ? lang === 'fa'
                  ? 'پیاده‌روی تا باشگاه هوازی را پوشش می‌دهد — مستقیم نرمش مفصلی'
                  : 'Commute walk covers cardio — jump into joint prep'
                : lang === 'fa'
                  ? 'تولیدشده اختصاصی بر اساس عضلات اصلی امروز (۴–۶ دقیقه)'
                  : 'Generated dynamically for today’s target muscles (4–6 min)'}
            </p>
          </div>
          <ChevronIcon className="h-4 w-4 shrink-0 text-emerald-400 transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </button>
      )}

      {/* Clean 4-Card KPI Strip */}
      <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/8 bg-[#12161F] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.trainingWeek, lang)}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xs font-semibold text-zinc-400">
              {lang === 'fa' ? 'هفته' : 'Week'}
            </span>
            <span className="font-num text-xl font-extrabold text-white">
              {fmtNum(weekly.currentTrainingWeek, lang)}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            <span className="font-num">{fmtNum(sessions.length, lang)}</span>{' '}
            {lang === 'fa' ? 'جلسه ثبت‌شده' : 'logged'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#12161F] p-3.5">
          <div className="text-[11px] text-zinc-400">
            {lang === 'fa' ? 'امتیاز تعادل برنامه' : 'Balance Score'}
          </div>
          <div className="mt-1 flex items-baseline gap-1" dir="ltr" style={{ justifyContent: lang === 'fa' ? 'flex-end' : 'flex-start' }}>
            <span className="font-num text-xl font-extrabold text-[#C8F135]">
              {fmtNum(planAnalysis.balanceScore, lang)}
            </span>
            <span className="font-num text-[11px] text-zinc-500">
              /{fmtNum(100, lang)}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-500 truncate">
            <span className="font-num">{fmtNum(planAnalysis.totalWeeklySets, lang)}</span>{' '}
            {lang === 'fa' ? 'ست هفتگی' : 'sets/wk'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#12161F] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.streak, lang)}</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-num text-xl font-extrabold text-white">
              {fmtNum(weekly.weekStreak, lang)}
            </span>
            <span className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.weeksUnit, lang)}</span>
          </div>
          <div className="mt-1 truncate text-[11px] text-zinc-500">
            {weekly.weekStreak > 0
              ? lang === 'fa'
                ? 'تداوم فعال'
                : 'Active streak'
              : lang === 'fa'
                ? 'آماده شروع'
                : 'Ready to start'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#12161F] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.lastSession, lang)}</div>
          <div className="mt-1 truncate text-sm font-extrabold text-white">
            {getLastSessionLabel()}
          </div>
          <div className="mt-1 truncate text-[11px] text-zinc-500">
            {weekly.lastSession ? (
              <span className="font-num">{fmtNum(weekly.lastSession.dateISO, lang)}</span>
            ) : (
              t(UI_TEXT.dashboard.noneLogged, lang)
            )}
          </div>
        </div>
      </section>

      {/* Dynamic Active Plan Split Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-white">
            {program.name[lang]}
          </h2>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="text-[11px] font-semibold text-[#C8F135] hover:underline"
          >
            {lang === 'fa' ? 'ویرایش برنامه' : 'Edit Split'}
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
                className={`flex flex-col justify-between rounded-2xl border bg-[#12161F] p-4 transition ${
                  isNext ? 'border-[#C8F135]/40' : 'border-white/8 hover:border-white/18'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="text-zinc-400">
                        {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `Day ${idx + 1}`}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 ${
                          doneThisWeek
                            ? 'text-emerald-400'
                            : isNext
                              ? 'text-[#C8F135]'
                              : 'text-zinc-500'
                        }`}
                      >
                        {doneThisWeek && <CheckCircle2 className="h-3 w-3" />}
                        {doneThisWeek
                          ? t(UI_TEXT.common.completed, lang)
                          : isNext
                            ? lang === 'fa'
                              ? 'نوبت بعدی'
                              : 'Up Next'
                            : ''}
                      </span>
                    </div>
                    <h3 className="mt-1 truncate text-sm font-extrabold text-white">
                      {day.name[lang]}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {summarizeDaySubtitle(day, EXERCISES_BY_ID, lang)}
                    </p>
                  </div>

                  <span
                    className={`font-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                      isNext
                        ? 'bg-[#C8F135]/15 text-[#C8F135]'
                        : 'bg-white/5 text-zinc-500'
                    }`}
                  >
                    {fmtNum(`0${idx + 1}`, lang)}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartWorkout(day.id)}
                    disabled={day.exercises.length === 0}
                    className={`min-h-[40px] flex-1 rounded-xl px-3 py-2 text-xs font-bold transition disabled:opacity-40 ${
                      isNext
                        ? 'bg-[#C8F135] text-[#090B0E] hover:brightness-105'
                        : 'bg-[#1D222E] text-white hover:bg-[#272E3E]'
                    }`}
                  >
                    {t(UI_TEXT.common.startWorkout, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPlanDay(day.id)}
                    className="min-h-[40px] rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-white/5 hover:text-white"
                  >
                    {lang === 'fa' ? 'حرکات' : 'Moves'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openQuickLogModal(day.id)}
                    aria-label={t(UI_TEXT.dashboard.markManualLog, lang)}
                    title={t(UI_TEXT.dashboard.markManualLog, lang)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                  >
                    <CalendarCheck2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom Row: Dynamic Smart Coach + Recent PRs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#12161F] p-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#C8F135]" />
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

          <div className="space-y-2.5">
            {visibleInsights.map((ins) => (
              <div
                key={ins.id}
                className="flex items-start gap-2.5 rounded-xl border border-white/6 bg-[#0C0F16] p-3"
              >
                {ins.severity === 'caution' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                ) : ins.severity === 'positive' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F135]" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                )}
                <div className="min-w-0 flex-1 space-y-1">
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

        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#12161F] p-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold text-white">
              {t(UI_TEXT.dashboard.recentPrs, lang)}
            </h2>
          </div>

          {recentPrs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0C0F16] p-4 text-xs leading-relaxed text-zinc-400">
              {t(UI_TEXT.dashboard.noPrsYet, lang)}
            </div>
          ) : (
            <div className="divide-y divide-white/8 rounded-xl border border-white/6 bg-[#0C0F16]">
              {recentPrs.map((pr, idx) => {
                const ex = EXERCISES_BY_ID[pr.exerciseId];
                if (!ex) return null;
                return (
                  <div key={idx} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenExercise(ex.id)}
                        className="truncate text-xs font-bold text-white hover:text-[#C8F135]"
                      >
                        {lang === 'fa' ? ex.nameFa : ex.nameEn}
                      </button>
                      <div className="font-num text-[11px] text-zinc-500">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmQuickLog}
            className="w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#12161F] p-5"
          >
            <h3 className="text-base font-bold text-white">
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
                  className="font-num w-full rounded-xl border border-white/12 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white focus:border-[#C8F135] focus:outline-none"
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
                  className="font-num w-full rounded-xl border border-white/12 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white focus:border-[#C8F135] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickLogDayId(null)}
                className="min-h-[42px] rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-bold text-[#090B0E]"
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
