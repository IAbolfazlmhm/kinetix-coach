import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cloneSessionForEdit,
  createDefaultExerciseLogForHistory,
  deleteWorkoutSession,
  replaceISODatePart,
  updateWorkoutSession,
} from './sessionHistory';
import { WorkoutSession } from '../types/workout';

const baseSession: WorkoutSession = {
  id: 'sess-1',
  dayId: 'day1',
  dateISO: '2026-12-08',
  startedAt: '2026-12-08T16:15:00.000Z',
  completedAt: '2026-12-08T17:25:00.000Z',
  durationMinutes: 70,
  sessionNotes: 'Good pump',
  exercises: [
    {
      exerciseId: 'barbell_bench_press',
      sets: [
        { id: 's1', setNumber: 1, isWarmup: false, weightKg: 50, reps: 8, rir: null, completed: true },
        { id: 's2', setNumber: 2, isWarmup: false, weightKg: 50, reps: 8, rir: null, completed: true },
      ],
    },
  ],
};

test('replaceISODatePart preserves time-of-day while updating calendar date', () => {
  assert.equal(
    replaceISODatePart('2026-12-08T17:25:00.000Z', '2026-12-09'),
    '2026-12-09T17:25:00.000Z'
  );
  assert.equal(replaceISODatePart('invalid', '2026-12-09'), '2026-12-09T12:00:00.000Z');
});

test('cloneSessionForEdit returns an isolated deep copy', () => {
  const clone = cloneSessionForEdit(baseSession);
  clone.exercises[0].sets[0].weightKg = 65;
  assert.equal(baseSession.exercises[0].sets[0].weightKg, 50);
});

test('updateWorkoutSession updates date, duration, weights, reps, and renumbers sets cleanly', () => {
  const clone = cloneSessionForEdit(baseSession);
  clone.dateISO = '2026-12-09';
  clone.durationMinutes = 82.4;
  clone.exercises[0].sets = [
    { id: 'w1', setNumber: 9, isWarmup: true, weightKg: 20, reps: 10, rir: null, completed: true },
    { id: 's1', setNumber: 4, isWarmup: false, weightKg: -5, reps: 9, rir: 2, completed: true },
    { id: 's2', setNumber: 8, isWarmup: false, weightKg: 55, reps: 8, rir: 1, completed: true },
  ];

  const next = updateWorkoutSession([baseSession], clone);
  assert.equal(next.length, 1);
  assert.equal(next[0].dateISO, '2026-12-09');
  assert.equal(next[0].completedAt, '2026-12-09T17:25:00.000Z');
  assert.equal(next[0].durationMinutes, 82);
  assert.equal(next[0].exercises[0].sets[0].setNumber, 1); // warmup #1
  assert.equal(next[0].exercises[0].sets[1].setNumber, 1); // working #1
  assert.equal(next[0].exercises[0].sets[1].weightKg, 0); // clamped non-negative
  assert.equal(next[0].exercises[0].sets[2].setNumber, 2); // working #2
  assert.equal(next[0].exercises[0].sets[2].weightKg, 55);
});

test('deleteWorkoutSession removes only the target session immutably', () => {
  const second: WorkoutSession = { ...baseSession, id: 'sess-2', dateISO: '2026-12-10' };
  const remaining = deleteWorkoutSession([baseSession, second], 'sess-1');
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].id, 'sess-2');
});

test('createDefaultExerciseLogForHistory creates prescribed completed sets for a day exercise', () => {
  const log = createDefaultExerciseLogForHistory('day2', 'pull_ups');
  assert.ok(log);
  assert.equal(log.exerciseId, 'pull_ups');
  assert.equal(log.sets.length, 3);
  assert.equal(log.sets[0].completed, true);
});
