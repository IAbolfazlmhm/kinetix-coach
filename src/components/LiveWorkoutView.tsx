import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CalibrationPlatesIcon,
  CoachTelemetryIcon,
  MobilityArcIcon,
  PrMedallionIcon,
  StopwatchIcon,
  XpCoreIcon,
} from './icons/KinetixIcons';
import {
  ActiveWorkoutDraft,
  CalibrationRecord,
  EffortTrackingMode,
  Exercise,
  ExerciseLog,
  Language,
  RestSettings,
  SessionSummaryMetrics,
  SetLog,
  UserProfile,
  WeekStartDay,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID, MUSCLE_LABELS } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, fmtPercent, t } from '../data/i18n';
import {
  calculateSessionMetrics,
  calculateWeeklyStats,
  computeActiveElapsedSeconds,
  evaluateProgression,
  formatStopwatch,
  formatWeightDisplay,
  getCompletedWorkingSets,
  getLocalDateISO,
} from '../utils/coachingEngine';
import {
  analyzeProgramBalance,
  findDayInPrograms,
  generateDynamicWarmup,
  getExerciseRestSeconds,
  getSwapCandidates,
} from '../utils/programEngine';
import { computeMotivationSnapshot, computeSessionXpGain } from '../utils/motivationEngine';
import { WeightCalibrationModal } from './WeightCalibrationModal';

const ExerciseMotionDemo = lazy(() =>
  import('./ExerciseMotionDemo').then((m) => ({ default: m.ExerciseMotionDemo }))
);

interface LiveWorkoutViewProps {
  draft: ActiveWorkoutDraft;
  lang: Language;
  weightUnit: WeightUnit;
  weekStartDay?: WeekStartDay;
  programs: WorkoutProgram[];
  effortTrackingMode: EffortTrackingMode;
  profile: UserProfile;
  restSettings: RestSettings;
  sessions: WorkoutSession[];
  calibrations: Record<string, CalibrationRecord>;
  selectedVariations: Record<string, string>;
  completedWarmupsCount?: number;
  warmupHistoryDates?: string[];
  onChangeEffortMode: (mode: EffortTrackingMode) => void;
  onUpdateDraft: (next: ActiveWorkoutDraft) => void;
  onFinishWorkout: (session: WorkoutSession) => void;
  onDiscardWorkout: () => void;
  onOpenExerciseGuide: (exerciseId: string) => void;
  onSaveCalibration: (record: CalibrationRecord) => void;
}

function playGentleBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // AudioContext blocked or unavailable
  }
}

