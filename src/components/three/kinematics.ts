import { Pose3D, Vec3 } from './types';

export function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export function vecSub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vecAdd(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function vecScale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

export function vecDot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function vecCross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function vecLen(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}

export function vecNormalize(a: Vec3): Vec3 {
  const len = vecLen(a);
  if (len < 1e-6) return [0, 1, 0];
  return [a[0] / len, a[1] / len, a[2] / len];
}

export interface TwoBoneIKResult {
  mid: Vec3;
  end: Vec3;
}

/**
 * Exact analytical 2-bone Inverse Kinematics (IK) solver using Law of Cosines.
 * Guarantees anatomically accurate upper/lower limb lengths without stretching or knee/elbow inversion.
 */
export function solveTwoBoneIK(
  root: Vec3,
  target: Vec3,
  upperLen: number,
  lowerLen: number,
  poleHint: Vec3
): TwoBoneIKResult {
  const toTarget = vecSub(target, root);
  const rawDist = vecLen(toTarget);
  const maxReach = (upperLen + lowerLen) * 0.996;
  const minReach = Math.abs(upperLen - lowerLen) + 0.02;

  const dir: Vec3 = rawDist > 1e-5 ? vecScale(toTarget, 1 / rawDist) : [0, -1, 0];
  const d = Math.max(minReach, Math.min(maxReach, rawDist));

  // Law of cosines for angle at root joint
  const cosAngle = Math.max(
    -1,
    Math.min(1, (upperLen * upperLen + d * d - lowerLen * lowerLen) / (2 * upperLen * d))
  );
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

  // Project pole hint orthogonal to root->target axis
  const poleFromRoot = vecSub(poleHint, root);
  const projScalar = vecDot(poleFromRoot, dir);
  let bendDir = vecSub(poleFromRoot, vecScale(dir, projScalar));
  const bendLen = vecLen(bendDir);

  if (bendLen < 1e-4) {
    // Fallback perpendicular vector if pole is collinear with limb
    const fallbackUp: Vec3 = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    bendDir = vecNormalize(vecCross(dir, fallbackUp));
  } else {
    bendDir = vecScale(bendDir, 1 / bendLen);
  }

  const along = upperLen * cosAngle;
  const perp = upperLen * sinAngle;

  const mid: Vec3 = [
    root[0] + dir[0] * along + bendDir[0] * perp,
    root[1] + dir[1] * along + bendDir[1] * perp,
    root[2] + dir[2] * along + bendDir[2] * perp,
  ];

  const end: Vec3 = [
    root[0] + dir[0] * d,
    root[1] + dir[1] * d,
    root[2] + dir[2] * d,
  ];

  return { mid, end };
}

/**
 * Biomechanically realistic strength-training rep tempo curve:
 * - Brief start pause (0.00 - 0.08)
 * - Smooth active concentric phase (0.08 - 0.42)
 * - Crisp peak-contraction squeeze pause (0.42 - 0.56)
 * - Controlled slower eccentric lowering (0.56 - 0.94)
 * - Brief reset pause (0.94 - 1.00)
 * Returns value in [0, 1] where 0 = start, 1 = peak contraction.
 */
export function evaluateRepPhase(cycleNorm: number): number {
  const t = ((cycleNorm % 1) + 1) % 1;
  if (t < 0.08) return 0;
  if (t < 0.42) {
    const u = (t - 0.08) / 0.34;
    return 0.5 - 0.5 * Math.cos(Math.PI * u);
  }
  if (t < 0.56) return 1;
  if (t < 0.94) {
    const u = (t - 0.56) / 0.38;
    return 0.5 + 0.5 * Math.cos(Math.PI * u);
  }
  return 0;
}

/**
 * Interpolates two 3D poses smoothly at factor p in [0, 1].
 */
export function interpolatePose3D(start: Pose3D, peak: Pose3D, p: number): Pose3D {
  return {
    pelvis: lerpVec3(start.pelvis, peak.pelvis, p),
    chest: lerpVec3(start.chest, peak.chest, p),
    head: lerpVec3(start.head, peak.head, p),
    facingDir: vecNormalize(lerpVec3(start.facingDir, peak.facingDir, p)),
    shoulderSpread: lerpNum(start.shoulderSpread ?? 0.21, peak.shoulderSpread ?? 0.21, p),
    hipSpread: lerpNum(start.hipSpread ?? 0.11, peak.hipSpread ?? 0.11, p),
    leftHand: lerpVec3(start.leftHand, peak.leftHand, p),
    rightHand: lerpVec3(start.rightHand, peak.rightHand, p),
    leftFoot: lerpVec3(start.leftFoot, peak.leftFoot, p),
    rightFoot: lerpVec3(start.rightFoot, peak.rightFoot, p),
    leftElbowPole: lerpVec3(start.leftElbowPole, peak.leftElbowPole, p),
    rightElbowPole: lerpVec3(start.rightElbowPole, peak.rightElbowPole, p),
    leftKneePole: lerpVec3(start.leftKneePole, peak.leftKneePole, p),
    rightKneePole: lerpVec3(start.rightKneePole, peak.rightKneePole, p),
    shoulderLift: lerpNum(start.shoulderLift ?? 0, peak.shoulderLift ?? 0, p),
    gripStyle: start.gripStyle ?? peak.gripStyle,
    dumbbellTwistRad: lerpNum(start.dumbbellTwistRad ?? 0, peak.dumbbellTwistRad ?? 0, p),
  };
}
