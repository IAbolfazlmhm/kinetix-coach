import * as THREE from 'three';
import { MuscleId } from '../../types/workout';
import { solveTwoBoneIK, vecAdd, vecCross, vecNormalize, vecScale, vecSub } from './kinematics';
import { StudioMaterials } from './materials';
import { Pose3D, Vec3 } from './types';

// Anthropometric segment lengths for a ~1.78m athletic build (meters)
export const LIMB_UPPER_ARM = 0.31;
export const LIMB_FOREARM = 0.27;
export const LIMB_THIGH = 0.43;
export const LIMB_SHIN = 0.41;

// Pre-allocated scratch objects (zero GC in render loop!)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vRight = new THREE.Vector3();
const _vFwd = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();

interface LimbSegmentMesh {
  group: THREE.Group;
  primaryFront?: THREE.Mesh;
  primaryBack?: THREE.Mesh;
}

export interface HumanRig3D {
  root: THREE.Group;
  leftHandPos: THREE.Vector3;
  rightHandPos: THREE.Vector3;
  leftElbowPos: THREE.Vector3;
  rightElbowPos: THREE.Vector3;
  leftKneePos: THREE.Vector3;
  rightKneePos: THREE.Vector3;
  leftFootPos: THREE.Vector3;
  rightFootPos: THREE.Vector3;
  updatePose: (pose: Pose3D, contraction: number) => void;
  setActiveMuscles: (primary: MuscleId[], secondary: MuscleId[]) => void;
  dispose: () => void;
}

