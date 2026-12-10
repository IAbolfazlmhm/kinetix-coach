import React, { useState } from 'react';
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
  Trophy,
} from 'lucide-react';
import {
  ActiveWorkoutDraft,
  CalibrationRecord,
  DayId,
  Language,
  RestSettings,
  UserProfile,
  WorkoutSession,
} from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID, WORKOUT_DAYS, WORKOUT_DAYS_BY_ID } from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import {
  calculateSessionMetrics,
  calculateWeeklyStats,
  estimateDayDurationMinutes,
  generateSmartInsights,
  getLocalDateISO,
} from '../utils/coachingEngine';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardViewProps {
  lang: Language;
  profile: UserProfile;
  restSettings: RestSettings;
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  calibrations: Record<string, CalibrationRecord>;
  onStartWorkout: (dayId: DayId) => void;
  onResumeDraft: () => void;
  onOpenPlanDay: (dayId: DayId) => void;
  onOpenWarmup: (dayId: DayId) => void;
  onOpenExercise: (exerciseId: string) => void;
  onQuickLogCompletedDay: (dayId: DayId, dateISO: string, durationMinutes?: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  profile,
  restSettings,
  sessions,
  activeDraft,
  calibrations,
  onStartWorkout,
  onResumeDraft,
  onOpenPlanDay,
  onOpenWarmup,
  onOpenExercise,
  onQuickLogCompletedDay,
}) => {
  const [quickLogDay, setQuickLogDay] = useState<DayId | null>(null);
  const [quickLogDate, setQuickLogDate] = useState<string>(() => getLocalDateISO());
  const [quickLogDuration, setQuickLogDuration] = useState<string>('65');
  const [showAllInsights, setShowAllInsights] = useState(false);

  const openQuickLogModal = (dayId: DayId) => {
    const est = estimateDayDurationMinutes(WORKOUT_DAYS_BY_ID[dayId].exercises, restSettings);
    setQuickLogDate(getLocalDateISO());
    setQuickLogDuration(String(est));
    setQuickLogDay(dayId);
  };

  const weekly = calculateWeeklyStats(sessions);
  const insights = generateSmartInsights(sessions, ALL_EXERCISES, calibrations, profile);
  const visibleInsights = showAllInsights ? insights : insights.slice(0, 1);
  const nextPlan = WORKOUT_DAYS_BY_ID[weekly.nextPlannedDay];
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  const recentPrs = React.useMemo(() => {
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
      const summary = calculateSessionMetrics(
        sess,
        prior,
        EXERCISES_BY_ID,
        WORKOUT_DAYS_BY_ID[sess.dayId].exercises.length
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
  }, [sessions]);

  const handleConfirmQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickLogDay || !quickLogDate) return;
    const mins = Math.max(1, Math.min(360, parseInt(quickLogDuration, 10) || 60));
    onQuickLogCompletedDay(quickLogDay, quickLogDate, mins);
    setQuickLogDay(null);
  };

  const nextPlanEstimatedMinutes = estimateDayDurationMinutes(nextPlan.exercises, restSettings);

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-8">
      {/* Unfinished Workout Resume Banner */}
      {activeDraft && (
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-[#C8F135]/40 bg-[#C8F135]/10 p-4">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#C8F135]">
              {lang === 'fa' ? 'جلسه ناتمام ذخیره شده' : 'Workout in Progress'}
            </div>
            <p className="mt-0.5 truncate text-sm font-bold text-white">
              {WORKOUT_DAYS_BY_ID[activeDraft.dayId].title[lang]}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeDraft}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{t(UI_TEXT.common.resumeWorkout, lang)}</span>
          </button>
        </section>
      )}

      {/* Clean Mobile-First Focal Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#171C28] via-[#121620] to-[#0D1017] p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -end-20 h-52 w-52 rounded-full bg-[#C8F135]/10 blur-3xl"
        />

        <div className="relative space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8F135]">
              <span className="h-2 w-2 rounded-full bg-[#C8F135]" />
              {profile.name
                ? lang === 'fa'
                  ? `سلام ${profile.name} · ${t(UI_TEXT.dashboard.nextPlanned, lang)}`
                  : `Hi ${profile.name} · ${t(UI_TEXT.dashboard.nextPlanned, lang)}`
                : t(UI_TEXT.dashboard.nextPlanned, lang)}
            </span>
            <span className="rounded-lg bg-white/6 px-2.5 py-1 text-xs font-bold text-zinc-300">
              <span className="font-num">~{nextPlanEstimatedMinutes}</span>{' '}
              {t(UI_TEXT.common.minutes, lang)}
            </span>
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {nextPlan.title[lang]}
            </h1>
            <p className="mt-1 text-xs font-medium text-zinc-400">{nextPlan.subtitle[lang]}</p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center">
            <button
              type="button"
              onClick={() => onStartWorkout(nextPlan.id)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C8F135] px-6 py-3 text-sm font-extrabold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.99]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {lang === 'fa'
                  ? `شروع تمرین روز ${nextPlan.dayNumber}`
                  : `Start Day ${nextPlan.dayNumber} Workout`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPlanDay(nextPlan.id)}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.08]"
            >
              <span>{lang === 'fa' ? 'مرور حرکات' : 'Review Moves'}</span>
              <ChevronIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Dedicated Warm-Up Entry Card (1–2 km walk tailored) */}
      <button
        type="button"
        onClick={() => onOpenWarmup(nextPlan.id)}
        className="group flex w-full items-center gap-3.5 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#0F1A16] to-[#131720] p-4 text-start transition hover:border-emerald-400/45 active:scale-[0.99]"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
          <Footprints className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <span>
              {lang === 'fa'
                ? `گرم‌کردن روز ${nextPlan.dayNumber} (۳–۵ دقیقه)`
                : `Day ${nextPlan.dayNumber} Warm-Up (3–5 min)`}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-emerald-300/90">
            {lang === 'fa'
              ? 'پیاده‌روی ۱–۲ کیلومتری کافیست — بدون نیاز به تردمیل'
              : 'Your 1–2 km walk covers cardio — skip the treadmill'}
          </p>
        </div>
        <ChevronIcon className="h-4 w-4 shrink-0 text-emerald-400 transition group-hover:translate-x-0.5" />
      </button>

      {/* Clean 2x2 / 4-Column KPI Strip (Proper RTL typography — .font-num strictly on digits!) */}
      <section
        aria-label={lang === 'fa' ? 'خلاصه هفتگی' : 'Weekly summary metrics'}
        className="grid grid-cols-2 gap-2.5 lg:grid-cols-4"
      >
        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.trainingWeek, lang)}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-xs font-semibold text-zinc-400">
              {lang === 'fa' ? 'هفته' : 'Week'}
            </span>
            <span className="font-num text-xl font-extrabold text-white">
              {weekly.currentTrainingWeek}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            <span className="font-num">{sessions.length}</span>{' '}
            {lang === 'fa' ? 'جلسه ثبت‌شده' : 'logged'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.weeklyRate, lang)}</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-num text-xl font-extrabold text-[#C8F135]">
              {weekly.weeklyCompletionRate}%
            </span>
            <span className="font-num text-[11px] text-zinc-500">
              {weekly.completedDaysThisWeek.length}/3
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-[#C8F135] transition-all"
              style={{ width: `${weekly.weeklyCompletionRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.streak, lang)}</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-num text-xl font-extrabold text-white">{weekly.weekStreak}</span>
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

        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-3.5">
          <div className="text-[11px] text-zinc-400">{t(UI_TEXT.dashboard.lastSession, lang)}</div>
          <div className="mt-1 truncate text-base font-extrabold text-white">
            {weekly.lastSession
              ? lang === 'fa'
                ? `روز ${WORKOUT_DAYS_BY_ID[weekly.lastSession.dayId].dayNumber}`
                : `Day ${WORKOUT_DAYS_BY_ID[weekly.lastSession.dayId].dayNumber}`
              : '—'}
          </div>
          <div className="mt-1 truncate text-[11px] text-zinc-500">
            {weekly.lastSession ? (
              <span className="font-num">{weekly.lastSession.dateISO}</span>
            ) : (
              t(UI_TEXT.dashboard.noneLogged, lang)
            )}
          </div>
        </div>
      </section>

      {/* Clean 3-Day Split Cards (Zero noisy background graphics!) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-white">
            {t(UI_TEXT.dashboard.threeDaySplit, lang)}
          </h2>
          <span className="text-[11px] text-zinc-500">
            {lang === 'fa' ? 'تکرار هفتگی' : 'Weekly split'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {WORKOUT_DAYS.map((day) => {
            const doneThisWeek = weekly.completedDaysThisWeek.includes(day.id);
            const isNext = weekly.nextPlannedDay === day.id;
            const shortTitle =
              day.id === 'day1'
                ? lang === 'fa'
                  ? 'سینه، جلو بازو و شکم'
                  : 'Chest, Biceps & Abs'
                : day.id === 'day2'
                  ? lang === 'fa'
                    ? 'پشت و پشت بازو'
                    : 'Back & Triceps'
                  : lang === 'fa'
                    ? 'پا، سرشانه و شکم'
                    : 'Legs, Shoulders & Abs';

            return (
              <article
                key={day.id}
                className={`flex flex-col justify-between rounded-2xl border bg-[#13161E] p-4 transition ${
                  isNext ? 'border-[#C8F135]/40' : 'border-white/8'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="text-zinc-400">
                        {lang === 'fa' ? `روز ${day.dayNumber}` : `Day ${day.dayNumber}`}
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
                    <h3 className="mt-1 text-sm font-extrabold text-white">{shortTitle}</h3>
                    <p className="mt-0.5 text-[11px] text-zinc-400">{day.subtitle[lang]}</p>
                  </div>

                  <span
                    className={`font-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                      isNext
                        ? 'bg-[#C8F135]/15 text-[#C8F135]'
                        : 'bg-white/5 text-zinc-500'
                    }`}
                  >
                    0{day.dayNumber}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartWorkout(day.id)}
                    className={`min-h-[40px] flex-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      isNext
                        ? 'bg-[#C8F135] text-[#0A0B0E] hover:brightness-105'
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

      {/* Bottom Row: Concise Smart Coach + Recent PRs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-4 lg:col-span-7">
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
                      ? `همه (${insights.length})`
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
                className="flex items-start gap-2.5 rounded-xl border border-white/6 bg-[#0E1016] p-3"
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

        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold text-white">
              {t(UI_TEXT.dashboard.recentPrs, lang)}
            </h2>
          </div>

          {recentPrs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0E1016] p-4 text-xs leading-relaxed text-zinc-400">
              {t(UI_TEXT.dashboard.noPrsYet, lang)}
            </div>
          ) : (
            <div className="divide-y divide-white/8 rounded-xl border border-white/6 bg-[#0E1016]">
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
                      <div className="font-num text-[11px] text-zinc-500">{pr.sessionDate}</div>
                    </div>
                    <div className="font-num shrink-0 text-sm font-bold text-[#C8F135]">
                      {pr.type === 'max_weight'
                        ? `${pr.value} kg`
                        : `${pr.value} ${t(UI_TEXT.common.reps, lang)}`}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Offline PWA Install Card (shown cleanly when installable) */}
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
            className="w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#13161E] p-5"
          >
            <h3 className="text-base font-bold text-white">
              {lang === 'fa' ? 'ثبت سریع تکمیل جلسه تمرین' : 'Quick Log Completed Workout'}
            </h3>
            <p className="text-xs leading-relaxed text-zinc-400">
              {WORKOUT_DAYS_BY_ID[quickLogDay].title[lang]}
            </p>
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
                onClick={() => setQuickLogDay(null)}
                className="min-h-[42px] rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-bold text-[#0A0B0E]"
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
