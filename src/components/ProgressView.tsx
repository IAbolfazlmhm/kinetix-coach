// Performance trends, session comparisons, and body measurement tracking.
import React, { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { BarChart3, ChevronDown, ChevronUp, GitCompare, Pencil, Plus, Scale, Trash2, TrendingUp } from 'lucide-react';
import { BodyMeasurement, EffortTrackingMode, Language, WeightUnit, WorkoutProgram, WorkoutSession } from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID } from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import {
  calculateSessionVolumeKg,
  formatEffortLabel,
  getCompletedWorkingSets,
  getLocalDateISO,
} from '../utils/coachingEngine';
import { findDayInPrograms, formatVolumeValue } from '../utils/programEngine';
import { SessionEditModal } from './SessionEditModal';

interface ProgressViewProps {
  lang: Language;
  weightUnit: WeightUnit;
  programs: WorkoutProgram[];
  effortTrackingMode: EffortTrackingMode;
  sessions: WorkoutSession[];
  bodyMeasurements: BodyMeasurement[];
  onAddBodyMeasurement: (entry: BodyMeasurement) => void;
  onUpdateSession: (updated: WorkoutSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

interface DataPoint {
  label: string;
  value: number;
  subLabel?: string;
}

/**
 * Clean, responsive, RTL-safe SVG Line Chart with tabular axis labels.
 */
const SimpleLineChart: React.FC<{
  points: DataPoint[];
  unit: string;
  emptyText: string;
  accent?: string;
}> = ({ points, unit, emptyText, accent = '#C8F135' }) => {
  if (points.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0D1016] px-4 text-center text-xs text-zinc-400">
        {emptyText}
      </div>
    );
  }

  const width = 560;
  const height = 190;
  const padL = 46;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || Math.max(1, maxVal * 0.2);
  const yMin = Math.max(0, minVal - range * 0.15);
  const yMax = maxVal + range * 0.15;

  const getX = (i: number) =>
    points.length === 1
      ? width / 2
      : padL + (i / (points.length - 1)) * (width - padL - padR);
  const getY = (v: number) =>
    padT + (1 - (v - yMin) / (yMax - yMin || 1)) * (height - padT - padB);

