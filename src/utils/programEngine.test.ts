import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeProgramBalance,
  fromDisplayWeight,
  generateDynamicWarmup,
  getSwapCandidates,
  resolveDayExercises,
  toDisplayWeight,
} from './programEngine';
import { calculateWeeklyStats } from './coachingEngine';
import { ALL_EXERCISES, EXERCISES_BY_ID } from '../data/workoutPlan';
import { cloneTemplateAsProgram, PROGRAM_TEMPLATES } from '../data/programTemplates';
import { createInitialAppState, exportAppStateJSON, importAppStateJSON } from './storage';
import { fmtNum, fmtPercent, toFaDigits } from '../data/i18n';
import { formatVolumeValue, formatWeightValue } from './programEngine';
import { WorkoutProgram } from '../types/workout';

test('all starter templates reference valid exercises and clone cleanly with unique IDs', () => {
  assert.ok(PROGRAM_TEMPLATES.length >= 5, 'Should include at least 5 starter templates');
  for (const tpl of PROGRAM_TEMPLATES) {
    assert.ok(tpl.days.length >= 1, `Template ${tpl.id} must have days`);
    for (const day of tpl.days) {
      for (const entry of day.exercises) {
        assert.ok(
          EXERCISES_BY_ID[entry.exerciseId],
          `Template ${tpl.id} references missing exercise: ${entry.exerciseId}`
        );
      }
    }
    const cloned = cloneTemplateAsProgram(tpl);
    assert.notEqual(cloned.id, tpl.id);
    assert.equal(cloned.isTemplate, false);
  }
});

test('resolveDayExercises hydrates custom sets, reps, rest overrides, and order', () => {
  const day = {
    id: 'custom-a',
    name: { fa: 'تست', en: 'Test' },
    exercises: [
      { exerciseId: 'barbell_back_squat', prescribedSets: 4, targetReps: 6, restSecondsOverride: 180 },
      { exerciseId: 'cable_face_pull', prescribedSets: 2, targetReps: 15 },
    ],
  };
  const resolved = resolveDayExercises(day, EXERCISES_BY_ID);
  assert.equal(resolved.length, 2);
  assert.equal(resolved[0].prescribedSets, 4);
  assert.equal(resolved[0].targetReps, 6);
  assert.equal(resolved[0].restSecondsOverride, 180);
  assert.equal(resolved[0].order, 1);
  assert.equal(resolved[1].order, 2);
  assert.equal(resolved[1].dayId, 'custom-a');
});

test('analyzeProgramBalance detects push-heavy imbalance and scores balanced plans higher', () => {
  const pushOnly: WorkoutProgram = {
    id: 'push-only',
    name: { fa: 'فقط پرس', en: 'Push Only' },
    description: { fa: '', en: '' },
    daysPerWeekGoal: 3,
    category: 'custom',
    difficulty: 'intermediate',
    updatedAt: '',
    days: [
      {
        id: 'p1',
        name: { fa: 'پرس', en: 'Push' },
        exercises: [
          { exerciseId: 'barbell_bench_press', prescribedSets: 5, targetReps: 8 },
          { exerciseId: 'dumbbell_bench_press', prescribedSets: 5, targetReps: 10 },
          { exerciseId: 'machine_chest_press', prescribedSets: 4, targetReps: 10 },
        ],
      },
    ],
  };
  const badAnalysis = analyzeProgramBalance(pushOnly, EXERCISES_BY_ID);
  assert.ok(badAnalysis.insights.some((i) => i.id === 'missing-pull' || i.id.startsWith('overload-')));

  const ppl = PROGRAM_TEMPLATES.find((t) => t.id === 'tpl-ppl-3')!;
  const pplAnalysis = analyzeProgramBalance(ppl, EXERCISES_BY_ID);
  assert.ok(pplAnalysis.balanceScore > badAnalysis.balanceScore, 'Balanced PPL should outscore push-only');
  assert.ok(pplAnalysis.pushSets > 0 && pplAnalysis.pullSets > 0 && pplAnalysis.lowerSets > 0);
});

test('generateDynamicWarmup adapts to commute preference and target muscles', () => {
  const legDay = PROGRAM_TEMPLATES[0].days[2]; // Legs & Core
  const wWalk = generateDynamicWarmup(legDay, EXERCISES_BY_ID, true);
  const wNoWalk = generateDynamicWarmup(legDay, EXERCISES_BY_ID, false);
  assert.equal(wWalk[0].id, 'gen-walk');
  assert.equal(wNoWalk[0].id, 'gen-cardio');
  assert.ok(wWalk.some((i) => i.id === 'mob-hips'));
  assert.ok(wWalk.some((i) => i.id.startsWith('spec-')));
});

test('getSwapCandidates returns relevant same-muscle alternatives excluding current lift', () => {
  const bench = EXERCISES_BY_ID.barbell_bench_press;
  const alts = getSwapCandidates(bench, ALL_EXERCISES);
  assert.ok(alts.length > 0);
  assert.ok(!alts.some((a) => a.id === bench.id));
  assert.ok(alts.some((a) => a.primaryMuscles.includes('chest')));
});

test('weight unit conversion kg <-> lb preserves canonical value cleanly', () => {
  const lb = toDisplayWeight(100, 'lb');
  assert.ok(lb >= 220 && lb <= 221);
  const backKg = fromDisplayWeight(lb, 'lb');
  assert.ok(Math.abs(backKg - 100) <= 0.5);
  assert.equal(toDisplayWeight(42.5, 'kg'), 42.5);
});

test('calculateWeeklyStats supports custom 4-day program rotation and Monday week start', () => {
  const ref = new Date('2026-12-23T12:00:00Z'); // Wednesday
  const sessions = [
    {
      id: 's1',
      dayId: 'ul-upper-a',
      dateISO: '2026-12-21',
      startedAt: '2026-12-21T10:00:00Z',
      completedAt: '2026-12-21T11:00:00Z',
      durationMinutes: 60,
      exercises: [],
    },
  ];
  const stats = calculateWeeklyStats(sessions, ref, {
    orderedDayIds: ['ul-upper-a', 'ul-lower-a', 'ul-upper-b', 'ul-lower-b'],
    daysPerWeekGoal: 4,
    weekStartDay: 'monday',
  });
  assert.equal(stats.nextPlannedDay, 'ul-lower-a');
  assert.equal(stats.weeklyCompletionRate, 25);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.daysPerWeekGoal, 4);
});

test('storage export/import roundtrips cleanly and rejects corrupt JSON', () => {
  const st = createInitialAppState('en');
  st.weightUnit = 'lb';
  const json = exportAppStateJSON(st);
  const restored = importAppStateJSON(json);
  assert.ok(restored);
  assert.equal(restored.weightUnit, 'lb');
  assert.equal(restored.onboardingCompleted, true);
  assert.equal(importAppStateJSON('not-json'), null);
});

test('Persian digit formatting standardizes UI numerals, percentages, weights, and volumes cleanly', () => {
  assert.equal(toFaDigits('0/3 · 100'), '۰/۳ · ۱۰۰');
  assert.equal(fmtNum(45, 'fa'), '۴۵');
  assert.equal(fmtNum(45, 'en'), '45');
  assert.equal(fmtPercent(80, 'fa'), '۸۰٪');
  assert.equal(fmtPercent(80, 'en'), '80%');
  assert.equal(formatWeightValue(62.5, 'kg', 'fa'), '۶۲.۵ کیلو');
  assert.equal(formatVolumeValue(1250, 'kg', 'fa'), '۱٬۲۵۰ کیلو');
});
