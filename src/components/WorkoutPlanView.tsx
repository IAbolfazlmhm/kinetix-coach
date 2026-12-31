import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { BalanceRadarIcon, MobilityArcIcon } from './icons/KinetixIcons';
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
      <div className="kx-surface mx-auto max-w-2xl space-y-4 rounded-2xl border-dashed border-white/15 p-8 text-center">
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
      <div className="kx-surface flex gap-1.5 overflow-x-auto rounded-2xl p-1.5">
        {program.days.map((day, idx) => {
          const isSelected = day.id === dayPlan.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`min-h-[46px] min-w-[96px] flex-1 shrink-0 rounded-xl px-3 py-2 text-center transition-colors ${
                isSelected
                  ? 'bg-[#C8F135] text-[#08090C]'
                  : 'text-[#98A0AE] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <div className="text-xs font-extrabold">
                {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `Day ${idx + 1}`}
              </div>
              <div
                className={`mt-0.5 truncate text-[10px] max-w-[130px] mx-auto ${
                  isSelected ? 'font-semibold text-[#08090C]/75' : 'text-[#6F7788]'
                }`}
              >
                {day.name[lang]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Editorial Day Summary Card */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.1]">
        <img
          src="/images/hero-training.webp"
          alt=""
          className="kx-hero-photo absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="kx-hero-scrim absolute inset-0" />
        <div className="relative z-10 space-y-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-white">{dayPlan.name[lang]}</h2>
              <p className="mt-0.5 text-xs text-[#C5CBD6]">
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
                  {focusMuscles.slice(0, 4).map((m) => (
                    <span
                      key={m}
                      className="rounded-lg bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-zinc-200"
                    >
                      {MUSCLE_LABELS[m][lang].split(' (')[0]}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <span className="font-num flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C8F135]/18 text-sm font-black text-[#C8F135]">
              {fmtNum(`0${dayIndex + 1}`, lang)}
            </span>
          </div>

          <div className="grid grid-cols-[1.4fr_1fr] gap-2.5">
            <button
              type="button"
              onClick={() => onStartWorkout(dayPlan.id)}
              disabled={resolvedExercises.length === 0}
              className="kx-btn-volt inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-xs disabled:opacity-40"
            >
              <Play className="h-3.5 w-3.5 fill-current shrink-0" />
              <span>{t(UI_TEXT.common.startWorkout, lang)}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenWarmup(dayPlan.id)}
              className="kx-btn-teal inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-4 text-xs font-bold"
            >
              <MobilityArcIcon className="h-4 w-4 shrink-0" />
              <span>{t(UI_TEXT.nav.warmup, lang)}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Exercises / Balance Audit Sub-Tabs */}
      <div className="kx-surface grid grid-cols-2 gap-1.5 rounded-xl p-1">
        <button
          type="button"
          onClick={() => setSubTab('exercises')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
            subTab === 'exercises'
              ? 'bg-white/[0.11] text-white'
              : 'text-[#98A0AE] hover:text-zinc-200'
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
              ? 'bg-white/[0.11] text-white'
              : 'text-[#98A0AE] hover:text-zinc-200'
          }`}
        >
          <BalanceRadarIcon className="h-3.5 w-3.5 text-[#C8F135]" />
          <span>{lang === 'fa' ? 'تحلیل تعادل برنامه' : 'Balance Audit'}</span>
        </button>
      </div>

      {subTab === 'review' ? (
        <ProgramBalancePanel program={program} exercisesById={EXERCISES_BY_ID} lang={lang} />
      ) : resolvedExercises.length === 0 ? (
        <div className="kx-surface rounded-3xl border-dashed p-8 text-center space-y-3">
          <p className="text-xs text-[#98A0AE]">
            {lang === 'fa'
              ? 'هنوز حرکتی به این روز اضافه نشده است.'
              : 'No exercises in this day yet.'}
          </p>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="kx-btn-volt inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{lang === 'fa' ? 'افزودن حرکت در سازنده برنامه' : 'Add Moves in Builder'}</span>
          </button>
        </div>
      ) : (
        <div className="kx-surface divide-y divide-white/[0.055] overflow-hidden rounded-3xl">
          {resolvedExercises.map((ex, idx) => {
            const prog = evaluateProgression(ex, sessions, calibrations[ex.id]);
            const restSec = getExerciseRestSeconds(ex, restSettings);
            return (
              <button
                key={`${ex.id}-${idx}`}
                type="button"
                onClick={() => onSelectExercise(ex.id)}
                className="group flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition hover:bg-white/[0.03]"
              >
                <span className="font-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.045] text-xs font-extrabold text-[#98A0AE] transition-colors group-hover:bg-[#C8F135]/15 group-hover:text-[#C8F135]">
                  {fmtNum(idx + 1, lang)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-white transition-colors group-hover:text-[#C8F135]">
                    {lang === 'fa' ? ex.nameFa : ex.nameEn}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#98A0AE]">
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

                <ChevronIcon className="h-4 w-4 shrink-0 text-zinc-600 transition group-hover:text-white" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