  const polyline = points.map((p, i) => `${getX(i)},${getY(p.value)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-white/6 bg-[#0D1016] p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full min-w-[320px]">
        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padT + ratio * (height - padT - padB);
          const val = Math.round((yMax - ratio * (yMax - yMin)) * 10) / 10;
          return (
            <g key={idx}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#ffffff" strokeOpacity="0.06" />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill="#71717A"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Line path */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}

        {/* Data dots & values */}
        {points.map((p, i) => {
          const cx = getX(i);
          const cy = getY(p.value);
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r="4.5" fill="#0A0B0E" stroke={accent} strokeWidth="2.2" />
              <text
                x={cx}
                y={cy - 9}
                textAnchor="middle"
                fill="#E4E4E7"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {p.value}
                {unit}
              </text>
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fill="#71717A"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const ProgressView: React.FC<ProgressViewProps> = ({
  lang,
  weightUnit,
  programs,
  effortTrackingMode,
  sessions,
  bodyMeasurements,
  onAddBodyMeasurement,
  onUpdateSession,
  onDeleteSession,
}) => {
  const getSessionDayLabel = (s: WorkoutSession) => {
    if (s.dayNameSnapshot) return s.dayNameSnapshot[lang];
    const found = findDayInPrograms(programs, s.dayId, s.programId);
    if (found) return found.day.name[lang];
    return s.dayId === 'day1'
      ? lang === 'fa'
        ? 'روز ۱'
        : 'Day 1'
      : s.dayId === 'day2'
        ? lang === 'fa'
          ? 'روز ۲'
          : 'Day 2'
        : s.dayId === 'day3'
          ? lang === 'fa'
            ? 'روز ۳'
            : 'Day 3'
          : lang === 'fa'
            ? 'جلسه تمرینی'
            : 'Workout Session';
  };
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('barbell_bench_press');
  const [compareA, setCompareA] = useState<string>('');
  const [compareB, setCompareB] = useState<string>('');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [editingSession, setEditingSession] = useState<WorkoutSession | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Body measurement form
  const [showBodyForm, setShowBodyForm] = useState(false);
  const [bwDate, setBwDate] = useState(() => getLocalDateISO());
  const [bwKg, setBwKg] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [chestCm, setChestCm] = useState('');
  const [armCm, setArmCm] = useState('');
  const [bwError, setBwError] = useState('');

  const sortedAsc = useMemo(
    () =>
      [...sessions].sort(
        (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
      ),
    [sessions]
  );

  const selectedEx = EXERCISES_BY_ID[selectedExerciseId] ?? ALL_EXERCISES[0];

  // Exercise progression data points (real logged history only!)
  const exercisePoints: DataPoint[] = useMemo(() => {
    return sortedAsc
      .map((s) => {
        const log = s.exercises.find((e) => e.exerciseId === selectedEx.id);
        const working = getCompletedWorkingSets(log);
        if (working.length === 0) return null;

        if (selectedEx.weightMode === 'bodyweight_only') {
          const totalReps = working.reduce((sum, x) => sum + x.reps, 0);
          return { label: s.dateISO.slice(5), value: totalReps };
        }
        const maxWeight = Math.max(...working.map((x) => x.weightKg));
        return { label: s.dateISO.slice(5), value: maxWeight };
      })
      .filter((x): x is DataPoint => x !== null);
  }, [sortedAsc, selectedEx]);

  // Session Volume progression
  const volumePoints: DataPoint[] = useMemo(() => {
    return sortedAsc.slice(-10).map((s) => ({
      label: s.dateISO.slice(5),
      value: calculateSessionVolumeKg(s, EXERCISES_BY_ID),
    }));
  }, [sortedAsc]);

  // Body Weight progression
  const bodyWeightPoints: DataPoint[] = useMemo(() => {
    return [...bodyMeasurements]
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
      .map((b) => ({
        label: b.dateISO.slice(5),
        value: b.bodyWeightKg,
      }));
  }, [bodyMeasurements]);

  const handleSaveBody = (e: React.FormEvent) => {
    e.preventDefault();
    setBwError('');
    const w = parseFloat(bwKg);
    if (Number.isNaN(w) || w < 25 || w > 250) {
      setBwError(
        lang === 'fa'
          ? 'لطفاً وزن بدن معتبر بین ۲۵ تا ۲۵۰ کیلوگرم وارد کنید.'
          : 'Please enter a valid body weight between 25 and 250 kg.'
      );
      return;
    }

    onAddBodyMeasurement({
      id: `bm-${Date.now()}`,
      dateISO: bwDate,
      bodyWeightKg: w,
      waistCm: waistCm ? parseFloat(waistCm) : undefined,
      chestCm: chestCm ? parseFloat(chestCm) : undefined,
      armCm: armCm ? parseFloat(armCm) : undefined,
    });
    setBwKg('');
    setWaistCm('');
    setChestCm('');
    setArmCm('');
    setShowBodyForm(false);
  };

  const sessionObjA = sessions.find((s) => s.id === compareA);
  const sessionObjB = sessions.find((s) => s.id === compareB);

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-white">{t(UI_TEXT.progress.title, lang)}</h1>
        <p className="text-sm text-zinc-400">{t(UI_TEXT.progress.subtitle, lang)}</p>
      </header>

      {/* Chart 1: Exercise Progression */}
      <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#C8F135]" />
            <h2 className="text-base font-bold text-white">
              {t(UI_TEXT.progress.exerciseChartTitle, lang)}
            </h2>
          </div>

          <select
            aria-label={lang === 'fa' ? 'انتخاب حرکت برای نمودار' : 'Select exercise for chart'}
            value={selectedExerciseId}
            onChange={(e) => setSelectedExerciseId(e.target.value)}
            className="min-h-[40px] max-w-full rounded-xl border border-white/12 bg-[#0A0B0E] px-3 py-2 text-xs font-medium text-white focus:border-[#C8F135] focus:outline-none"
          >
            {ALL_EXERCISES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {lang === 'fa' ? `${ex.nameFa} (${ex.nameEn})` : `${ex.nameEn} (${ex.nameFa})`}
              </option>
            ))}
          </select>
        </div>

        <SimpleLineChart
          points={exercisePoints}
          unit={selectedEx.weightMode === 'bodyweight_only' ? ' reps' : 'kg'}
          emptyText={
            lang === 'fa'
              ? `هنوز ست کاری برای «${selectedEx.nameFa}» ثبت نشده است. با تکمیل جلسات، روند واقعی شما اینجا رسم می‌شود.`
              : `No working sets recorded yet for ${selectedEx.nameEn}. Real progression will plot here as you log sessions.`
          }
        />
      </section>

      {/* Charts 2 & 3: Volume & Body Weight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-sky-400" />
            <h2 className="text-base font-bold text-white">
              {t(UI_TEXT.progress.weeklyVolumeTitle, lang)}
            </h2>
          </div>
          <SimpleLineChart
            points={volumePoints}
            unit="kg"
            accent="#38BDF8"
            emptyText={
              lang === 'fa'
                ? 'پس از ثبت اولین تمرین، مجموع حجم وزنه‌های جابه‌جاشده هر جلسه اینجا نمایش داده می‌شود.'
                : 'Total lifted volume per workout session will chart here after your first logged workout.'
            }
          />
        </section>

        <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">
                {t(UI_TEXT.progress.bodyWeightTitle, lang)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowBodyForm((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1C202B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#C8F135] hover:text-[#0A0B0E]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t(UI_TEXT.progress.logBodyBtn, lang)}</span>
            </button>
          </div>

          {showBodyForm && (
            <form
              onSubmit={handleSaveBody}
              className="space-y-3 rounded-xl border border-white/10 bg-[#0D1016] p-4"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="bw-date" className="mb-1 block text-[11px] text-zinc-400">
                    {lang === 'fa' ? 'تاریخ' : 'Date'}
                  </label>
                  <input
                    id="bw-date"
                    type="date"
                    value={bwDate}
                    onChange={(e) => setBwDate(e.target.value)}
                    className="font-num w-full rounded-lg border border-white/10 bg-[#141720] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="bw-kg" className="mb-1 block text-[11px] text-zinc-400">
                    {lang === 'fa' ? 'وزن بدن (کیلو) *' : 'Body Weight (kg) *'}
                  </label>
                  <input
                    id="bw-kg"
                    type="number"
                    step="0.1"
                    value={bwKg}
                    onChange={(e) => setBwKg(e.target.value)}
                    placeholder="75.0"
                    className="font-num w-full rounded-lg border border-white/10 bg-[#141720] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="bw-waist" className="mb-1 block text-[11px] text-zinc-400">
                    {lang === 'fa' ? 'دور کمر (سانتی‌متر)' : 'Waist (cm, optional)'}
                  </label>
                  <input
                    id="bw-waist"
                    type="number"
                    step="0.5"
                    value={waistCm}
                    onChange={(e) => setWaistCm(e.target.value)}
                    placeholder="82"
                    className="font-num w-full rounded-lg border border-white/10 bg-[#141720] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="bw-arm" className="mb-1 block text-[11px] text-zinc-400">
                    {lang === 'fa' ? 'دور بازو (سانتی‌متر)' : 'Arm (cm, optional)'}
                  </label>
                  <input
                    id="bw-arm"
                    type="number"
                    step="0.5"
                    value={armCm}
                    onChange={(e) => setArmCm(e.target.value)}
                    placeholder="36"
                    className="font-num w-full rounded-lg border border-white/10 bg-[#141720] px-2.5 py-2 text-xs text-white"
                  />
                </div>
              </div>
              {bwError && <p className="text-xs text-red-400">{bwError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBodyForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs text-zinc-400"
                >
                  {t(UI_TEXT.common.cancel, lang)}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#C8F135] px-4 py-1.5 text-xs font-bold text-[#0A0B0E]"
                >
                  {t(UI_TEXT.common.save, lang)}
                </button>
              </div>
            </form>
          )}

          <SimpleLineChart
            points={bodyWeightPoints}
            unit="kg"
            accent="#F59E0B"
            emptyText={
              lang === 'fa'
                ? 'هنوز وزن بدنی ثبت نشده است. با دکمه «ثبت وزن و اندازه بدن» اولین مقدار واقعی خود را ثبت کنید.'
                : 'No body weight entries logged yet. Click "Log Body Measurement" to record your real baseline.'
            }
          />
        </section>
      </div>

      {/* Compare Two Training Sessions */}
      <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-[#C8F135]" />
          <h2 className="text-base font-bold text-white">
            {t(UI_TEXT.progress.compareTitle, lang)}
          </h2>
        </div>

        {sessions.length < 2 ? (
          <p className="rounded-xl border border-dashed border-white/10 bg-[#0D1016] p-4 text-xs text-zinc-400">
            {lang === 'fa'
              ? 'برای مقایسه دو جلسه، حداقل ۲ جلسه تمرینی باید ثبت شده باشد.'
              : 'Log at least 2 workout sessions to compare them side by side.'}
          </p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                aria-label={lang === 'fa' ? 'انتخاب جلسه اول' : 'Select Session A'}
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="min-h-[42px] rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2 text-xs text-white"
              >
                <option value="">{lang === 'fa' ? 'انتخاب جلسه اول...' : 'Select Session A...'}</option>
                {sortedAsc.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.dateISO} — {getSessionDayLabel(s)}
                  </option>
                ))}
              </select>

              <select
                aria-label={lang === 'fa' ? 'انتخاب جلسه دوم' : 'Select Session B'}
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="min-h-[42px] rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2 text-xs text-white"
              >
                <option value="">{lang === 'fa' ? 'انتخاب جلسه دوم...' : 'Select Session B...'}</option>
                {sortedAsc.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.dateISO} — {getSessionDayLabel(s)}
                  </option>
                ))}
              </select>
            </div>

            {sessionObjA && sessionObjB && (
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/8 bg-[#0D1016] p-4 text-xs">
                {[sessionObjA, sessionObjB].map((sess) => {
                  const vol = calculateSessionVolumeKg(sess, EXERCISES_BY_ID);
                  const workingSets = sess.exercises.reduce(
                    (sum, e) => sum + getCompletedWorkingSets(e).length,
                    0
                  );
                  const totalReps = sess.exercises.reduce(
                    (sum, e) => sum + getCompletedWorkingSets(e).reduce((r, x) => r + x.reps, 0),
                    0
                  );
                  return (
                    <div key={sess.id} className="space-y-1.5">
                      <div className="font-num font-bold text-[#C8F135]">{sess.dateISO}</div>
                      <div className="text-zinc-300">{getSessionDayLabel(sess)}</div>
                      <div className="font-num text-zinc-400">
                        {t(UI_TEXT.live.totalVolume, lang)}: <strong className="text-white">{formatVolumeValue(vol, weightUnit, lang)}</strong>
                      </div>
                      <div className="font-num text-zinc-400">
                        {t(UI_TEXT.live.workingSetsDone, lang)}: <strong className="text-white">{workingSets}</strong>
                      </div>
                      <div className="font-num text-zinc-400">
                        {t(UI_TEXT.live.totalReps, lang)}: <strong className="text-white">{totalReps}</strong>
                      </div>
                      <div className="font-num text-zinc-400">
                        {t(UI_TEXT.live.duration, lang)}: <strong className="text-white">{sess.durationMinutes}m</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Historical Workout Logs */}
      <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <h2 className="text-base font-bold text-white">{t(UI_TEXT.progress.historyTitle, lang)}</h2>

        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#0D1016] p-6 text-center text-xs text-zinc-400">
            {lang === 'fa'
              ? 'هنوز هیچ جلسه تمرینی ثبت نشده است. اولین جلسه خود را از داشبورد یا برنامه من شروع کنید.'
              : 'No workout logs recorded yet. Start your first session from Dashboard or My Plan.'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {[...sortedAsc].reverse().map((sess) => {
              const isOpen = expandedSessionId === sess.id;
              const vol = calculateSessionVolumeKg(sess, EXERCISES_BY_ID);
              const setsDone = sess.exercises.reduce(
                (sum, e) => sum + getCompletedWorkingSets(e).length,
                0
              );

              const isPendingDelete = pendingDeleteId === sess.id;

              return (
                <div
                  key={sess.id}
                  className="overflow-hidden rounded-xl border border-white/8 bg-[#0D1016]"
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
                    <button
                      type="button"
                      onClick={() => setExpandedSessionId(isOpen ? null : sess.id)}
                      aria-expanded={isOpen}
                      className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 text-start transition hover:opacity-90"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-white">
                          {getSessionDayLabel(sess)}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-zinc-400">
                          <span className="font-num" dir="ltr">{sess.dateISO}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            <span className="font-num">{setsDone}</span> {t(UI_TEXT.common.sets, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-num" dir={lang === 'fa' ? 'rtl' : 'ltr'}>{formatVolumeValue(vol, weightUnit, lang)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-num" dir="ltr">{sess.durationMinutes}m</span>
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-zinc-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" />
                      )}
                    </button>

                    {/* Quick Edit & Delete Actions */}
                    <div className="flex shrink-0 items-center gap-1.5">
                      {!isPendingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setPendingDeleteId(null);
                              setEditingSession(sess);
                            }}
                            aria-label={
                              lang === 'fa'
                                ? `ویرایش جلسه ${sess.dateISO}`
                                : `Edit session ${sess.dateISO}`
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#141720] text-zinc-300 transition hover:border-[#C8F135]/50 hover:text-[#C8F135]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(sess.id)}
                            aria-label={
                              lang === 'fa'
                                ? `حذف جلسه ${sess.dateISO}`
                                : `Delete session ${sess.dateISO}`
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#141720] text-zinc-400 transition hover:border-red-500/40 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteSession(sess.id);
                              setPendingDeleteId(null);
                              if (compareA === sess.id) setCompareA('');
                              if (compareB === sess.id) setCompareB('');
                              if (expandedSessionId === sess.id) setExpandedSessionId(null);
                            }}
                            className="min-h-[36px] rounded-lg bg-red-500 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-red-600"
                          >
                            {lang === 'fa' ? 'حذف' : 'Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="min-h-[36px] rounded-lg border border-white/10 bg-[#141720] px-2 py-1 text-[11px] text-zinc-300"
                          >
                            {lang === 'fa' ? 'لغو' : 'Cancel'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {isOpen && (
                    <div className="space-y-2.5 border-t border-white/6 px-4 py-3 text-xs">
                      {sess.sessionNotes && (
                        <div className="rounded-lg border border-white/6 bg-[#13161E] px-3 py-2 text-[11px] text-zinc-300">
                          {sess.sessionNotes}
                        </div>
                      )}

                      {sess.exercises.map((exLog) => {
                        const working = getCompletedWorkingSets(exLog);
                        if (working.length === 0) return null;
                        const ex = EXERCISES_BY_ID[exLog.exerciseId];
                        return (
                          <div
                            key={exLog.exerciseId}
                            className="space-y-0.5 border-b border-white/5 pb-2 last:border-b-0 last:pb-0"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-zinc-200">
                                {ex ? (lang === 'fa' ? ex.nameFa : ex.nameEn) : exLog.exerciseId}
                              </span>
                              <span className="font-num text-zinc-400">
                                {working
                                  .map((s) => {
                                    const eff = formatEffortLabel(s.rir, effortTrackingMode, lang);
                                    return `${s.weightKg > 0 ? `${s.weightKg}kg×` : ''}${s.reps}${
                                      eff ? ` (${eff})` : ''
                                    }`;
                                  })
                                  .join(' · ')}
                              </span>
                            </div>
                            {exLog.exerciseNotes && (
                              <p className="text-[11px] text-zinc-500">{exLog.exerciseNotes}</p>
                            )}
                          </div>
                        );
                      })}

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/6">
                        <button
                          type="button"
                          onClick={() => setEditingSession(sess)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/12 bg-[#141720] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-[#C8F135]/50 hover:text-[#C8F135]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{lang === 'fa' ? 'ویرایش جزئیات این روز' : 'Edit Session Details'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <AnimatePresence>
        {editingSession && (
          <SessionEditModal
            session={editingSession}
            lang={lang}
            effortTrackingMode={effortTrackingMode}
            onSave={(updated) => {
              onUpdateSession(updated);
              setEditingSession(null);
            }}
            onDelete={(sessionId) => {
              onDeleteSession(sessionId);
              setEditingSession(null);
              if (compareA === sessionId) setCompareA('');
              if (compareB === sessionId) setCompareB('');
              if (expandedSessionId === sessionId) setExpandedSessionId(null);
            }}
            onClose={() => setEditingSession(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
