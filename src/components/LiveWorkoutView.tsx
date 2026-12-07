import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Trophy,
  X,
} from 'lucide-react';
import {
  ActiveWorkoutDraft,
  CalibrationRecord,
  Exercise,
  ExerciseLog,
  Language,
  RestSettings,
  SessionSummaryMetrics,
  SetLog,
  UserProfile,
  WorkoutSession,
} from '../types/workout';
import { EXERCISES_BY_ID, WORKOUT_DAYS_BY_ID } from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import {
  calculateSessionMetrics,
  evaluateProgression,
  formatWeightDisplay,
  getCompletedWorkingSets,
} from '../utils/coachingEngine';
import { ExerciseMotionDemo } from './ExerciseMotionDemo';
import { WeightCalibrationModal } from './WeightCalibrationModal';

interface LiveWorkoutViewProps {
  draft: ActiveWorkoutDraft;
  lang: Language;
  profile: UserProfile;
  restSettings: RestSettings;
  sessions: WorkoutSession[];
  calibrations: Record<string, CalibrationRecord>;
  selectedVariations: Record<string, string>;
  onUpdateDraft: (next: ActiveWorkoutDraft) => void;
  onFinishWorkout: (session: WorkoutSession) => void;
  onDiscardWorkout: () => void;
  onOpenExerciseGuide: (exerciseId: string) => void;
  onSaveCalibration: (record: CalibrationRecord) => void;
}

function playGentleBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

