import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Info,
  Play,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CalibrationPlatesIcon,
  MobilityArcIcon,
  SafetyShieldIcon,
} from './icons/KinetixIcons';
import {
  CalibrationRecord,
  EffortTrackingMode,
  Exercise,
  Language,
  UserProfile,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from '../types/workout';
import { UI_TEXT, fmtNum, t } from '../data/i18n';
import {
  evaluateProgression,
  formatEffortLabel,
  formatWeightDisplay,
} from '../utils/coachingEngine';
import { MuscleAnatomyMap } from './MuscleAnatomyMap';
import { WeightCalibrationModal } from './WeightCalibrationModal';

const ExerciseMotionDemo = lazy(() =>
  import('./ExerciseMotionDemo').then((m) => ({ default: m.ExerciseMotionDemo }))
);

interface ExerciseDetailViewProps {
  exercise: Exercise;
  lang: Language;
  weightUnit: WeightUnit;
  program: WorkoutProgram;
  effortTrackingMode: EffortTrackingMode;
  profile: UserProfile;
  sessions: WorkoutSession[];
  calibration?: CalibrationRecord;
  selectedVariationId?: string;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (exerciseId: string) => void;
  onSelectVariation: (exerciseId: string, variationId: string) => void;
  onSaveCalibration: (record: CalibrationRecord) => void;
  onStartDayWorkout: (dayId: string) => void;
  onAddExerciseToDay: (dayId: string, exercise: Exercise) => void;
}

type DetailTab = 'how' | 'form' | 'weight';

export const ExerciseDetailView: React.FC<ExerciseDetailViewProps> = ({
  exercise,
  lang,
  weightUnit,
  program,
  effortTrackingMode,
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
  onAddExerciseToDay,
}) => {
  const [showCalibration, setShowCalibration] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('how');
  const [addedNotice, setAddedNotice] = useState(false);

  const matchingDayIndex = program.days.findIndex((d) =>
    d.exercises.some((e) => e.exerciseId === exercise.id)
  );
  const matchingDay = matchingDayIndex !== -1 ? program.days[matchingDayIndex] : null;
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

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8">
      {/* Compact Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="kx-btn-tonal inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
        >
          <BackIcon className="h-4 w-4" />
          <span>{t(UI_TEXT.common.back, lang)}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(exercise.id)}
            aria-label={isFavorite ? 'Remove favorite' : 'Save favorite'}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
              isFavorite
                ? 'kx-badge-volt'
                : 'kx-btn-tonal text-[#98A0AE] hover:text-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {exercise.weightMode !== 'bodyweight_only' && (
            <button
              type="button"
              onClick={() => setShowCalibration(true)}
              className="kx-btn-volt inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs whitespace-nowrap"
            >
              <CalibrationPlatesIcon className="h-4 w-4" />
              <span>{t(UI_TEXT.common.calibrateWeight, lang)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Crisp Title + Key Specs */}
      <header className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#98A0AE]">
          <span className="text-[#C8F135]">
            {matchingDay
              ? lang === 'fa'
                ? `روز ${fmtNum(matchingDayIndex + 1, lang)} · ${matchingDay.name.fa}`
                : `Day ${matchingDayIndex + 1} · ${matchingDay.name.en}`
              : lang === 'fa'
                ? 'بانک حرکات'
                : 'Library'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-num text-white" dir="ltr">
            {fmtNum(exercise.prescribedSets, lang)}×{fmtNum(exercise.targetReps, lang)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{difficultyLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#2DD4BF]">
            {formatWeightDisplay(progression.recommendedWeightKg, exercise.weightMode, lang, weightUnit)}
          </span>
        </div>

        <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
          {lang === 'fa' ? exercise.nameFa : exercise.nameEn}
        </h1>
        <p className="text-xs font-medium text-[#616878]">
          <span className="ltr-inline">{lang === 'fa' ? exercise.nameEn : exercise.nameFa}</span>
        </p>
      </header>

      {/* Prominent Lazy-Loaded 3D Demonstration Stage */}
      <Suspense
        fallback={
          <div className="kx-well-sunk flex h-[320px] flex-col items-center justify-center gap-2.5 rounded-3xl text-xs font-semibold text-[#98A0AE]">
            <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-[#C8F135]" />
            <span>{lang === 'fa' ? 'در حال بارگذاری نمایشگر سه‌بعدی...' : 'Loading 3D studio...'}</span>
          </div>
        }
      >
        <ExerciseMotionDemo exercise={exercise} lang={lang} />
      </Suspense>

      {/* Optional Equipment Variation Selector (if any) */}
      {exercise.isAmbiguousName && exercise.variationOptions && (
        <section className="kx-surface rounded-2xl border-[#F59E0B]/25 p-3.5">
          <div className="flex items-start gap-2.5">
            <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div className="flex-1 space-y-2.5">
              <div className="text-xs font-bold text-[#F59E0B]">
                {lang === 'fa' ? 'نوع دستگاه در باشگاه شما' : 'Machine Variation'}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {exercise.variationOptions.map((opt) => {
                  const isSelected = activeVariation?.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectVariation(exercise.id, opt.id)}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-start text-xs font-semibold transition ${
                        isSelected
                          ? 'border-[#C8F135]/45 bg-[#C8F135]/10 text-white'
                          : 'border-white/[0.065] bg-[#0B0D12] text-[#98A0AE] hover:text-white'
                      }`}
                    >
                      <span>{opt.label[lang]}</span>
                      {isSelected && <Check className="h-4 w-4 shrink-0 text-[#C8F135]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Calm 3-Tab Segmented Control with Gliding Spring Pill */}
      <div className="kx-segmented" role="tablist" aria-label={lang === 'fa' ? 'بخش‌های راهنما' : 'Guide sections'}>
        {(
          [
            { id: 'how', fa: 'اجرا و عضلات', en: 'How & Muscles' },
            { id: 'form', fa: 'فرم و اشتباهات', en: 'Form & Fixes' },
            { id: 'weight', fa: 'وزنه و ایمنی', en: 'Weight & Safety' },
          ] as { id: DetailTab; fa: string; en: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-[40px] flex-1 rounded-xl px-2 py-2 text-xs font-bold transition-colors ${
                active ? 'text-white' : 'text-[#98A0AE] hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="exercise-detail-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-white/[0.08] bg-[#171A22] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                />
              )}
              <span className="relative z-10 flex items-center justify-center gap-1.5">
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#C8F135]" />}
                <span>{tab[lang]}</span>
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
      {/* ================= TAB 1: HOW TO PERFORM & MUSCLES ================= */}
      {activeTab === 'how' && (
        <motion.div
          key="tab-how"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="space-y-4"
        >
          {/* Quick Coach Cues */}
          <section className="kx-surface rounded-2xl border-[#C8F135]/20 p-4">
            <h2 className="kx-eyebrow text-[#C8F135]">
              {t(UI_TEXT.exerciseDetail.coachTipsTitle, lang)}
            </h2>
            <ul className="mt-2.5 space-y-2">
              {exercise.coachTips.map((cue, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-[#F4F5F7]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F135]" />
                  <span>{cue[lang]}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Starting Position + Step-by-Step */}
          <section className="kx-surface space-y-4 rounded-2xl p-4">
            <div>
              <h2 className="kx-eyebrow">
                {t(UI_TEXT.exerciseDetail.startPos, lang)}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#F4F5F7]">
                {exercise.startingPosition[lang]}
              </p>
            </div>

            <div className="border-t border-white/[0.065] pt-3.5">
              <h2 className="kx-eyebrow">
                {t(UI_TEXT.exerciseDetail.steps, lang)}
              </h2>
              <ol className="mt-2.5 space-y-2.5">
                {exercise.stepByStep.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F4F5F7]">
                    <span className="font-num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#171A22] text-[11px] font-bold text-[#C8F135]">
                      {fmtNum(i + 1, lang)}
                    </span>
                    <span>{step[lang]}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Muscle Activation Map */}
          <section className="kx-surface rounded-2xl p-4">
            <h2 className="kx-eyebrow mb-2.5">
              {t(UI_TEXT.exerciseDetail.muscleActivation, lang)}
            </h2>
            <MuscleAnatomyMap
              primaryMuscles={exercise.primaryMuscles}
              secondaryMuscles={exercise.secondaryMuscles}
              lang={lang}
            />
            <p className="mt-3 border-t border-white/[0.065] pt-3 text-xs leading-relaxed text-[#98A0AE]">
              {exercise.whatItImproves[lang]}
            </p>
          </section>
        </motion.div>
      )}

      {/* ================= TAB 2: FORM, SENSATION & MISTAKES ================= */}
      {activeTab === 'form' && (
        <motion.div
          key="tab-form"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="space-y-4"
        >
          {/* Where to Feel vs What NOT to Feel */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="kx-badge-teal rounded-2xl p-3.5">
              <h2 className="text-xs font-extrabold text-[#2DD4BF]">
                {t(UI_TEXT.exerciseDetail.whereFeel, lang)}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F4F5F7]">
                {exercise.whereToFeel[lang]}
              </p>
            </div>
            <div className="kx-badge-danger rounded-2xl p-3.5">
              <h2 className="text-xs font-extrabold text-rose-300">
                {t(UI_TEXT.exerciseDetail.whereNotFeel, lang)}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F4F5F7]">
                {exercise.whatNotToFeel[lang]}
              </p>
            </div>
          </div>

          {/* Breathing, Tempo & Posture */}
          <section className="kx-surface space-y-3.5 rounded-2xl p-4">
            <div className="grid grid-cols-3 gap-2 text-center" dir="ltr">
              <div className="kx-well p-2.5">
                <div className="text-[10px] font-semibold text-[#616878]">Eccentric</div>
                <div className="font-num mt-0.5 text-sm font-extrabold text-white">
                  {exercise.tempo.eccentric}
                </div>
              </div>
              <div className="kx-well p-2.5">
                <div className="text-[10px] font-semibold text-[#616878]">Pause</div>
                <div className="font-num mt-0.5 text-sm font-extrabold text-[#C8F135]">
                  {exercise.tempo.pause}
                </div>
              </div>
              <div className="kx-well p-2.5">
                <div className="text-[10px] font-semibold text-[#616878]">Concentric</div>
                <div className="font-num mt-0.5 text-sm font-extrabold text-white">
                  {exercise.tempo.concentric}
                </div>
              </div>
            </div>

            <div className="divide-y divide-white/[0.06] text-xs leading-relaxed">
              <div className="py-2.5 first:pt-0">
                <span className="font-bold text-white">{t(UI_TEXT.exerciseDetail.breathing, lang)}: </span>
                <span className="text-[#98A0AE]">{exercise.breathing[lang]}</span>
              </div>
              <div className="py-2.5">
                <span className="font-bold text-white">{t(UI_TEXT.exerciseDetail.rom, lang)}: </span>
                <span className="text-[#98A0AE]">{exercise.rangeOfMotion[lang]}</span>
              </div>
              <div className="py-2.5">
                <span className="font-bold text-white">{t(UI_TEXT.exerciseDetail.posture, lang)}: </span>
                <span className="text-[#98A0AE]">{exercise.postureAlignment[lang]}</span>
              </div>
              <div className="py-2.5 last:pb-0">
                <span className="font-bold text-white">{t(UI_TEXT.exerciseDetail.stabilization, lang)}: </span>
                <span className="text-[#98A0AE]">{exercise.bodyStabilization[lang]}</span>
              </div>
            </div>
          </section>

          {/* Common Mistakes */}
          <section className="kx-surface space-y-3 rounded-2xl p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-sm font-extrabold text-white">
                {t(UI_TEXT.exerciseDetail.mistakesTitle, lang)}
              </h2>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {exercise.mistakes.map((m, idx) => (
                <article
                  key={idx}
                  className="space-y-1.5 py-3 text-xs leading-relaxed first:pt-0 last:pb-0"
                >
                  <h3 className="font-bold text-[#F59E0B]">{m.title[lang]}</h3>
                  <p className="text-[#98A0AE]">{m.whyItMatters[lang]}</p>
                  <p className="text-[#F4F5F7]">
                    <span className="font-bold text-[#C8F135]">
                      {t(UI_TEXT.exerciseDetail.howToFix, lang)}:{' '}
                    </span>
                    {m.howToFix[lang]}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </motion.div>
      )}

      {/* ================= TAB 3: WEIGHT, WARM-UP & SAFETY ================= */}
      {activeTab === 'weight' && (
        <motion.div
          key="tab-weight"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="space-y-4"
        >
          {/* Smart Weight & Progression Box */}
          <section className="kx-surface space-y-3 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-white">
                {lang === 'fa' ? 'وزنه کاری و اضافه‌بار هوشمند' : 'Smart Weight & Progression'}
              </h2>
              <span className="text-xs font-bold text-[#C8F135]">
                {formatWeightDisplay(progression.recommendedWeightKg, exercise.weightMode, lang, weightUnit)}
              </span>
            </div>

            {exercise.weightMode === 'assisted_counterweight' && (
              <div className="kx-badge-teal rounded-xl p-3 text-xs leading-relaxed text-[#F4F5F7]">
                {lang === 'fa'
                  ? 'نکته دستگاه کمکی: هرچه وزنه کمکی بیشتر باشد حرکت آسان‌تر است. پیشرفت شما یعنی هر چند هفته این وزنه کمکی را ۵ کیلو کمتر کنید تا به بارفیکس آزاد برسید!'
                  : 'Counterweight tip: Higher kg = more assistance (easier). Progress by lowering counterweight kg over time toward unassisted pull-ups!'}
              </div>
            )}

            <p className="text-xs leading-relaxed text-[#98A0AE]">{progression.message[lang]}</p>

            {progression.lastRepsSummary !== '—' && (
              <p className="text-xs text-[#616878]">
                {lang === 'fa' ? 'آخرین ثبت:' : 'Last logged:'}{' '}
                <span className="font-num text-[#F4F5F7]">{progression.lastRepsSummary}</span>
                {effortTrackingMode !== 'off' && progression.lastAvgRir !== null && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="font-num text-[#F4F5F7]">
                      {formatEffortLabel(
                        Math.round(progression.lastAvgRir),
                        effortTrackingMode,
                        lang
                      )}
                    </span>
                  </>
                )}
              </p>
            )}

            <div className={`grid gap-2.5 pt-1 ${exercise.weightMode !== 'bodyweight_only' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {exercise.weightMode !== 'bodyweight_only' && (
                <button
                  type="button"
                  onClick={() => setShowCalibration(true)}
                  className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap"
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
                onClick={() => {
                  if (matchingDay) {
                    onStartDayWorkout(matchingDay.id);
                  } else if (program.days[0]) {
                    onAddExerciseToDay(program.days[0].id, exercise);
                    setAddedNotice(true);
                    window.setTimeout(() => setAddedNotice(false), 2200);
                  }
                }}
                className="kx-btn-volt inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs"
              >
                {matchingDay ? (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current shrink-0" />
                    <span>
                      {lang === 'fa' ? `شروع روز ${fmtNum(matchingDayIndex + 1, lang)}` : `Start Day ${matchingDayIndex + 1}`}
                    </span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {addedNotice
                        ? lang === 'fa'
                          ? 'اضافه شد!'
                          : 'Added!'
                        : lang === 'fa'
                          ? 'افزودن به برنامه'
                          : 'Add to Plan'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Specific Exercise Warm-Up */}
          <section className="kx-surface rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#F59E0B]">
              <MobilityArcIcon className="h-4 w-4" />
              <h2>{t(UI_TEXT.exerciseDetail.warmup, lang)}</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#98A0AE]">
              {exercise.warmupProtocol[lang]}
            </p>
          </section>

          {/* Safety & Spotter */}
          <section className="kx-surface space-y-2.5 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-rose-400">
              <SafetyShieldIcon className="h-4 w-4" />
              <h2>{t(UI_TEXT.exerciseDetail.safety, lang)}</h2>
            </div>
            <p className="text-xs leading-relaxed text-[#98A0AE]">
              {exercise.safetyConsiderations[lang]}
            </p>
            <div className="kx-well flex items-start gap-2 p-3 text-xs text-[#F4F5F7]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#98A0AE]" />
              <span>{exercise.spotterGuidance[lang]}</span>
            </div>
          </section>

          {/* Easier & Harder Variations */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="kx-surface rounded-2xl p-4">
              <h3 className="text-xs font-extrabold text-[#2DD4BF]">
                {t(UI_TEXT.exerciseDetail.easier, lang)}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#98A0AE]">
                {exercise.easierVariations.map((v, i) => (
                  <li key={i}>• {v[lang]}</li>
                ))}
              </ul>
            </div>
            <div className="kx-surface rounded-2xl p-4">
              <h3 className="text-xs font-extrabold text-[#C8F135]">
                {t(UI_TEXT.exerciseDetail.harder, lang)}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#98A0AE]">
                {exercise.harderVariations.map((v, i) => (
                  <li key={i}>• {v[lang]}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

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
