// Performance trends, session comparisons, and body measurement tracking.
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Crown,
  Dumbbell,
  Flame,
  GitCompare,
  Lock,
  Pencil,
  Plus,
  Scale,
  Shield,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BodyMeasurement,
  EffortTrackingMode,
  Language,
  WeekStartDay,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, fmtPercent, t } from '../data/i18n';
import {
  calculateSessionVolumeKg,
  calculateWeeklyStats,
  formatEffortLabel,
  getCompletedWorkingSets,
  getLocalDateISO,
} from '../utils/coachingEngine';
import { analyzeProgramBalance, findDayInPrograms, formatVolumeValue } from '../utils/programEngine';
import { BadgeItem, computeMotivationSnapshot } from '../utils/motivationEngine';
import { SessionEditModal } from './SessionEditModal';

interface ProgressViewProps {
  lang: Language;
  weightUnit: WeightUnit;
  weekStartDay: WeekStartDay;
  programs: WorkoutProgram[];
  activeProgram: WorkoutProgram;
  effortTrackingMode: EffortTrackingMode;
  sessions: WorkoutSession[];
  bodyMeasurements: BodyMeasurement[];
  completedWarmupsCount: number;
  warmupHistoryDates: string[];
  onAddBodyMeasurement: (entry: BodyMeasurement) => void;
  onUpdateSession: (updated: WorkoutSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

const BADGE_ICON_MAP: Record<BadgeItem['icon'], React.ElementType> = {
  flame: Flame,
  dumbbell: Dumbbell,
  trophy: Trophy,
  zap: Zap,
  target: Target,
  shield: Shield,
  award: Award,
  crown: Crown,
};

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
      <div className="kx-well flex h-44 items-center justify-center border border-dashed border-white/[0.08] px-5 text-center text-xs text-zinc-400">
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
    <div className="kx-well-sunk w-full overflow-x-auto rounded-2xl p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full min-w-[320px]">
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
                fill="#616878"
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
              <circle cx={cx} cy={cy} r="4.5" fill="#08090C" stroke={accent} strokeWidth="2.2" />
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
                fill="#616878"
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
  weekStartDay,
  programs,
  activeProgram,
  effortTrackingMode,
  sessions,
  bodyMeasurements,
  completedWarmupsCount,
  warmupHistoryDates,
  onAddBodyMeasurement,
  onUpdateSession,
  onDeleteSession,
}) => {
  const orderedDayIds = useMemo(() => activeProgram.days.map((d) => d.id), [activeProgram.days]);
  const weekly = useMemo(
    () =>
      calculateWeeklyStats(sessions, new Date(), {
        orderedDayIds,
        daysPerWeekGoal: activeProgram.daysPerWeekGoal,
        weekStartDay,
      }),
    [sessions, orderedDayIds, activeProgram.daysPerWeekGoal, weekStartDay]
  );
  const planAnalysis = useMemo(
    () => analyzeProgramBalance(activeProgram, EXERCISES_BY_ID),
    [activeProgram]
  );
  const motivation = useMemo(
    () =>
      computeMotivationSnapshot({
        sessions,
        exercisesById: EXERCISES_BY_ID,
        program: activeProgram,
        balanceScore: planAnalysis.balanceScore,
        weekStreak: weekly.weekStreak,
        weeklyCompletedCount: weekly.completedCount,
        weeklyGoal: weekly.daysPerWeekGoal,
        completedWarmupsCount,
        warmupHistoryDates,
      }),
    [
      sessions,
      activeProgram,
      planAnalysis.balanceScore,
      weekly.weekStreak,
      weekly.completedCount,
      weekly.daysPerWeekGoal,
      completedWarmupsCount,
      warmupHistoryDates,
    ]
  );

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
  const [activeTab, setActiveTab] = useState<'overview' | 'badges' | 'history'>('overview');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('barbell_bench_press');
  const [compareA, setCompareA] = useState<string>('');
  const [compareB, setCompareB] = useState<string>('');
  const [showCompare, setShowCompare] = useState(false);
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
    <div className="mx-auto max-w-4xl space-y-5 pb-8">
      <header className="space-y-1">
        <p className="kx-eyebrow">
          {lang === 'fa' ? 'پایش عملکرد و دستاوردها' : 'Performance & Milestones'}
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-white">
          {t(UI_TEXT.progress.title, lang)}
        </h1>
        <p className="text-sm text-[#98A0AE]">{t(UI_TEXT.progress.subtitle, lang)}</p>
      </header>

      {/* 3-Tab Segmented Navigation */}
      <div className="kx-segmented" role="tablist" aria-label={t(UI_TEXT.progress.title, lang)}>
        {(
          [
            { id: 'overview', fa: 'نمای کلی', en: 'Overview' },
            {
              id: 'badges',
              fa: `نشان‌ها (${fmtNum(motivation.unlockedCount, lang)}/${fmtNum(motivation.badges.length, lang)})`,
              en: `Badges (${motivation.unlockedCount}/${motivation.badges.length})`,
            },
            {
              id: 'history',
              fa: `تاریخچه (${fmtNum(sessions.length, lang)})`,
              en: `History (${sessions.length})`,
            },
          ] as { id: 'overview' | 'badges' | 'history'; fa: string; en: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] flex-1 rounded-xl px-2 py-2 text-xs font-bold transition-colors ${
                  active ? 'bg-white/[0.12] text-white' : 'text-[#98A0AE] hover:text-white'
                }`}
              >
                <span className="flex items-center justify-center gap-1.5">
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#C8F135]" />}
                  <span>{tab[lang]}</span>
                </span>
              </button>
            );
          })}
        </div>

      {/* ================= TAB 1: OVERVIEW ================= */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Athlete Rank & XP Editorial Photo Hero */}
          <section className="relative overflow-hidden rounded-3xl border border-white/[0.1]">
            <img
              src="/images/hero-progress.webp"
              alt=""
              className="kx-hero-photo absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="kx-hero-scrim absolute inset-0" />
            <div className="relative z-10 space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C8F135]/18 text-[#C8F135]">
                    <Crown className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-num rounded-full bg-[#C8F135] px-2.5 py-0.5 text-[10px] font-extrabold text-[#08090C]">
                        {lang === 'fa'
                          ? `سطح ${fmtNum(motivation.rank.level, lang)}`
                          : `LVL ${motivation.rank.level}`}
                      </span>
                      <h2 className="text-lg font-extrabold text-white">
                        {motivation.rank.title[lang]}
                      </h2>
                    </div>
                    <p className="mt-0.5 text-xs text-[#C5CBD6]">
                      {motivation.nextRank
                        ? lang === 'fa'
                          ? `${fmtNum(motivation.nextRank.minXp - motivation.totalXp, lang)} امتیاز تا ${motivation.nextRank.title.fa}`
                          : `${motivation.nextRank.minXp - motivation.totalXp} XP to ${motivation.nextRank.title.en}`
                        : lang === 'fa'
                          ? 'بالاترین سطح ورزشکاری فعال است'
                          : 'Peak athlete tier unlocked'}
                    </p>
                  </div>
                </div>

                <div className="text-end">
                  <div className="kx-eyebrow">{lang === 'fa' ? 'تجربه کل' : 'Total XP'}</div>
                  <div className="font-num mt-0.5 text-xl font-black text-[#C8F135]">
                    {fmtNum(motivation.totalXp, lang)}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#C5CBD6]">
                  <span>
                    {motivation.nextRank ? motivation.nextRank.title[lang] : motivation.rank.title[lang]}
                  </span>
                  <span className="font-num font-bold text-[#C8F135]">
                    {fmtPercent(motivation.levelProgressPct, lang)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.12]" dir="ltr">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C8F135] to-[#2DD4BF]"
                    style={{ width: `${motivation.levelProgressPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="kx-well p-3">
                <div className="text-[10px] text-[#616878]">
                  {lang === 'fa' ? 'جلسات' : 'Workouts'}
                </div>
                <div className="font-num mt-1 text-lg font-extrabold text-white">
                  {fmtNum(motivation.totalSessions, lang)}
                </div>
              </div>
              <div className="kx-well p-3">
                <div className="text-[10px] text-[#616878]">
                  {lang === 'fa' ? 'ست کاری' : 'Working Sets'}
                </div>
                <div className="font-num mt-1 text-lg font-extrabold text-white">
                  {fmtNum(motivation.totalWorkingSets, lang)}
                </div>
              </div>
              <div className="kx-well p-3">
                <div className="text-[10px] text-[#616878]">
                  {lang === 'fa' ? 'حجم کل' : 'Volume'}
                </div>
                <div className="font-num mt-1 text-lg font-extrabold text-[#2DD4BF]">
                  {formatVolumeValue(motivation.totalVolumeKg, weightUnit, lang)}
                </div>
              </div>
              <div className="kx-well p-3">
                <div className="text-[10px] text-[#616878]">
                  {lang === 'fa' ? 'رکوردها' : 'PRs'}
                </div>
                <div className="font-num mt-1 text-lg font-extrabold text-[#F59E0B]">
                  {fmtNum(motivation.totalPrs, lang)}
                </div>
              </div>
            </div>
            </div>
          </section>

          {/* Chart 1: Exercise Progression */}
          <section className="kx-surface space-y-4 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-[#C8F135]" />
                <h2 className="text-base font-bold text-white">
                  {t(UI_TEXT.progress.exerciseChartTitle, lang)}
                </h2>
              </div>

              <select
                aria-label={lang === 'fa' ? 'انتخاب حرکت برای نمودار' : 'Select exercise for chart'}
                value={selectedExerciseId}
                onChange={(e) => setSelectedExerciseId(e.target.value)}
                className="kx-input min-h-[38px] max-w-full rounded-xl px-3 py-1.5 text-xs font-medium"
              >
                {ALL_EXERCISES.map((ex) => {
                  const cleanFa = ex.nameFa.includes(ex.nameEn)
                    ? ex.nameFa.replace(` (${ex.nameEn})`, '').trim()
                    : ex.nameFa;
                  return (
                    <option key={ex.id} value={ex.id}>
                      {lang === 'fa' ? `${cleanFa} (${ex.nameEn})` : `${ex.nameEn} (${cleanFa})`}
                    </option>
                  );
                })}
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

          {/* Chart 2: Session Volume */}
          <section className="kx-surface space-y-4 rounded-3xl p-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-[#2DD4BF]" />
              <h2 className="text-base font-bold text-white">
                {t(UI_TEXT.progress.weeklyVolumeTitle, lang)}
              </h2>
            </div>
            <SimpleLineChart
              points={volumePoints}
              unit="kg"
              accent="#2DD4BF"
              emptyText={
                lang === 'fa'
                  ? 'پس از ثبت اولین تمرین، مجموع حجم وزنه‌های جابه‌جاشده هر جلسه اینجا نمایش داده می‌شود.'
                  : 'Total lifted volume per workout session will chart here after your first logged workout.'
              }
            />
          </section>
        </div>
      )}

      {/* ================= TAB 2: BADGES ================= */}
      {activeTab === 'badges' && (
        <section className="kx-surface space-y-4 rounded-3xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white">
                {lang === 'fa' ? 'کابینت نشان‌ها و دستاوردها' : 'Achievement Badges'}
              </h2>
              <p className="mt-0.5 text-xs text-[#98A0AE]">
                {lang === 'fa' ? 'مبتنی بر داده‌های واقعی تمرین شما' : 'Earned strictly from logged workouts'}
              </p>
            </div>
            <span className="kx-badge-volt font-num rounded-full px-3 py-1 text-xs font-extrabold">
              {fmtNum(motivation.unlockedCount, lang)}/{fmtNum(motivation.badges.length, lang)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {motivation.badges.map((badge) => {
              const Icon = BADGE_ICON_MAP[badge.icon];
              const pct = Math.min(100, Math.round((badge.progress / Math.max(1, badge.target)) * 100));
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3.5 transition ${
                    badge.unlocked
                      ? 'border border-[#C8F135]/25 bg-[#C8F135]/[0.07]'
                      : 'kx-well opacity-85'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        badge.unlocked
                          ? 'bg-[#C8F135] text-[#08090C]'
                          : 'bg-white/[0.05] text-[#616878]'
                      }`}
                    >
                      {badge.unlocked ? <Icon className="h-4.5 w-4.5" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-xs font-bold ${
                            badge.unlocked ? 'text-white' : 'text-[#98A0AE]'
                          }`}
                        >
                          {badge.title[lang]}
                        </span>
                        <span
                          className={`font-num shrink-0 text-[10px] font-bold ${
                            badge.unlocked ? 'text-[#C8F135]' : 'text-[#616878]'
                          }`}
                        >
                          {fmtNum(badge.progress, lang)}/{fmtNum(badge.target, lang)}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug text-[#98A0AE]">
                        {badge.description[lang]}
                      </p>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.07]" dir="ltr">
                        <div
                          className={`h-full rounded-full transition-all ${
                            badge.unlocked ? 'bg-[#C8F135]' : 'bg-white/25'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= TAB 3: HISTORY & BODY ================= */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {/* Historical Workout Logs */}
          <section className="kx-surface space-y-3 rounded-3xl p-5">
            <h2 className="text-base font-bold text-white">{t(UI_TEXT.progress.historyTitle, lang)}</h2>

            {sessions.length === 0 ? (
              <div className="kx-well border border-dashed border-white/[0.08] p-6 text-center text-xs text-[#98A0AE]">
                {lang === 'fa'
                  ? 'هنوز هیچ جلسه تمرینی ثبت نشده است. اولین جلسه خود را از داشبورد یا برنامه من شروع کنید.'
                  : 'No workout logs recorded yet. Start your first session from Dashboard or My Plan.'}
              </div>
            ) : (
              <div className="divide-y divide-white/[0.055]">
                {[...sortedAsc].reverse().map((sess) => {
                  const isOpen = expandedSessionId === sess.id;
                  const vol = calculateSessionVolumeKg(sess, EXERCISES_BY_ID);
                  const setsDone = sess.exercises.reduce(
                    (sum, e) => sum + getCompletedWorkingSets(e).length,
                    0
                  );
                  const isPendingDelete = pendingDeleteId === sess.id;

                  return (
                    <div key={sess.id} className="kx-virtual-row py-2 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2 rounded-xl px-1 py-1.5 transition hover:bg-white/[0.025]">
                        <button
                          type="button"
                          onClick={() => setExpandedSessionId(isOpen ? null : sess.id)}
                          aria-expanded={isOpen}
                          className="flex min-h-[42px] min-w-0 flex-1 items-center justify-between gap-2 text-start transition"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-white">
                              {getSessionDayLabel(sess)}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#98A0AE]">
                              <span className="font-num" dir="ltr">{sess.dateISO}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                <span className="font-num">{fmtNum(setsDone, lang)}</span> {t(UI_TEXT.common.sets, lang)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-num" dir={lang === 'fa' ? 'rtl' : 'ltr'}>{formatVolumeValue(vol, weightUnit, lang)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-num" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                                {lang === 'fa'
                                  ? `${fmtNum(sess.durationMinutes, lang)} دقیقه`
                                  : `${sess.durationMinutes}m`}
                              </span>
                            </div>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-[#98A0AE]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[#616878]" />
                          )}
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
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
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#98A0AE] transition hover:bg-white/[0.06] hover:text-[#C8F135]"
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
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#616878] transition hover:bg-rose-500/10 hover:text-rose-400"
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
                                className="min-h-[32px] rounded-lg bg-rose-500 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-rose-600"
                              >
                                {lang === 'fa' ? 'حذف' : 'Delete'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="kx-btn-tonal min-h-[32px] rounded-lg px-2 py-1 text-[11px]"
                              >
                                {lang === 'fa' ? 'لغو' : 'Cancel'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {isOpen && (
                        <div className="kx-well mt-1.5 space-y-2.5 p-3.5 text-xs">
                          {sess.sessionNotes && (
                            <div className="rounded-lg bg-white/[0.04] px-3 py-2 text-[11px] text-[#F4F5F7]">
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
                                className="space-y-0.5 border-b border-white/[0.05] pb-2 last:border-b-0 last:pb-0"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#F4F5F7]">
                                    {ex ? (lang === 'fa' ? ex.nameFa : ex.nameEn) : exLog.exerciseId}
                                  </span>
                                  <span className="font-num text-[#98A0AE]">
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
                                  <p className="text-[11px] text-[#616878]">{exLog.exerciseNotes}</p>
                                )}
                              </div>
                            );
                          })}

                          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.05] pt-2">
                            <button
                              type="button"
                              onClick={() => setEditingSession(sess)}
                              className="kx-btn-tonal inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#C8F135]" />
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

          {/* Body Weight Tracking */}
          <section className="kx-surface space-y-4 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="h-4.5 w-4.5 text-[#F59E0B]" />
                <h2 className="text-base font-bold text-white">
                  {t(UI_TEXT.progress.bodyWeightTitle, lang)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowBodyForm((v) => !v)}
                className="kx-btn-tonal inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 text-[#C8F135]" />
                <span>{t(UI_TEXT.progress.logBodyBtn, lang)}</span>
              </button>
            </div>

            {showBodyForm && (
              <form onSubmit={handleSaveBody} className="kx-well-sunk space-y-3 rounded-2xl p-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="bw-date" className="mb-1 block text-[11px] text-[#98A0AE]">
                      {lang === 'fa' ? 'تاریخ' : 'Date'}
                    </label>
                    <input
                      id="bw-date"
                      type="date"
                      value={bwDate}
                      onChange={(e) => setBwDate(e.target.value)}
                      className="kx-input font-num w-full rounded-lg px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="bw-kg" className="mb-1 block text-[11px] text-[#98A0AE]">
                      {lang === 'fa' ? 'وزن بدن (کیلو) *' : 'Body Weight (kg) *'}
                    </label>
                    <input
                      id="bw-kg"
                      type="number"
                      step="0.1"
                      value={bwKg}
                      onChange={(e) => setBwKg(e.target.value)}
                      placeholder="75.0"
                      className="kx-input font-num w-full rounded-lg px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="bw-waist" className="mb-1 block text-[11px] text-[#98A0AE]">
                      {lang === 'fa' ? 'دور کمر (سانتی‌متر)' : 'Waist (cm, optional)'}
                    </label>
                    <input
                      id="bw-waist"
                      type="number"
                      step="0.5"
                      value={waistCm}
                      onChange={(e) => setWaistCm(e.target.value)}
                      placeholder="82"
                      className="kx-input font-num w-full rounded-lg px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="bw-arm" className="mb-1 block text-[11px] text-[#98A0AE]">
                      {lang === 'fa' ? 'دور بازو (سانتی‌متر)' : 'Arm (cm, optional)'}
                    </label>
                    <input
                      id="bw-arm"
                      type="number"
                      step="0.5"
                      value={armCm}
                      onChange={(e) => setArmCm(e.target.value)}
                      placeholder="36"
                      className="kx-input font-num w-full rounded-lg px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
                {bwError && <p className="text-xs text-rose-400">{bwError}</p>}
                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowBodyForm(false)}
                    className="kx-btn-tonal min-h-[40px] w-full rounded-xl px-4 text-xs font-bold sm:w-auto sm:min-w-[100px]"
                  >
                    {t(UI_TEXT.common.cancel, lang)}
                  </button>
                  <button type="submit" className="kx-btn-volt min-h-[40px] w-full rounded-xl px-4 text-xs sm:w-auto sm:min-w-[100px]">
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

          {/* Collapsible Compare Two Training Sessions */}
          <section className="kx-surface rounded-3xl p-5">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              aria-expanded={showCompare}
              className="flex w-full items-center justify-between gap-2 text-start"
            >
              <div className="flex items-center gap-2">
                <GitCompare className="h-4.5 w-4.5 text-[#C8F135]" />
                <h2 className="text-sm font-bold text-white">
                  {t(UI_TEXT.progress.compareTitle, lang)}
                </h2>
              </div>
              {showCompare ? (
                <ChevronUp className="h-4 w-4 text-[#98A0AE]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#98A0AE]" />
              )}
            </button>

            {showCompare && (
              <div className="mt-4 border-t border-white/[0.06] pt-4">
                {sessions.length < 2 ? (
                  <p className="kx-well border border-dashed border-white/[0.08] p-4 text-xs text-[#98A0AE]">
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
                        className="kx-input min-h-[40px] rounded-xl px-3 py-2 text-xs"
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
                        className="kx-input min-h-[40px] rounded-xl px-3 py-2 text-xs"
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
                      <div className="kx-well grid grid-cols-2 gap-4 divide-x divide-white/[0.06] rtl:divide-x-reverse p-4 text-xs">
                        {[sessionObjA, sessionObjB].map((sess, i) => {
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
                            <div key={sess.id} className={`space-y-1.5 ${i === 1 ? 'ps-4' : ''}`}>
                              <div className="font-num font-bold text-[#C8F135]">{sess.dateISO}</div>
                              <div className="font-medium text-[#F4F5F7]">{getSessionDayLabel(sess)}</div>
                              <div className="text-[#98A0AE]">
                                {t(UI_TEXT.live.totalVolume, lang)}:{' '}
                                <strong className="font-num text-white">{formatVolumeValue(vol, weightUnit, lang)}</strong>
                              </div>
                              <div className="text-[#98A0AE]">
                                {t(UI_TEXT.live.workingSetsDone, lang)}:{' '}
                                <strong className="font-num text-white">{fmtNum(workingSets, lang)}</strong>
                              </div>
                              <div className="text-[#98A0AE]">
                                {t(UI_TEXT.live.totalReps, lang)}:{' '}
                                <strong className="font-num text-white">{fmtNum(totalReps, lang)}</strong>
                              </div>
                              <div className="text-[#98A0AE]">
                                {t(UI_TEXT.live.duration, lang)}:{' '}
                                <strong className="font-num text-white">
                                  {lang === 'fa'
                                    ? `${fmtNum(sess.durationMinutes, lang)} دقیقه`
                                    : `${sess.durationMinutes}m`}
                                </strong>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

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
