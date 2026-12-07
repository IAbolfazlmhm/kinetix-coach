import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCalibratedWeight,
  calculateSessionMetrics,
  calculateSessionVolumeKg,
  calculateWeeklyStats,
  evaluateProgression,
  generateSmartInsights,
  getEffectiveVolumeWeight,
} from './coachingEngine';
import { Exercise, UserProfile, WorkoutSession } from '../types/workout';

const mockBenchExercise: Exercise = {
  id: 'barbell_bench_press',
  dayId: 'day1',
  order: 2,
  nameFa: 'پرس تخت هالتر',
  nameEn: 'Barbell Bench Press',
  prescribedSets: 3,
  targetReps: 8,
  equipmentCategory: 'barbell',
  equipmentLabel: { fa: 'هالتر و نیمکت تخت', en: 'Barbell & Flat Bench' },
  exerciseType: 'compound',
  difficulty: 'intermediate',
  restCategory: 'heavy_compound',
  weightMode: 'total',
  weightIncrementKg: 2.5,
  motionPattern: 'barbell_bench',
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps', 'front_delts'],
  whatItImproves: { fa: '', en: '' },
  startingPosition: { fa: '', en: '' },
  stepByStep: [],
  breathing: { fa: '', en: '' },
  rangeOfMotion: { fa: '', en: '' },
  tempo: { eccentric: '2-3s', pause: '1s', concentric: '1s', explanation: { fa: '', en: '' } },
  postureAlignment: { fa: '', en: '' },
  bodyStabilization: { fa: '', en: '' },
  whereToFeel: { fa: '', en: '' },
  whatNotToFeel: { fa: '', en: '' },
  coachTips: [],
  mistakes: [],
  safetyConsiderations: { fa: '', en: '' },
  spotterGuidance: { fa: '', en: '' },
  easierVariations: [],
  harderVariations: [],
  warmupProtocol: { fa: '', en: '' },
  referenceSources: ['ExRx.net'],
};

const mockDbPressExercise: Exercise = {
  ...mockBenchExercise,
  id: 'dumbbell_bench_press',
  nameFa: 'پرس تخت دمبل',
  nameEn: 'Dumbbell Bench Press',
  weightMode: 'per_dumbbell',
  weightIncrementKg: 2,
};

const mockProfile: UserProfile = {
  name: 'Ali',
  experienceLevel: 'novice',
  injuriesOrLimitations: '',
  knownStrengthNotes: '',
  assessmentCompleted: true,
};

test('calculateCalibratedWeight recommends higher load when test set was easy with high RIR', () => {
  const result = calculateCalibratedWeight({
    exercise: mockBenchExercise,
    testWeightKg: 40,
    testReps: 8,
    reportedRir: 5,
    difficultyRating: 'easy',
    experienceLevel: 'intermediate',
  });
  assert.ok(result.recommendedStartWeightKg > 40, 'Should suggest slightly heavier weight');
  assert.ok(result.recommendedStartWeightKg <= 50, 'Should cap single-step jump conservatively (+25%)');
  assert.equal(result.recommendedStartWeightKg % 2.5, 0, 'Should round to barbell 2.5kg increment');
});

test('calculateCalibratedWeight reduces load when test set was near failure (RIR 0)', () => {
  const result = calculateCalibratedWeight({
    exercise: mockBenchExercise,
    testWeightKg: 60,
    testReps: 6,
    reportedRir: 0,
    difficultyRating: 'very_hard',
    experienceLevel: 'beginner',
  });
  assert.ok(result.recommendedStartWeightKg < 60, 'Should recommend lighter load to reach 3-4 RIR safely');
});