export const LiveWorkoutView: React.FC<LiveWorkoutViewProps> = ({
  draft,
  lang,
  profile,
  restSettings,
  sessions,
  calibrations,
  selectedVariations,
  onUpdateDraft,
  onFinishWorkout,
  onDiscardWorkout,
  onOpenExerciseGuide,
  onSaveCalibration,
}) => {
  const dayPlan = WORKOUT_DAYS_BY_ID[draft.dayId];
  const exercises = dayPlan.exercises;
  const currentExercise: Exercise =
    exercises[draft.currentExerciseIndex] ?? exercises[0];

  const [showDemo, setShowDemo] = useState(true);
  const [showWarmupChecklist, setShowWarmupChecklist] = useState(false);
  const [showCalibration, setShowCalibration] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [finishedSummary, setFinishedSummary] = useState<{
    session: WorkoutSession;
    metrics: SessionSummaryMetrics;
  } | null>(null);

  // Rest timer state
  const defaultRestForExercise = restSettings[currentExercise.restCategory];
  const [restTotal, setRestTotal] = useState<number>(defaultRestForExercise);
  const [restRemaining, setRestRemaining] = useState<number>(0);
  const [restRunning, setRestRunning] = useState<boolean>(false);
  const [restVisible, setRestVisible] = useState<boolean>(false);

  // Elapsed session minutes counter
  const [elapsedMinutes, setElapsedMinutes] = useState<number>(() =>
    Math.max(1, Math.round((Date.now() - new Date(draft.startedAt).getTime()) / 60000))
  );

  const timerNotifiedRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedMinutes(
        Math.max(1, Math.round((Date.now() - new Date(draft.startedAt).getTime()) / 60000))
      );
    }, 30000);
    return () => window.clearInterval(id);
  }, [draft.startedAt]);

  // Countdown tick
  useEffect(() => {
    if (!restRunning) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          if (!timerNotifiedRef.current) {
            timerNotifiedRef.current = true;
            if (restSettings.soundEnabled) playGentleBeep();
            if (restSettings.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate([160, 80, 160]);
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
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

  // Find most recent prior session performance for this exact exercise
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

    // Automatically start rest timer when a set is marked completed
    if (nextCompleted) {
      const restSec = setLog.isWarmup ? 60 : restSettings[currentExercise.restCategory];
      timerNotifiedRef.current = false;
      setRestTotal(restSec);
      setRestRemaining(restSec);
      setRestRunning(true);
      setRestVisible(true);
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
      rir: 5,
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
    const completedAt = new Date().toISOString();
    const durationMinutes = Math.max(
      1,
      Math.round((new Date(completedAt).getTime() - new Date(draft.startedAt).getTime()) / 60000)
    );
    const session: WorkoutSession = {
      id: `sess-${Date.now()}`,
      dayId: draft.dayId,
      dateISO: completedAt.slice(0, 10),
      startedAt: draft.startedAt,
      completedAt,
      durationMinutes,
      exercises: draft.exercises,
      sessionNotes: draft.sessionNotes,
    };
    const metrics = calculateSessionMetrics(session, sessions, EXERCISES_BY_ID, exercises.length);
    setFinishedSummary({ session, metrics });
  };

  // POST-WORKOUT SUMMARY SCREEN
  if (finishedSummary) {
    const { session, metrics } = finishedSummary;
    return (
      <div className="mx-auto max-w-2xl space-y-6 pb-10">
        <section className="rounded-2xl border border-[#C8F135]/30 bg-[#13161E] p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C8F135]/15 text-[#C8F135]">
            <Trophy className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">
            {t(UI_TEXT.live.summaryTitle, lang)}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {dayPlan.title[lang]} · <span className="font-num">{session.dateISO}</span>
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/8 bg-[#0E1016] p-3.5">
              <div className="text-[11px] text-zinc-400">{t(UI_TEXT.live.exercisesDone, lang)}</div>
              <div className="font-num mt-1 text-xl font-bold text-white">
                {metrics.exercisesCompleted}/{metrics.totalExercisesInDay}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0E1016] p-3.5">
              <div className="text-[11px] text-zinc-400">{t(UI_TEXT.live.workingSetsDone, lang)}</div>
              <div className="font-num mt-1 text-xl font-bold text-[#C8F135]">
                {metrics.workingSetsCompleted}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0E1016] p-3.5">
              <div className="text-[11px] text-zinc-400">{t(UI_TEXT.live.totalReps, lang)}</div>
              <div className="font-num mt-1 text-xl font-bold text-white">
                {metrics.totalWorkingReps}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0E1016] p-3.5">
              <div className="text-[11px] text-zinc-400">{t(UI_TEXT.live.totalVolume, lang)}</div>
              <div className="font-num mt-1 text-xl font-bold text-white">
                {metrics.totalVolumeKg.toLocaleString()} kg
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0E1016] p-3.5">
              <div className="text-[11px] text-zinc-400">{t(UI_TEXT.live.duration, lang)}</div>
              <div className="font-num mt-1 text-xl font-bold text-white">
                {metrics.durationMinutes} {t(UI_TEXT.common.minutes, lang)}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0E1016] p-3.5">
              <div className="text-[11px] text-zinc-400">{t(UI_TEXT.live.vsPrevious, lang)}</div>
              <div className="font-num mt-1 text-lg font-bold text-emerald-400">
                {metrics.volumeDeltaPct !== null
                  ? `${metrics.volumeDeltaPct >= 0 ? '+' : ''}${metrics.volumeDeltaPct}%`
                  : lang === 'fa'
                    ? 'اولین ثبت'
                    : 'Baseline'}
              </div>
            </div>
          </div>

          {metrics.personalRecords.length > 0 && (
            <div className="mt-5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-4 text-start">
              <div className="text-xs font-bold text-amber-300">
                {lang === 'fa' ? 'رکوردهای شخصی جدید این جلسه' : 'New Personal Records This Session'}
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-zinc-200">
                {metrics.personalRecords.map((pr, idx) => {
                  const ex = EXERCISES_BY_ID[pr.exerciseId];
                  return (
                    <li key={idx} className="flex items-center justify-between">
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
            onClick={() => onFinishWorkout(session)}
            className="mt-6 min-h-[48px] w-full rounded-xl bg-[#C8F135] px-5 py-3 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105"
          >
            {t(UI_TEXT.live.backToDashboard, lang)}
          </button>
        </section>
      </div>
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

  return (
    <div className="space-y-4 pb-10">
      {/* Live Workout Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#13161E] px-4 py-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[#C8F135]">
            {t(UI_TEXT.live.workoutInProgress, lang)} ·{' '}
            <span className="font-num">
              {elapsedMinutes} {t(UI_TEXT.common.minutes, lang)}
            </span>
          </div>
          <h1 className="truncate text-sm font-bold text-white sm:text-base">
            {dayPlan.title[lang]}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowWarmupChecklist((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1A1F2B] px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-[#232938]"
          >
            <Flame className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'fa' ? 'گرم‌کردن' : 'Warm-Up'}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDiscard(true)}
            className="min-h-[40px] rounded-xl border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            {t(UI_TEXT.live.discardWorkout, lang)}
          </button>

          <button
            type="button"
            onClick={handleCompleteSession}
            className="min-h-[40px] rounded-xl bg-[#C8F135] px-4 py-1.5 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105 whitespace-nowrap"
          >
            {t(UI_TEXT.live.finishWorkout, lang)} ({totalWorkingDoneOverall})
          </button>
        </div>
      </div>

      {/* Collapsible Day Warm-Up Checklist */}
      {showWarmupChecklist && (
        <div className="space-y-2.5 rounded-2xl border border-amber-500/25 bg-[#14161D] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-amber-300">
              {t(UI_TEXT.plan.warmupSectionTitle, lang)}
            </h2>
            <button
              type="button"
              onClick={() => setShowWarmupChecklist(false)}
              className="text-zinc-400 hover:text-white"
              aria-label={t(UI_TEXT.common.close, lang)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {dayPlan.warmupRoutine.map((item) => {
            const checked = draft.warmupCheckedIds.includes(item.id);
            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#0D1016] p-3 text-xs"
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
                  <p className="mt-0.5 text-zinc-400">{item.detail[lang]}</p>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {/* Horizontal Exercise Progress Switcher */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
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
              className={`font-num flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                isCurrent
                  ? 'border-[#C8F135] bg-[#C8F135] text-[#0A0B0E]'
                  : allDone
                    ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                    : doneSets > 0
                      ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                      : 'border-white/8 bg-[#13161E] text-zinc-400 hover:text-white'
              }`}
            >
              <span>{idx + 1}</span>
              {allDone && <Check className="h-3.5 w-3.5" />}
            </button>
          );
        })}
      </div>

      {/* Automatic Interactive Rest Timer Card */}
      {restVisible && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#C8F135]/40 bg-[#141A12] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-14 w-14 items-center justify-center">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="#242C1F"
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
                <Clock className="absolute h-4 w-4 text-[#C8F135]" />
              </div>

              <div>
                <div className="text-xs font-semibold text-[#C8F135]">
                  {t(UI_TEXT.live.restTimer, lang)}
                  {restRemaining === 0 && (
                    <span className="ms-2 text-emerald-300">
                      — {lang === 'fa' ? 'زمان استراحت تمام شد!' : 'Rest Complete!'}
                    </span>
                  )}
                </div>
                <div className="font-num text-3xl font-bold text-white">
                  {formatClock(restRemaining)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRestRemaining((r) => r + 15);
                  setRestTotal((tot) => Math.max(tot, restRemaining + 15));
                }}
                className="font-num min-h-[40px] rounded-xl border border-white/15 bg-[#0E130D] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={() => setRestRunning((r) => !r)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                {restRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{restRunning ? t(UI_TEXT.live.pause, lang) : t(UI_TEXT.live.resume, lang)}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  timerNotifiedRef.current = false;
                  setRestRemaining(restTotal);
                  setRestRunning(true);
                }}
                aria-label={t(UI_TEXT.live.reset, lang)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/12 text-zinc-300 hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRestRunning(false);
                  setRestVisible(false);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C8F135] px-3.5 py-1.5 text-xs font-bold text-[#0A0B0E]"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>{t(UI_TEXT.live.skipRest, lang)}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Main Guided Exercise Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left/Top: Exercise Coach Panel */}
        <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-zinc-400">
                {t(UI_TEXT.live.exerciseOf, lang)}{' '}
                <span className="font-num text-[#C8F135]">{draft.currentExerciseIndex + 1}</span>{' '}
                {t(UI_TEXT.live.of, lang)} <span className="font-num">{exercises.length}</span>
              </div>
              <h2 className="mt-0.5 text-xl font-bold text-white">
                {lang === 'fa' ? currentExercise.nameFa : currentExercise.nameEn}
              </h2>
              <p className="ltr-inline text-xs text-zinc-400">
                {lang === 'fa' ? currentExercise.nameEn : currentExercise.nameFa}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDemo((v) => !v)}
              className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 hover:bg-white/5"
            >
              {showDemo
                ? lang === 'fa'
                  ? 'مخفی کردن نمایش'
                  : 'Hide Demo'
                : lang === 'fa'
                  ? 'نمایش حرکت'
                  : 'Show Demo'}
            </button>
          </div>

          {showDemo && <ExerciseMotionDemo exercise={currentExercise} lang={lang} compact />}

          {/* Quick Targets & Previous Performance */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-white/6 bg-[#0D1016] p-3">
              <div className="text-[11px] text-zinc-500">{t(UI_TEXT.live.target, lang)}</div>
              <div className="font-num mt-0.5 text-sm font-bold text-[#C8F135]">
                {currentExercise.prescribedSets} × {currentExercise.targetReps}
              </div>
            </div>
            <div className="rounded-xl border border-white/6 bg-[#0D1016] p-3">
              <div className="text-[11px] text-zinc-500">{t(UI_TEXT.live.recommended, lang)}</div>
              <div className="mt-0.5 text-sm font-bold text-white">
                {formatWeightDisplay(progression.recommendedWeightKg, currentExercise.weightMode, lang)}
              </div>
            </div>
          </div>

          {previousPerf && (
            <div className="rounded-xl border border-white/6 bg-[#0D1016] px-3.5 py-2.5 text-xs">
              <span className="text-zinc-400">{t(UI_TEXT.live.previousBest, lang)} ({previousPerf.dateISO}): </span>
              <span className="font-num font-semibold text-zinc-200">{previousPerf.summary}</span>
            </div>
          )}

          {/* Brief Coaching Cues */}
          <div className="space-y-2 rounded-xl border border-white/6 bg-[#0E1118] p-3.5">
            <div className="text-xs font-bold text-[#C8F135]">
              {t(UI_TEXT.exerciseDetail.coachTipsTitle, lang)}
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
              {currentExercise.coachTips.slice(0, 3).map((cue, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F135]" />
                  <span>{cue[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenExerciseGuide(currentExercise.id)}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#1B1F2A] px-3 py-2 text-xs font-semibold text-zinc-100 hover:bg-[#252B3B]"
            >
              <BookOpen className="h-4 w-4 text-[#C8F135]" />
              <span>{t(UI_TEXT.common.viewCoachGuide, lang)}</span>
            </button>
            {currentExercise.weightMode !== 'bodyweight_only' && (
              <button
                type="button"
                onClick={() => setShowCalibration(true)}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#1B1F2A] px-3 py-2 text-xs font-semibold text-zinc-100 hover:bg-[#252B3B]"
              >
                <Calculator className="h-4 w-4 text-amber-400" />
                <span>{t(UI_TEXT.common.calibrateWeight, lang)}</span>
              </button>
            )}
          </div>
        </section>

        {/* Right/Bottom: One-Handed Set Logger */}
        <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">
                {lang === 'fa' ? 'ثبت ست‌ها' : 'Set Tracker'} ·{' '}
                <span className="font-num text-[#C8F135]">
                  {completedWorkingInExercise}/{currentExercise.prescribedSets}
                </span>
              </h3>
              {currentExercise.weightMode === 'per_dumbbell' && (
                <p className="mt-0.5 text-[11px] text-amber-300">
                  {lang === 'fa'
                    ? 'وزن هر یک دمبل را وارد کنید (نه مجموع دو دمبل).'
                    : 'Enter weight of EACH individual dumbbell.'}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddWarmupSet}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-white/12 bg-[#1A1E28] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-[#242A38]"
              >
                <Plus className="h-3.5 w-3.5 text-amber-400" />
                <span>{t(UI_TEXT.live.addWarmupSet, lang)}</span>
              </button>

              {!restVisible && (
                <button
                  type="button"
                  onClick={() => {
                    const sec = restSettings[currentExercise.restCategory];
                    timerNotifiedRef.current = false;
                    setRestTotal(sec);
                    setRestRemaining(sec);
                    setRestRunning(true);
                    setRestVisible(true);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-white/12 bg-[#1A1E28] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-[#242A38]"
                >
                  <Clock className="h-3.5 w-3.5 text-[#C8F135]" />
                  <span>{formatClock(restSettings[currentExercise.restCategory])}</span>
                </button>
              )}
            </div>
          </div>

          {/* Warm-up Sets (distinctly separated from Working Sets) */}
          {warmupSets.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-amber-300">
                {t(UI_TEXT.live.warmupBadge, lang)}
              </div>
              {warmupSets.map((set) => (
                <div
                  key={set.id}
                  className={`grid grid-cols-12 items-center gap-2 rounded-xl border p-3 transition ${
                    set.completed
                      ? 'border-amber-500/30 bg-amber-500/10'
                      : 'border-white/8 bg-[#0E1016]'
                  }`}
                >
                  <div className="col-span-2 text-xs font-bold text-amber-300">
                    W{set.setNumber}
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      aria-label={`Warmup ${set.setNumber} weight`}
                      disabled={currentExercise.weightMode === 'bodyweight_only'}
                      value={set.weightKg}
                      onChange={(e) =>
                        handleSetFieldChange(set.id, 'weightKg', Math.max(0, parseFloat(e.target.value) || 0))
                      }
                      className="font-num min-h-[40px] w-full rounded-lg border border-white/10 bg-[#141720] px-2 text-center text-sm text-white disabled:opacity-40"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min="1"
                      aria-label={`Warmup ${set.setNumber} reps`}
                      value={set.reps}
                      onChange={(e) =>
                        handleSetFieldChange(set.id, 'reps', Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      className="font-num min-h-[40px] w-full rounded-lg border border-white/10 bg-[#141720] px-2 text-center text-sm text-white"
                    />
                  </div>
                  <div className="col-span-4 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleSetCompleted(set)}
                      className={`min-h-[40px] flex-1 rounded-lg px-2 text-xs font-bold transition ${
                        set.completed
                          ? 'bg-amber-400 text-[#0A0B0E]'
                          : 'bg-white/10 text-zinc-200 hover:bg-white/15'
                      }`}
                    >
                      {set.completed ? '✓' : t(UI_TEXT.live.done, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveWarmupSet(set.id)}
                      aria-label="Remove warm-up set"
                      className="flex h-10 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-red-400"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Assisted Counterweight Hint */}
          {currentExercise.weightMode === 'assisted_counterweight' && (
            <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 px-3 py-2 text-[11px] leading-relaxed text-sky-200">
              {lang === 'fa'
                ? 'وزنه کمکی دستگاه را ثبت کنید (عدد کمتر = قوی‌تر شدن شما).'
                : 'Log counterweight pin kg (lower number = stronger!).'}
            </div>
          )}

          {/* Prescribed Working Sets */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-12 gap-2 px-2 text-[11px] font-medium text-zinc-500">
              <span className="col-span-2">{t(UI_TEXT.common.sets, lang)}</span>
              <span className="col-span-3 text-center">
                {currentExercise.weightMode === 'bodyweight_only'
                  ? t(UI_TEXT.common.bodyweight, lang)
                  : currentExercise.weightMode === 'assisted_counterweight'
                    ? lang === 'fa'
                      ? 'کمکی (kg)'
                      : 'Assist (kg)'
                    : `${t(UI_TEXT.live.weight, lang)} (kg)`}
              </span>
              <span className="col-span-2 text-center">{t(UI_TEXT.live.reps, lang)}</span>
              <span className="col-span-2 text-center">{t(UI_TEXT.live.rir, lang)}</span>
              <span className="col-span-3 text-center">{t(UI_TEXT.live.done, lang)}</span>
            </div>

            {workingSets.map((set) => (
              <div
                key={set.id}
                className={`grid grid-cols-12 items-center gap-2 rounded-xl border p-2.5 transition ${
                  set.completed
                    ? 'border-[#C8F135]/40 bg-[#C8F135]/10'
                    : 'border-white/8 bg-[#0E1016]'
                }`}
              >
                <div className="col-span-2 flex items-center gap-1.5 ps-1">
                  <span className="font-num text-sm font-bold text-white">{set.setNumber}</span>
                </div>

                <div className="col-span-3">
                  {currentExercise.weightMode === 'bodyweight_only' ? (
                    <div className="min-h-[44px] flex items-center justify-center rounded-lg bg-[#141720] text-xs text-zinc-400">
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
                      className="font-num min-h-[44px] w-full rounded-lg border border-white/10 bg-[#141720] px-2 text-center text-sm font-semibold text-white focus:border-[#C8F135] focus:outline-none"
                    />
                  )}
                </div>

                <div className="col-span-2">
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
                    className="font-num min-h-[44px] w-full rounded-lg border border-white/10 bg-[#141720] px-1 text-center text-sm font-semibold text-white focus:border-[#C8F135] focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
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
                    className="font-num min-h-[44px] w-full rounded-lg border border-white/10 bg-[#141720] px-1 text-center text-xs font-semibold text-zinc-200 focus:border-[#C8F135] focus:outline-none"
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

                <div className="col-span-3">
                  <button
                    type="button"
                    onClick={() => handleToggleSetCompleted(set)}
                    aria-label={
                      set.completed
                        ? `Unmark set ${set.setNumber}`
                        : `Complete set ${set.setNumber}`
                    }
                    className={`flex min-h-[44px] w-full items-center justify-center gap-1 rounded-xl text-xs font-bold transition ${
                      set.completed
                        ? 'bg-[#C8F135] text-[#0A0B0E]'
                        : 'bg-[#202634] text-white hover:bg-[#2B3245]'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {set.completed ? t(UI_TEXT.live.completedSet, lang) : t(UI_TEXT.live.done, lang)}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Exercise Notes Field */}
          <div>
            <label htmlFor="exercise-notes" className="mb-1.5 block text-xs font-medium text-zinc-400">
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
              className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] p-3 text-xs text-white placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none"
            />
          </div>

          {/* Exercise Navigation Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-white/8 pt-4">
            <button
              type="button"
              disabled={draft.currentExerciseIndex === 0}
              onClick={() => handleGoExercise(draft.currentExerciseIndex - 1)}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#191D28] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-[#232938] disabled:opacity-35"
            >
              <PrevIcon className="h-4 w-4" />
              <span>{t(UI_TEXT.live.prevExercise, lang)}</span>
            </button>

            {draft.currentExerciseIndex < exercises.length - 1 ? (
              <button
                type="button"
                onClick={() => handleGoExercise(draft.currentExerciseIndex + 1)}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-white px-5 py-2 text-xs font-bold text-[#0A0B0E] transition hover:bg-zinc-200"
              >
                <span>{t(UI_TEXT.live.nextExercise, lang)}</span>
                <NextIcon className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCompleteSession}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl bg-[#C8F135] px-5 py-2 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t(UI_TEXT.live.finishWorkout, lang)}</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Confirm Discard Dialog */}
      {confirmDiscard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-[#13161E] p-5">
            <h3 className="text-base font-bold text-white">
              {lang === 'fa' ? 'لغو جلسه تمرینی فعلی؟' : 'Cancel Current Workout?'}
            </h3>
            <p className="text-xs leading-relaxed text-zinc-400">
              {lang === 'fa'
                ? 'ست‌های ثبت‌شده در این جلسه ناتمام ذخیره نخواهند شد.'
                : 'Sets recorded in this unfinished draft will be discarded.'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="min-h-[42px] rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
              <button
                type="button"
                onClick={onDiscardWorkout}
                className="min-h-[42px] rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
              >
                {lang === 'fa' ? 'بله، لغو شود' : 'Discard Draft'}
              </button>
            </div>
          </div>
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
            // Pre-fill uncompleted working sets with the newly calibrated weight!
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
