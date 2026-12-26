import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  ListChecks,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  CalibrationRecord,
  DayId,
  Language,
  RestSettings,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from '../types/workout';
import { EXERCISES_BY_ID, MUSCLE_LABELS } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, t } from '../data/i18n';
import {
  estimateDayDurationMinutes,
  evaluateProgression,
  formatWeightDisplay,
} from '../utils/coachingEngine';
import {
  getDayPrimaryMuscles,
  getExerciseRestSeconds,
  resolveDayExercises,
  summarizeDaySubtitle,
} from '../utils/programEngine';
import { ProgramBalancePanel } from './ProgramBalancePanel';

interface WorkoutPlanViewProps {
  lang: Language;
  weightUnit: WeightUnit;
  program: WorkoutProgram;
  selectedDay: DayId;
  onSelectDay: (dayId: DayId) => void;
  restSettings: RestSettings;
  sessions: WorkoutSession[];
  calibrations: Record<string, CalibrationRecord>;
  selectedVariations: Record<string, string>;
  onStartWorkout: (dayId: DayId) => void;
  onOpenWarmup: (dayId: DayId) => void;
  onSelectExercise: (exerciseId: string) => void;
  onOpenBuilder: () => void;
}

export const WorkoutPlanView: React.FC<WorkoutPlanViewProps> = ({
  lang,
  weightUnit,
  program,
  selectedDay,
  onSelectDay,
  restSettings,
  sessions,
  calibrations,
  onStartWorkout,
  onOpenWarmup,
  onSelectExercise,
  onOpenBuilder,
}) => {
  const [subTab, setSubTab] = useState<'exercises' | 'review'>('exercises');
  const dayPlan = program.days.find((d) => d.id === selectedDay) ?? program.days[0];
  const dayIndex = program.days.findIndex((d) => d.id === dayPlan?.id);
  const resolvedExercises = useMemo(
    () => resolveDayExercises(dayPlan, EXERCISES_BY_ID),
    [dayPlan]
  );
  const focusMuscles = useMemo(
    () => getDayPrimaryMuscles(dayPlan, EXERCISES_BY_ID),
    [dayPlan]
  );
  const estimatedMinutes = estimateDayDurationMinutes(resolvedExercises, restSettings);
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  if (!dayPlan) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-white/15 bg-[#12161F] p-8 text-center space-y-4">
        <p className="text-sm text-zinc-300">
          {lang === 'fa' ? 'این برنامه هنوز هیچ روزی ندارد.' : 'This program has no workout days yet.'}
        </p>
        <button
          type="button"
          onClick={onOpenBuilder}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C8F135] px-5 text-xs font-bold text-[#090B0E]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{lang === 'fa' ? 'ساخت برنامه' : 'Open Plan Builder'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8">
      {/* Header Row with Program Name & Customize CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-extrabold text-white sm:text-2xl">
            {program.name[lang]}
          </h1>
          <p className="text-xs text-zinc-400">
            {lang === 'fa'
              ? `${fmtNum(program.days.length, lang)} روز تمرینی · هدف هفتگی ${fmtNum(program.daysPerWeekGoal, lang)} جلسه`
              : `${program.days.length} workout day${program.days.length === 1 ? '' : 's'} · ${program.daysPerWeekGoal}× / week goal`}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenBuilder}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C8F135]/40 bg-[#C8F135]/12 px-3.5 py-2 text-xs font-bold text-[#C8F135] transition hover:bg-[#C8F135]/20"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{lang === 'fa' ? 'ویرایش / تغییر برنامه' : 'Edit / Switch Plan'}</span>
        </button>
      </div>

      {/* Scrollable Dynamic Day Selector Pills */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/8 bg-[#12161F] p-1.5">
        {program.days.map((day, idx) => {
          const isSelected = day.id === dayPlan.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`relative min-h-[48px] min-w-[96px] flex-1 shrink-0 rounded-xl px-3 py-2 text-center transition-colors ${
                isSelected ? 'text-[#090B0E]' : 'text-zinc-400 hover:text-white'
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
                {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `Day ${idx + 1}`}
              </div>
              <div
                className={`relative z-10 mt-0.5 truncate text-[10px] max-w-[130px] mx-auto ${
                  isSelected ? 'font-semibold text-[#090B0E]/80' : 'text-zinc-500'
                }`}
              >
                {day.name[lang]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Clean Day Summary Card */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#161B27] via-[#12161F] to-[#0E1118] p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-white">{dayPlan.name[lang]}</h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {summarizeDaySubtitle(dayPlan, EXERCISES_BY_ID, lang)}
              {' · '}
              {lang === 'fa' ? (
                <span className="font-num" dir="rtl">
                  حدود {fmtNum(estimatedMinutes, lang)}
                </span>
              ) : (
                <span className="font-num" dir="ltr">~{estimatedMinutes}</span>
              )}{' '}
              {t(UI_TEXT.common.minutes, lang)}
            </p>
            {focusMuscles.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {focusMuscles.slice(0, 5).map((m) => (
                  <span
                    key={m}
                    className="rounded-lg bg-white/[0.05] border border-white/8 px-2 py-0.5 text-[10px] font-semibold text-zinc-300"
                  >
                    {MUSCLE_LABELS[m][lang].split(' (')[0]}
                  </span>
                ))}
              </div>
            )}
          </div>
          <span className="font-num flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C8F135]/15 text-sm font-black text-[#C8F135]">
            {fmtNum(`0${dayIndex + 1}`, lang)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onStartWorkout(dayPlan.id)}
            disabled={resolvedExercises.length === 0}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#C8F135] px-4 py-2.5 text-xs font-extrabold text-[#090B0E] transition hover:brightness-105 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{t(UI_TEXT.common.startWorkout, lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenWarmup(dayPlan.id)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/15"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{t(UI_TEXT.nav.warmup, lang)}</span>
          </button>
        </div>
      </section>

      {/* Exercises / Balance Audit Sub-Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/8 bg-[#12161F] p-1">
        <button
          type="button"
          onClick={() => setSubTab('exercises')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
            subTab === 'exercises'
              ? 'bg-white/12 text-white'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <ListChecks className="h-3.5 w-3.5" />
          <span>{lang === 'fa' ? 'لیست حرکات' : 'Exercises'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('review')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
            subTab === 'review'
              ? 'bg-white/12 text-white'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#C8F135]" />
          <span>{lang === 'fa' ? 'تحلیل تعادل برنامه' : 'Balance Audit'}</span>
        </button>
      </div>

      {subTab === 'review' ? (
        <ProgramBalancePanel program={program} exercisesById={EXERCISES_BY_ID} lang={lang} />
      ) : resolvedExercises.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#12161F] p-8 text-center space-y-3">
          <p className="text-xs text-zinc-400">
            {lang === 'fa'
              ? 'هنوز حرکتی به این روز اضافه نشده است.'
              : 'No exercises in this day yet.'}
          </p>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C8F135] px-4 text-xs font-bold text-[#090B0E]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{lang === 'fa' ? 'افزودن حرکت در سازنده برنامه' : 'Add Moves in Builder'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {resolvedExercises.map((ex, idx) => {
            const prog = evaluateProgression(ex, sessions, calibrations[ex.id]);
            const restSec = getExerciseRestSeconds(ex, restSettings);
            return (
              <button
                key={`${ex.id}-${idx}`}
                type="button"
                onClick={() => onSelectExercise(ex.id)}
                className="group flex w-full items-center gap-3.5 rounded-2xl border border-white/8 bg-[#12161F] p-3.5 text-start transition hover:border-white/20 hover:bg-[#171C27]"
              >
                <span className="font-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-xs font-extrabold text-zinc-400 group-hover:bg-[#C8F135]/15 group-hover:text-[#C8F135] transition-colors">
                  {fmtNum(idx + 1, lang)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-white group-hover:text-[#C8F135] transition-colors">
                    {lang === 'fa' ? ex.nameFa : ex.nameEn}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                    <span className="font-num font-semibold text-zinc-200" dir="ltr">
                      {fmtNum(ex.prescribedSets, lang)}×{fmtNum(ex.targetReps, lang)}
                      {ex.motionPattern === 'plank' ? (lang === 'fa' ? 'ث' : 's') : ''}
                    </span>
                    <span>·</span>
                    <span className="font-num">
                      {lang === 'fa' ? `${fmtNum(restSec, lang)} ثانیه` : `${restSec}s`}
                    </span>
                    <span>·</span>
                    <span className="truncate">{ex.equipmentLabel[lang]}</span>
                  </div>
                  {prog.recommendedWeightKg !== null && ex.weightMode !== 'bodyweight_only' && (
                    <div className="mt-1 text-[11px] font-semibold text-[#C8F135]/90">
                      {lang === 'fa' ? 'پیشنهاد: ' : 'Target: '}
                      {formatWeightDisplay(prog.recommendedWeightKg, ex.weightMode, lang, weightUnit)}
                    </div>
                  )}
                </div>

                <ChevronIcon className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:text-white" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
