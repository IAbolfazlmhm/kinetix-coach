import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, CheckCircle2, Info, X } from 'lucide-react';
import { CalibrationRecord, Exercise, Language, UserProfile } from '../types/workout';
import { calculateCalibratedWeight } from '../utils/coachingEngine';
import { UI_TEXT, t } from '../data/i18n';

interface WeightCalibrationModalProps {
  exercise: Exercise;
  lang: Language;
  profile: UserProfile;
  existing?: CalibrationRecord;
  onSave: (record: CalibrationRecord) => void;
  onClose: () => void;
}

interface FeelOption {
  id: 'easy' | 'moderate' | 'hard' | 'very_hard';
  rir: number;
  title: { fa: string; en: string };
  hint: { fa: string; en: string };
}

const FEEL_OPTIONS: FeelOption[] = [
  {
    id: 'easy',
    rir: 5,
    title: { fa: 'خیلی سبک', en: 'Too Easy' },
    hint: { fa: 'راحت چند تکرار دیگه هم می‌زدم', en: 'Could do 4+ more easily' },
  },
  {
    id: 'moderate',
    rir: 2,
    title: { fa: 'مناسب و کنترل‌شده', en: 'Just Right' },
    hint: { fa: '۲ تکرار آخر چالشی با فرم تمیز', en: 'Last 2 reps challenging, clean form' },
  },
  {
    id: 'hard',
    rir: 1,
    title: { fa: 'سخت', en: 'Challenging' },
    hint: { fa: 'تقریباً آخرین توانم بود', en: 'Barely 1 clean rep left' },
  },
  {
    id: 'very_hard',
    rir: 0,
    title: { fa: 'ناتوانی کامل', en: 'Max Effort' },
    hint: { fa: 'دیگه نمی‌تونستم یا فرم خراب شد', en: 'Hit failure or form broke down' },
  },
];