function formatClock(totalSeconds: number): string {
  const m = Math.floor(Math.max(0, totalSeconds) / 60);
  const s = Math.max(0, totalSeconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function nextSimpleFeelRir(current: number | null): number {
  // Cycles: null/Easy(4) -> Good(2) -> Hard(0) -> Easy(4)
  if (current === null) return 2;
  if (current >= 3) return 2;
  if (current >= 1) return 0;
  return 4;
}

function getSimpleFeelBadge(rir: number | null, lang: Language): { label: string; cls: string } {
  if (rir === null) {
    return {
      label: lang === 'fa' ? 'انتخاب' : 'Tap',
      cls: 'border-white/[0.08] bg-[#0B0D12] text-[#98A0AE]',
    };
  }
  if (rir >= 3) {
    return {
      label: lang === 'fa' ? 'سبک' : 'Easy',
      cls: 'border-[#2DD4BF]/35 bg-[#2DD4BF]/12 text-[#2DD4BF]',
    };
  }
  if (rir >= 1) {
    return {
      label: lang === 'fa' ? 'مناسب' : 'Good',
      cls: 'border-[#C8F135]/40 bg-[#C8F135]/12 text-[#C8F135]',
    };
  }
  return {
    label: lang === 'fa' ? 'سخت' : 'Hard',
    cls: 'border-[#F59E0B]/40 bg-[#F59E0B]/14 text-[#F59E0B]',
  };
}

const LiveStopwatchBadge = React.memo<{
  startedAt: string;
  accumulatedPausedMs: number;
  pausedAt: string | null;
  isPaused: boolean;
  title: string;
  onToggle: () => void;
}>(({ startedAt, accumulatedPausedMs, pausedAt, isPaused, title, onToggle }) => {
  const [secs, setSecs] = useState(() =>
    computeActiveElapsedSeconds(startedAt, accumulatedPausedMs, pausedAt)
  );

  useEffect(() => {
    const sync = () => setSecs(computeActiveElapsedSeconds(startedAt, accumulatedPausedMs, pausedAt));
    sync();
    if (isPaused) return;
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [startedAt, accumulatedPausedMs, pausedAt, isPaused]);

  return (
    <button
      type="button"
      onClick={onToggle}
      className="kx-well inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-bold text-white hover:bg-white/[0.08]"
      title={title}
    >
      <span className="font-num tracking-tight">{formatStopwatch(secs)}</span>
      {isPaused ? (
        <Play className="h-3 w-3 fill-current text-[#C8F135]" />
      ) : (
        <Pause className="h-3 w-3 text-zinc-400" />
      )}
    </button>
  );
});

export const LiveWorkoutView: React.FC<LiveWorkoutViewProps> = ({
  draft,
  lang,
  weightUnit,
  weekStartDay = 'saturday',
  programs,
  effortTrackingMode,
  profile,
  restSettings,
  sessions,
  calibrations,
  selectedVariations,
  completedWarmupsCount = 0,
  warmupHistoryDates = [],
  onChangeEffortMode,
  onUpdateDraft,
  onFinishWorkout,
  onDiscardWorkout,
  onOpenExerciseGuide,
  onSaveCalibration,
}) => {
  const resolvedDayMeta = useMemo(
    () => findDayInPrograms(programs, draft.dayId, draft.programId),
    [programs, draft.dayId, draft.programId]
  );
  const dayTitle =
    draft.dayNameSnapshot ??
    resolvedDayMeta?.day.name ?? { fa: 'جلسه تمرینی', en: 'Workout Session' };

  const exercises: Exercise[] = useMemo(() => {
    return draft.exercises
      .map((log, idx) => {
        const base = EXERCISES_BY_ID[log.exerciseId];
        if (!base) return null;
        const planEntry = resolvedDayMeta?.day.exercises.find((e) => e.exerciseId === log.exerciseId);
        return {
          ...base,
          dayId: draft.dayId,
          order: idx + 1,
          prescribedSets: planEntry?.prescribedSets ?? Math.max(1, log.sets.filter((s) => !s.isWarmup).length),
          targetReps: planEntry?.targetReps ?? (log.sets[0]?.reps || base.targetReps),
        };
      })
      .filter((e): e is Exercise => e !== null);
  }, [draft.exercises, draft.dayId, resolvedDayMeta]);

  const currentExercise: Exercise = exercises[draft.currentExerciseIndex] ?? exercises[0];
  const dynamicWarmup = useMemo(
    () => generateDynamicWarmup(resolvedDayMeta?.day, EXERCISES_BY_ID, Boolean(profile.walksToGym)),
    [resolvedDayMeta, profile.walksToGym]
  );

  const [showDemo, setShowDemo] = useState(true);
  const [showWarmupChecklist, setShowWarmupChecklist] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [finishedSummary, setFinishedSummary] = useState<{
    session: WorkoutSession;
    metrics: SessionSummaryMetrics;
  } | null>(null);
  const [editedDurationMinutes, setEditedDurationMinutes] = useState<number>(1);

  const currentPlanEntry = resolvedDayMeta?.day.exercises.find(
    (e) => e.exerciseId === currentExercise?.id
  );
  // Timestamp-based Rest Timer (immune to mobile screen sleep!)
  const defaultRestForExercise = currentExercise
    ? getExerciseRestSeconds(
        { restCategory: currentExercise.restCategory, restSecondsOverride: currentPlanEntry?.restSecondsOverride },
        restSettings
      )
    : 90;
  const [restTotal, setRestTotal] = useState<number>(defaultRestForExercise);
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [restRunning, setRestRunning] = useState<boolean>(false);
  const [restVisible, setRestVisible] = useState<boolean>(false);
  const restEndsAtRef = useRef<number | null>(null);
  const timerNotifiedRef = useRef(false);

  const isWorkoutPaused = Boolean(draft.pausedAt);

  const handleToggleWorkoutPause = () => {
    const nowIso = new Date().toISOString();
    if (draft.pausedAt) {
      // Resume: add paused interval to accumulatedPausedMs
      const pauseDelta = Math.max(0, Date.now() - new Date(draft.pausedAt).getTime());
      onUpdateDraft({
        ...draft,
        pausedAt: null,
        accumulatedPausedMs: (draft.accumulatedPausedMs ?? 0) + pauseDelta,
      });
    } else {
      // Pause stopwatch
      onUpdateDraft({
        ...draft,
        pausedAt: nowIso,
      });
    }
  };

  // Start / Restart Rest Timer using absolute end timestamp
  const startRestCountdown = (seconds: number) => {
    const safe = Math.max(5, seconds);
    timerNotifiedRef.current = false;
    setRestTotal(safe);
    setRestRemaining(safe);
    restEndsAtRef.current = Date.now() + safe * 1000;
    setRestRunning(true);
    setRestVisible(true);
  };

  // Accurate Timestamp-Based Rest Timer Tick (syncs cleanly on wake from screen lock)
  useEffect(() => {
    if (!restRunning) return;
    const tickRest = () => {
      const targetEnd = restEndsAtRef.current;
      if (targetEnd === null) return;
      const secsLeft = Math.max(0, Math.ceil((targetEnd - Date.now()) / 1000));
      setRestRemaining((prev) => (prev === secsLeft ? prev : secsLeft));
      if (secsLeft <= 0) {
        setRestRunning(false);
        restEndsAtRef.current = null;
        if (!timerNotifiedRef.current) {
          timerNotifiedRef.current = true;
          if (restSettings.soundEnabled) playGentleBeep();
          if (
            restSettings.vibrationEnabled &&
            typeof navigator !== 'undefined' &&
            navigator.vibrate
          ) {
            navigator.vibrate([160, 80, 160]);
          }
        }
      }
    };
    tickRest();
    const id = window.setInterval(tickRest, 400);
    document.addEventListener('visibilitychange', tickRest);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tickRest);
    };
  }, [restRunning, restSettings.soundEnabled, restSettings.vibrationEnabled]);

  const currentLog: ExerciseLog = useMemo(() => {
    const found = draft.exercises.find((e) => e.exerciseId === currentExercise.id);
    if (found) return found;
    return {
      exerciseId: currentExercise.id,
      selectedVariationId: selectedVariations[currentExercise.id],
      sets: [],
    };
  }, [draft.exercises, currentExercise.id, selectedVariations]);

  const progression = useMemo(
    () => evaluateProgression(currentExercise, sessions, calibrations[currentExercise.id]),
    [currentExercise, sessions, calibrations]
  );

  // Most recent prior session performance for this exact exercise
  const previousPerf = useMemo(() => {
    const prior = [...sessions]
      .filter((s) =>
        s.exercises.some(
          (e) => e.exerciseId === currentExercise.id && getCompletedWorkingSets(e).length > 0
        )
      )
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];
    if (!prior) return null;
    const log = prior.exercises.find((e) => e.exerciseId === currentExercise.id)!;
    const working = getCompletedWorkingSets(log);
    return {
      dateISO: prior.dateISO,
      summary: working
        .map((s) =>
          currentExercise.weightMode === 'bodyweight_only'
            ? `${s.reps}`
            : `${s.weightKg}×${s.reps}`
        )
        .join(' · '),
    };
  }, [sessions, currentExercise]);

  const updateCurrentExerciseLog = (updater: (log: ExerciseLog) => ExerciseLog) => {
    const nextExercises = draft.exercises.map((e) =>
      e.exerciseId === currentExercise.id ? updater(e) : e
    );
    onUpdateDraft({ ...draft, exercises: nextExercises });
  };

  const handleSetFieldChange = (
    setId: string,
    field: 'weightKg' | 'reps' | 'rir' | 'notes',
    value: number | string | null
  ) => {
    updateCurrentExerciseLog((log) => ({
      ...log,
      sets: log.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
    }));
  };

  const handleToggleSetCompleted = (setLog: SetLog) => {
    const nextCompleted = !setLog.completed;
    updateCurrentExerciseLog((log) => ({
      ...log,
      sets: log.sets.map((s) =>
        s.id === setLog.id
          ? {
              ...s,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : undefined,
            }
          : s
      ),
    }));

    // Automatically start timestamp-based rest timer when set is marked done
    if (nextCompleted) {
      const restSec = setLog.isWarmup ? 60 : restSettings[currentExercise.restCategory];
      startRestCountdown(restSec);
    }
  };

  const handleAddWarmupSet = () => {
    const existingWarmups = currentLog.sets.filter((s) => s.isWarmup).length;
    const suggestedWeight =
      progression.recommendedWeightKg && progression.recommendedWeightKg > 0
        ? Math.max(0, Math.round((progression.recommendedWeightKg * 0.5) / 2.5) * 2.5)
        : 0;

    const newSet: SetLog = {
      id: `warmup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      setNumber: existingWarmups + 1,
      isWarmup: true,
      weightKg: suggestedWeight,
      reps: Math.min(10, currentExercise.targetReps),
      rir: null,
      completed: false,
    };

    updateCurrentExerciseLog((log) => {
      const warmups = log.sets.filter((s) => s.isWarmup);
      const working = log.sets.filter((s) => !s.isWarmup);
      return { ...log, sets: [...warmups, newSet, ...working] };
    });
  };

  const handleRemoveWarmupSet = (setId: string) => {
    updateCurrentExerciseLog((log) => ({
      ...log,
      sets: log.sets.filter((s) => s.id !== setId),
    }));
  };

  const handleGoExercise = (index: number) => {
    const clamped = Math.max(0, Math.min(exercises.length - 1, index));
    onUpdateDraft({ ...draft, currentExerciseIndex: clamped });
  };

  const handleCompleteSession = () => {
    const now = new Date();
    const completedAt = now.toISOString();
    const activeSec = computeActiveElapsedSeconds(
      draft.startedAt,
      draft.accumulatedPausedMs ?? 0,
      draft.pausedAt,
      now.getTime()
    );
    const durationMinutes = Math.max(1, Math.round(activeSec / 60));
    setEditedDurationMinutes(durationMinutes);

    const session: WorkoutSession = {
      id: `sess-${Date.now()}`,
      programId: draft.programId ?? resolvedDayMeta?.program.id,
      dayId: draft.dayId,
      dayNameSnapshot: dayTitle,
      dateISO: getLocalDateISO(now),
      startedAt: draft.startedAt,
      completedAt,
      durationMinutes,
      exercises: draft.exercises,
      sessionNotes: draft.sessionNotes,
    };
    const metrics = calculateSessionMetrics(session, sessions, EXERCISES_BY_ID, exercises.length);
    setFinishedSummary({ session, metrics });
  };

  const cycleEffortMode = () => {
    const order: EffortTrackingMode[] = ['off', 'simple', 'rir'];
    const next = order[(order.indexOf(effortTrackingMode) + 1) % order.length];
    onChangeEffortMode(next);
  };

  const effortModeChipLabel =
    effortTrackingMode === 'off'
      ? lang === 'fa'
        ? 'ساده'
        : 'Simple'
      : effortTrackingMode === 'simple'
        ? lang === 'fa'
          ? 'حس سختی'
          : 'Feel'
        : 'RIR';

  // POST-WORKOUT VICTORY RECAP WITH CONFETTI, XP, BADGES & EDITABLE DURATION
  if (finishedSummary) {
    const { session, metrics } = finishedSummary;
    const finalSession: WorkoutSession = {
      ...session,
      durationMinutes: Math.max(1, editedDurationMinutes),
    };
    const activeProgram = resolvedDayMeta?.program ?? programs[0];
    const orderedIds = activeProgram?.days.map((d) => d.id) ?? ['day1', 'day2', 'day3'];
    const goalPerWeek = activeProgram?.daysPerWeekGoal ?? 3;
    const balanceScore = activeProgram
      ? analyzeProgramBalance(activeProgram, EXERCISES_BY_ID).balanceScore
      : 0;
    const beforeWeekly = calculateWeeklyStats(sessions, new Date(), {
      orderedDayIds: orderedIds,
      daysPerWeekGoal: goalPerWeek,
      weekStartDay,
    });
    const afterSessions = [...sessions, finalSession];
    const afterWeekly = calculateWeeklyStats(afterSessions, new Date(), {
      orderedDayIds: orderedIds,
      daysPerWeekGoal: goalPerWeek,
      weekStartDay,
    });
    const hitWeeklyGoalNow =
      beforeWeekly.completedCount < beforeWeekly.daysPerWeekGoal &&
      afterWeekly.completedCount >= afterWeekly.daysPerWeekGoal;
    const beforeSnap = computeMotivationSnapshot({
      sessions,
      exercisesById: EXERCISES_BY_ID,
      program: activeProgram,
      balanceScore,
      weekStreak: beforeWeekly.weekStreak,
      weeklyCompletedCount: beforeWeekly.completedCount,
      weeklyGoal: beforeWeekly.daysPerWeekGoal,
      completedWarmupsCount,
      warmupHistoryDates,
    });
    const afterSnap = computeMotivationSnapshot({
      sessions: afterSessions,
      exercisesById: EXERCISES_BY_ID,
      program: activeProgram,
      balanceScore,
      weekStreak: afterWeekly.weekStreak,
      weeklyCompletedCount: afterWeekly.completedCount,
      weeklyGoal: afterWeekly.daysPerWeekGoal,
      completedWarmupsCount,
      warmupHistoryDates,
    });
    const streakExtended = afterWeekly.weekStreak > beforeWeekly.weekStreak;
    const xpEarned = Math.max(
      computeSessionXpGain(metrics.workingSetsCompleted, metrics.personalRecords.length, false),
      afterSnap.totalXp - beforeSnap.totalXp
    );
    const newlyUnlocked = afterSnap.badges.filter(
      (b) => b.unlocked && !beforeSnap.badges.find((prev) => prev.id === b.id)?.unlocked
    );
    const rankedUp = afterSnap.rank.level > beforeSnap.rank.level;
    const confettiPalette = ['#C8F135', '#2DD4BF', '#F59E0B', '#F4F5F7'];
    const confettiPieces = Array.from({ length: 18 }, (_, i) => ({
      left: `${6 + ((i * 5.2) % 88)}%`,
      dx: `${((i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 14))}px`,
      rot: `${(i % 2 === 0 ? 1 : -1) * (200 + i * 32)}deg`,
      delay: `${(i % 6) * 0.08}s`,
      color: confettiPalette[i % confettiPalette.length],
    }));

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-2xl space-y-6 pb-10"
      >
        <section className="kx-surface-hero relative rounded-3xl p-6 text-center sm:p-7">
          {/* Lightweight CSS confetti burst */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden rounded-t-3xl" aria-hidden="true">
            {confettiPieces.map((p, idx) => (
              <span
                key={idx}
                className="kx-confetti-piece absolute top-2 h-2.5 w-1.5 rounded-sm"
                style={
                  {
                    left: p.left,
                    backgroundColor: p.color,
                    animationDelay: p.delay,
                    '--dx': p.dx,
                    '--rot': p.rot,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C8F135] text-[#08090C] shadow-[0_6px_18px_-6px_rgba(200,241,53,0.48)]">
            <PrMedallionIcon className="h-7 w-7" />
          </div>
          <p className="kx-eyebrow relative mt-4 text-[#C8F135]">
            {lang === 'fa' ? 'خلاصه پیروزی جلسه' : 'Victory Recap'}
          </p>
          <h1 className="relative mt-1 text-2xl font-extrabold text-white">
            {t(UI_TEXT.live.summaryTitle, lang)}
          </h1>
          <p className="relative mt-1 text-sm text-[#98A0AE]">
            {dayTitle[lang]} · <span className="font-num">{session.dateISO}</span>
          </p>

          {/* XP Earned Banner */}
          <div className="relative mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[#C8F135]/12 border border-[#C8F135]/30 px-4 py-2.5">
            <XpCoreIcon className="h-4.5 w-4.5 text-[#C8F135]" />
            <span className="font-num text-base font-black text-[#C8F135]">
              +{fmtNum(xpEarned, lang)} XP
            </span>
            {streakExtended && (
              <span className="rounded-full bg-[#F59E0B]/20 px-2 py-0.5 text-[10px] font-bold text-[#F59E0B]">
                {lang === 'fa' ? 'زنجیره هفتگی (+۸۰)' : 'Streak Bonus (+80)'}
              </span>
            )}
            {rankedUp && (
              <span className="rounded-full bg-[#C8F135] px-2 py-0.5 text-[10px] font-extrabold text-[#08090C]">
                {lang === 'fa'
                  ? `ارتقا به ${afterSnap.rank.title.fa}!`
                  : `Rank Up: ${afterSnap.rank.title.en}!`}
              </span>
            )}
            {hitWeeklyGoalNow && (
              <span className="rounded-full bg-[#2DD4BF]/20 px-2 py-0.5 text-[10px] font-bold text-[#2DD4BF]">
                {lang === 'fa' ? 'هدف هفتگی تکمیل شد' : 'Weekly Ring Closed'}
              </span>
            )}
          </div>

          <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="kx-well p-3.5">
              <div className="text-[11px] text-[#98A0AE]">{t(UI_TEXT.live.exercisesDone, lang)}</div>
              <div className="font-num mt-1 text-xl font-extrabold text-white">
                {fmtNum(metrics.exercisesCompleted, lang)}/{fmtNum(metrics.totalExercisesInDay, lang)}
              </div>
            </div>
            <div className="kx-well p-3.5">
              <div className="text-[11px] text-[#98A0AE]">{t(UI_TEXT.live.workingSetsDone, lang)}</div>
              <div className="font-num mt-1 text-xl font-extrabold text-[#C8F135]">
                {fmtNum(metrics.workingSetsCompleted, lang)}
              </div>
            </div>
            <div className="kx-well p-3.5">
              <div className="text-[11px] text-[#98A0AE]">{t(UI_TEXT.live.totalReps, lang)}</div>
              <div className="font-num mt-1 text-xl font-extrabold text-white">
                {fmtNum(metrics.totalWorkingReps, lang)}
              </div>
            </div>
            <div className="kx-well p-3.5">
              <div className="text-[11px] text-[#98A0AE]">{t(UI_TEXT.live.totalVolume, lang)}</div>
              <div className="font-num mt-1 text-xl font-extrabold text-white">
                {fmtNum(metrics.totalVolumeKg.toLocaleString(), lang)} kg
              </div>
            </div>

            {/* Editable Accurate Duration */}
            <div className="kx-well-sunk col-span-2 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-[11px] text-[#98A0AE]">
                <span>{t(UI_TEXT.live.duration, lang)}</span>
                <span className="text-[#2DD4BF]">
                  {lang === 'fa' ? 'قابل ویرایش قبل از ذخیره' : 'Adjustable before saving'}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditedDurationMinutes((m) => Math.max(1, m - 5))}
                  aria-label="-5 minutes"
                  className="kx-btn-tonal flex h-9 w-9 items-center justify-center rounded-lg"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={360}
                    inputMode="numeric"
                    aria-label={lang === 'fa' ? 'مدت زمان واقعی تمرین به دقیقه' : 'Actual workout duration in minutes'}
                    value={editedDurationMinutes}
                    onChange={(e) =>
                      setEditedDurationMinutes(Math.max(1, Math.min(360, parseInt(e.target.value, 10) || 1)))
                    }
                    className="kx-input font-num h-9 w-14 rounded-lg text-center text-sm font-bold"
                  />
                  <span className="text-xs font-semibold text-zinc-300">
                    {t(UI_TEXT.common.minutes, lang)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditedDurationMinutes((m) => Math.min(360, m + 5))}
                  aria-label="+5 minutes"
                  className="kx-btn-tonal flex h-9 w-9 items-center justify-center rounded-lg"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {metrics.volumeDeltaPct !== null && (
            <div className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-[#2DD4BF]/12 px-3.5 py-1.5 text-xs font-semibold text-[#2DD4BF]">
              <span>{t(UI_TEXT.live.vsPrevious, lang)}:</span>
              <span className="font-num font-bold">
                {metrics.volumeDeltaPct >= 0 ? '+' : ''}
                {fmtPercent(metrics.volumeDeltaPct, lang)}
              </span>
            </div>
          )}

          {newlyUnlocked.length > 0 && (
            <div className="relative mt-5 rounded-2xl border border-[#C8F135]/25 bg-[#C8F135]/[0.06] p-4 text-start space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#C8F135]">
                <CoachTelemetryIcon className="h-4 w-4" />
                <span>{lang === 'fa' ? 'نشان‌های جدید باز شده!' : 'New Badges Unlocked!'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {newlyUnlocked.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#08090C]/70 px-3 py-1 text-xs font-semibold text-white border border-white/[0.08]"
                  >
                    <PrMedallionIcon className="h-3.5 w-3.5 text-[#C8F135]" />
                    <span>{b.title[lang]}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {metrics.personalRecords.length > 0 && (
            <div className="relative mt-4 rounded-2xl border border-[#F59E0B]/25 bg-[#F59E0B]/[0.07] p-4 text-start">
              <div className="text-xs font-bold text-[#F59E0B]">
                {lang === 'fa' ? 'رکوردهای شخصی جدید این جلسه' : 'New Personal Records This Session'}
              </div>
              <ul className="mt-2 divide-y divide-white/[0.06] text-xs text-zinc-200">
                {metrics.personalRecords.map((pr, idx) => {
                  const ex = EXERCISES_BY_ID[pr.exerciseId];
                  return (
                    <li key={idx} className="flex items-center justify-between py-1.5 first:pt-0 last:pb-0">
                      <span>{ex ? (lang === 'fa' ? ex.nameFa : ex.nameEn) : pr.exerciseId}</span>
                      <span className="font-num font-bold text-[#C8F135]">
                        {pr.type === 'max_weight' ? `${pr.value} kg` : `${pr.value} reps`} (prev{' '}
                        {pr.previousValue})
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={() => onFinishWorkout(finalSession)}
            className="kx-btn-volt relative mt-6 min-h-[48px] w-full rounded-2xl px-5 py-3 text-sm"
          >
            {t(UI_TEXT.live.backToDashboard, lang)}
          </button>
        </section>
      </motion.div>
    );
  }

  const workingSets = currentLog.sets.filter((s) => !s.isWarmup);
  const warmupSets = currentLog.sets.filter((s) => s.isWarmup);
  const completedWorkingInExercise = workingSets.filter((s) => s.completed).length;
  const totalWorkingDoneOverall = draft.exercises.reduce(
    (sum, ex) => sum + getCompletedWorkingSets(ex).length,
    0
  );

  const PrevIcon = lang === 'fa' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'fa' ? ChevronLeft : ChevronRight;
  const restPct = restTotal > 0 ? Math.round((restRemaining / restTotal) * 100) : 0;
  const showEffortColumn = effortTrackingMode !== 'off';

  return (
    <div className="space-y-4 pb-10">
      {/* Calm Obsidian Live Workout Top Strip (single primary Volt CTA) */}
      <div className="kx-surface flex flex-col gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className={isWorkoutPaused ? 'text-[#F59E0B]' : 'text-[#2DD4BF]'}>
              {isWorkoutPaused
                ? lang === 'fa'
                  ? 'متوقف شده'
                  : 'Paused'
                : t(UI_TEXT.live.workoutInProgress, lang)}
            </span>
            <span className="text-zinc-600">·</span>
            <LiveStopwatchBadge
              startedAt={draft.startedAt}
              accumulatedPausedMs={draft.accumulatedPausedMs ?? 0}
              pausedAt={draft.pausedAt ?? null}
              isPaused={isWorkoutPaused}
              title={isWorkoutPaused ? t(UI_TEXT.live.resume, lang) : t(UI_TEXT.live.pause, lang)}
              onToggle={handleToggleWorkoutPause}
            />
          </div>
          <h1 className="mt-0.5 truncate text-sm font-extrabold text-white sm:text-base">
            {dayTitle[lang]}
          </h1>
        </div>

        <div className="grid w-full grid-cols-[42px_1fr_1.25fr] gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
          <button
            type="button"
            onClick={() => setShowWarmupChecklist((v) => !v)}
            aria-label={lang === 'fa' ? 'چک‌لیست گرم‌کردن' : 'Warm-Up checklist'}
            className="kx-btn-tonal inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-2.5 text-xs font-bold text-[#2DD4BF] sm:px-3"
          >
            <MobilityArcIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{lang === 'fa' ? 'گرم‌کردن' : 'Warm-Up'}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDiscard(true)}
            className="kx-btn-tonal inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-2xl px-3 text-xs font-bold text-[#A1A9B8] hover:text-rose-300 sm:w-auto sm:px-4"
          >
            {lang === 'fa' ? 'لغو' : 'Cancel'}
          </button>

          <button
            type="button"
            onClick={handleCompleteSession}
            className="kx-btn-volt inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-2xl px-3.5 text-xs sm:w-auto sm:px-4"
          >
            <span className="sm:hidden">
              {lang === 'fa' ? 'اتمام' : 'Finish'} ({fmtNum(totalWorkingDoneOverall, lang)})
            </span>
            <span className="hidden sm:inline">
              {t(UI_TEXT.live.finishWorkout, lang)} ({fmtNum(totalWorkingDoneOverall, lang)})
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible Day Warm-Up Checklist */}
      <AnimatePresence>
        {showWarmupChecklist && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="kx-surface space-y-2.5 rounded-2xl border-[#F59E0B]/25 p-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-[#F59E0B]">
                {t(UI_TEXT.plan.warmupSectionTitle, lang)}
              </h2>
              <button
                type="button"
                onClick={() => setShowWarmupChecklist(false)}
                className="text-[#98A0AE] hover:text-white"
                aria-label={t(UI_TEXT.common.close, lang)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {dynamicWarmup.map((item) => {
              const checked = draft.warmupCheckedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className="kx-well flex cursor-pointer items-start gap-3 p-3 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? draft.warmupCheckedIds.filter((id) => id !== item.id)
                        : [...draft.warmupCheckedIds, item.id];
                      onUpdateDraft({ ...draft, warmupCheckedIds: next });
                    }}
                    className="mt-0.5 h-4 w-4 accent-[#C8F135]"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-white">
                      {item.title[lang]}{' '}
                      <span className="font-num text-[#C8F135]">({item.durationOrReps[lang]})</span>
                    </div>
                    <p className="mt-0.5 text-[#98A0AE]">{item.detail[lang]}</p>
                  </div>
                </label>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Horizontal Exercise Progress Switcher */}
      <div className="kx-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        {exercises.map((ex, idx) => {
          const exLog = draft.exercises.find((e) => e.exerciseId === ex.id);
          const doneSets = getCompletedWorkingSets(exLog).length;
          const allDone = doneSets >= ex.prescribedSets;
          const isCurrent = idx === draft.currentExerciseIndex;

          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleGoExercise(idx)}
              className={`font-num flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                isCurrent
                  ? 'kx-chip-active'
                  : allDone
                    ? 'kx-chip-teal'
                    : doneSets > 0
                      ? 'kx-badge-amber'
                      : 'kx-chip'
              }`}
            >
              <span>{idx + 1}</span>
              {allDone && <Check className="h-3.5 w-3.5" />}
            </button>
          );
        })}
      </div>

      {/* Automatic Timestamp-Based Interactive Rest Timer Card */}
      <AnimatePresence>
        {restVisible && (
          <motion.section
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
            className="kx-surface-hero rounded-2xl border-[#C8F135]/35 p-4"
          >
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-14 w-14 items-center justify-center">
                  <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="#C8F135"
                      strokeWidth="4"
                      strokeDasharray={125.6}
                      strokeDashoffset={125.6 * (1 - restPct / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <StopwatchIcon className="absolute h-4.5 w-4.5 text-[#C8F135]" />
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#C8F135]">
                    {t(UI_TEXT.live.restTimer, lang)}
                    {restRemaining === 0 && (
                      <span className="ms-2 text-[#2DD4BF]">
                        — {lang === 'fa' ? 'زمان استراحت تمام شد!' : 'Rest Complete!'}
                      </span>
                    )}
                  </div>
                  <div className="font-num text-3xl font-bold text-white">
                    {formatClock(restRemaining)}
                  </div>
                </div>
              </div>

              <div className="grid w-full grid-cols-[1fr_1.15fr_42px_1.2fr] gap-2 sm:flex sm:w-auto sm:items-center">
                <button
                  type="button"
                  onClick={() => {
                    const nextRem = restRemaining + 15;
                    setRestRemaining(nextRem);
                    setRestTotal((tot) => Math.max(tot, nextRem));
                    if (restRunning) {
                      restEndsAtRef.current = Date.now() + nextRem * 1000;
                    }
                  }}
                  className="kx-btn-tonal font-num inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold sm:w-auto sm:px-3"
                >
                  +15s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (restRunning) {
                      setRestRunning(false);
                      restEndsAtRef.current = null;
                    } else if (restRemaining > 0) {
                      restEndsAtRef.current = Date.now() + restRemaining * 1000;
                      setRestRunning(true);
                    }
                  }}
                  className="kx-btn-tonal inline-flex min-h-[42px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold sm:w-auto sm:px-3.5"
                >
                  {restRunning ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
                  <span>{restRunning ? t(UI_TEXT.live.pause, lang) : t(UI_TEXT.live.resume, lang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startRestCountdown(restTotal)}
                  aria-label={t(UI_TEXT.live.reset, lang)}
                  className="kx-btn-tonal flex min-h-[42px] w-full items-center justify-center rounded-xl text-[#98A0AE] hover:text-white sm:w-[42px]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestRunning(false);
                    restEndsAtRef.current = null;
                    setRestVisible(false);
                  }}
                  className="kx-btn-volt inline-flex min-h-[42px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs sm:w-auto sm:px-3.5"
                >
                  <SkipForward className="h-3.5 w-3.5 shrink-0" />
                  <span>{t(UI_TEXT.live.skipRest, lang)}</span>
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Guided Exercise Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left/Top: Exercise Coach Panel + 3D Viewer */}
        <section className="kx-surface space-y-4 rounded-3xl p-4 sm:p-5 lg:col-span-5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#98A0AE]">
                {t(UI_TEXT.live.exerciseOf, lang)}{' '}
                <span className="font-num text-[#C8F135]">{draft.currentExerciseIndex + 1}</span>{' '}
                {t(UI_TEXT.live.of, lang)} <span className="font-num">{exercises.length}</span>
              </div>
              <h2 className="mt-0.5 text-xl font-bold text-white">
                {lang === 'fa' ? currentExercise.nameFa : currentExercise.nameEn}
              </h2>
              <p className="text-start text-xs text-[#697182]">
                <span className="ltr-inline">
                  {lang === 'fa' ? currentExercise.nameEn : currentExercise.nameFa}
                </span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
              <button
                type="button"
                onClick={() => setShowSwapModal(true)}
                className="kx-btn-tonal inline-flex min-h-[38px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold hover:text-[#C8F135] sm:min-h-[34px] sm:w-auto sm:text-[11px]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
                <span>{lang === 'fa' ? 'جایگزین' : 'Swap'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDemo((v) => !v)}
                className="kx-btn-tonal inline-flex min-h-[38px] w-full items-center justify-center whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-[#98A0AE] hover:text-white sm:min-h-[34px] sm:w-auto sm:text-[11px]"
              >
                {showDemo
                  ? lang === 'fa'
                    ? 'مخفی ۳D'
                    : 'Hide 3D'
                  : lang === 'fa'
                    ? 'نمایش ۳D'
                    : 'Show 3D'}
              </button>
            </div>
          </div>

          {showDemo && (
            <Suspense
              fallback={
                <div className="kx-well-sunk flex h-[240px] flex-col items-center justify-center gap-2 rounded-3xl text-xs font-medium text-[#98A0AE]">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-[#C8F135]" />
                  <span>{lang === 'fa' ? 'در حال بارگذاری ۳D...' : 'Loading 3D studio...'}</span>
                </div>
              }
            >
              <ExerciseMotionDemo exercise={currentExercise} lang={lang} compact />
            </Suspense>
          )}

          {/* Quick Targets & Previous Performance */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="kx-well p-3">
              <div className="text-[11px] text-[#616878]">{t(UI_TEXT.live.target, lang)}</div>
              <div className="font-num mt-0.5 text-sm font-bold text-[#C8F135]">
                {currentExercise.prescribedSets} × {currentExercise.targetReps}
              </div>
            </div>
            <div className="kx-well p-3">
              <div className="text-[11px] text-[#616878]">{t(UI_TEXT.live.recommended, lang)}</div>
              <div className="mt-0.5 text-sm font-bold text-white">
                {formatWeightDisplay(progression.recommendedWeightKg, currentExercise.weightMode, lang, weightUnit)}
              </div>
            </div>
          </div>

          {/* One-Tap Swap Exercise Modal */}
          {showSwapModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:backdrop-blur-[2px]"
              role="dialog"
              aria-modal="true"
            >
              <div className="kx-modal-panel max-h-[80vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      {lang === 'fa' ? 'جایگزینی سریع حرکت' : 'Swap Exercise (This Session)'}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#98A0AE]">
                      {lang === 'fa'
                        ? 'حرکات جایگزین با بیشترین همپوشانی عضلانی:'
                        : 'Top alternatives targeting the same muscles:'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSwapModal(false)}
                    aria-label={t(UI_TEXT.common.close, lang)}
                    className="kx-btn-tonal flex h-8 w-8 items-center justify-center rounded-lg text-[#98A0AE] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  {getSwapCandidates(
                    currentExercise,
                    ALL_EXERCISES,
                    draft.exercises.map((e) => e.exerciseId)
                  ).map((alt) => (
                    <button
                      key={alt.id}
                      type="button"
                      onClick={() => {
                        const nextProg = evaluateProgression(alt, sessions, calibrations[alt.id]);
                        const nextWeight = alt.weightMode === 'bodyweight_only' ? 0 : nextProg.recommendedWeightKg ?? 0;
                        const replacedLogs = draft.exercises.map((log, i) =>
                          i !== draft.currentExerciseIndex
                            ? log
                            : {
                                exerciseId: alt.id,
                                selectedVariationId: selectedVariations[alt.id],
                                sets: log.sets.map((s) => ({
                                  ...s,
                                  weightKg: s.completed ? s.weightKg : nextWeight,
                                })),
                              }
                        );
                        onUpdateDraft({ ...draft, exercises: replacedLogs });
                        setShowSwapModal(false);
                      }}
                      className="kx-well flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start transition hover:bg-[#171A22]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-white">
                          {lang === 'fa' ? alt.nameFa : alt.nameEn}
                        </div>
                        <div className="truncate text-[10px] text-[#98A0AE]">
                          {alt.equipmentLabel[lang]} ·{' '}
                          {alt.primaryMuscles.map((m) => MUSCLE_LABELS[m][lang].split(' (')[0]).join(' · ')}
                        </div>
                      </div>
                      <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-[#C8F135]" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {previousPerf && (
            <div className="kx-well px-3.5 py-2.5 text-xs">
              <span className="text-[#98A0AE]">
                {t(UI_TEXT.live.previousBest, lang)} ({previousPerf.dateISO}):{' '}
              </span>
              <span className="font-num font-semibold text-[#F4F5F7]">{previousPerf.summary}</span>
            </div>
          )}

          {/* Brief Coaching Cues */}
          <div className="kx-well space-y-2 p-3.5">
            <div className="kx-eyebrow text-[#C8F135]">
              {t(UI_TEXT.exerciseDetail.coachTipsTitle, lang)}
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#98A0AE]">
              {currentExercise.coachTips.slice(0, 3).map((cue, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F135]" />
                  <span>{cue[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`grid gap-2.5 ${currentExercise.weightMode !== 'bodyweight_only' ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              type="button"
              onClick={() => onOpenExerciseGuide(currentExercise.id)}
              className="kx-btn-tonal inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-[#C8F135]" />
              <span>{t(UI_TEXT.common.viewCoachGuide, lang)}</span>
            </button>
            {currentExercise.weightMode !== 'bodyweight_only' && (
              <button
                type="button"
                onClick={() => setShowCalibration(true)}
                className="kx-btn-tonal inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold"
              >
                <CalibrationPlatesIcon className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span>{t(UI_TEXT.common.calibrateWeight, lang)}</span>
              </button>
            )}
          </div>
        </section>

        {/* Right/Bottom: Compact Hevy/Strong Tabular Set Tracker */}
        <section className="kx-surface space-y-4 rounded-3xl p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-white">
                {lang === 'fa' ? 'ثبت ست‌ها' : 'Set Tracker'} ·{' '}
                <span className="font-num text-[#C8F135]">
                  {fmtNum(completedWorkingInExercise, lang)}/{fmtNum(currentExercise.prescribedSets, lang)}
                </span>
              </h3>
              {currentExercise.weightMode === 'per_dumbbell' && (
                <p className="mt-0.5 text-[11px] text-[#F59E0B]">
                  {lang === 'fa'
                    ? 'وزن هر یک دمبل را وارد کنید (نه مجموع دو دمبل).'
                    : 'Enter weight of EACH individual dumbbell.'}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Effort Mode Quick Toggle */}
              <button
                type="button"
                onClick={cycleEffortMode}
                title={lang === 'fa' ? 'تغییر حالت ثبت سختی ست' : 'Switch set effort tracking mode'}
                className="kx-btn-tonal inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#98A0AE] hover:text-white"
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>{effortModeChipLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleAddWarmupSet}
                className="kx-btn-tonal inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
              >
                <Plus className="h-3 w-3 text-[#2DD4BF]" />
                <span>{lang === 'fa' ? 'ست گرم‌کردن' : 'Warm-Up'}</span>
              </button>

              {!restVisible && (
                <button
                  type="button"
                  onClick={() => startRestCountdown(restSettings[currentExercise.restCategory])}
                  className="kx-btn-tonal inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                >
                  <StopwatchIcon className="h-3.5 w-3.5 text-[#C8F135]" />
                  <span className="font-num">
                    {formatClock(restSettings[currentExercise.restCategory])}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Warm-up Sets */}
          {warmupSets.length > 0 && (
            <div className="space-y-1.5">
              <div className="kx-eyebrow text-[#2DD4BF]">
                {t(UI_TEXT.live.warmupBadge, lang)}
              </div>
              <div className="divide-y divide-white/[0.05] rounded-2xl bg-white/[0.025] px-2.5">
                {warmupSets.map((set) => (
                  <div
                    key={set.id}
                    className={`grid grid-cols-[2.25rem_1fr_1fr_auto] items-center gap-2 py-2 transition ${
                      set.completed ? 'opacity-90' : ''
                    }`}
                  >
                    <div className="font-num text-xs font-extrabold text-[#2DD4BF]">
                      W{fmtNum(set.setNumber, lang)}
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      aria-label={`Warmup ${set.setNumber} weight`}
                      disabled={currentExercise.weightMode === 'bodyweight_only'}
                      value={set.weightKg}
                      onChange={(e) =>
                        handleSetFieldChange(
                          set.id,
                          'weightKg',
                          Math.max(0, parseFloat(e.target.value) || 0)
                        )
                      }
                      className="kx-input font-num mx-auto h-9 w-full max-w-[92px] rounded-lg px-2 text-center text-xs font-semibold disabled:opacity-40"
                    />
                    <input
                      type="number"
                      min="1"
                      aria-label={`Warmup ${set.setNumber} reps`}
                      value={set.reps}
                      onChange={(e) =>
                        handleSetFieldChange(
                          set.id,
                          'reps',
                          Math.max(1, parseInt(e.target.value, 10) || 1)
                        )
                      }
                      className="kx-input font-num mx-auto h-9 w-full max-w-[76px] rounded-lg px-2 text-center text-xs font-semibold"
                    />
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleSetCompleted(set)}
                        aria-label={set.completed ? `Unmark warm-up ${set.setNumber}` : `Complete warm-up ${set.setNumber}`}
                        className={`flex h-9 w-10 items-center justify-center rounded-lg text-xs font-bold transition ${
                          set.completed
                            ? 'bg-[#2DD4BF] text-[#08090C]'
                            : 'bg-white/[0.08] text-zinc-200 hover:bg-white/[0.14]'
                        }`}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveWarmupSet(set.id)}
                        aria-label="Remove warm-up set"
                        className="flex h-9 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-red-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assisted Counterweight Hint */}
          {currentExercise.weightMode === 'assisted_counterweight' && (
            <div className="rounded-xl bg-[#2DD4BF]/10 px-3 py-2 text-[11px] leading-relaxed text-[#2DD4BF]">
              {lang === 'fa'
                ? 'وزنه کمکی دستگاه را ثبت کنید (عدد کمتر = قوی‌تر شدن شما).'
                : 'Log counterweight pin kg (lower number = stronger!).'}
            </div>
          )}

          {/* Prescribed Working Sets — Clean Tabular Rows with Hairline Dividers */}
          <div className="rounded-2xl bg-[#0B0D12]/80 px-1 py-0.5">
            <div
              className={`grid items-center gap-2 border-b border-white/[0.06] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#616878] ${
                showEffortColumn
                  ? 'grid-cols-[2rem_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_3rem]'
                  : 'grid-cols-[2rem_minmax(0,1fr)_minmax(0,0.85fr)_3.25rem]'
              }`}
            >
              <span>#</span>
              <span className="text-center">
                {currentExercise.weightMode === 'bodyweight_only'
                  ? t(UI_TEXT.common.bodyweight, lang)
                  : currentExercise.weightMode === 'assisted_counterweight'
                    ? lang === 'fa'
                      ? 'کمکی (kg)'
                      : 'Assist'
                    : lang === 'fa'
                      ? 'وزنه (kg)'
                      : 'kg'}
              </span>
              <span className="text-center">{t(UI_TEXT.live.reps, lang)}</span>
              {showEffortColumn && (
                <span className="text-center">
                  {effortTrackingMode === 'rir'
                    ? t(UI_TEXT.live.rir, lang)
                    : t(UI_TEXT.live.effort, lang)}
                </span>
              )}
              <span className="text-center">✓</span>
            </div>

            <div className="divide-y divide-white/[0.05]">
              {workingSets.map((set) => {
                const feelBadge = getSimpleFeelBadge(set.rir, lang);
                return (
                  <div
                    key={set.id}
                    className={`grid items-center gap-2 px-3 py-2 transition-colors ${
                      showEffortColumn
                        ? 'grid-cols-[2rem_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_3rem]'
                        : 'grid-cols-[2rem_minmax(0,1fr)_minmax(0,0.85fr)_3.25rem]'
                    } ${set.completed ? 'bg-[#C8F135]/[0.07]' : ''}`}
                  >
                    <span
                      className={`font-num text-xs font-extrabold ${
                        set.completed ? 'text-[#C8F135]' : 'text-[#98A0AE]'
                      }`}
                    >
                      {fmtNum(set.setNumber, lang)}
                    </span>

                    <div className="flex justify-center">
                      {currentExercise.weightMode === 'bodyweight_only' ? (
                        <div className="flex h-9 w-full max-w-[96px] items-center justify-center rounded-lg bg-white/[0.04] text-[11px] font-semibold text-[#98A0AE]">
                          BW
                        </div>
                      ) : (
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          inputMode="decimal"
                          aria-label={`Set ${set.setNumber} weight kg`}
                          value={set.weightKg}
                          onChange={(e) =>
                            handleSetFieldChange(
                              set.id,
                              'weightKg',
                              Math.max(0, parseFloat(e.target.value) || 0)
                            )
                          }
                          className="kx-input font-num h-9 w-full max-w-[96px] rounded-lg px-2 text-center text-sm font-bold"
                        />
                      )}
                    </div>

                    <div className="flex justify-center">
                      <input
                        type="number"
                        min="1"
                        max="50"
                        inputMode="numeric"
                        aria-label={`Set ${set.setNumber} reps`}
                        value={set.reps}
                        onChange={(e) =>
                          handleSetFieldChange(
                            set.id,
                            'reps',
                            Math.max(1, parseInt(e.target.value, 10) || 1)
                          )
                        }
                        className="kx-input font-num h-9 w-full max-w-[78px] rounded-lg px-1.5 text-center text-sm font-bold"
                      />
                    </div>

                    {effortTrackingMode === 'simple' && (
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            handleSetFieldChange(set.id, 'rir', nextSimpleFeelRir(set.rir))
                          }
                          aria-label={`Set ${set.setNumber} feel`}
                          className={`h-9 w-full max-w-[76px] rounded-lg border px-1.5 text-[11px] font-bold transition active:scale-95 ${feelBadge.cls}`}
                        >
                          {feelBadge.label}
                        </button>
                      </div>
                    )}

                    {effortTrackingMode === 'rir' && (
                      <div className="flex justify-center">
                        <select
                          aria-label={`Set ${set.setNumber} RIR`}
                          value={set.rir === null ? '' : String(set.rir)}
                          onChange={(e) =>
                            handleSetFieldChange(
                              set.id,
                              'rir',
                              e.target.value === '' ? null : parseInt(e.target.value, 10)
                            )
                          }
                          className="kx-input font-num h-9 w-full max-w-[66px] rounded-lg px-1 text-center text-xs font-semibold"
                        >
                          <option value="">—</option>
                          <option value="0">0</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4">4</option>
                          <option value="5">5+</option>
                        </select>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={() => handleToggleSetCompleted(set)}
                        aria-label={
                          set.completed
                            ? `Unmark set ${set.setNumber}`
                            : `Complete set ${set.setNumber}`
                        }
                        className={`flex h-9 w-11 items-center justify-center rounded-xl transition-colors ${
                          set.completed
                            ? 'bg-[#C8F135] text-[#08090C] shadow-[0_2px_8px_-2px_rgba(200,241,53,0.45)]'
                            : 'bg-white/[0.07] text-zinc-300 hover:bg-white/[0.14]'
                        }`}
                      >
                        <Check className="h-4 w-4 stroke-[2.6]" />
                      </motion.button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Exercise Notes Field */}
          <div>
            <label htmlFor="exercise-notes" className="mb-1.5 block text-xs font-medium text-[#98A0AE]">
              {t(UI_TEXT.common.coachNotes, lang)}
            </label>
            <textarea
              id="exercise-notes"
              rows={2}
              value={currentLog.exerciseNotes ?? ''}
              onChange={(e) =>
                updateCurrentExerciseLog((log) => ({ ...log, exerciseNotes: e.target.value }))
              }
              placeholder={t(UI_TEXT.live.notesPlaceholder, lang)}
              className="kx-input w-full rounded-xl p-3 text-xs placeholder-zinc-500"
            />
          </div>

          {/* Exercise Navigation Footer */}
          <div className="grid grid-cols-2 gap-2.5 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              disabled={draft.currentExerciseIndex === 0}
              onClick={() => handleGoExercise(draft.currentExerciseIndex - 1)}
              className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-35"
            >
              <PrevIcon className="h-4 w-4 shrink-0" />
              <span>{t(UI_TEXT.live.prevExercise, lang)}</span>
            </button>

            {draft.currentExerciseIndex < exercises.length - 1 ? (
              <button
                type="button"
                onClick={() => handleGoExercise(draft.currentExerciseIndex + 1)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#08090C] transition hover:bg-zinc-200 active:scale-[0.98]"
              >
                <span>{t(UI_TEXT.live.nextExercise, lang)}</span>
                <NextIcon className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteSession}
                className="kx-btn-volt inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t(UI_TEXT.live.finishWorkout, lang)}</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Confirm Discard Dialog */}
      {confirmDiscard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="kx-modal-panel w-full max-w-sm space-y-4 rounded-3xl p-5"
          >
            <h3 className="text-base font-bold text-white">
              {lang === 'fa' ? 'لغو جلسه تمرینی فعلی؟' : 'Cancel Current Workout?'}
            </h3>
            <p className="text-xs leading-relaxed text-[#98A0AE]">
              {lang === 'fa'
                ? 'ست‌های ثبت‌شده در این جلسه ناتمام ذخیره نخواهند شد.'
                : 'Sets recorded in this unfinished draft will be discarded.'}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="kx-btn-tonal min-h-[42px] w-full rounded-xl px-4 py-2 text-xs font-bold"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
              <button
                type="button"
                onClick={onDiscardWorkout}
                className="min-h-[42px] w-full rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600"
              >
                {lang === 'fa' ? 'بله، لغو شود' : 'Discard'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showCalibration && (
        <WeightCalibrationModal
          exercise={currentExercise}
          lang={lang}
          profile={profile}
          existing={calibrations[currentExercise.id]}
          onSave={(rec) => {
            onSaveCalibration(rec);
            updateCurrentExerciseLog((log) => ({
              ...log,
              sets: log.sets.map((s) =>
                !s.isWarmup && !s.completed
                  ? { ...s, weightKg: rec.recommendedStartWeightKg }
                  : s
              ),
            }));
          }}
          onClose={() => setShowCalibration(false)}
        />
      )}
    </div>
  );
};
