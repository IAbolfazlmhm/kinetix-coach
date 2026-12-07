import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Flame,
  HeartPulse,
  Play,
  Wrench,
} from 'lucide-react';
import {
  CalibrationRecord,
  DayId,
  Language,
  WorkoutSession,
} from '../types/workout';
import {
  COACH_PROGRAM_ASSESSMENT,
  MUSCLE_LABELS,
  RECOVERY_EDUCATION,
  WORKOUT_DAYS,
  WORKOUT_DAYS_BY_ID,
} from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import { evaluateProgression, formatWeightDisplay } from '../utils/coachingEngine';
import { DayCoverGraphic } from './DayCoverGraphic';

interface WorkoutPlanViewProps {
  lang: Language;
  initialDayId?: DayId;
  sessions: WorkoutSession[];
  calibrations: Record<string, CalibrationRecord>;
  selectedVariations: Record<string, string>;
  onStartWorkout: (dayId: DayId) => void;
  onSelectExercise: (exerciseId: string) => void;
}

export const WorkoutPlanView: React.FC<WorkoutPlanViewProps> = ({
  lang,
  initialDayId = 'day1',
  sessions,
  calibrations,
  selectedVariations,
  onStartWorkout,
  onSelectExercise,
}) => {
  const [activeDay, setActiveDay] = useState<DayId>(initialDayId);
  const [subTab, setSubTab] = useState<'exercises' | 'warmup' | 'review'>('exercises');

  const dayPlan = WORKOUT_DAYS_BY_ID[activeDay];
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-white">{t(UI_TEXT.plan.title, lang)}</h1>
        <p className="text-sm text-zinc-400">{t(UI_TEXT.plan.subtitle, lang)}</p>
      </header>

      {/* Day Selector Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/8 bg-[#13161E] p-1.5">
        {WORKOUT_DAYS.map((day) => {
          const isSelected = activeDay === day.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setActiveDay(day.id)}
              className={`min-h-[48px] rounded-xl px-3 py-2 text-center transition ${
                isSelected
                  ? 'bg-[#C8F135] text-[#0A0B0E]'
                  : 'text-zinc-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold">
                {lang === 'fa' ? `روز ${day.dayNumber}` : `Day ${day.dayNumber}`}
              </div>
              <div
                className={`mt-0.5 truncate text-[11px] ${
                  isSelected ? 'text-[#0A0B0E]/80 font-medium' : 'text-zinc-500'
                }`}
              >
                {day.id === 'day1'
                  ? lang === 'fa'
                    ? 'سینه، جلو بازو، شکم'
                    : 'Chest · Biceps · Abs'
                  : day.id === 'day2'
                    ? lang === 'fa'
                      ? 'پشت، پشت بازو'
                      : 'Back · Triceps'
                    : lang === 'fa'
                      ? 'پا، سرشانه، شکم'
                      : 'Legs · Shoulders · Abs'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#13161E]">
        <div className="relative">
          <DayCoverGraphic dayId={dayPlan.id} className="h-32 w-full sm:h-36" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#13161E] via-[#13161E]/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
            <div>
              <h2 className="text-xl font-bold text-white">{dayPlan.title[lang]}</h2>
              <p className="mt-1 text-xs text-zinc-300">
                {dayPlan.subtitle[lang]} · ~
                <span className="font-num">{dayPlan.estimatedMinutes}</span>{' '}
                {t(UI_TEXT.common.minutes, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartWorkout(dayPlan.id)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C8F135] px-5 py-2.5 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105 whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{t(UI_TEXT.common.startWorkout, lang)}</span>
            </button>
          </div>
        </div>

        <div className="border-t border-white/8 bg-[#10131A] px-4 py-3 text-xs leading-relaxed text-zinc-300 sm:px-5">
          <span className="font-semibold text-[#C8F135]">
            {t(UI_TEXT.common.coachNotes, lang)}:{' '}
          </span>
          {dayPlan.dayCoachNote[lang]}
        </div>
      </section>

      {/* Sub-Navigation: Prescribed Exercises | Warm-Up & Recovery | Coach's Program Review */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/8 pb-3">
        <button
          type="button"
          onClick={() => setSubTab('exercises')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
            subTab === 'exercises'
              ? 'bg-white text-[#0A0B0E]'
              : 'bg-[#13161E] text-zinc-400 hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>
            {lang === 'fa' ? `حرکات روز ${dayPlan.dayNumber}` : `Day ${dayPlan.dayNumber} Exercises`} ({dayPlan.exercises.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('warmup')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
            subTab === 'warmup'
              ? 'bg-white text-[#0A0B0E]'
              : 'bg-[#13161E] text-zinc-400 hover:text-white'
          }`}
        >
          <Flame className="h-4 w-4" />
          <span>{t(UI_TEXT.dashboard.quickWarmup, lang)}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('review')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
            subTab === 'review'
              ? 'bg-white text-[#0A0B0E]'
              : 'bg-[#13161E] text-zinc-400 hover:text-white'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          <span>{t(UI_TEXT.plan.programReviewTitle, lang)}</span>
        </button>
      </div>

      {/* TAB 1: EXACT PRESCRIBED EXERCISES */}
      {subTab === 'exercises' && (
        <div className="divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/8 bg-[#13161E]">
          {dayPlan.exercises.map((ex) => {
            const prog = evaluateProgression(ex, sessions, calibrations[ex.id]);
            const confirmedVar = ex.variationOptions?.find(
              (v) => v.id === selectedVariations[ex.id]
            );
            return (
              <div
                key={ex.id}
                className="flex flex-col gap-3 p-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <span className="font-num mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1C202B] text-xs font-bold text-[#C8F135]">
                    {ex.order}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="text-sm font-bold text-white">
                        {lang === 'fa' ? ex.nameFa : ex.nameEn}
                      </h3>
                      <span className="ltr-inline text-xs text-zinc-500">
                        {lang === 'fa' ? ex.nameEn : ex.nameFa}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                      <span className="font-num font-semibold text-zinc-200">
                        {ex.prescribedSets} {t(UI_TEXT.common.sets, lang)} × {ex.targetReps}{' '}
                        {t(UI_TEXT.common.reps, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m][lang]).join('، ')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-zinc-300">
                        {formatWeightDisplay(prog.recommendedWeightKg, ex.weightMode, lang)}
                      </span>
                    </div>

                    {ex.isAmbiguousName && (
                      <div className="flex items-center gap-1.5 pt-0.5 text-[11px] text-amber-300">
                        <Wrench className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {confirmedVar
                            ? `${lang === 'fa' ? 'تأییدشده:' : 'Confirmed:'} ${confirmedVar.label[lang]}`
                            : t(UI_TEXT.common.ambiguousTag, lang)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectExercise(ex.id)}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#1B1F2A] px-3.5 py-2 text-xs font-semibold text-zinc-100 transition hover:border-[#C8F135]/50 hover:text-[#C8F135] whitespace-nowrap"
                >
                  <span>{t(UI_TEXT.common.viewCoachGuide, lang)}</span>
                  <ChevronIcon className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: DAY WARM-UP & RECOVERY EDUCATION */}
      {subTab === 'warmup' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/8 bg-[#13161E] p-5">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">
                {t(UI_TEXT.plan.warmupSectionTitle, lang)}
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-zinc-400">
              {lang === 'fa'
                ? 'ست‌های گرم‌کردن هیچ‌گاه به عنوان ست کاری شمرده نمی‌شوند؛ هدف آماده‌سازی مفاصل، سیستم عصبی و پیدا کردن مسیر حرکتی دقیق است.'
                : 'Warm-up sets are never counted toward your prescribed working sets. Their sole job is joint prep, blood flow, and grooving crisp technique.'}
            </p>

            <div className="mt-4 space-y-3">
              {dayPlan.warmupRoutine.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/8 bg-[#0E1016] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">
                      {idx + 1}. {item.title[lang]}
                    </h3>
                    <span className="font-num text-xs font-semibold text-[#C8F135]">
                      {item.durationOrReps[lang]}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    {item.detail[lang]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/8 bg-[#13161E] p-5">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">
                {t(UI_TEXT.plan.recoveryTab, lang)}
              </h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {RECOVERY_EDUCATION.map((topic) => (
                <article
                  key={topic.id}
                  className="space-y-2.5 rounded-xl border border-white/8 bg-[#0E1016] p-4"
                >
                  <h3 className="text-sm font-bold text-white">{topic.title[lang]}</h3>
                  <p className="text-xs leading-relaxed text-zinc-300">{topic.summary[lang]}</p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-400">
                    {topic.bullets.map((b, i) => (
                      <li key={i}>• {b[lang]}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: HONEST COACH'S PROFESSIONAL PROGRAM ASSESSMENT */}
      {subTab === 'review' && (
        <section className="space-y-4 rounded-2xl border border-amber-500/25 bg-[#13161E] p-5">
          <div>
            <h2 className="text-base font-bold text-amber-300">
              {t(UI_TEXT.plan.programReviewTitle, lang)}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
              {t(UI_TEXT.plan.programReviewSubtitle, lang)}
            </p>
          </div>

          <div className="space-y-4">
            {COACH_PROGRAM_ASSESSMENT.map((item) => (
              <article
                key={item.id}
                className="space-y-2 rounded-xl border border-white/8 bg-[#0E1016] p-4"
              >
                <div className="text-[11px] font-semibold text-amber-400">
                  {item.dayScope[lang]}
                </div>
                <h3 className="text-sm font-bold text-white">{item.title[lang]}</h3>
                <p className="text-xs leading-relaxed text-zinc-300">{item.observation[lang]}</p>
                <div className="rounded-lg bg-[#141822] p-3 text-xs leading-relaxed text-zinc-200">
                  <span className="font-semibold text-[#C8F135]">
                    {lang === 'fa' ? 'راهکار عملی مربی: ' : 'Practical Coaching Advice: '}
                  </span>
                  {item.practicalSuggestion[lang]}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
