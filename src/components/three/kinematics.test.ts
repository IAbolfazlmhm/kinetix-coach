import test from 'node:test';
import assert from 'node:assert/strict';
import {
  solveTwoBoneIK,
  evaluateRepPhase,
  interpolatePose3D,
  vecLen,
  vecSub,
} from './kinematics';
import { EXERCISE_3D_CONFIGS, evaluateExercisePose } from './exerciseAnimations';
import { ALL_EXERCISES } from '../../data/workoutPlan';

test('solveTwoBoneIK preserves exact upper and lower segment lengths within reachable space', () => {
  const root: [number, number, number] = [0.2, 1.35, 0];
  const target: [number, number, number] = [0.22, 1.15, 0.35];
  const upperLen = 0.31;
  const lowerLen = 0.28;
  const poleHint: [number, number, number] = [0.35, 0.8, -0.3];

  const { mid, end } = solveTwoBoneIK(root, target, upperLen, lowerLen, poleHint);

  const actualUpper = vecLen(vecSub(mid, root));
  const actualLower = vecLen(vecSub(end, mid));
  const endErr = vecLen(vecSub(end, target));

  assert.ok(Math.abs(actualUpper - upperLen) < 1e-4, `Upper segment mismatch: ${actualUpper}`);
  assert.ok(Math.abs(actualLower - lowerLen) < 1e-4, `Lower segment mismatch: ${actualLower}`);
  assert.ok(endErr < 1e-4, `Reachable target error too large: ${endErr}`);
  // Pole hint points downward/backward (-Y, -Z) so elbow should bend downward below root-target midpoint
  const midLinearY = (root[1] + target[1]) / 2;
  assert.ok(mid[1] < midLinearY, 'Elbow should bend toward downward pole hint');
});

test('solveTwoBoneIK clamps unreachable targets gracefully without NaN', () => {
  const root: [number, number, number] = [0, 1, 0];
  const farTarget: [number, number, number] = [0, 1, 5.0];
  const upperLen = 0.42;
  const lowerLen = 0.40;
  const poleHint: [number, number, number] = [0, 1.5, 0.5];

  const { mid, end } = solveTwoBoneIK(root, farTarget, upperLen, lowerLen, poleHint);
  for (const v of [...mid, ...end]) {
    assert.ok(Number.isFinite(v), 'IK output must be finite');
  }
  const reachDist = vecLen(vecSub(end, root));
  assert.ok(reachDist <= upperLen + lowerLen + 1e-4, 'Clamped reach must not exceed bone lengths');
});

test('evaluateRepPhase follows concentric -> peak squeeze -> controlled eccentric profile', () => {
  assert.equal(evaluateRepPhase(0.02), 0, 'Start pause should stay at 0');
  const midRise = evaluateRepPhase(0.25);
  assert.ok(midRise > 0.3 && midRise < 0.7, `Mid-concentric should be near 0.5, got ${midRise}`);
  assert.equal(evaluateRepPhase(0.50), 1, 'Peak contraction hold should stay at 1');
  const midLower = evaluateRepPhase(0.75);
  assert.ok(midLower > 0.3 && midLower < 0.7, `Mid-eccentric should be near 0.5, got ${midLower}`);
  assert.equal(evaluateRepPhase(0.97), 0, 'Reset pause should return to 0');
});

test('all 62 workout exercises map to a valid 3D animation config with finite evaluated poses', () => {
  assert.equal(ALL_EXERCISES.length, 62, 'Exercise catalog should contain all 62 movements');
  for (const ex of ALL_EXERCISES) {
    const cfg = EXERCISE_3D_CONFIGS[ex.motionPattern];
    assert.ok(cfg, `Missing 3D animation config for motionPattern: ${ex.motionPattern}`);
    assert.ok(cfg.cycleSeconds > 0, `Invalid cycleSeconds for ${ex.motionPattern}`);
    assert.ok(cfg.cameraDistance > 0, `Invalid cameraDistance for ${ex.motionPattern}`);

    for (const norm of [0, 0.25, 0.5, 0.75]) {
      const evaluated = evaluateExercisePose(cfg, norm);
      assert.ok(evaluated.progress >= 0 && evaluated.progress <= 1);
      const interpolated = interpolatePose3D(cfg.start, cfg.peak, evaluated.progress);
      for (const coord of [
        ...evaluated.pose.pelvis,
        ...evaluated.pose.chest,
        ...evaluated.pose.head,
        ...evaluated.pose.leftHand,
        ...evaluated.pose.rightHand,
        ...evaluated.pose.leftFoot,
        ...evaluated.pose.rightFoot,
        ...interpolated.facingDir,
      ]) {
        assert.ok(Number.isFinite(coord), `Non-finite 3D coordinate in ${ex.motionPattern}`);
      }
    }
  }
});

