import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Info,
  ListChecks,
  Play,
} from 'lucide-react';
import {
  CalibrationRecord,
  DayId,
  Language,
  RestSettings,
  WorkoutSession,
} from '../types/workout';
import {
  COACH_PROGRAM_ASSESSMENT,
  MUSCLE_LABELS,
  WORKOUT_DAYS,
  WORKOUT_DAYS_BY_ID,
} from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import {
  estimateDayDurationMinutes,
  evaluateProgression,
  formatWeightDisplay,
} from '../utils/coachingEngine';

interface WorkoutPlanViewProps {
  lang: Language;
  selectedDay: DayId;
  onSelectDay: (dayId: DayId) => void;
  restSettings: RestSettings;
  sessions: WorkoutSession[];
  calibrations: Record<string, CalibrationRecord>;
  selectedVariations: Record<string, string>;
  onStartWorkout: (dayId: DayId) => void;
  onOpenWarmup: (dayId: DayId) => void;
  onSelectExercise: (exerciseId: string) => void;
}

export const WorkoutPlanView: React.FC<WorkoutPlanViewProps> = ({
  lang,
  selectedDay,
  onSelectDay,
  restSettings,
  sessions,
  calibrations,
  onStartWorkout,
  onOpenWarmup,
  onSelectExercise,
}) => {
  const [subTab, setSubTab] = useState<'exercises' | 'review'>('exercises');
  const [showDayNote, setShowDayNote] = useState(false);

  const dayPlan = WORKOUT_DAYS_BY_ID[selectedDay];
  const estimatedMinutes = estimateDayDurationMinutes(dayPlan.exercises, restSettings);
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8">
      {/* Compact Day Selector Tabs with Gliding Spring Indicator */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/8 bg-[#13161E] p-1.5">
        {WORKOUT_DAYS.map((day) => {
          const isSelected = selectedDay === day.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                onSelectDay(day.id);
                setShowDayNote(false);
              }}
              className={`relative min-h-[48px] rounded-xl px-2 py-2 text-center transition-colors ${
                isSelected ? 'text-[#0A0B0E]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="plan-day-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#C8F135] shadow-sm"
                />
              )}
              <div className="relative z-10 text-xs font-extrabold">
                {lang === 'fa' ? `روز ${day.dayNumber}` : `Day ${day.dayNumber}`}
              </div>
              <div
                className={`relative z-10 mt-0.5 truncate text-[10px] ${
                  isSelected ? 'font-semibold text-[#0A0B0E]/80' : 'text-zinc-500'
                }`}
              >
                {day.id === 'day1'
                  ? lang === 'fa'
                    ? 'سینه، جلو بازو'
                    : 'Chest · Bi'
                  : day.id === 'day2'
                    ? lang === 'fa'
                      ? 'پشت، پشت بازو'
                      : 'Back · Tri'
                    : lang === 'fa'
                      ? 'پا، سرشانه'
                      : 'Legs · Shld'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Clean Modern Day Summary Card (Zero background image clash!) */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#161A24] via-[#13161E] to-[#0F1219]">
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#C8F135]" />
                <span className="text-[11px] font-semibold text-[#C8F135]">
                  {dayPlan.subtitle[lang]} · ~<span className="font-num">{estimatedMinutes}</span>{' '}
                  {t(UI_TEXT.common.minutes, lang)}
                </span>
              </div>
              <h1 className="mt-1.5 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {dayPlan.title[lang]}
              </h1>
            </div>
            <span className="font-num shrink-0 rounded-xl border border-white/8 bg-[#0B0E14] px-2.5 py-1 text-lg font-black text-zinc-500">
              0{dayPlan.dayNumber}
            </span>
          </div>

          {/* Primary + Warm-Up Actions (Thumb-friendly 2-button bar) */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onStartWorkout(dayPlan.id)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#C8F135] px-4 py-2.5 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.99]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{t(UI_TEXT.common.startWorkout, lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenWarmup(dayPlan.id)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/15 active:scale-[0.99]"
            >
              <Flame className="h-4 w-4 text-[#C8F135]" />
              <span>
                {lang === 'fa' ? 'گرم‌کردن این روز (۳–۵ دقیقه)' : 'Day Warm-Up (3–5 min)'}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Coach Note (Zero wall-of-text clutter) */}
        <div className="border-t border-white/8 bg-[#0E1118]">
          <button
            type="button"
            onClick={() => setShowDayNote((prev) => !prev)}
            className="flex min-h-[42px] w-full items-center justify-between gap-2 px-4 py-2 text-start text-xs text-zinc-400 transition hover:text-zinc-200 sm:px-5"
          >
            <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
              <Info className="h-3.5 w-3.5 text-[#C8F135]" />
              <span>{lang === 'fa' ? 'نکته مربی برای این جلسه' : 'Coach note for today'}</span>
            </span>
            {showDayNote ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showDayNote && (
            <p className="px-4 pb-3.5 text-xs leading-relaxed text-zinc-300 sm:px-5">
              {dayPlan.dayCoachNote[lang]}
            </p>
          )}
        </div>
      </section>

      {/* Clean 2-Option Toggle: Exercise List | Coach Review */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#13161E] p-1">
        <button
          type="button"
          onClick={() => setSubTab('exercises')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
            subTab === 'exercises'
              ? 'bg-white text-[#0A0B0E]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ListChecks className="h-4 w-4" />
          <span>
            {lang === 'fa' ? 'حرکات این روز' : 'Exercises'} (
            <span className="font-num">{dayPlan.exercises.length}</span>)
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('review')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
            subTab === 'review'
              ? 'bg-white text-[#0A0B0E]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          <span>{t(UI_TEXT.plan.programReviewTitle, lang)}</span>
        </button>
      </div>

      {/* TAB 1: SCANNABLE, ONE-HANDED EXERCISE LIST */}
      {subTab === 'exercises' && (
        <div className="space-y-2">
          {dayPlan.exercises.map((ex) => {
            const prog = evaluateProgression(ex, sessions, calibrations[ex.id]);
            const weightText = formatWeightDisplay(prog.recommendedWeightKg, ex.weightMode, lang);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => onSelectExercise(ex.id)}
                className="group flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-[#13161E] p-3.5 text-start transition hover:border-[#C8F135]/40 hover:bg-[#171B25] active:scale-[0.99]"
              >
                <span className="font-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1C212E] text-xs font-extrabold text-[#C8F135]">
                  {ex.order}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-white group-hover:text-[#C8F135]">
                    {lang === 'fa' ? ex.nameFa : ex.nameEn}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-400">
                    <span className="font-num font-bold text-zinc-200">
                      {ex.prescribedSets}×{ex.targetReps}
                    </span>
                    <span aria-hidden="true" className="text-zinc-600">·</span>
                    <span className="truncate">
                      {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m][lang]).join('، ')}
                    </span>
                    {prog.recommendedWeightKg !== null && (
                      <>
                        <span aria-hidden="true" className="text-zinc-600">·</span>
                        <span className="font-medium text-emerald-400">{weightText}</span>
                      </>
                    )}
                  </div>
                </div>

                <ChevronIcon className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:text-[#C8F135]" />
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 2: HONEST COACH'S PROGRAM ASSESSMENT */}
      {subTab === 'review' && (
        <section className="space-y-3 rounded-2xl border border-amber-500/25 bg-[#13161E] p-4">
          <div>
            <h2 className="text-sm font-bold text-amber-300">
              {t(UI_TEXT.plan.programReviewTitle, lang)}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {t(UI_TEXT.plan.programReviewSubtitle, lang)}
            </p>
          </div>

          <div className="space-y-3">
            {COACH_PROGRAM_ASSESSMENT.map((item) => (
              <article
                key={item.id}
                className="space-y-2 rounded-xl border border-white/8 bg-[#0E1016] p-3.5"
              >
                <div className="text-[11px] font-semibold text-amber-400">
                  {item.dayScope[lang]}
                </div>
                <h3 className="text-xs font-bold text-white">{item.title[lang]}</h3>
                <p className="text-xs leading-relaxed text-zinc-300">{item.observation[lang]}</p>
                <div className="rounded-lg bg-[#141822] p-2.5 text-xs leading-relaxed text-zinc-200">
                  <span className="font-semibold text-[#C8F135]">
                    {lang === 'fa' ? 'پیشنهاد مربی: ' : 'Coach Tip: '}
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
