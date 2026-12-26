import {
  CalibrationRecord,
  CoachingInsight,
  DayId,
  EffortTrackingMode,
  Exercise,
  ExerciseLog,
  Language,
  PersonalRecordItem,
  ProgressionRecommendation,
  RestSettings,
  SessionSummaryMetrics,
  SetLog,
  UserProfile,
  WeekStartDay,
  WeightMode,
  WeightUnit,
  WorkoutSession,
} from '../types/workout';
import { toDisplayWeight } from './programEngine';
import { toFaDigits } from '../data/i18n';

/**
 * Returns local calendar date as YYYY-MM-DD (avoids UTC off-by-one bugs for evening workouts).
 */
export function getLocalDateISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Estimates realistic gym session duration (minutes) for a workout day based on:
 * - 6 min general dynamic warm-up
 * - Active set execution time (per set based on rep count & movement type)
 * - Actual rest intervals between working sets from the user's RestSettings
 * - Equipment setup / station transition / quick warm-up set for compounds
 */
export function estimateDayDurationMinutes(
  exercises: Pick<Exercise, 'prescribedSets' | 'targetReps' | 'restCategory' | 'exerciseType'>[],
  restSettings: Pick<RestSettings, 'heavy_compound' | 'moderate_compound' | 'isolation' | 'abs'>
): number {
  if (exercises.length === 0) return 0;
  let totalSeconds = 6 * 60; // 6 min general warm-up

  for (const ex of exercises) {
    const sets = Math.max(1, ex.prescribedSets);
    const repTime = ex.restCategory === 'abs' ? 2.5 : ex.exerciseType === 'compound' ? 3.8 : 3.2;
    const setWorkSec = Math.max(25, Math.min(60, Math.round(ex.targetReps * repTime)));
    const restSec = restSettings[ex.restCategory] ?? 90;
    const transitionSec = ex.exerciseType === 'compound' ? 95 : 55;

    totalSeconds += sets * setWorkSec + Math.max(0, sets - 1) * restSec + transitionSec;
  }

  // Round cleanly to nearest 5 minutes
  return Math.max(15, Math.round(totalSeconds / 300) * 5);
}

/**
 * Computes live active workout duration in seconds, accurately subtracting any paused time.
 */
export function computeActiveElapsedSeconds(
  startedAt: string,
  accumulatedPausedMs = 0,
  pausedAt?: string | null,
  nowMs = Date.now()
): number {
  const startMs = new Date(startedAt).getTime();
  if (!Number.isFinite(startMs)) return 0;
  const effectiveNow = pausedAt ? new Date(pausedAt).getTime() : nowMs;
  const activeMs = Math.max(0, effectiveNow - startMs - Math.max(0, accumulatedPausedMs));
  return Math.floor(activeMs / 1000);
}

/**
 * Formats seconds as MM:SS (or H:MM:SS when >= 1 hour).
 */