test('all 7 guided warm-up mobility patterns evaluate finite 3D poses smoothly', () => {
  const warmupPatterns = [
    'warmup_cardio',
    'warmup_arm_circles',
    'warmup_scap_wrist',
    'warmup_overhead_lat',
    'warmup_torso_twist',
    'warmup_leg_swings',
    'warmup_cat_cow',
  ] as const;

  for (const pattern of warmupPatterns) {
    const cfg = EXERCISE_3D_CONFIGS[pattern];
    assert.ok(cfg, `Missing warm-up 3D config for ${pattern}`);
    assert.ok(cfg.cycleSeconds > 0, `Invalid cycleSeconds for ${pattern}`);

    for (const norm of [0, 0.15, 0.35, 0.5, 0.75, 0.95]) {
      const evaluated = evaluateExercisePose(cfg, norm);
      for (const coord of [
        ...evaluated.pose.pelvis,
        ...evaluated.pose.chest,
        ...evaluated.pose.head,
        ...evaluated.pose.leftHand,
        ...evaluated.pose.rightHand,
        ...evaluated.pose.leftFoot,
        ...evaluated.pose.rightFoot,
      ]) {
        assert.ok(Number.isFinite(coord), `Non-finite coordinate in warm-up ${pattern}`);
      }
    }
  }
});

test('arnold_press interpolates wrist rotation (dumbbellTwistRad) smoothly and loweringFirst flips squat phase', () => {
  const arnold = EXERCISE_3D_CONFIGS.arnold_press;
  assert.ok(arnold.start.dumbbellTwistRad !== undefined && arnold.peak.dumbbellTwistRad !== undefined);
  const midArnold = interpolatePose3D(arnold.start, arnold.peak, 0.5);
  assert.ok(
    midArnold.dumbbellTwistRad !== undefined &&
      midArnold.dumbbellTwistRad > 0 &&
      midArnold.dumbbellTwistRad < Math.PI,
    `Expected mid-rotation wrist twist, got ${midArnold.dumbbellTwistRad}`
  );

  const squat = EXERCISE_3D_CONFIGS.barbell_squat;
  assert.equal(squat.loweringFirst, true);
  assert.equal(evaluateExercisePose(squat, 0.25).phaseLabel, 'eccentric');
  assert.equal(evaluateExercisePose(squat, 0.75).phaseLabel, 'concentric');
});

test('new chest & triceps pack enforces eccentric-first push-up phase and neutral incline dumbbell grip', () => {
  const diamondPushUp = EXERCISE_3D_CONFIGS.close_grip_push_up;
  assert.equal(diamondPushUp.loweringFirst, true);
  assert.equal(evaluateExercisePose(diamondPushUp, 0.25).phaseLabel, 'eccentric');
  assert.equal(evaluateExercisePose(diamondPushUp, 0.75).phaseLabel, 'concentric');

  const neutralIncline = EXERCISE_3D_CONFIGS.incline_neutral_db_press;
  assert.equal(neutralIncline.start.gripStyle, 'dumbbell_hammer');
  assert.equal(neutralIncline.peak.gripStyle, 'dumbbell_hammer');

  for (const id of [
    'incline_machine_chest_press',
    'incline_neutral_db_press',
    'high_cable_crossover',
    'overhead_cable_triceps_ext',
    'close_grip_bench_press',
    'close_grip_push_up',
  ] as const) {
    assert.ok(EXERCISE_3D_CONFIGS[id], `Missing config for ${id}`);
  }

  // Verify straight-body diamond push-up leg span (~0.84m) & upward knee pole (never dipping through mat)
  const startLegDist = vecLen(vecSub(diamondPushUp.start.leftFoot, diamondPushUp.start.pelvis));
  const peakLegDist = vecLen(vecSub(diamondPushUp.peak.leftFoot, diamondPushUp.peak.pelvis));
  assert.ok(startLegDist >= 0.8 && startLegDist <= 0.87, `Unexpected start leg span: ${startLegDist}`);
  assert.ok(peakLegDist >= 0.8 && peakLegDist <= 0.87, `Unexpected peak leg span: ${peakLegDist}`);
  assert.ok(diamondPushUp.start.leftKneePole[1] > diamondPushUp.start.pelvis[1]);
  assert.ok(diamondPushUp.peak.leftKneePole[1] > diamondPushUp.peak.pelvis[1]);

  // Verify high-pulley overhead cable rope line clears athlete head top throughout extension
  const oh = EXERCISE_3D_CONFIGS.overhead_cable_triceps_ext;
  const pulleyX = -0.74;
  const pulleyY = 1.88;
  for (const norm of [0, 0.25, 0.5, 0.75]) {
    const { pose } = evaluateExercisePose(oh, norm);
    const knotX = (pose.leftHand[0] + pose.rightHand[0]) * 0.5 - 0.12;
    const knotY = (pose.leftHand[1] + pose.rightHand[1]) * 0.5 + 0.02;
    const tHead = (pose.head[0] - pulleyX) / (knotX - pulleyX);
    if (tHead > 0 && tHead < 1) {
      const cableYAtHead = pulleyY + (knotY - pulleyY) * tHead;
      assert.ok(
        cableYAtHead > pose.head[1] + 0.12,
        `Cable clips head at norm=${norm}: cableY=${cableYAtHead.toFixed(3)}, headY=${pose.head[1]}`
      );
    }
  }
});