function makeCapsuleMesh(
  radius: number,
  length: number,
  mat: THREE.Material,
  radialSegs = 12
): THREE.Mesh {
  const geo = new THREE.CapsuleGeometry(radius, Math.max(0.01, length), 6, radialSegs);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function orientBetween(
  obj: THREE.Object3D,
  a: Vec3,
  b: Vec3,
  refForward?: Vec3
): void {
  _vA.set(a[0], a[1], a[2]);
  _vB.set(b[0], b[1], b[2]);
  obj.position.lerpVectors(_vA, _vB, 0.5);
  _vDir.subVectors(_vB, _vA);
  const len = _vDir.length();
  if (len < 1e-5) return;
  _vDir.divideScalar(len);

  if (refForward) {
    _vFwd.set(refForward[0], refForward[1], refForward[2]).normalize();
    _vRight.crossVectors(_vDir, _vFwd);
    if (_vRight.lengthSq() < 1e-4) {
      _vRight.set(1, 0, 0);
    } else {
      _vRight.normalize();
    }
    _vFwd.crossVectors(_vRight, _vDir).normalize();
    _mat4.makeBasis(_vRight, _vDir, _vFwd);
    obj.quaternion.setFromRotationMatrix(_mat4);
  } else {
    _quat.setFromUnitVectors(_vUp, _vDir);
    obj.quaternion.copy(_quat);
  }
}

/**
 * Builds an articulated, sculpted multi-part 3D athletic mannequin with distinct
 * anatomical muscle plates that illuminate dynamically for primary & secondary muscles.
 */
export function createHumanRig3D(materials: StudioMaterials): HumanRig3D {
  const root = new THREE.Group();
  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const muscleMeshes = new Map<MuscleId, THREE.Mesh[]>();

  const registerMuscle = (id: MuscleId, mesh: THREE.Mesh) => {
    const arr = muscleMeshes.get(id) ?? [];
    arr.push(mesh);
    muscleMeshes.set(id, arr);
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };

  // ================= 1. PELVIS & SHORTS =================
  const pelvisGroup = new THREE.Group();
  const pelvisGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.14, 0.18));
  const pelvisCore = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.11, 0.11, 6, 14)),
    materials.athleteShorts
  );
  pelvisCore.rotation.z = Math.PI / 2;
  pelvisCore.scale.set(1, 1, 0.78);
  pelvisCore.castShadow = true;
  pelvisGroup.add(pelvisCore);
  pelvisGeo.dispose();

  // Sculpted Glutes (L & R rear)
  const gluteGeo = trackGeo(new THREE.SphereGeometry(0.088, 12, 10));
  [-0.075, 0.075].forEach((xOff) => {
    const gMesh = new THREE.Mesh(gluteGeo, materials.athleteShorts);
    gMesh.position.set(xOff, -0.02, -0.068);
    gMesh.scale.set(1.0, 1.05, 0.82);
    gMesh.castShadow = true;
    pelvisGroup.add(gMesh);
    registerMuscle('glutes', gMesh);
  });

  // Hip Flexor front pads
  const hipFlexGeo = trackGeo(new THREE.SphereGeometry(0.055, 10, 8));
  [-0.085, 0.085].forEach((xOff) => {
    const hf = new THREE.Mesh(hipFlexGeo, materials.athleteShorts);
    hf.position.set(xOff, -0.01, 0.068);
    hf.scale.set(0.9, 0.8, 0.55);
    pelvisGroup.add(hf);
    registerMuscle('hip_flexors', hf);
  });
  root.add(pelvisGroup);

  // ================= 2. SCULPTED TORSO (CHEST, ABS, LATS, TRAPS, LOWER BACK) =================
  const torsoGroup = new THREE.Group();

  // Tapered athletic ribcage & waist
  const ribGeo = trackGeo(new THREE.CylinderGeometry(0.175, 0.125, 0.42, 16));
  const ribMesh = new THREE.Mesh(ribGeo, materials.athleteBody);
  ribMesh.scale.set(1.06, 1, 0.68);
  ribMesh.castShadow = true;
  ribMesh.receiveShadow = true;
  torsoGroup.add(ribMesh);

  // Pectoralis Major (Left & Right flat, broad athletic pectoral plates)
  const pecGeo = trackGeo(new THREE.CapsuleGeometry(0.044, 0.065, 6, 12));
  [-0.082, 0.082].forEach((xOff) => {
    const pec = new THREE.Mesh(pecGeo, materials.athleteBody);
    pec.position.set(xOff, 0.115, 0.102);
    pec.rotation.set(-0.08, xOff > 0 ? 0.2 : -0.2, Math.PI / 2);
    pec.scale.set(1.22, 1.0, 0.34);
    pec.castShadow = true;
    torsoGroup.add(pec);
    registerMuscle('chest', pec);

    // Upper clavicular chest band
    const uPec = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.026, 0.075, 5, 10)), materials.athleteBody);
    uPec.position.set(xOff * 0.92, 0.172, 0.092);
    uPec.rotation.set(-0.18, xOff > 0 ? 0.16 : -0.16, Math.PI / 2);
    uPec.scale.set(0.95, 1.0, 0.34);
    torsoGroup.add(uPec);
    registerMuscle('upper_chest', uPec);
  });

  // Rectus Abdominis (Sculpted Abs segments)
  const abGeo = trackGeo(new THREE.CapsuleGeometry(0.04, 0.135, 5, 10));
  [-0.044, 0.044].forEach((xOff) => {
    const ab = new THREE.Mesh(abGeo, materials.athleteBody);
    ab.position.set(xOff, -0.072, 0.086);
    ab.scale.set(0.96, 1.0, 0.36);
    torsoGroup.add(ab);
    registerMuscle('abs', ab);
  });

  // Latissimus Dorsi (L & R flared back wings)
  const latGeo = trackGeo(new THREE.SphereGeometry(0.095, 12, 10));
  [-0.125, 0.125].forEach((xOff) => {
    const lat = new THREE.Mesh(latGeo, materials.athleteBody);
    lat.position.set(xOff, 0.05, -0.065);
    lat.scale.set(0.75, 1.45, 0.58);
    lat.rotation.z = xOff > 0 ? -0.18 : 0.18;
    lat.castShadow = true;
    torsoGroup.add(lat);
    registerMuscle('lats', lat);
  });

  // Mid-Back / Rhomboids
  const midBackGeo = trackGeo(new THREE.SphereGeometry(0.085, 12, 10));
  const midBack = new THREE.Mesh(midBackGeo, materials.athleteBody);
  midBack.position.set(0, 0.1, -0.095);
  midBack.scale.set(1.3, 1.05, 0.46);
  torsoGroup.add(midBack);
  registerMuscle('mid_back', midBack);

  // Lower Back / Erectors
  const lowBackGeo = trackGeo(new THREE.CapsuleGeometry(0.042, 0.13, 5, 10));
  [-0.048, 0.048].forEach((xOff) => {
    const lb = new THREE.Mesh(lowBackGeo, materials.athleteBody);
    lb.position.set(xOff, -0.09, -0.082);
    lb.scale.set(1, 1, 0.55);
    torsoGroup.add(lb);
    registerMuscle('lower_back', lb);
  });

  // Trapezius hood
  const trapGeo = trackGeo(new THREE.SphereGeometry(0.08, 12, 10));
  [-0.075, 0.075].forEach((xOff) => {
    const trap = new THREE.Mesh(trapGeo, materials.athleteBody);
    trap.position.set(xOff, 0.215, -0.025);
    trap.scale.set(1.15, 0.65, 0.78);
    trap.rotation.z = xOff > 0 ? -0.35 : 0.35;
    torsoGroup.add(trap);
    registerMuscle('traps', trap);
  });
  root.add(torsoGroup);

  // ================= 3. NECK & SCULPTED HEAD =================
  const neckMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.056, 0.068, 0.135, 12)),
    materials.athleteHead
  );
  neckMesh.castShadow = true;
  root.add(neckMesh);

  const headGroup = new THREE.Group();
  const cranium = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.102, 16, 14)),
    materials.athleteHead
  );
  cranium.scale.set(0.92, 1.08, 1.02);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Subtle athletic jaw & contoured brow ridge so gaze direction is unmistakable
  const jaw = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.054, 0.042, 5, 10)),
    materials.athleteHead
  );
  jaw.position.set(0, -0.054, 0.032);
  jaw.scale.set(1.02, 0.9, 0.95);
  headGroup.add(jaw);

  const visor = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.012, 0.09, 4, 8)),
    materials.athleteShorts
  );
  visor.rotation.z = Math.PI / 2;
  visor.position.set(0, 0.018, 0.094);
  headGroup.add(visor);
  root.add(headGroup);

  // ================= 4. DELTOID CAPS & ARTICULATED ARMS (L & R) =================
  const buildDeltoid = (): THREE.Group => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.066, 12, 10)), materials.athleteBody);
    core.castShadow = true;
    g.add(core);

    const frontD = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 10, 8)), materials.athleteBody);
    frontD.position.set(0, -0.01, 0.045);
    g.add(frontD);
    registerMuscle('front_delts', frontD);

    const sideD = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 8)), materials.athleteBody);
    sideD.position.set(0, 0.01, 0);
    sideD.scale.set(1.22, 1.0, 0.9);
    g.add(sideD);
    registerMuscle('side_delts', sideD);

    const rearD = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 10, 8)), materials.athleteBody);
    rearD.position.set(0, -0.008, -0.044);
    g.add(rearD);
    registerMuscle('rear_delts', rearD);

    return g;
  };

  const buildUpperArm = (): LimbSegmentMesh => {
    const g = new THREE.Group();
    const core = makeCapsuleMesh(0.046, LIMB_UPPER_ARM - 0.09, materials.athleteBody, 12);
    geometriesToDispose.push(core.geometry);
    g.add(core);

    // Sculpted Biceps (front +Z)
    const bi = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 10, 8)), materials.athleteBody);
    bi.position.set(0, 0.01, 0.028);
    bi.scale.set(0.92, 1.85, 0.78);
    bi.castShadow = true;
    g.add(bi);
    registerMuscle('biceps', bi);
    registerMuscle('brachialis', bi);

    // Sculpted Triceps (rear -Z)
    const tri = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.043, 10, 8)), materials.athleteBody);
    tri.position.set(0, 0.02, -0.028);
    tri.scale.set(0.95, 1.9, 0.8);
    tri.castShadow = true;
    g.add(tri);
    registerMuscle('triceps', tri);

    return { group: g, primaryFront: bi, primaryBack: tri };
  };

  const buildForearm = (): THREE.Group => {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.044, LIMB_FOREARM, 12)),
      materials.athleteBody
    );
    cyl.castShadow = true;
    g.add(cyl);
    registerMuscle('forearms', cyl);
    return g;
  };

  const buildHand = (): THREE.Group => {
    const g = new THREE.Group();
    const fist = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.04, 10, 8)),
      materials.athleteJoint
    );
    fist.scale.set(0.95, 1.05, 1.15);
    fist.castShadow = true;
    g.add(fist);
    return g;
  };

  const leftDelt = buildDeltoid();
  const rightDelt = buildDeltoid();
  const leftUpperArm = buildUpperArm();
  const rightUpperArm = buildUpperArm();
  const leftElbowJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 10, 8)), materials.athleteJoint);
  const rightElbowJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 10, 8)), materials.athleteJoint);
  const leftForearm = buildForearm();
  const rightForearm = buildForearm();
  const leftHand = buildHand();
  const rightHand = buildHand();

  root.add(
    leftDelt,
    rightDelt,
    leftUpperArm.group,
    rightUpperArm.group,
    leftElbowJoint,
    rightElbowJoint,
    leftForearm,
    rightForearm,
    leftHand,
    rightHand
  );

  // ================= 5. ARTICULATED LEGS & ATHLETIC SHOES (L & R) =================
  const buildThigh = (): THREE.Group => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.064, 0.088, LIMB_THIGH, 14)),
      materials.athleteShorts
    );
    core.castShadow = true;
    g.add(core);

    // Sculpted Quadriceps (anterior +Z)
    const quad = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 12, 10)), materials.athleteBody);
    quad.position.set(0, -0.01, 0.042);
    quad.scale.set(0.98, 2.35, 0.72);
    quad.castShadow = true;
    g.add(quad);
    registerMuscle('quads', quad);

    // Sculpted Hamstrings (posterior -Z)
    const ham = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.058, 12, 10)), materials.athleteBody);
    ham.position.set(0, 0.01, -0.042);
    ham.scale.set(0.92, 2.3, 0.7);
    ham.castShadow = true;
    g.add(ham);
    registerMuscle('hamstrings', ham);

    return g;
  };

  const buildShin = (): THREE.Group => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.036, 0.052, LIMB_SHIN, 12)),
      materials.athleteBody
    );
    core.castShadow = true;
    g.add(core);

    // Sculpted Gastrocnemius Calf belly (rear -Z, upper half)
    const calf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 8)), materials.athleteBody);
    calf.position.set(0, -0.06, -0.028);
    calf.scale.set(0.95, 1.9, 0.85);
    calf.castShadow = true;
    g.add(calf);
    registerMuscle('calves', calf);

    return g;
  };

  const buildShoe = (): THREE.Group => {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.068, 0.23)), materials.shoeUpper);
    upper.position.set(0, 0.042, 0.045);
    upper.castShadow = true;
    g.add(upper);
    const sole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.026, 0.24)), materials.shoeSole);
    sole.position.set(0, 0.013, 0.045);
    g.add(sole);
    return g;
  };

  const leftThigh = buildThigh();
  const rightThigh = buildThigh();
  const leftKneeJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 10, 8)), materials.athleteJoint);
  const rightKneeJoint = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 10, 8)), materials.athleteJoint);
  const leftShin = buildShin();
  const rightShin = buildShin();
  const leftShoe = buildShoe();
  const rightShoe = buildShoe();

  root.add(
    leftThigh,
    rightThigh,
    leftKneeJoint,
    rightKneeJoint,
    leftShin,
    rightShin,
    leftShoe,
    rightShoe
  );

  // Live tracked world-space attachment points for gym equipment
  const leftHandPos = new THREE.Vector3();
  const rightHandPos = new THREE.Vector3();
  const leftElbowPos = new THREE.Vector3();
  const rightElbowPos = new THREE.Vector3();
  const leftKneePos = new THREE.Vector3();
  const rightKneePos = new THREE.Vector3();
  const leftFootPos = new THREE.Vector3();
  const rightFootPos = new THREE.Vector3();

  const setActiveMuscles = (primary: MuscleId[], secondary: MuscleId[]) => {
    const primSet = new Set(primary);
    const secSet = new Set(secondary);
    muscleMeshes.forEach((meshes, id) => {
      const mat = primSet.has(id)
        ? materials.primaryMuscle
        : secSet.has(id)
          ? materials.secondaryMuscle
          : id === 'glutes' || id === 'hip_flexors'
            ? materials.athleteShorts
            : materials.athleteBody;
      meshes.forEach((m) => {
        m.material = mat;
      });
    });
  };

  const updatePose = (pose: Pose3D, contraction: number) => {
    // Dynamic muscle contraction glow pulse (subtle, realistic)
    materials.primaryMuscle.emissiveIntensity = 0.32 + contraction * 0.48;
    materials.secondaryMuscle.emissiveIntensity = 0.16 + contraction * 0.22;

    const spineUp = vecNormalize(vecSub(pose.chest, pose.pelvis));
    const facing = vecNormalize(pose.facingDir);
    // Compute body Right axis = cross(spineUp, facing)
    let rightAxis = vecCross(facing, spineUp);
    if (Math.hypot(rightAxis[0], rightAxis[1], rightAxis[2]) < 1e-4) {
      rightAxis = [1, 0, 0];
    } else {
      rightAxis = vecNormalize(rightAxis);
    }
    const trueForward = vecNormalize(vecCross(spineUp, rightAxis));

    const shoulderSpread = pose.shoulderSpread ?? 0.21;
    const hipSpread = pose.hipSpread ?? 0.105;
    const shoulderLift = pose.shoulderLift ?? 0;

    // 1. Torso & Pelvis orientation
    orientBetween(torsoGroup, pose.pelvis, pose.chest, trueForward);
    pelvisGroup.position.set(pose.pelvis[0], pose.pelvis[1], pose.pelvis[2]);
    pelvisGroup.quaternion.copy(torsoGroup.quaternion);

    // 2. Neck & Head
    const neckBase = vecAdd(pose.chest, vecScale(spineUp, 0.04));
    orientBetween(neckMesh, neckBase, pose.head, trueForward);
    headGroup.position.set(pose.head[0], pose.head[1], pose.head[2]);
    headGroup.quaternion.copy(torsoGroup.quaternion);

    // 3. Shoulders (Left = +rightAxis in anatomical screen-facing, Right = -rightAxis)
    const shoulderCenter = vecAdd(pose.chest, vecScale(spineUp, 0.02 + shoulderLift));
    const leftShoulder: Vec3 = vecAdd(shoulderCenter, vecScale(rightAxis, -shoulderSpread));
    const rightShoulder: Vec3 = vecAdd(shoulderCenter, vecScale(rightAxis, shoulderSpread));

    leftDelt.position.set(leftShoulder[0], leftShoulder[1], leftShoulder[2]);
    leftDelt.quaternion.copy(torsoGroup.quaternion);
    rightDelt.position.set(rightShoulder[0], rightShoulder[1], rightShoulder[2]);
    rightDelt.quaternion.copy(torsoGroup.quaternion);

    // 4. Arms via analytical 2-bone IK
    const leftArmIK = solveTwoBoneIK(
      leftShoulder,
      pose.leftHand,
      LIMB_UPPER_ARM,
      LIMB_FOREARM,
      pose.leftElbowPole
    );
    const rightArmIK = solveTwoBoneIK(
      rightShoulder,
      pose.rightHand,
      LIMB_UPPER_ARM,
      LIMB_FOREARM,
      pose.rightElbowPole
    );

    orientBetween(leftUpperArm.group, leftShoulder, leftArmIK.mid, trueForward);
    orientBetween(rightUpperArm.group, rightShoulder, rightArmIK.mid, trueForward);
    leftElbowJoint.position.set(leftArmIK.mid[0], leftArmIK.mid[1], leftArmIK.mid[2]);
    rightElbowJoint.position.set(rightArmIK.mid[0], rightArmIK.mid[1], rightArmIK.mid[2]);
    orientBetween(leftForearm, leftArmIK.mid, leftArmIK.end, trueForward);
    orientBetween(rightForearm, rightArmIK.mid, rightArmIK.end, trueForward);
    leftHand.position.set(leftArmIK.end[0], leftArmIK.end[1], leftArmIK.end[2]);
    rightHand.position.set(rightArmIK.end[0], rightArmIK.end[1], rightArmIK.end[2]);

    leftHandPos.set(leftArmIK.end[0], leftArmIK.end[1], leftArmIK.end[2]);
    rightHandPos.set(rightArmIK.end[0], rightArmIK.end[1], rightArmIK.end[2]);
    leftElbowPos.set(leftArmIK.mid[0], leftArmIK.mid[1], leftArmIK.mid[2]);
    rightElbowPos.set(rightArmIK.mid[0], rightArmIK.mid[1], rightArmIK.mid[2]);

    // 5. Hips & Legs via analytical 2-bone IK
    const leftHip: Vec3 = vecAdd(pose.pelvis, vecScale(rightAxis, -hipSpread));
    const rightHip: Vec3 = vecAdd(pose.pelvis, vecScale(rightAxis, hipSpread));

    const leftLegIK = solveTwoBoneIK(
      leftHip,
      pose.leftFoot,
      LIMB_THIGH,
      LIMB_SHIN,
      pose.leftKneePole
    );
    const rightLegIK = solveTwoBoneIK(
      rightHip,
      pose.rightFoot,
      LIMB_THIGH,
      LIMB_SHIN,
      pose.rightKneePole
    );

    orientBetween(leftThigh, leftHip, leftLegIK.mid, trueForward);
    orientBetween(rightThigh, rightHip, rightLegIK.mid, trueForward);
    leftKneeJoint.position.set(leftLegIK.mid[0], leftLegIK.mid[1], leftLegIK.mid[2]);
    rightKneeJoint.position.set(rightLegIK.mid[0], rightLegIK.mid[1], rightLegIK.mid[2]);
    orientBetween(leftShin, leftLegIK.mid, leftLegIK.end, trueForward);
    orientBetween(rightShin, rightLegIK.mid, rightLegIK.end, trueForward);

    // Shoes grounded cleanly & oriented along forward direction (with horizontal fallback for supine/prone poses)
    leftShoe.position.set(leftLegIK.end[0], leftLegIK.end[1] - 0.04, leftLegIK.end[2]);
    rightShoe.position.set(rightLegIK.end[0], rightLegIK.end[1] - 0.04, rightLegIK.end[2]);
    const horizFwdLen = Math.hypot(trueForward[0], trueForward[2]);
    const flatFwd =
      horizFwdLen > 0.15
        ? vecNormalize([trueForward[0], 0, trueForward[2]])
        : vecNormalize([-spineUp[0], 0, -spineUp[2]]);
    const yaw = Math.atan2(flatFwd[0], flatFwd[2]);
    leftShoe.rotation.set(0, yaw, 0);
    rightShoe.rotation.set(0, yaw, 0);

    leftKneePos.set(leftLegIK.mid[0], leftLegIK.mid[1], leftLegIK.mid[2]);
    rightKneePos.set(rightLegIK.mid[0], rightLegIK.mid[1], rightLegIK.mid[2]);
    leftFootPos.set(leftLegIK.end[0], leftLegIK.end[1], leftLegIK.end[2]);
    rightFootPos.set(rightLegIK.end[0], rightLegIK.end[1], rightLegIK.end[2]);
  };

  return {
    root,
    leftHandPos,
    rightHandPos,
    leftElbowPos,
    rightElbowPos,
    leftKneePos,
    rightKneePos,
    leftFootPos,
    rightFootPos,
    updatePose,
    setActiveMuscles,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
    },
  };
}