export function formatStopwatch(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Formats an optional RIR number into a friendly label based on the user's effort tracking preference.
 */
export function formatEffortLabel(
  rir: number | null,
  mode: EffortTrackingMode,
  lang: Language
): string {
  if (rir === null || mode === 'off') return '';
  if (mode === 'rir') {
    return `RIR ${rir}`;
  }
  // Simple human feel mode: >=3 Easy, 1-2 Good, 0 Hard
  if (rir >= 3) return lang === 'fa' ? 'سبک' : 'Easy';
  if (rir >= 1) return lang === 'fa' ? 'مناسب' : 'Good';
  return lang === 'fa' ? 'سخت' : 'Hard';
}

/**
 * Rounds a raw kg value to the nearest practical increment for the equipment.
 */
export function roundToIncrement(value: number, increment: number): number {
  if (increment <= 0 || value <= 0) return Math.max(0, Math.round(value * 2) / 2);
  const rounded = Math.round(value / increment) * increment;
  return Math.max(increment, Number(rounded.toFixed(2)));
}

/**
 * Computes effective external load (in kg) for volume math.
 * For dumbbells, each dumbbell weight is doubled so volume reflects total mass lifted.
 * For bodyweight-only movements, external volume is 0 unless extra weight is explicitly logged.
 */
export function getEffectiveVolumeWeight(weightKg: number, weightMode: WeightMode): number {
  if (weightKg <= 0) return 0;
  if (weightMode === 'per_dumbbell') return weightKg * 2;
  if (weightMode === 'bodyweight_only' || weightMode === 'assisted_counterweight') return 0;
  return weightKg;
}

export interface CalibrationInput {
  exercise: Pick<Exercise, 'id' | 'targetReps' | 'weightMode' | 'weightIncrementKg' | 'exerciseType'>;
  testWeightKg: number;
  testReps: number;
  reportedRir: number; // 0 to 6
  difficultyRating: 'easy' | 'moderate' | 'hard' | 'very_hard';
  experienceLevel?: UserProfile['experienceLevel'];
}

export interface CalibrationOutput {
  recommendedStartWeightKg: number;
  estimated1RM: number;
  targetRirMin: number;
  targetRirMax: number;
  estimatedRpe: number;
  explanationFa: string;
  explanationEn: string;
}

/**
 * Intelligent RIR/RPE-based working weight calibration.
 * Never invents arbitrary weights from age/gender; uses actual test set performance
 * to estimate capacity and prescribe a controlled starting weight at 2-3 RIR.
 */
export function calculateCalibratedWeight(input: CalibrationInput): CalibrationOutput {
  const { exercise, testWeightKg, testReps, reportedRir, difficultyRating, experienceLevel } = input;
  const clampedRir = Math.max(0, Math.min(8, reportedRir));
  const clampedReps = Math.max(1, Math.min(30, testReps));
  const targetRirMin = experienceLevel === 'beginner' ? 3 : 2;
  const targetRirMax = experienceLevel === 'beginner' ? 4 : 3;
  const targetRirMid = (targetRirMin + targetRirMax) / 2;

  // Estimate reps-to-failure capacity on the test weight
  const totalCapacityReps = clampedReps + clampedRir;

  // Epley estimated 1RM (capped sensibly for higher rep sets)
  const effectiveEpleyReps = Math.min(totalCapacityReps, 20);
  const estimated1RM =
    testWeightKg > 0 ? Number((testWeightKg * (1 + effectiveEpleyReps / 30)).toFixed(1)) : 0;

  // Desired total rep capacity for target working sets at targetRirMid
  const desiredTotalCapacity = exercise.targetReps + targetRirMid;

  // Solve Epley inversely: workingWeight = e1RM / (1 + desiredTotalCapacity / 30)
  let rawRecommended =
    estimated1RM > 0 ? estimated1RM / (1 + Math.min(desiredTotalCapacity, 22) / 30) : 0;

  // Safety adjustment if user rated set as very hard despite reported RIR, or if beginner
  if (difficultyRating === 'very_hard' && rawRecommended >= testWeightKg) {
    rawRecommended = testWeightKg * 0.9;
  } else if (difficultyRating === 'easy' && clampedRir >= 4 && rawRecommended <= testWeightKg) {
    rawRecommended = testWeightKg * 1.1;
  }

  // Cap single-step jump upwards conservatively (+25% max from tested load) to protect technique
  if (testWeightKg > 0 && rawRecommended > testWeightKg * 1.25) {
    rawRecommended = testWeightKg * 1.25;
  }

  const increment = exercise.weightIncrementKg > 0 ? exercise.weightIncrementKg : 2.5;
  const recommendedStartWeightKg =
    testWeightKg > 0 ? roundToIncrement(rawRecommended, increment) : 0;

  const estimatedRpe = Math.max(5, Math.min(10, Number((10 - clampedRir).toFixed(1))));

  const unitFa =
    exercise.weightMode === 'per_dumbbell' ? 'کیلوگرم برای هر دمبل' : 'کیلوگرم';
  const unitEn =
    exercise.weightMode === 'per_dumbbell' ? 'kg per dumbbell' : 'kg';

  let directionFa = 'وزنه تست فعلی نقطه شروع بسیار مناسبی است.';
  let directionEn = 'Your test weight is right on target as a starting working weight.';

  if (recommendedStartWeightKg > testWeightKg) {
    directionFa = `چون این ست برایتان کنترل‌شده و راحت بود، می‌توانید با حدود ${recommendedStartWeightKg} ${unitFa} شروع کنید.`;
    directionEn = `Because that set felt well-controlled, you can safely start around ${recommendedStartWeightKg} ${unitEn}.`;
  } else if (recommendedStartWeightKg < testWeightKg) {
    directionFa = `این وزنه کمی سنگین بود؛ برای حفظ فرم تمیز و جلوگیری از آسیب، با ${recommendedStartWeightKg} ${unitFa} شروع کنید.`;
    directionEn = `That load was slightly too heavy; start at ${recommendedStartWeightKg} ${unitEn} to keep your form crisp and safe.`;
  }

  return {
    recommendedStartWeightKg,
    estimated1RM,
    targetRirMin,
    targetRirMax,
    estimatedRpe,
    explanationFa: `${directionFa} هدف در ست‌های اصلی، انجام ${exercise.targetReps} تکرار تمیز است طوری که ۲ تکرار آخر چالشی باشند اما فرم خراب نشود.`,
    explanationEn: `${directionEn} Aim for ${exercise.targetReps} crisp reps where the final 2 reps feel challenging without losing form.`,
  };
}

/**
 * Extracts completed working sets (explicitly excluding warm-up sets).
 */
export function getCompletedWorkingSets(exerciseLog?: ExerciseLog): SetLog[] {
  if (!exerciseLog) return [];
  return exerciseLog.sets.filter((s) => s.completed && !s.isWarmup);
}

/**
 * Computes a single numeric performance score for an exercise log in a session
 * (best working set estimated strength / total working reps for bodyweight).
 */
export function getExerciseSessionScore(
  exercise: Pick<Exercise, 'weightMode'>,
  log: ExerciseLog
): number {
  const working = getCompletedWorkingSets(log);
  if (working.length === 0) return 0;

  if (exercise.weightMode === 'bodyweight_only') {
    return working.reduce((sum, s) => sum + s.reps, 0);
  }

  // Combine average working weight + rep completion
  const totalWeightedReps = working.reduce((sum, s) => {
    const w = s.weightKg > 0 ? s.weightKg : 1;
    return sum + w * s.reps;
  }, 0);
  return Number(totalWeightedReps.toFixed(1));
}

/**
 * Intelligent Progressive Overload Engine.
 * Evaluates past sessions for an exercise and recommends:
 * - Gradual weight increase ONLY when all prescribed sets & target reps are met with solid RIR (>= 1.5)
 *   across recent performance (or cleanly at >= 2 RIR).
 * - Maintenance when struggling on final sets (e.g. 8 / 8 / 6).
 * - Recovery / technique audit when performance declines across 2 consecutive sessions.
 */
export function evaluateProgression(
  exercise: Exercise,
  sessions: WorkoutSession[],
  calibration?: CalibrationRecord
): ProgressionRecommendation {
  const history = sessions
    .filter((s) => s.exercises.some((e) => e.exerciseId === exercise.id && getCompletedWorkingSets(e).length > 0))
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());

  if (history.length === 0) {
    if (exercise.weightMode === 'bodyweight_only' || exercise.weightMode === 'bodyweight_optional') {
      return {
        status: 'bodyweight_progress',
        recommendedWeightKg: calibration?.recommendedStartWeightKg ?? 0,
        lastWorkingWeightKg: null,
        lastRepsSummary: '—',
        lastAvgRir: null,
        message: {
          fa: `حرکت وزن بدن است. ابتدا ${exercise.prescribedSets} ست ${exercise.targetReps} تکراری را با تمپوی کنترل‌شده و فرم کامل ثبت کنید.`,
          en: `Bodyweight movement. Focus on completing ${exercise.prescribedSets} × ${exercise.targetReps} with full range of motion and controlled tempo first.`,
        },
      };
    }

    if (calibration) {
      return {
        status: 'maintain',
        recommendedWeightKg: calibration.recommendedStartWeightKg,
        lastWorkingWeightKg: null,
        lastRepsSummary: '—',
        lastAvgRir: null,
        message: {
          fa: `بر اساس تست شما، با ${calibration.recommendedStartWeightKg} کیلوگرم${exercise.weightMode === 'per_dumbbell' ? ' (هر دمبل)' : ''} شروع کنید و همه تکرارها را با فرم کامل بزنید.`,
          en: `Based on your test set, start at ${calibration.recommendedStartWeightKg} kg${exercise.weightMode === 'per_dumbbell' ? ' per dumbbell' : ''} with strict, controlled form.`,
        },
      };
    }

    return {
      status: 'calibrate',
      recommendedWeightKg: null,
      lastWorkingWeightKg: null,
      lastRepsSummary: '—',
      lastAvgRir: null,
      message: {
        fa: 'هنوز وزنه‌ای کالیبره نشده است. از دکمه «کالیبراسیون وزنه» استفاده کنید تا وزن شروع مناسب شما بدون حدس محاسبه شود.',
        en: 'No working weight calibrated yet. Use "Calibrate Weight" to discover your safe starting weight using a controlled test set.',
      },
    };
  }

  const latestSession = history[history.length - 1];
  const latestLog = latestSession.exercises.find((e) => e.exerciseId === exercise.id)!;
  const workingSets = getCompletedWorkingSets(latestLog);
  const lastRepsSummary = workingSets.map((s) => s.reps).join(' / ');
  const weights = workingSets.map((s) => s.weightKg);
  const lastWorkingWeightKg = weights.length > 0 ? Math.max(...weights) : 0;

  const rirValues = workingSets.map((s) => s.rir).filter((r): r is number => r !== null);
  const lastAvgRir =
    rirValues.length > 0
      ? Number((rirValues.reduce((a, b) => a + b, 0) / rirValues.length).toFixed(1))
      : null;

  // Check for 2 consecutive declines across at least 3 sessions
  if (history.length >= 3) {
    const s1 = getExerciseSessionScore(
      exercise,
      history[history.length - 3].exercises.find((e) => e.exerciseId === exercise.id)!
    );
    const s2 = getExerciseSessionScore(
      exercise,
      history[history.length - 2].exercises.find((e) => e.exerciseId === exercise.id)!
    );
    const s3 = getExerciseSessionScore(exercise, latestLog);

    if (s3 < s2 && s2 < s1) {
      return {
        status: 'deload_check',
        recommendedWeightKg: lastWorkingWeightKg,
        lastWorkingWeightKg,
        lastRepsSummary,
        lastAvgRir,
        message: {
          fa: 'عملکرد شما در این حرکت طی دو جلسه پیاپی افت داشته است. به جای سنگین‌تر کردن وزنه، خواب، تغذیه، استراحت بین ست‌ها و فرم اجرا را بررسی کنید و فعلاً وزنه را ثابت یا ۱۰٪ سبک‌تر نگه دارید.',
          en: 'Your performance has declined across two consecutive sessions. Check sleep, nutrition, rest intervals, and technique before adding load—maintain or reduce weight slightly (~10%).',
        },
      };
    }
  }

  const metSetCount = workingSets.length >= exercise.prescribedSets;
  const allSetsHitTargetReps =
    metSetCount && workingSets.every((s) => s.reps >= exercise.targetReps);
  const struggledOnLastSet =
    workingSets.length >= 2 &&
    workingSets[workingSets.length - 1].reps < exercise.targetReps &&
    workingSets[0].reps >= exercise.targetReps;

  // Bodyweight progression path
  if (
    exercise.weightMode === 'bodyweight_only' ||
    (exercise.weightMode === 'bodyweight_optional' && lastWorkingWeightKg === 0)
  ) {
    if (allSetsHitTargetReps && (lastAvgRir === null || lastAvgRir >= 2)) {
      return {
        status: 'bodyweight_progress',
        recommendedWeightKg: 0,
        lastWorkingWeightKg: 0,
        lastRepsSummary,
        lastAvgRir,
        message: {
          fa: `هر ${exercise.prescribedSets} ست را با ${exercise.targetReps} تکرار کامل و کنترل مناسب انجام دادید! جلسه بعد سرعت پایین‌رفتن را آهسته‌تر کنید (تمپوی ۳ ثانیه) یا به نوع سخت‌تر حرکت بروید.`,
          en: `You completed all ${exercise.prescribedSets} × ${exercise.targetReps} with solid control! Next session, slow down the lowering phase (3s eccentric) or advance to a harder variation.`,
        },
      };
    }
    return {
      status: 'maintain',
      recommendedWeightKg: 0,
      lastWorkingWeightKg: 0,
      lastRepsSummary,
      lastAvgRir,
      message: {
        fa: `آخرین ثبت: ${lastRepsSummary}. تمرکز جلسه بعد تکمیل تمام ${exercise.prescribedSets} ست با ${exercise.targetReps} تکرار تمیز و دامنه کامل است.`,
        en: `Last logged: ${lastRepsSummary}. Focus next session on completing all ${exercise.prescribedSets} sets of ${exercise.targetReps} clean reps with full range of motion.`,
      },
    };
  }

  // Weighted progression path
  if (allSetsHitTargetReps) {
    // Check if previous session ALSO hit target reps, OR if RIR >= 2 (clear mastery without grinding to failure)
    let prevAlsoMet = false;
    if (history.length >= 2) {
      const prevLog = history[history.length - 2].exercises.find((e) => e.exerciseId === exercise.id);
      const prevSets = getCompletedWorkingSets(prevLog);
      prevAlsoMet =
        prevSets.length >= exercise.prescribedSets &&
        prevSets.every((s) => s.reps >= exercise.targetReps);
    }

    // If user didn't track RIR (default simple/off mode), hitting all prescribed sets cleanly qualifies for gradual progression.
    // If user DID track RIR/effort, ensure they weren't grinding at max failure (< 1.5 avg RIR).
    const rirShowsRoom = lastAvgRir === null ? true : lastAvgRir >= 2;

    if (rirShowsRoom || (prevAlsoMet && (lastAvgRir === null || lastAvgRir >= 1.5))) {
      const inc = exercise.weightIncrementKg > 0 ? exercise.weightIncrementKg : 2.5;
      if (exercise.weightMode === 'assisted_counterweight') {
        const nextAssist = Math.max(0, Number((lastWorkingWeightKg - inc).toFixed(2)));
        return {
          status: 'increase',
          recommendedWeightKg: nextAssist,
          lastWorkingWeightKg,
          lastRepsSummary,
          lastAvgRir,
          message: {
            fa: `عالی! هر ${exercise.prescribedSets} ست را تمیز زدید. جلسه بعد وزنه کمکی را ${inc} کیلو «کمتر» کنید (${nextAssist} کیلو کمک) تا قوی‌تر شوید!`,
            en: `Strong work! All ${exercise.prescribedSets} sets hit cleanly. Next session, REDUCE counterweight by ${inc} kg (to ${nextAssist} kg assist) to progress!`,
          },
        };
      }

      const nextWeight = Number((lastWorkingWeightKg + inc).toFixed(2));
      const unitFa = exercise.weightMode === 'per_dumbbell' ? 'کیلوگرم برای هر دمبل' : 'کیلوگرم';
      const unitEn = exercise.weightMode === 'per_dumbbell' ? 'kg per dumbbell' : 'kg';

      return {
        status: 'increase',
        recommendedWeightKg: nextWeight,
        lastWorkingWeightKg,
        lastRepsSummary,
        lastAvgRir,
        message: {
          fa: `هر ${exercise.prescribedSets} ست را در تکرار هدف (${lastRepsSummary}) کامل کردید! اگر فرم اجرای شما کاملاً تمیز بود، جلسه بعد می‌توانید به ${nextWeight} ${unitFa} (+${inc} کیلو) ارتقا دهید.`,
          en: `You hit all ${exercise.prescribedSets} sets at target reps (${lastRepsSummary})! If your technique felt crisp, step up gradually to ${nextWeight} ${unitEn} (+${inc} kg) next session.`,
        },
      };
    }

    return {
      status: 'maintain',
      recommendedWeightKg: lastWorkingWeightKg,
      lastWorkingWeightKg,
      lastRepsSummary,
      lastAvgRir,
      message: {
        fa: `به تکرار هدف (${lastRepsSummary}) رسیدید اما ست‌ها خیلی سخت حس شدند. همین وزنه (${lastWorkingWeightKg} کیلو) را یک جلسه دیگر با کنترل بهتر تثبیت کنید و سپس وزنه را اضافه کنید.`,
        en: `You hit target reps (${lastRepsSummary}), though the sets felt very tough. Consolidate ${lastWorkingWeightKg} kg for one more session with smoother control before adding weight.`,
      },
    };
  }

  if (struggledOnLastSet) {
    return {
      status: 'maintain',
      recommendedWeightKg: lastWorkingWeightKg,
      lastWorkingWeightKg,
      lastRepsSummary,
      lastAvgRir,
      message: {
        fa: `در ست آخر افت تکرار داشتید (${lastRepsSummary}). وزنه فعلی (${lastWorkingWeightKg} کیلو) را حفظ کنید، زمان استراحت بین ست‌ها را کامل رعایت کنید و روی اجرای کنترل‌شده تا رسیدن به تکرار هدف در همه ست‌ها تمرکز کنید.`,
        en: `Reps dropped on your final set (${lastRepsSummary}). Hold ${lastWorkingWeightKg} kg, take your full rest interval, and build up to hitting target reps cleanly across all sets.`,
      },
    };
  }

  return {
    status: 'maintain',
    recommendedWeightKg: lastWorkingWeightKg,
    lastWorkingWeightKg,
    lastRepsSummary,
    lastAvgRir,
    message: {
      fa: `آخرین ثبت: ${lastRepsSummary} با ${lastWorkingWeightKg} کیلوگرم. فعلاً وزنه را ثابت نگه دارید و ابتدا هر ${exercise.prescribedSets} ست را به ${exercise.targetReps} تکرار استاندارد برسانید.`,
      en: `Last logged: ${lastRepsSummary} at ${lastWorkingWeightKg} kg. Maintain current load until you complete all ${exercise.prescribedSets} × ${exercise.targetReps} with controlled technique.`,
    },
  };
}

