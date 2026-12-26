import { DayId, ExerciseLog, SetLog, WorkoutSession } from '../types/workout';
import { EXERCISES_BY_ID, WORKOUT_DAYS_BY_ID } from '../data/workoutPlan';

/**
 * Updates ISO timestamp's calendar date portion to match `nextDateISO` (YYYY-MM-DD)
 * while preserving the existing time-of-day so session ordering stays accurate.
 */
export function replaceISODatePart(isoTimestamp: string, nextDateISO: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDateISO)) return isoTimestamp;
  const timeMatch = isoTimestamp.match(/T(.+)$/);
  const timeSuffix = timeMatch ? `T${timeMatch[1]}` : 'T12:00:00.000Z';
  return `${nextDateISO}${timeSuffix}`;
}

/**
 * Produces a deep clone of a WorkoutSession safe for isolated modal editing.
 */
export function cloneSessionForEdit(session: WorkoutSession): WorkoutSession {
  return {
    ...session,
    exercises: session.exercises.map((ex) => ({
      ...ex,
      sets: ex.sets.map((s) => ({ ...s })),
    })),
  };
}

/**
 * Sanitizes an edited WorkoutSession (clamps duration, non-negative weights/reps,
 * renumbers sets cleanly, and syncs startedAt/completedAt with dateISO) and
 * returns a new sessions array with the matching session replaced.
 */
export function updateWorkoutSession(
  sessions: WorkoutSession[],
  edited: WorkoutSession
): WorkoutSession[] {
  const safeDuration = Math.max(1, Math.min(360, Math.round(Number(edited.durationMinutes) || 1)));
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(edited.dateISO) ? edited.dateISO : edited.dateISO;

  const cleanedExercises: ExerciseLog[] = edited.exercises
    .map((ex) => {
      let workingIdx = 0;
      let warmupIdx = 0;
      const cleanedSets: SetLog[] = ex.sets.map((s) => {
        const setNumber = s.isWarmup ? ++warmupIdx : ++workingIdx;
        return {
          ...s,
          setNumber,
          weightKg: Math.max(0, Number.isFinite(s.weightKg) ? s.weightKg : 0),
          reps: Math.max(0, Math.round(Number.isFinite(s.reps) ? s.reps : 0)),
        };
      });
      return {
        ...ex,
        exerciseNotes: ex.exerciseNotes?.trim() ? ex.exerciseNotes.trim() : undefined,
        sets: cleanedSets,
      };
    })
    .filter((ex) => ex.sets.length > 0);

  const normalized: WorkoutSession = {
    ...edited,
    dateISO: safeDate,
    startedAt: replaceISODatePart(edited.startedAt, safeDate),
    completedAt: replaceISODatePart(edited.completedAt, safeDate),
    durationMinutes: safeDuration,
    sessionNotes: edited.sessionNotes?.trim() ? edited.sessionNotes.trim() : undefined,
    exercises: cleanedExercises,
  };

  return sessions.map((s) => (s.id === normalized.id ? normalized : s));
}

/**
 * Immutably deletes a saved WorkoutSession by id.
 */
export function deleteWorkoutSession(
  sessions: WorkoutSession[],
  sessionId: string
): WorkoutSession[] {
  return sessions.filter((s) => s.id !== sessionId);
}

/**
 * Builds default completed ExerciseLog entries for a selected Workout Day or catalog exercise,
 * used when adding a missing exercise to a saved session.
 */
export function createDefaultExerciseLogForHistory(
  dayId: DayId,
  exerciseId: string,
  overrideSets?: number,
  overrideReps?: number
): ExerciseLog | null {
  const dayPlan = WORKOUT_DAYS_BY_ID[dayId];
  const ex = dayPlan?.exercises.find((e) => e.id === exerciseId) ?? EXERCISES_BY_ID[exerciseId];
  if (!ex) return null;

  const setsCount = Math.max(1, overrideSets ?? ex.prescribedSets);
  const repsCount = Math.max(1, overrideReps ?? ex.targetReps);

  return {
    exerciseId: ex.id,
    sets: Array.from({ length: setsCount }, (_, idx) => ({
      id: `hist-${ex.id}-${idx + 1}-${Date.now()}`,
      setNumber: idx + 1,
      isWarmup: false,
      weightKg: 0,
      reps: repsCount,
      rir: null,
      completed: true,
    })),
  };
}
