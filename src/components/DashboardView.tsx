import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Info,
  Play,
  Trophy,
} from 'lucide-react';
import {
  ActiveWorkoutDraft,
  CalibrationRecord,
  DayId,
  Language,
  UserProfile,
  WorkoutSession,
} from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID, WORKOUT_DAYS, WORKOUT_DAYS_BY_ID } from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import {
  calculateSessionMetrics,
  calculateWeeklyStats,
  generateSmartInsights,
} from '../utils/coachingEngine';
import { DayCoverGraphic } from './DayCoverGraphic';

interface DashboardViewProps {
  lang: Language;
  profile: UserProfile;
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  calibrations: Record<string, CalibrationRecord>;
  onStartWorkout: (dayId: DayId) => void;
  onResumeDraft: () => void;
  onOpenPlanDay: (dayId: DayId) => void;
  onOpenExercise: (exerciseId: string) => void;
  onQuickLogCompletedDay: (dayId: DayId, dateISO: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  profile,
  sessions,
  activeDraft,
  calibrations,
  onStartWorkout,
  onResumeDraft,
  onOpenPlanDay,
  onOpenExercise,
  onQuickLogCompletedDay,
}) => {
  const [quickLogDay, setQuickLogDay] = useState<DayId | null>(null);
  const [quickLogDate, setQuickLogDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );

  const weekly = calculateWeeklyStats(sessions);
  const insights = generateSmartInsights(sessions, ALL_EXERCISES, calibrations, profile);
  const nextPlan = WORKOUT_DAYS_BY_ID[weekly.nextPlannedDay];
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  // Gather real PRs from recent sessions (never fabricated)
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
    onQuickLogCompletedDay(quickLogDay, quickLogDate);
    setQuickLogDay(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Active Draft Resume Banner (if user refreshed/closed mid-workout) */}
      {activeDraft && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8F135]/40 bg-[#C8F135]/10 p-4">
          <div>
            <div className="text-xs font-bold text-[#C8F135]">
              {lang === 'fa' ? 'جلسه تمرینی ذخیره‌شده دارید' : 'Unfinished Workout Saved'}
            </div>
            <p className="mt-0.5 text-sm font-semibold text-white">
              {WORKOUT_DAYS_BY_ID[activeDraft.dayId].title[lang]}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeDraft}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C8F135] px-4 py-2 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{t(UI_TEXT.common.resumeWorkout, lang)}</span>
          </button>
        </section>
      )}

      {/* Primary Hero Focal Anchor: Next Planned Workout */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#13161E]">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-400">
                {profile.name
                  ? lang === 'fa'
                    ? `سلام ${profile.name} · ${t(UI_TEXT.dashboard.greeting, lang)}`
                    : `Welcome back, ${profile.name} · ${t(UI_TEXT.dashboard.greeting, lang)}`
                  : t(UI_TEXT.dashboard.greeting, lang)}
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {nextPlan.title[lang]}
              </h1>
              <p className="text-sm text-zinc-400">
                {t(UI_TEXT.dashboard.nextPlanned, lang)} · {nextPlan.subtitle[lang]} · ~
                <span className="font-num">{nextPlan.estimatedMinutes}</span>{' '}
                {t(UI_TEXT.common.minutes, lang)}
              </p>
              <p className="pt-1 text-xs leading-relaxed text-zinc-300">
                {nextPlan.dayCoachNote[lang]}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartWorkout(nextPlan.id)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#C8F135] px-6 py-3 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105 whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {t(UI_TEXT.common.startWorkout, lang)} (
                  {lang === 'fa' ? `روز ${nextPlan.dayNumber}` : `Day ${nextPlan.dayNumber}`})
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenPlanDay(nextPlan.id)}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-white/12 bg-[#1A1E29] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-[#232837] whitespace-nowrap"
              >
                <span>{lang === 'fa' ? 'مرور حرکات و گرم‌کردن' : 'Review Moves & Warm-Up'}</span>
                <ChevronIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative hidden lg:col-span-5 lg:block">
            <DayCoverGraphic dayId={nextPlan.id} className="h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#13161E]/85 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width KPI Strip */}
      <section
        aria-label={lang === 'fa' ? 'خلاصه هفتگی' : 'Weekly summary metrics'}
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-4">
          <div className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.trainingWeek, lang)}</div>
          <div className="font-num mt-1.5 text-2xl font-bold text-white">
            #{weekly.currentTrainingWeek}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {lang === 'fa'
              ? `${sessions.length} جلسه ثبت‌شده کل`
              : `${sessions.length} total sessions logged`}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-4">
          <div className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.weeklyRate, lang)}</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-num text-2xl font-bold text-[#C8F135]">
              {weekly.weeklyCompletionRate}%
            </span>
            <span className="font-num text-xs text-zinc-400">
              ({weekly.completedDaysThisWeek.length}/3)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-[#C8F135] transition-all"
              style={{ width: `${weekly.weeklyCompletionRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-4">
          <div className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.streak, lang)}</div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-num text-2xl font-bold text-white">{weekly.weekStreak}</span>
            <span className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.weeksUnit, lang)}</span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {weekly.weekStreak > 0
              ? lang === 'fa'
                ? 'تداوم فعال هفتگی'
                : 'Consecutive active weeks'
              : lang === 'fa'
                ? 'اولین تمرین را شروع کنید'
                : 'Complete Session 1 to start'}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-4">
          <div className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.lastSession, lang)}</div>
          <div className="mt-1.5 text-base font-bold text-white truncate">
            {weekly.lastSession
              ? lang === 'fa'
                ? `روز ${WORKOUT_DAYS_BY_ID[weekly.lastSession.dayId].dayNumber}`
                : `Day ${WORKOUT_DAYS_BY_ID[weekly.lastSession.dayId].dayNumber}`
              : '—'}
          </div>
          <div className="font-num mt-1 text-[11px] text-zinc-500">
            {weekly.lastSession ? weekly.lastSession.dateISO : t(UI_TEXT.dashboard.noneLogged, lang)}
          </div>
        </div>
      </section>

      {/* Three Workout Days (Flexible Weekly Schedule) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-white">
            {t(UI_TEXT.dashboard.threeDaySplit, lang)}
          </h2>
          <p className="text-xs text-zinc-400">{t(UI_TEXT.dashboard.flexibleHint, lang)}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {WORKOUT_DAYS.map((day) => {
            const doneThisWeek = weekly.completedDaysThisWeek.includes(day.id);
            const isNext = weekly.nextPlannedDay === day.id;
            const lastDaySess = [...sessions]
              .filter((s) => s.dayId === day.id)
              .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];

            return (
              <article
                key={day.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#13161E] transition ${
                  isNext ? 'border-[#C8F135]/40' : 'border-white/8'
                }`}
              >
                <div>
                  <div className="relative">
                    <DayCoverGraphic dayId={day.id} className="h-24 w-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#13161E] via-[#13161E]/40 to-transparent" />
                    <div className="absolute bottom-2.5 inset-x-4 flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-300">
                        {lang === 'fa' ? `روز ${day.dayNumber}` : `Day ${day.dayNumber}`}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          doneThisWeek ? 'text-emerald-400' : isNext ? 'text-[#C8F135]' : 'text-zinc-400'
                        }`}
                      >
                        {doneThisWeek && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {doneThisWeek
                          ? t(UI_TEXT.common.completed, lang)
                          : isNext
                            ? lang === 'fa'
                              ? 'نوبت بعدی'
                              : 'Up Next'
                            : t(UI_TEXT.common.upcoming, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 p-4">
                    <h3 className="text-base font-bold text-white">
                      {day.id === 'day1'
                        ? lang === 'fa'
                          ? 'سینه، جلو بازو و شکم'
                          : 'Chest, Biceps & Abs'
                        : day.id === 'day2'
                          ? lang === 'fa'
                            ? 'پشت و پشت بازو'
                            : 'Back & Triceps'
                          : lang === 'fa'
                            ? 'پا، سرشانه و شکم'
                            : 'Legs, Shoulders & Abs'}
                    </h3>
                    <p className="text-xs text-zinc-400">{day.subtitle[lang]}</p>
                    <p className="text-[11px] text-zinc-500">
                      {lastDaySess
                        ? `${lang === 'fa' ? 'آخرین اجرا:' : 'Last done:'} ${lastDaySess.dateISO}`
                        : lang === 'fa'
                          ? 'هنوز ثبت نشده'
                          : 'Not yet logged'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/6 p-3.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartWorkout(day.id)}
                      className={`min-h-[42px] flex-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                        isNext
                          ? 'bg-[#C8F135] text-[#0A0B0E] hover:brightness-105'
                          : 'bg-[#1D222E] text-white hover:bg-[#282F40]'
                      }`}
                    >
                      {t(UI_TEXT.common.startWorkout, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPlanDay(day.id)}
                      className="min-h-[42px] rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
                    >
                      {lang === 'fa' ? 'حرکات' : 'Moves'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickLogDay(day.id)}
                    className="flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-lg text-[11px] text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
                  >
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    <span>{t(UI_TEXT.dashboard.markManualLog, lang)}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Row: Smart Coach Observations + Recent Personal Records */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#C8F135]" />
            <h2 className="text-base font-bold text-white">
              {t(UI_TEXT.dashboard.smartCoachTitle, lang)}
            </h2>
          </div>
          <div className="space-y-3">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="flex items-start gap-3 rounded-xl border border-white/6 bg-[#0E1016] p-3.5"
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
                        {lang === 'fa' ? 'مشاهده حرکت' : 'Open Guide'}
                      </button>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">{ins.message[lang]}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              {t(UI_TEXT.dashboard.recentPrs, lang)}
            </h2>
          </div>

          {recentPrs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-[#0E1016] p-5 text-xs leading-relaxed text-zinc-400">
              {t(UI_TEXT.dashboard.noPrsYet, lang)}
            </div>
          ) : (
            <div className="divide-y divide-white/8 rounded-xl border border-white/6 bg-[#0E1016]">
              {recentPrs.map((pr, idx) => {
                const ex = EXERCISES_BY_ID[pr.exerciseId];
                if (!ex) return null;
                return (
                  <div key={idx} className="flex items-center justify-between gap-3 p-3.5">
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

      {/* Quick Manual Date Completion Modal */}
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
              {WORKOUT_DAYS_BY_ID[quickLogDay].title[lang]} —{' '}
              {lang === 'fa'
                ? 'تاریخ واقعی انجام این جلسه را انتخاب کنید (برای ثبت دقیق ست‌ها و وزنه‌ها، حالت تمرین زنده توصیه می‌شود).'
                : 'Select the actual date you trained (for full set & weight tracking, use Live Workout Mode).'}
            </p>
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