test('reported 3D bugs stay fixed: smith squat reach, leg ext & calf knee gap, incline press reach, and half+full curl cycle', () => {
  const smith = EXERCISE_3D_CONFIGS.smith_machine_squat;
  for (const norm of [0, 0.25, 0.5, 0.75]) {
    const { pose } = evaluateExercisePose(smith, norm);
    const lHip: [number, number, number] = [pose.pelvis[0], pose.pelvis[1], pose.pelvis[2] - 0.105];
    const legDist = vecLen(vecSub(pose.leftFoot, lHip));
    assert.ok(legDist <= 0.84, `Smith squat leg snaps past 0.84m at norm=${norm}: ${legDist}`);
  }

  for (const id of ['leg_extension', 'seated_calf_raise'] as const) {
    const cfg = EXERCISE_3D_CONFIGS[id];
    for (const norm of [0, 0.25, 0.5, 0.75]) {
      const { pose } = evaluateExercisePose(cfg, norm);
      const hipSpread = pose.hipSpread ?? 0.105;
      // When facing +Z, humanRig places leftHip at +X and rightHip at -X
      const lHip: [number, number, number] = [pose.pelvis[0] + hipSpread, pose.pelvis[1], pose.pelvis[2]];
      const rHip: [number, number, number] = [pose.pelvis[0] - hipSpread, pose.pelvis[1], pose.pelvis[2]];
      const lK = solveTwoBoneIK(lHip, pose.leftFoot, 0.43, 0.41, pose.leftKneePole).mid;
      const rK = solveTwoBoneIK(rHip, pose.rightFoot, 0.43, 0.41, pose.rightKneePole).mid;
      const gap = vecLen(vecSub(lK, rK));
      assert.ok(gap >= 0.22, `${id} knees too close at norm=${norm}: gap=${gap}`);
    }
  }

  const halfFull = EXERCISE_3D_CONFIGS.barbell_curl_half_full;
  const halfPeak = evaluateExercisePose(halfFull, 0.22).progress;
  const fullPeak = evaluateExercisePose(halfFull, 0.72).progress;
  assert.ok(halfPeak > 0.35 && halfPeak < 0.55, `Expected half-rep peak near 0.48, got ${halfPeak}`);
  assert.ok(fullPeak > 0.9, `Expected full-rep peak near 1.0, got ${fullPeak}`);

  // Confirm incline machine chest press stays comfortably inside arm reach (<= 0.58m)
  const incM = EXERCISE_3D_CONFIGS.incline_machine_chest_press;
  for (const norm of [0, 0.5]) {
    const { pose } = evaluateExercisePose(incM, norm);
    const sh: [number, number, number] = [pose.chest[0], pose.chest[1] + 0.02, -0.21];
    const armDist = vecLen(vecSub(pose.leftHand, sh));
    assert.ok(armDist <= 0.58, `Incline machine press arm exceeds 0.58m at norm=${norm}: ${armDist}`);
  }
});