export const WeightCalibrationModal: React.FC<WeightCalibrationModalProps> = ({
  exercise,
  lang,
  profile,
  existing,
  onSave,
  onClose,
}) => {
  const [testWeight, setTestWeight] = useState<string>(
    existing ? String(existing.testWeightKg) : ''
  );
  const [testReps, setTestReps] = useState<string>(
    existing ? String(existing.testReps) : String(exercise.targetReps)
  );
  const [selectedFeel, setSelectedFeel] = useState<'easy' | 'moderate' | 'hard' | 'very_hard'>(
    existing?.difficultyRating ?? 'moderate'
  );
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [computed, setComputed] = useState<ReturnType<typeof calculateCalibratedWeight> | null>(
    null
  );

  const isBodyweightOnly = exercise.weightMode === 'bodyweight_only';
  const isPerDumbbell = exercise.weightMode === 'per_dumbbell';
  const isAssisted = exercise.weightMode === 'assisted_counterweight';

  const activeFeelObj = FEEL_OPTIONS.find((f) => f.id === selectedFeel) ?? FEEL_OPTIONS[1];

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const w = parseFloat(testWeight);
    const r = parseInt(testReps, 10);

    if (!isBodyweightOnly && (Number.isNaN(w) || w <= 0)) {
      setErrorMsg(
        lang === 'fa'
          ? 'لطفاً وزنه تست معتبر (بزرگ‌تر از صفر) وارد کنید.'
          : 'Please enter a valid positive test weight.'
      );
      return;
    }

    if (Number.isNaN(r) || r < 1 || r > 30) {
      setErrorMsg(
        lang === 'fa'
          ? 'تعداد تکرار انجام‌شده باید بین ۱ تا ۳۰ باشد.'
          : 'Completed reps must be between 1 and 30.'
      );
      return;
    }

    const output = calculateCalibratedWeight({
      exercise,
      testWeightKg: isBodyweightOnly ? 0 : w,
      testReps: r,
      reportedRir: activeFeelObj.rir,
      difficultyRating: selectedFeel,
      experienceLevel: profile.experienceLevel,
    });
    setComputed(output);
  };

  const handleConfirmSave = () => {
    if (!computed) return;
    const w = isBodyweightOnly ? 0 : parseFloat(testWeight);
    const r = parseInt(testReps, 10);
    onSave({
      exerciseId: exercise.id,
      updatedAt: new Date().toISOString(),
      testWeightKg: w,
      testReps: r,
      reportedRir: activeFeelObj.rir,
      difficultyRating: selectedFeel,
      recommendedStartWeightKg: computed.recommendedStartWeightKg,
      targetReps: exercise.targetReps,
      targetRirMin: computed.targetRirMin,
      targetRirMax: computed.targetRirMax,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 sm:backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t(UI_TEXT.calibration.title, lang)}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#13161E] p-5 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">{t(UI_TEXT.calibration.title, lang)}</h2>
            <p className="mt-1 text-xs text-zinc-400">
              {lang === 'fa' ? exercise.nameFa : exercise.nameEn} ·{' '}
              <span className="font-num text-zinc-300">
                {exercise.prescribedSets} × {exercise.targetReps}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_TEXT.common.close, lang)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Simple Human Explanation (Zero RIR/RPE Jargon) */}
        <div className="mt-4 rounded-xl border border-white/8 bg-[#0D1017] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C8F135]">
            <Info className="h-4 w-4 shrink-0" />
            <span>{t(UI_TEXT.calibration.rirExplainTitle, lang)}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
            {t(UI_TEXT.calibration.rirExplainBody, lang)}
          </p>
        </div>

        {/* Step 1: Warm-up reminder */}
        <div className="mt-3.5 rounded-xl border border-white/8 bg-[#181C26] p-3.5 text-xs">
          <div className="font-semibold text-zinc-200">{t(UI_TEXT.calibration.step1, lang)}</div>
          <p className="mt-1 leading-relaxed text-zinc-400">{exercise.warmupProtocol[lang]}</p>
        </div>

        {/* Step 2: Test Set Form */}
        {isBodyweightOnly ? (
          <div className="mt-4 space-y-3 rounded-xl border border-white/8 bg-[#181C26] p-4 text-sm text-zinc-300">
            <p className="leading-relaxed">
              {lang === 'fa'
                ? 'این حرکت با وزن بدن اجرا می‌شود و نیازی به وزنه خارجی نیست. تمرکز شما تکمیل تمام ست‌ها با دامنه کامل و تمپوی کنترل‌شده است.'
                : 'This is a bodyweight movement with no external load required. Focus on completing all prescribed sets with full range and controlled tempo.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#C8F135] py-3 text-sm font-semibold text-[#0A0B0E]"
            >
              {t(UI_TEXT.common.close, lang)}
            </button>
          </div>
        ) : (
          <form onSubmit={handleCalculate} className="mt-4 space-y-4">
            <div className="text-xs font-semibold text-zinc-200">
              {t(UI_TEXT.calibration.step2, lang)}
            </div>

            {isPerDumbbell && (
              <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                {lang === 'fa'
                  ? 'توجه: در حرکات دمبلی، وزن «هر یک دمبل» را وارد کنید (مثلاً ۱۰ کیلو برای هر دست).'
                  : 'Note: Enter the weight of EACH individual dumbbell (e.g., 10 kg per hand).'}
              </div>
            )}

            {isAssisted && (
              <div className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                {lang === 'fa'
                  ? 'توجه (دستگاه کمکی): وزنه‌ای که پین دستگاه رویش قرار دارد را وارد کنید. عدد بیشتر = کمک بیشتر (آسان‌تر).'
                  : 'Note (Assisted Machine): Enter the counterweight pin load. Higher kg = more assistance (easier).'}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cal-test-weight"
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  {isAssisted
                    ? lang === 'fa'
                      ? 'وزنه کمکی تست (kg)'
                      : 'Test Assist (kg)'
                    : t(UI_TEXT.calibration.testWeight, lang)}
                </label>
                <input
                  id="cal-test-weight"
                  type="number"
                  step="0.5"
                  min="0"
                  inputMode="decimal"
                  value={testWeight}
                  onChange={(e) => setTestWeight(e.target.value)}
                  placeholder={isPerDumbbell ? '8' : isAssisted ? '35' : '30'}
                  className="font-num w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#C8F135] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cal-test-reps"
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  {t(UI_TEXT.calibration.testReps, lang)}
                </label>
                <input
                  id="cal-test-reps"
                  type="number"
                  min="1"
                  max="30"
                  inputMode="numeric"
                  value={testReps}
                  onChange={(e) => setTestReps(e.target.value)}
                  className="font-num w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white focus:border-[#C8F135] focus:outline-none"
                />
              </div>
            </div>

            {/* 4 Plain Human Feel Cards (Replaces confusing RIR/RPE grids) */}
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-300">
                {t(UI_TEXT.calibration.difficultyLabel, lang)}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {FEEL_OPTIONS.map((opt) => {
                  const active = selectedFeel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedFeel(opt.id)}
                      className={`rounded-xl border p-3 text-start transition ${
                        active
                          ? 'border-[#C8F135] bg-[#C8F135]/12 text-white'
                          : 'border-white/10 bg-[#0A0B0E] text-zinc-300 hover:border-white/20'
                      }`}
                    >
                      <div
                        className={`text-xs font-bold ${
                          active ? 'text-[#C8F135]' : 'text-zinc-100'
                        }`}
                      >
                        {opt.title[lang]}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                        {opt.hint[lang]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-[0.99]"
            >
              <Calculator className="h-4 w-4 text-[#C8F135]" />
              <span>{t(UI_TEXT.calibration.calculateBtn, lang)}</span>
            </button>
          </form>
        )}

        {/* Computed Recommendation */}
        {computed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 space-y-3 rounded-2xl border border-[#C8F135]/30 bg-[#C8F135]/8 p-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#C8F135]">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {lang === 'fa' ? 'وزنه کاری پیشنهادی شروع' : 'Recommended Starting Weight'}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-num text-3xl font-bold text-white">
                {computed.recommendedStartWeightKg}
              </span>
              <span className="text-sm text-zinc-300">
                {isPerDumbbell
                  ? lang === 'fa'
                    ? 'کیلوگرم (هر دمبل)'
                    : 'kg per dumbbell'
                  : isAssisted
                    ? lang === 'fa'
                      ? 'کیلوگرم وزنه کمکی'
                      : 'kg counterweight'
                    : lang === 'fa'
                      ? 'کیلوگرم'
                      : 'kg'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-zinc-300">
              {lang === 'fa' ? computed.explanationFa : computed.explanationEn}
            </p>

            <button
              type="button"
              onClick={handleConfirmSave}
              className="min-h-[46px] w-full rounded-xl bg-[#C8F135] px-4 py-3 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.99]"
            >
              {t(UI_TEXT.calibration.saveCalibration, lang)}
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