test('per_dumbbell volume math doubles single dumbbell load and excludes warm-up sets', () => {
  assert.equal(getEffectiveVolumeWeight(15, 'per_dumbbell'), 30);
  assert.equal(getEffectiveVolumeWeight(50, 'total'), 50);
  assert.equal(getEffectiveVolumeWeight(20, 'bodyweight_only'), 0);

  const session: WorkoutSession = {
    id: 's1',
    dayId: 'day1',
    dateISO: '2026-12-01',
    startedAt: '2026-12-01T10:00:00Z',
    completedAt: '2026-12-01T10:50:00Z',
    durationMinutes: 50,
    exercises: [
      {
        exerciseId: 'dumbbell_bench_press',
        sets: [
          { id: 'w1', setNumber: 1, isWarmup: true, weightKg: 8, reps: 12, rir: 5, completed: true },
          { id: 's1', setNumber: 1, isWarmup: false, weightKg: 15, reps: 8, rir: 2, completed: true },
          { id: 's2', setNumber: 2, isWarmup: false, weightKg: 15, reps: 8, rir: 2, completed: true },
        ],
      },
    ],
  };

  const vol = calculateSessionVolumeKg(session, { dumbbell_bench_press: mockDbPressExercise });
  // 2 working sets * (15 * 2 kg) * 8 reps = 480 kg (warmup excluded!)
  assert.equal(vol, 480);
});

test('evaluateProgression recommends gradual increase only when all prescribed sets hit target with solid RIR', () => {
  const session: WorkoutSession = {
    id: 's1',
    dayId: 'day1',
    dateISO: '2026-12-01',
    startedAt: '2026-12-01T10:00:00Z',
    completedAt: '2026-12-01T11:00:00Z',
    durationMinutes: 60,
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        sets: [
          { id: '1', setNumber: 1, isWarmup: false, weightKg: 50, reps: 8, rir: 2, completed: true },
          { id: '2', setNumber: 2, isWarmup: false, weightKg: 50, reps: 8, rir: 2, completed: true },
          { id: '3', setNumber: 3, isWarmup: false, weightKg: 50, reps: 8, rir: 2, completed: true },
        ],
      },
    ],
  };

  const rec = evaluateProgression(mockBenchExercise, [session]);
  assert.equal(rec.status, 'increase');
  assert.equal(rec.recommendedWeightKg, 52.5);
});

test('evaluateProgression holds weight when struggling on final set (8 / 8 / 6)', () => {
  const session: WorkoutSession = {
    id: 's1',
    dayId: 'day1',
    dateISO: '2026-12-01',
    startedAt: '2026-12-01T10:00:00Z',
    completedAt: '2026-12-01T11:00:00Z',
    durationMinutes: 60,
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        sets: [
          { id: '1', setNumber: 1, isWarmup: false, weightKg: 50, reps: 8, rir: 2, completed: true },
          { id: '2', setNumber: 2, isWarmup: false, weightKg: 50, reps: 8, rir: 1, completed: true },
          { id: '3', setNumber: 3, isWarmup: false, weightKg: 50, reps: 6, rir: 0, completed: true },
        ],
      },
    ],
  };

  const rec = evaluateProgression(mockBenchExercise, [session]);
  assert.equal(rec.status, 'maintain');
  assert.equal(rec.recommendedWeightKg, 50);
  assert.equal(rec.lastRepsSummary, '8 / 8 / 6');
});

test('evaluateProgression detects 2 consecutive declines and recommends recovery audit', () => {
  const makeSession = (id: string, date: string, repsArr: number[]): WorkoutSession => ({
    id,
    dayId: 'day1',
    dateISO: date,
    startedAt: `${date}T10:00:00Z`,
    completedAt: `${date}T11:00:00Z`,
    durationMinutes: 60,
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        sets: repsArr.map((reps, i) => ({
          id: `${id}-${i}`,
          setNumber: i + 1,
          isWarmup: false,
          weightKg: 50,
          reps,
          rir: 1,
          completed: true,
        })),
      },
    ],
  });

  const sessions = [
    makeSession('s1', '2026-11-15', [8, 8, 8]),
    makeSession('s2', '2026-11-22', [8, 7, 6]),
    makeSession('s3', '2026-11-29', [7, 6, 5]),
  ];

  const rec = evaluateProgression(mockBenchExercise, sessions);
  assert.equal(rec.status, 'deload_check');
});

