import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMotivationSnapshot, computeSessionXpGain } from './motivationEngine';
import { EXERCISES_BY_ID } from '../data/workoutPlan';
import { WorkoutSession } from '../types/workout';

function makeSession(id: string, dateISO: string, setsCount = 3, weightKg = 60, reps = 10): WorkoutSession {
  return {
    id,
    dayId: 'day1',
    dateISO,
    startedAt: `${dateISO}T10:00:00.000Z`,
    completedAt: `${dateISO}T10:45:00.000Z`,
    durationMinutes: 45,
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        sets: Array.from({ length: setsCount }, (_, idx) => ({
          id: `${id}-s-${idx}`,
          setNumber: idx + 1,
          isWarmup: false,
          weightKg,
          reps,
          rir: 2,
          completed: true,
        })),
      },
    ],
  };
}

test('computeSessionXpGain rewards sessions, working sets, PRs, and weekly goal bonus accurately', () => {
  assert.equal(computeSessionXpGain(0, 0, false), 100);
  assert.equal(computeSessionXpGain(12, 2, false), 100 + 96 + 90);
  assert.equal(computeSessionXpGain(10, 1, true), 100 + 80 + 45 + 120);
});

test('computeMotivationSnapshot starts clean with zero fake progress when history is empty', () => {
  const now = new Date(2026, 11, 26, 12, 0, 0);
  const snap = computeMotivationSnapshot({
    sessions: [],
    exercisesById: EXERCISES_BY_ID,
    program: undefined,
    balanceScore: 60,
    weekStreak: 0,
    weeklyCompletedCount: 0,
    weeklyGoal: 3,
    completedWarmupsCount: 0,
    warmupHistoryDates: [],
    now,
  });

  assert.equal(snap.totalXp, 0);
  assert.equal(snap.rank.level, 1);
  assert.equal(snap.totalSessions, 0);
  assert.equal(snap.unlockedCount, 0);
  assert.equal(snap.momentumDays.length, 14);
  assert.equal(snap.momentumDays[13].isToday, true);
  assert.equal(snap.momentumDays.filter((d) => d.trained).length, 0);
});

test('computeMotivationSnapshot tracks real warm-up XP, PRs, momentum dots, and badge unlocks', () => {
  const now = new Date(2026, 11, 26, 12, 0, 0);
  const s1 = makeSession('s1', '2026-12-20', 4, 60, 10);
  const s2 = makeSession('s2', '2026-12-26', 4, 65, 10); // PR over s1

  const snap = computeMotivationSnapshot({
    sessions: [s1, s2],
    exercisesById: EXERCISES_BY_ID,
    program: undefined,
    balanceScore: 88,
    weekStreak: 1,
    weeklyCompletedCount: 3,
    weeklyGoal: 3,
    completedWarmupsCount: 5,
    warmupHistoryDates: ['2026-12-26'],
    now,
  });

  assert.equal(snap.totalSessions, 2);
  assert.equal(snap.totalWorkingSets, 8);
  assert.equal(snap.totalPrs, 1);
  assert.equal(snap.completedWarmups, 5);
  assert.equal(snap.totalXp, 2 * 100 + 8 * 8 + 1 * 45 + 5 * 25 + 1 * 80);
  assert.ok(snap.rank.level >= 2, 'Should advance past Starter rank');

  const todayDot = snap.momentumDays[13];
  assert.equal(todayDot.isToday, true);
  assert.equal(todayDot.trained, true);
  assert.equal(todayDot.warmedUp, true);

  const byId = Object.fromEntries(snap.badges.map((b) => [b.id, b]));
  assert.equal(byId['first-session'].unlocked, true);
  assert.equal(byId['balanced-architect'].unlocked, true);
  assert.equal(byId['warmup-pro'].unlocked, true);
  assert.equal(byId['five-sessions'].unlocked, false);
});