/**
 * Calculates total meaningful lifted volume (kg) for a workout session.
 * Warm-up sets are strictly excluded. Per-dumbbell weights are doubled.
 */
export function calculateSessionVolumeKg(
  session: WorkoutSession,
  exercisesMap: Record<string, Exercise>
): number {
  let total = 0;
  for (const exLog of session.exercises) {
    const ex = exercisesMap[exLog.exerciseId];
    const mode: WeightMode = ex?.weightMode ?? 'total';
    for (const set of getCompletedWorkingSets(exLog)) {
      total += getEffectiveVolumeWeight(set.weightKg, mode) * set.reps;
    }
  }
  return Math.round(total);
}

/**
 * Computes full post-session summary metrics, including personal records
 * compared strictly against prior recorded sessions (never fabricated).
 */
export function calculateSessionMetrics(
  session: WorkoutSession,
  priorSessions: WorkoutSession[],
  exercisesMap: Record<string, Exercise>,
  totalExercisesInDay: number
): SessionSummaryMetrics {
  let exercisesCompleted = 0;
  let workingSetsCompleted = 0;
  let warmupSetsCompleted = 0;
  let totalWorkingReps = 0;
  const personalRecords: PersonalRecordItem[] = [];

  for (const exLog of session.exercises) {
    const working = getCompletedWorkingSets(exLog);
    const warmups = exLog.sets.filter((s) => s.completed && s.isWarmup);
    warmupSetsCompleted += warmups.length;

    if (working.length > 0) {
      exercisesCompleted += 1;
      workingSetsCompleted += working.length;
      const exReps = working.reduce((acc, s) => acc + s.reps, 0);
      totalWorkingReps += exReps;

      // Compare against prior history of this exercise for real PR detection
      const ex = exercisesMap[exLog.exerciseId];
      const priorLogs = priorSessions
        .map((ps) => ps.exercises.find((e) => e.exerciseId === exLog.exerciseId))
        .filter((l): l is ExerciseLog => Boolean(l));
      const priorWorkingSets = priorLogs.flatMap((l) => getCompletedWorkingSets(l));

      if (priorWorkingSets.length > 0) {
        const currentMaxWeight = Math.max(...working.map((s) => s.weightKg));
        const priorMaxWeight = Math.max(...priorWorkingSets.map((s) => s.weightKg));
        const currentMaxReps = Math.max(...working.map((s) => s.reps));
        const priorMaxReps = Math.max(...priorWorkingSets.map((s) => s.reps));

        if (
          ex &&
          ex.weightMode !== 'bodyweight_only' &&
          currentMaxWeight > 0 &&
          currentMaxWeight > priorMaxWeight
        ) {
          personalRecords.push({
            exerciseId: exLog.exerciseId,
            type: 'max_weight',
            value: currentMaxWeight,
            previousValue: priorMaxWeight,
          });
        } else if (currentMaxReps > priorMaxReps) {
          personalRecords.push({
            exerciseId: exLog.exerciseId,
            type: 'max_reps',
            value: currentMaxReps,
            previousValue: priorMaxReps,
          });
        }
      }
    }
  }

  const totalVolumeKg = calculateSessionVolumeKg(session, exercisesMap);

  // Compare with most recent prior session of the SAME workout day
  const sameDayPrior = priorSessions
    .filter((s) => s.dayId === session.dayId && s.id !== session.id)
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];

  let volumeDeltaPct: number | null = null;
  let repsDelta: number | null = null;

  if (sameDayPrior) {
    const prevVol = calculateSessionVolumeKg(sameDayPrior, exercisesMap);
    if (prevVol > 0) {
      volumeDeltaPct = Number((((totalVolumeKg - prevVol) / prevVol) * 100).toFixed(1));
    }
    const prevReps = sameDayPrior.exercises.reduce(
      (sum, e) => sum + getCompletedWorkingSets(e).reduce((r, s) => r + s.reps, 0),
      0
    );
    repsDelta = totalWorkingReps - prevReps;
  }

  return {
    exercisesCompleted,
    totalExercisesInDay,
    workingSetsCompleted,
    warmupSetsCompleted,
    totalWorkingReps,
    totalVolumeKg,
    durationMinutes: Math.max(1, session.durationMinutes),
    personalRecords,
    volumeDeltaPct,
    repsDelta,
  };
}