test('calculateSessionMetrics detects real personal records and ignores warmup sets', () => {
  const prior: WorkoutSession = {
    id: 's1',
    dayId: 'day1',
    dateISO: '2026-11-28',
    startedAt: '2026-11-28T10:00:00Z',
    completedAt: '2026-11-28T11:00:00Z',
    durationMinutes: 60,
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        sets: [
          { id: '1', setNumber: 1, isWarmup: false, weightKg: 50, reps: 8, rir: 2, completed: true },
        ],
      },
    ],
  };

  const current: WorkoutSession = {
    id: 's2',
    dayId: 'day1',
    dateISO: '2026-12-05',
    startedAt: '2026-12-05T10:00:00Z',
    completedAt: '2026-12-05T11:00:00Z',
    durationMinutes: 55,
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        sets: [
          { id: 'w1', setNumber: 1, isWarmup: true, weightKg: 20, reps: 10, rir: 5, completed: true },
          { id: '2', setNumber: 1, isWarmup: false, weightKg: 52.5, reps: 8, rir: 2, completed: true },
        ],
      },
    ],
  };

  const summary = calculateSessionMetrics(current, [prior], { barbell_bench_press: mockBenchExercise }, 11);
  assert.equal(summary.workingSetsCompleted, 1);
  assert.equal(summary.warmupSetsCompleted, 1);
  assert.equal(summary.personalRecords.length, 1);
  assert.equal(summary.personalRecords[0].type, 'max_weight');
  assert.equal(summary.personalRecords[0].value, 52.5);
});

test('calculateWeeklyStats rotates next planned workout day flexibly', () => {
  const s1: WorkoutSession = {
    id: 's1',
    dayId: 'day1',
    dateISO: '2026-12-06',
    startedAt: '2026-12-06T10:00:00Z',
    completedAt: '2026-12-06T11:00:00Z',
    durationMinutes: 60,
    exercises: [],
  };
  const stats = calculateWeeklyStats([s1], new Date('2026-12-07T12:00:00Z'));
  assert.equal(stats.nextPlannedDay, 'day2');
  assert.equal(stats.weeklyCompletionRate, 33);
  assert.equal(stats.weekStreak, 1);

  const insights = generateSmartInsights([], [mockBenchExercise], {}, mockProfile);
  assert.ok(insights.length >= 1, 'Should return honest onboarding insights when history is empty');
});

test('assisted_counterweight progresses by REDUCING counterweight kg and returns 0 external volume', () => {
  const assistedPullup: Exercise = {
    ...mockBenchExercise,
    id: 'pull_ups',
    dayId: 'day2',
    nameFa: 'بارفیکس دستگاه کمکی',
    nameEn: 'Assisted Pull-Up Machine',
    prescribedSets: 3,
    targetReps: 8,
    weightMode: 'assisted_counterweight',
    weightIncrementKg: 5,
  };

  assert.equal(getEffectiveVolumeWeight(35, 'assisted_counterweight'), 0);

  const session: WorkoutSession = {
    id: 's-pull',
    dayId: 'day2',
    dateISO: '2026-12-06',
    startedAt: '2026-12-06T10:00:00Z',
    completedAt: '2026-12-06T11:00:00Z',
    durationMinutes: 60,
    exercises: [
      {
        exerciseId: 'pull_ups',
        sets: [
          { id: '1', setNumber: 1, isWarmup: false, weightKg: 35, reps: 8, rir: 2, completed: true },
          { id: '2', setNumber: 2, isWarmup: false, weightKg: 35, reps: 8, rir: 2, completed: true },
          { id: '3', setNumber: 3, isWarmup: false, weightKg: 35, reps: 8, rir: 2, completed: true },
        ],
      },
    ],
  };

  const rec = evaluateProgression(assistedPullup, [session]);
  assert.equal(rec.status, 'increase');
  assert.equal(rec.recommendedWeightKg, 30, 'Should reduce counterweight by 5 kg (35 -> 30)');
});

