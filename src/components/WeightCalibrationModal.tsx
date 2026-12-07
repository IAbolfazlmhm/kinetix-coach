import React, { useState } from 'react';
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
  const [reportedRir, setReportedRir] = useState<number>(existing?.reportedRir ?? 3);
  const [difficulty, setDifficulty] = useState<'easy' | 'moderate' | 'hard' | 'very_hard'>(
    existing?.difficultyRating ?? 'moderate'
  );
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [computed, setComputed] = useState<ReturnType<typeof calculateCalibratedWeight> | null>(
    null
  );

  const isBodyweightOnly = exercise.weightMode === 'bodyweight_only';
  const isPerDumbbell = exercise.weightMode === 'per_dumbbell';
  const isAssisted = exercise.weightMode === 'assisted_counterweight';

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
      reportedRir,
      difficultyRating: difficulty,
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
      reportedRir,
      difficultyRating: difficulty,
      recommendedStartWeightKg: computed.recommendedStartWeightKg,
      targetReps: exercise.targetReps,
      targetRirMin: computed.targetRirMin,
      targetRirMax: computed.targetRirMax,
    });
    onClose();
  };

  const difficultyOptions: {
    id: 'easy' | 'moderate' | 'hard' | 'very_hard';
    label: { fa: string; en: string };
  }[] = [
    { id: 'easy', label: { fa: 'آسان', en: 'Easy' } },
    { id: 'moderate', label: { fa: 'متوسط و کنترل‌شده', en: 'Moderate' } },
    { id: 'hard', label: { fa: 'سخت', en: 'Hard' } },
    { id: 'very_hard', label: { fa: 'بسیار سخت / نزدیک ناتوانی', en: 'Near Failure' } },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t(UI_TEXT.calibration.title, lang)}
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#13161E] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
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

        {/* RIR & RPE Educational Box */}
        <div className="mt-4 rounded-xl border border-white/8 bg-[#0D1017] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C8F135]">
            <Info className="h-4 w-4 shrink-0" />
            <span>{t(UI_TEXT.calibration.rirExplainTitle, lang)}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            {t(UI_TEXT.calibration.rirExplainBody, lang)}
          </p>
        </div>

        {/* Step 1: Warm-up reminder */}
        <div className="mt-4 rounded-xl border border-white/8 bg-[#181C26] p-3.5 text-xs">
          <div className="font-semibold text-zinc-200">{t(UI_TEXT.calibration.step1, lang)}</div>
          <p className="mt-1 leading-relaxed text-zinc-400">{exercise.warmupProtocol[lang]}</p>
        </div>

        {/* Step 2: Test Set Form */}
        {isBodyweightOnly ? (
          <div className="mt-4 space-y-3 rounded-xl border border-white/8 bg-[#181C26] p-4 text-sm text-zinc-300">
            <p className="leading-relaxed">
              {lang === 'fa'
                ? 'این حرکت با وزن بدن اجرا می‌شود و نیازی به وزنه خارجی نیست. تمرکز شما تکمیل تمام ست‌ها با دامنه کامل و تمپوی کنترل‌شده است. اگر راحت شد، از «انواع چالشی‌تر» در صفحه آموزش استفاده کنید.'
                : 'This is a bodyweight movement with no external load required. Focus on completing all prescribed sets with full range and slow tempo, then advance to harder variations.'}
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
                  ? 'توجه: در حرکات دمبلی، وزن «هر یک دمبل» را وارد کنید (مثلاً ۱۰ کیلو برای هر دست، نه مجموع ۲۰ کیلو).'
                  : 'Note: For dumbbell exercises, enter the weight of EACH individual dumbbell (e.g., 10 kg per hand, not 20 kg combined).'}
              </div>
            )}

            {isAssisted && (
              <div className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-3 py-2 text-xs text-sky-200">
                {lang === 'fa'
                  ? 'توجه (دستگاه کمکی): وزنه‌ای که پین دستگاه رویش قرار دارد را وارد کنید. هرچه عدد بیشتر باشد کمک دستگاه بیشتر و حرکت آسان‌تر است.'
                  : 'Note (Assisted Machine): Enter the counterweight pin load. Higher kg = more assistance (easier).'}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cal-test-weight"
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  {isAssisted
                    ? lang === 'fa'
                      ? 'وزنه کمکی تست (کیلوگرم)'
                      : 'Test Counterweight (kg)'
                    : t(UI_TEXT.calibration.testWeight, lang)}
                  {isPerDumbbell && (
                    <span className="text-zinc-500"> ({t(UI_TEXT.common.eachDumbbell, lang)})</span>
                  )}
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

            <div>
              <span className="mb-1.5 block text-xs font-medium text-zinc-300">
                {t(UI_TEXT.calibration.difficultyLabel, lang)}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {difficultyOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      difficulty === opt.id
                        ? 'border-[#C8F135] bg-[#C8F135]/15 text-[#C8F135]'
                        : 'border-white/10 bg-[#0A0B0E] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="cal-rir" className="font-medium text-zinc-300">
                  {t(UI_TEXT.calibration.rirLabel, lang)}
                </label>
                <span className="font-num font-semibold text-[#C8F135]">
                  RIR {reportedRir} · RPE {10 - reportedRir}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5" id="cal-rir">
                {[0, 1, 2, 3, 4, 5, 6].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setReportedRir(val)}
                    className={`font-num min-h-[40px] rounded-lg border text-xs font-semibold transition ${
                      reportedRir === val
                        ? 'border-[#C8F135] bg-[#C8F135] text-[#0A0B0E]'
                        : 'border-white/10 bg-[#0A0B0E] text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    {val === 6 ? '6+' : val}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Calculator className="h-4 w-4 text-[#C8F135]" />
              <span>{t(UI_TEXT.calibration.calculateBtn, lang)}</span>
            </button>
          </form>
        )}

        {/* Computed Recommendation */}
        {computed && (
          <div className="mt-5 space-y-3 rounded-2xl border border-[#C8F135]/30 bg-[#C8F135]/8 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C8F135]">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {lang === 'fa' ? 'وزنه کاری پیشنهادی شروع' : 'Recommended Starting Working Weight'}
                </span>
              </div>
              <span className="font-num text-xs text-zinc-400">
                Target RIR {computed.targetRirMin}–{computed.targetRirMax}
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
              className="min-h-[46px] w-full rounded-xl bg-[#C8F135] px-4 py-3 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105"
            >
              {t(UI_TEXT.calibration.saveCalibration, lang)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