/**
 * Computes flexible weekly dashboard stats (not locked to fixed weekdays).
 * Tracks sessions completed within the current 7-day rolling week (Mon–Sun or Sat–Fri),
 * weekly completion rate out of the 3-day split, streak, and next planned workout day.
 */
export interface WeeklyStatsOptions {
  orderedDayIds?: DayId[];
  daysPerWeekGoal?: number;
  weekStartDay?: WeekStartDay;
}

export function calculateWeeklyStats(
  sessions: WorkoutSession[],
  referenceDate = new Date(),
  options: WeeklyStatsOptions = {}
) {
  const orderedDayIds =
    options.orderedDayIds && options.orderedDayIds.length > 0
      ? options.orderedDayIds
      : ['day1', 'day2', 'day3'];
  const daysPerWeekGoal = Math.max(
    1,
    Math.min(7, options.daysPerWeekGoal ?? orderedDayIds.length)
  );
  const weekStartDay: WeekStartDay = options.weekStartDay ?? 'saturday';

  const sortedDesc = [...sessions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  // Configurable week boundary (Saturday, Monday, or Sunday)
  const startOfWeek = new Date(referenceDate);
  const dayOfWeek = startOfWeek.getDay(); // 0=Sun..6=Sat
  const startOffset =
    weekStartDay === 'monday'
      ? (dayOfWeek + 6) % 7
      : weekStartDay === 'sunday'
        ? dayOfWeek
        : (dayOfWeek + 1) % 7;
  startOfWeek.setDate(startOfWeek.getDate() - startOffset);
  startOfWeek.setHours(0, 0, 0, 0);

  const thisWeekSessions = sortedDesc.filter(
    (s) => new Date(s.completedAt).getTime() >= startOfWeek.getTime()
  );

  const completedDaysThisWeek = new Set<DayId>(thisWeekSessions.map((s) => s.dayId));
  // Count sessions this week toward the weekly goal so custom rotating or repeated days count fairly
  const completedCount = Math.max(completedDaysThisWeek.size, Math.min(thisWeekSessions.length, daysPerWeekGoal));
  const weeklyCompletionRate = Math.min(
    100,
    Math.round((completedCount / daysPerWeekGoal) * 100)
  );

  // Determine next planned workout day by rotating through the active program's days
  const lastSession = sortedDesc[0] ?? null;
  let nextPlannedDay: DayId = orderedDayIds[0];
  if (lastSession) {
    const lastIdx = orderedDayIds.indexOf(lastSession.dayId);
    if (lastIdx !== -1) {
      nextPlannedDay = orderedDayIds[(lastIdx + 1) % orderedDayIds.length];
    } else {
      // Fallback: pick first day not yet done this week
      const uncompleted = orderedDayIds.find((id) => !completedDaysThisWeek.has(id));
      nextPlannedDay = uncompleted ?? orderedDayIds[0];
    }
  }

  // Compute current training streak (consecutive weeks with >= 1 session)
  let weekStreak = 0;
  if (sortedDesc.length > 0) {
    const checkWeekStart = new Date(startOfWeek);
    if (thisWeekSessions.length === 0) {
      checkWeekStart.setDate(checkWeekStart.getDate() - 7);
    }
    while (true) {
      const checkWeekEnd = new Date(checkWeekStart);
      checkWeekEnd.setDate(checkWeekEnd.getDate() + 7);
      const hasSessionInWeek = sortedDesc.some((s) => {
        const t = new Date(s.completedAt).getTime();
        return t >= checkWeekStart.getTime() && t < checkWeekEnd.getTime();
      });
      if (hasSessionInWeek) {
        weekStreak += 1;
        checkWeekStart.setDate(checkWeekStart.getDate() - 7);
      } else {
        break;
      }
    }
  }

  // Training week number since first recorded session (1 if none yet)
  let currentTrainingWeek = 1;
  if (sortedDesc.length > 0) {
    const firstSessionTime = new Date(sortedDesc[sortedDesc.length - 1].completedAt).getTime();
    const diffWeeks = Math.floor(
      Math.max(0, referenceDate.getTime() - firstSessionTime) / (7 * 24 * 60 * 60 * 1000)
    );
    currentTrainingWeek = diffWeeks + 1;
  }

  return {
    currentTrainingWeek,
    thisWeekSessions,
    completedDaysThisWeek: Array.from(completedDaysThisWeek),
    completedCount,
    daysPerWeekGoal,
    weeklyCompletionRate,
    lastSession,
    nextPlannedDay,
    weekStreak,
  };
}

/**
 * Generates honest, data-driven Smart Coaching Insights from actual recorded sessions.
 * Never fabricates past performance; provides universal onboarding guidance when history is empty.
 */
export function generateSmartInsights(
  sessions: WorkoutSession[],
  exercises: Exercise[],
  calibrations: Record<string, CalibrationRecord>,
  profile: UserProfile,
  extraPlanInsights: CoachingInsight[] = []
): CoachingInsight[] {
  const insights: CoachingInsight[] = [];

  if (sessions.length === 0) {
    if (!profile.assessmentCompleted) {
      insights.push({
        id: 'onboarding-assessment',
        severity: 'info',
        category: 'onboarding',
        title: {
          fa: 'ارزیابی اولیه مربی را تکمیل کنید',
          en: 'Complete Your Athlete Profile',
        },
        message: {
          fa: 'ثبت سطح تجربه، وزن بدن و محدودیت‌های مفصلی در پروفایل به مربی کمک می‌کند توصیه‌های ایمنی و وزنه‌های مناسب شما را دقیق‌تر تنظیم کند.',
          en: 'Setting your experience level, units, and any joint limitations in Profile helps tailor coaching cues and safer weight targets.',
        },
      });
    }

    const calibratedCount = Object.keys(calibrations).length;
    insights.push({
      id: 'onboarding-calibrate',
      severity: 'positive',
      category: 'technique',
      title: {
        fa:
          calibratedCount > 0
            ? `${calibratedCount} حرکت تنظیم شد — آماده اولین جلسه هستید`
            : 'شروع هوشمند با انتخاب وزنه مناسب',
        en:
          calibratedCount > 0
            ? `${calibratedCount} Exercise(s) Set — Ready for Session 1`
            : 'Start Smart With Weight Finder',
      },
      message: {
        fa: 'برای اولین جلسه، به جای حدس زدن وزنه‌های سنگین، ۲ ست گرم‌کردن سبک بزنید و وزنه‌ای انتخاب کنید که ۲ تکرار آخر آن چالشی باشد اما فرم کاملاً تمیز بماند.',
        en: 'For your first session, avoid guessing heavy loads. Do 2 light warm-up sets and pick weights where the last 2 reps feel challenging while form stays crisp.',
      },
    });

    if (extraPlanInsights.length > 0) {
      insights.push(extraPlanInsights[0]);
    }

    return insights.slice(0, 4);
  }

  // Analyze real progression across exercises with logged history
  for (const exercise of exercises) {
    const rec = evaluateProgression(exercise, sessions, calibrations[exercise.id]);
    if (rec.status === 'deload_check') {
      insights.push({
        id: `decline-${exercise.id}`,
        severity: 'caution',
        category: 'recovery',
        exerciseId: exercise.id,
        title: {
          fa: `بررسی ریکاوری در ${exercise.nameFa}`,
          en: `Recovery Check: ${exercise.nameEn}`,
        },
        message: rec.message,
      });
    } else if (rec.status === 'increase') {
      insights.push({
        id: `progress-${exercise.id}`,
        severity: 'positive',
        category: 'progression',
        exerciseId: exercise.id,
        title: {
          fa: `آماده افزایش وزنه در ${exercise.nameFa}`,
          en: `Ready to Progress: ${exercise.nameEn}`,
        },
        message: rec.message,
      });
    }
  }

  // Check if user repeatedly drops reps on last sets across latest session
  const latestSession = [...sessions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  )[0];

  if (latestSession) {
    let lastSetDropCount = 0;
    for (const exLog of latestSession.exercises) {
      const ex = exercises.find((e) => e.id === exLog.exerciseId);
      const sets = getCompletedWorkingSets(exLog);
      if (
        ex &&
        sets.length >= 2 &&
        sets[sets.length - 1].reps < ex.targetReps &&
        sets[0].reps >= ex.targetReps
      ) {
        lastSetDropCount += 1;
      }
    }

    if (lastSetDropCount >= 2) {
      insights.push({
        id: 'fatigue-last-set',
        severity: 'caution',
        category: 'technique',
        title: {
          fa: 'افت تکرار در ست‌های پایانی جلسه اخیر',
          en: 'Rep Drop-Off on Final Sets',
        },
        message: {
          fa: `در ${lastSetDropCount} حرکت جلسه آخر، در ست پایانی به تکرار هدف نرسیدید. وزنه‌ها را ثابت نگه دارید، ۳۰ ثانیه به استراحت بین ست‌ها اضافه کنید و مطمئن شوید ست اول را زیادی نزدیک به ناتوانی اجرا نمی‌کنید.`,
          en: `Reps dropped below target on the final set in ${lastSetDropCount} exercises last session. Hold weights steady, add 30s to rest intervals, and avoid pushing Set 1 too close to failure.`,
        },
      });
    }
  }

  // Surface a plan balance insight if available
  const planCaution = extraPlanInsights.find((i) => i.severity === 'caution');
  if (planCaution) {
    insights.push(planCaution);
  }

  if (insights.length === 0) {
    insights.push({
      id: 'steady-consistency',
      severity: 'positive',
      category: 'consistency',
      title: {
        fa: 'تداوم عالی در ثبت تمرین‌ها',
        en: 'Solid Training Consistency',
      },
      message: {
        fa: 'تمرین‌های شما با نظم در حال ثبت هستند. به ثبت منظم وزنه‌ها و تکرارها ادامه دهید تا زمان دقیق افزایش وزنه را بدون ریسک آسیب مشخص کنیم.',
        en: 'Your sessions are logging cleanly. Keep recording your weights and reps so we can time gradual weight increases safely.',
      },
    });
  }

  return insights.slice(0, 4);
}

/**
 * Formats weight cleanly, making per-dumbbell vs total weight and kg/lb unambiguous.
 */
export function formatWeightDisplay(
  weightKg: number | null,
  weightMode: WeightMode,
  lang: Language,
  unit: WeightUnit = 'kg'
): string {
  if (weightMode === 'bodyweight_only') {
    return lang === 'fa' ? 'وزن بدن' : 'Bodyweight';
  }
  if (weightKg === null) {
    return lang === 'fa' ? 'نیاز به کالیبراسیون' : 'Needs Calibration';
  }
  if (weightMode === 'bodyweight_optional' && weightKg === 0) {
    return lang === 'fa' ? 'وزن بدن' : 'Bodyweight';
  }
  const val = toDisplayWeight(weightKg, unit);
  const display = Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
  const faDisplay = toFaDigits(display);
  const unitLabelFa = unit === 'lb' ? 'پوند' : 'کیلوگرم';
  const unitShortFa = unit === 'lb' ? 'پوند' : 'کیلو';

  if (weightMode === 'assisted_counterweight') {
    if (weightKg === 0) {
      return lang === 'fa' ? 'آزاد (بدون کمک)' : `Unassisted (0 ${unit})`;
    }
    return lang === 'fa' ? `${faDisplay} ${unitShortFa} کمکی` : `${display} ${unit} assist`;
  }
  if (weightMode === 'per_dumbbell') {
    return lang === 'fa'
      ? `${faDisplay} ${unitShortFa} (هر دمبل)`
      : `${display} ${unit} / dumbbell`;
  }
  return lang === 'fa' ? `${faDisplay} ${unitLabelFa}` : `${display} ${unit}`;
}
