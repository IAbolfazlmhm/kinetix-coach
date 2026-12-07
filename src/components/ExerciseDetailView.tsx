import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calculator,
  Check,
  CheckCircle2,
  Flame,
  Info,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  CalibrationRecord,
  Exercise,
  Language,
  UserProfile,
  WorkoutSession,
} from '../types/workout';
import { UI_TEXT, t } from '../data/i18n';
import { WORKOUT_DAYS_BY_ID } from '../data/workoutPlan';
import { evaluateProgression, formatWeightDisplay } from '../utils/coachingEngine';
import { ExerciseMotionDemo } from './ExerciseMotionDemo';
import { MuscleAnatomyMap } from './MuscleAnatomyMap';
import { WeightCalibrationModal } from './WeightCalibrationModal';

interface ExerciseDetailViewProps {
  exercise: Exercise;
  lang: Language;
  profile: UserProfile;
  sessions: WorkoutSession[];
  calibration?: CalibrationRecord;
  selectedVariationId?: string;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (exerciseId: string) => void;
  onSelectVariation: (exerciseId: string, variationId: string) => void;
  onSaveCalibration: (record: CalibrationRecord) => void;
  onStartDayWorkout: (dayId: Exercise['dayId']) => void;
}

export const ExerciseDetailView: React.FC<ExerciseDetailViewProps> = ({
  exercise,
  lang,
  profile,
  sessions,
  calibration,
  selectedVariationId,
  isFavorite,
  onBack,
  onToggleFavorite,
  onSelectVariation,
  onSaveCalibration,
  onStartDayWorkout,
}) => {
  const [showCalibration, setShowCalibration] = useState(false);

  const dayPlan = WORKOUT_DAYS_BY_ID[exercise.dayId];
  const progression = evaluateProgression(exercise, sessions, calibration);

  const activeVariation = exercise.variationOptions?.find(
    (v) => v.id === (selectedVariationId ?? exercise.variationOptions?.[0]?.id)
  );

  const BackIcon = lang === 'fa' ? ArrowRight : ArrowLeft;

  const difficultyLabel =
    exercise.difficulty === 'beginner'
      ? t(UI_TEXT.common.beginner, lang)
      : exercise.difficulty === 'intermediate'
        ? t(UI_TEXT.common.intermediate, lang)
        : t(UI_TEXT.common.advanced, lang);

  const typeLabel =
    exercise.exerciseType === 'compound'
      ? t(UI_TEXT.common.compound, lang)
      : t(UI_TEXT.common.isolation, lang);

  return (
    <div className="space-y-6 pb-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/10 bg-[#14171F] px-3.5 py-2 text-sm font-medium text-zinc-200 transition hover:bg-[#1B1F2A]"
        >
          <BackIcon className="h-4 w-4" />
          <span>{t(UI_TEXT.common.back, lang)}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(exercise.id)}
            aria-label={
              isFavorite
                ? lang === 'fa'
                  ? 'حذف از علاقه‌مندی‌ها'
                  : 'Remove from favorites'
                : lang === 'fa'
                  ? 'ذخیره در علاقه‌مندی‌ها'
                  : 'Save to favorites'
            }
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isFavorite
                ? 'border-[#C8F135]/40 bg-[#C8F135]/15 text-[#C8F135]'
                : 'border-white/10 bg-[#14171F] text-zinc-300 hover:bg-[#1B1F2A]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            <span>
              {isFavorite
                ? lang === 'fa'
                  ? 'ذخیره‌شده'
                  : 'Saved'
                : lang === 'fa'
                  ? 'ذخیره'
                  : 'Save'}
            </span>
          </button>

          {exercise.weightMode !== 'bodyweight_only' && (
            <button
              type="button"
              onClick={() => setShowCalibration(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105 whitespace-nowrap"
            >
              <Calculator className="h-4 w-4" />
              <span>{t(UI_TEXT.common.calibrateWeight, lang)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Exercise Identity Header */}
      <header className="space-y-2 border-b border-white/8 pb-5">
        <div className="text-xs font-medium text-zinc-400">
          {dayPlan.title[lang]} <span aria-hidden="true">·</span> {typeLabel}{' '}
          <span aria-hidden="true">·</span> {difficultyLabel}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {lang === 'fa' ? exercise.nameFa : exercise.nameEn}
        </h1>
        <p className="text-sm font-medium text-zinc-400">
          <span className="ltr-inline">{lang === 'fa' ? exercise.nameEn : exercise.nameFa}</span>
        </p>

        {/* Clean unboxed specs strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-zinc-300">
          <span>
            <span className="text-zinc-500">{lang === 'fa' ? 'تجهیزات:' : 'Equipment:'} </span>
            {exercise.equipmentLabel[lang]}
          </span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span>
            <span className="text-zinc-500">{lang === 'fa' ? 'تجویز برنامه:' : 'Prescribed:'} </span>
            <span className="font-num font-semibold text-[#C8F135]">
              {exercise.prescribedSets} × {exercise.targetReps}
            </span>
          </span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span>
            <span className="text-zinc-500">{lang === 'fa' ? 'وزنه پیشنهادی:' : 'Target Load:'} </span>
            <span className="font-semibold text-white">
              {formatWeightDisplay(progression.recommendedWeightKg, exercise.weightMode, lang)}
            </span>
          </span>
        </div>
      </header>

      {/* Ambiguous Persian Exercise Name / Gym Machine Selector */}
      {exercise.isAmbiguousName && exercise.variationOptions && (
        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="flex-1 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-amber-200">
                  {lang === 'fa'
                    ? 'تأیید دقیق نوع دستگاه در باشگاه شما'
                    : 'Confirm Exact Equipment Variation at Your Gym'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                  {exercise.ambiguityNote?.[lang]}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {exercise.variationOptions.map((opt) => {
                  const isSelected = activeVariation?.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectVariation(exercise.id, opt.id)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-start transition ${
                        isSelected
                          ? 'border-[#C8F135] bg-[#141914] text-white'
                          : 'border-white/10 bg-[#0E1015] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-bold">{opt.label[lang]}</span>
                        {isSelected && <Check className="h-4 w-4 shrink-0 text-[#C8F135]" />}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                        {opt.description[lang]}
                      </p>
                    </button>
                  );
                })}
              </div>

              {activeVariation && (
                <div className="rounded-xl border border-white/8 bg-[#0E1015] px-3.5 py-2.5 text-xs text-zinc-200">
                  <span className="font-semibold text-[#C8F135]">
                    {lang === 'fa' ? 'تنظیم اختصاصی نسخه انتخاب‌شده: ' : 'Setup cue for selected machine: '}
                  </span>
                  {activeVariation.cueAdjustment[lang]}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Visual Demonstration + Muscle Activation Map */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col gap-2 lg:col-span-7">
          <h2 className="text-sm font-bold text-zinc-200">
            {t(UI_TEXT.exerciseDetail.visualDemo, lang)}
          </h2>
          <ExerciseMotionDemo exercise={exercise} lang={lang} />
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-white/8 bg-[#13161E] p-4 lg:col-span-5">
          <h2 className="text-sm font-bold text-zinc-200">
            {t(UI_TEXT.exerciseDetail.muscleActivation, lang)}
          </h2>
          <MuscleAnatomyMap
            primaryMuscles={exercise.primaryMuscles}
            secondaryMuscles={exercise.secondaryMuscles}
            lang={lang}
          />
        </div>
      </div>

      {/* Smart Weight & Progression Coaching Box */}
      <section className="rounded-2xl border border-white/8 bg-[#13161E] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-white">
              {lang === 'fa' ? 'وضعیت وزنه و اضافه‌بار هوشمند' : 'Smart Weight & Progressive Overload'}
            </h2>
            <p className="text-xs leading-relaxed text-zinc-300">{progression.message[lang]}</p>
            {progression.lastRepsSummary !== '—' && (
              <p className="text-xs text-zinc-500">
                {lang === 'fa' ? 'آخرین عملکرد ثبت‌شده:' : 'Last recorded sets:'}{' '}
                <span className="font-num text-zinc-300">{progression.lastRepsSummary}</span>
                {progression.lastAvgRir !== null && (
                  <>
                    {' '}
                    · <span className="font-num text-zinc-300">RIR ~{progression.lastAvgRir}</span>
                  </>
                )}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {exercise.weightMode !== 'bodyweight_only' && (
              <button
                type="button"
                onClick={() => setShowCalibration(true)}
                className="min-h-[42px] rounded-xl border border-white/15 bg-[#1B1F2A] px-3.5 py-2 text-xs font-semibold text-zinc-100 transition hover:bg-[#242A38]"
              >
                {calibration
                  ? lang === 'fa'
                    ? 'کالیبراسیون مجدد'
                    : 'Recalibrate'
                  : t(UI_TEXT.common.calibrateWeight, lang)}
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartDayWorkout(exercise.dayId)}
              className="min-h-[42px] rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105 whitespace-nowrap"
            >
              {t(UI_TEXT.common.startWorkout, lang)} ({lang === 'fa' ? `روز ${dayPlan.dayNumber}` : `Day ${dayPlan.dayNumber}`})
            </button>
          </div>
        </div>
      </section>

      {/* Dedicated Coach's Tips Section */}
      <section className="rounded-2xl border border-[#C8F135]/25 bg-[#121611] p-5">
        <h2 className="text-base font-bold text-[#C8F135]">
          {t(UI_TEXT.exerciseDetail.coachTipsTitle, lang)}
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {exercise.coachTips.map((cue, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-white/6 bg-[#0D100D] p-3 text-sm leading-relaxed text-zinc-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F135]" />
              <span>{cue[lang]}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Detailed 20-Point Coach Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Column 1: Setup & Step-by-Step */}
        <section className="space-y-5 rounded-2xl border border-white/8 bg-[#13161E] p-5">
          <div>
            <h2 className="text-sm font-bold text-white">
              {t(UI_TEXT.exerciseDetail.whatImproves, lang)}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              {exercise.whatItImproves[lang]}
            </p>
          </div>

          <div className="border-t border-white/8 pt-4">
            <h3 className="text-sm font-bold text-white">
              {t(UI_TEXT.exerciseDetail.startPos, lang)}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              {exercise.startingPosition[lang]}
            </p>
          </div>

          <div className="border-t border-white/8 pt-4">
            <h3 className="text-sm font-bold text-white">
              {t(UI_TEXT.exerciseDetail.steps, lang)}
            </h3>
            <ol className="mt-2.5 space-y-2.5">
              {exercise.stepByStep.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300">
                  <span className="font-num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#1D222E] text-xs font-bold text-[#C8F135]">
                    {i + 1}
                  </span>
                  <span>{step[lang]}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-white/8 pt-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Flame className="h-4 w-4 text-amber-400" />
              <h3>{t(UI_TEXT.exerciseDetail.warmup, lang)}</h3>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              {exercise.warmupProtocol[lang]}
            </p>
          </div>
        </section>

        {/* Column 2: Mechanics, Breathing, Tempo, Sensory Feedback */}
        <section className="space-y-5 rounded-2xl border border-white/8 bg-[#13161E] p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-white">
                {t(UI_TEXT.exerciseDetail.breathing, lang)}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                {exercise.breathing[lang]}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {t(UI_TEXT.exerciseDetail.rom, lang)}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                {exercise.rangeOfMotion[lang]}
              </p>
            </div>
          </div>

          <div className="border-t border-white/8 pt-4">
            <h3 className="text-sm font-bold text-white">
              {t(UI_TEXT.exerciseDetail.tempo, lang)}
            </h3>
            <div className="mt-2 flex flex-wrap gap-3 text-xs" dir="ltr">
              <div className="rounded-lg bg-[#0D1016] px-3 py-1.5">
                <span className="text-zinc-500">Eccentric: </span>
                <span className="font-num font-bold text-white">{exercise.tempo.eccentric}</span>
              </div>
              <div className="rounded-lg bg-[#0D1016] px-3 py-1.5">
                <span className="text-zinc-500">Pause: </span>
                <span className="font-num font-bold text-[#C8F135]">{exercise.tempo.pause}</span>
              </div>
              <div className="rounded-lg bg-[#0D1016] px-3 py-1.5">
                <span className="text-zinc-500">Concentric: </span>
                <span className="font-num font-bold text-white">{exercise.tempo.concentric}</span>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {exercise.tempo.explanation[lang]}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-white/8 pt-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-white">
                {t(UI_TEXT.exerciseDetail.posture, lang)}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                {exercise.postureAlignment[lang]}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {t(UI_TEXT.exerciseDetail.stabilization, lang)}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                {exercise.bodyStabilization[lang]}
              </p>
            </div>
          </div>

          {/* Where to Feel vs What NOT to Feel */}
          <div className="grid grid-cols-1 gap-3 border-t border-white/8 pt-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3.5">
              <h3 className="text-xs font-bold text-emerald-300">
                {t(UI_TEXT.exerciseDetail.whereFeel, lang)}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                {exercise.whereToFeel[lang]}
              </p>
            </div>
            <div className="rounded-xl border border-red-500/20 bg-red-500/8 p-3.5">
              <h3 className="text-xs font-bold text-red-300">
                {t(UI_TEXT.exerciseDetail.whereNotFeel, lang)}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                {exercise.whatNotToFeel[lang]}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Mistake Detection & Corrections */}
      <section className="rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-400" />
          <h2 className="text-base font-bold text-white">
            {t(UI_TEXT.exerciseDetail.mistakesTitle, lang)}
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {exercise.mistakes.map((m, idx) => (
            <article
              key={idx}
              className="space-y-2.5 rounded-xl border border-white/8 bg-[#0E1016] p-4"
            >
              <h3 className="text-sm font-bold text-amber-300">{m.title[lang]}</h3>
              <div className="space-y-1.5 text-xs leading-relaxed">
                <p className="text-zinc-300">
                  <span className="font-semibold text-zinc-400">
                    {t(UI_TEXT.exerciseDetail.whyHappens, lang)}:{' '}
                  </span>
                  {m.whyItHappens[lang]}
                </p>
                <p className="text-zinc-300">
                  <span className="font-semibold text-red-300/90">
                    {t(UI_TEXT.exerciseDetail.whyMatters, lang)}:{' '}
                  </span>
                  {m.whyItMatters[lang]}
                </p>
                <p className="text-zinc-200">
                  <span className="font-semibold text-[#C8F135]">
                    {t(UI_TEXT.exerciseDetail.howToFix, lang)}:{' '}
                  </span>
                  {m.howToFix[lang]}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Safety, Spotter & Easier/Harder Variations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-400" />
            <h2 className="text-sm font-bold text-white">
              {t(UI_TEXT.exerciseDetail.safety, lang)}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-zinc-300">
            {exercise.safetyConsiderations[lang]}
          </p>
          <div className="flex items-start gap-2 rounded-xl bg-[#0D1016] p-3 text-xs text-zinc-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <span>
              <strong className="text-zinc-200">
                {lang === 'fa' ? 'یار کمکی (Spotter): ' : 'Spotter Guidance: '}
              </strong>
              {exercise.spotterGuidance[lang]}
            </span>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
          <h2 className="text-sm font-bold text-white">
            {t(UI_TEXT.exerciseDetail.variations, lang)}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/6 bg-[#0D1016] p-3.5">
              <h3 className="text-xs font-bold text-emerald-300">
                {t(UI_TEXT.exerciseDetail.easier, lang)}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
                {exercise.easierVariations.map((v, i) => (
                  <li key={i}>• {v[lang]}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-white/6 bg-[#0D1016] p-3.5">
              <h3 className="text-xs font-bold text-[#C8F135]">
                {t(UI_TEXT.exerciseDetail.harder, lang)}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
                {exercise.harderVariations.map((v, i) => (
                  <li key={i}>• {v[lang]}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {showCalibration && (
        <WeightCalibrationModal
          exercise={exercise}
          lang={lang}
          profile={profile}
          existing={calibration}
          onSave={onSaveCalibration}
          onClose={() => setShowCalibration(false)}
        />
      )}
    </div>
  );
};
