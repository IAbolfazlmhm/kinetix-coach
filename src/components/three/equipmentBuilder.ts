import * as THREE from 'three';
import { HumanRig3D } from './humanRig';
import { StudioMaterials } from './materials';
import { Equipment3DType, Pose3D } from './types';

export interface EquipmentInstance {
  group: THREE.Group;
  update: (rig: HumanRig3D, progress: number, pose: Pose3D) => void;
  dispose: () => void;
}

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

/**
 * Helper: aligns a unit-height (length 1 along Y) cylinder/mesh between two 3D points.
 */
function stretchCylinderBetween(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3
): void {
  _vMid.addVectors(a, b).multiplyScalar(0.5);
  _vDir.subVectors(b, a);
  const len = _vDir.length();
  if (len < 1e-4) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(_vMid);
  mesh.scale.set(1, len, 1);
  _vDir.divideScalar(len);
  _quat.setFromUnitVectors(_vUp, _vDir);
  mesh.quaternion.copy(_quat);
}

/**
 * Builds realistic multi-part 3D commercial gym machines & free weights,
 * synchronized in real time to the 3D athlete's limbs and rep progress.
 */
export function createEquipment3D(
  type: Equipment3DType,
  materials: StudioMaterials
): EquipmentInstance {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const updaters: Array<(rig: HumanRig3D, progress: number, pose: Pose3D) => void> = [];

  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0
  ): THREE.Mesh => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const addCyl = (
    parent: THREE.Object3D,
    rTop: number,
    rBot: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    segs = 14
  ): THREE.Mesh => {
    const m = new THREE.Mesh(track(new THREE.CylinderGeometry(rTop, rBot, h, segs)), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Reusable commercial weight stack column (with moving active brick group)
  const buildWeightStack = (x: number, z: number, height = 1.95, platesCount = 9) => {
    const tower = new THREE.Group();
    tower.position.set(x, 0, z);
    // Base footplate
    addBox(tower, 0.56, 0.04, 0.44, materials.machineFrame, 0, 0.02, 0);
    // Side vertical frame rails
    addBox(tower, 0.055, height, 0.055, materials.machineFrame, -0.24, height / 2, 0);
    addBox(tower, 0.055, height, 0.055, materials.machineFrame, 0.24, height / 2, 0);
    // Top cap beam
    addBox(tower, 0.56, 0.07, 0.14, materials.machineFrame, 0, height, 0);
    // Dual polished chrome guide rods
    addCyl(tower, 0.014, 0.014, height - 0.08, materials.chrome, -0.1, height / 2, 0, 0, 0, 0, 10);
    addCyl(tower, 0.014, 0.014, height - 0.08, materials.chrome, 0.1, height / 2, 0, 0, 0, 0, 10);

    // Bottom resting plates (unselected)
    for (let i = 0; i < 4; i++) {
      addBox(tower, 0.34, 0.048, 0.18, materials.rubberPlate, 0, 0.08 + i * 0.056, 0);
    }

    // Active moving stack plates (lifted by cable)
    const movingPlates = new THREE.Group();
    const baseY = 0.08 + 4 * 0.056;
    for (let i = 0; i < platesCount - 4; i++) {
      addBox(movingPlates, 0.34, 0.048, 0.18, materials.rubberPlate, 0, i * 0.056, 0);
    }
    // Lime selector pin accent
    addBox(movingPlates, 0.08, 0.022, 0.22, materials.plateAccent, 0, 0.02, 0.01);
    // Center lifting rod
    addCyl(movingPlates, 0.016, 0.016, 0.48, materials.chrome, 0, 0.34, 0, 0, 0, 0, 10);
    movingPlates.position.y = baseY;
    tower.add(movingPlates);

    // Top pulley wheel
    addCyl(tower, 0.065, 0.065, 0.03, materials.machineAccent, 0, height - 0.06, 0, 0, 0, Math.PI / 2, 16);

    group.add(tower);
    return { tower, movingPlates, baseY };
  };

  // Reusable commercial flat bench (aligned along X or Z)
  const buildFlatBench = (alongAxis: 'x' | 'z' = 'x', xOff = 0, zOff = 0, padY = 0.44) => {
    const b = new THREE.Group();
    b.position.set(xOff, 0, zOff);
    if (alongAxis === 'z') b.rotation.y = Math.PI / 2;

    // Leather pad (1.22m long, 0.31m wide, 0.07m thick)
    addBox(b, 1.22, 0.07, 0.31, materials.leatherPad, 0, padY, 0);
    // Steel backbone under pad
    addBox(b, 1.04, 0.055, 0.08, materials.machineFrame, 0, padY - 0.06, 0);
    // Front & rear support columns
    addBox(b, 0.065, padY - 0.08, 0.065, materials.machineFrame, -0.44, (padY - 0.08) / 2 + 0.02, 0);
    addBox(b, 0.065, padY - 0.08, 0.065, materials.machineFrame, 0.44, (padY - 0.08) / 2 + 0.02, 0);
    // T-feet with rubber end-caps
    addBox(b, 0.075, 0.04, 0.48, materials.machineFrame, -0.44, 0.02, 0);
    addBox(b, 0.075, 0.04, 0.48, materials.machineFrame, 0.44, 0.02, 0);
    group.add(b);
    return b;
  };

  // Reusable Olympic barbell with bumper plates & lime collars
  const buildBarbell = (barLength = 1.65, plateRadius = 0.19) => {
    const bar = new THREE.Group();
    // Knurled steel shaft along local Y (so orienting between hands aligns it cleanly)
    addCyl(bar, 0.016, 0.016, barLength, materials.knurledSteel, 0, 0, 0, 0, 0, 0, 12);
    // Sleeves & plates at both ends
    [-1, 1].forEach((side) => {
      const pPos = side * (barLength * 0.38);
      addCyl(bar, 0.026, 0.026, 0.24, materials.chrome, 0, side * (barLength * 0.43), 0, 0, 0, 0, 12);
      // Inner big plate
      addCyl(bar, plateRadius, plateRadius, 0.042, materials.rubberPlate, 0, pPos, 0, 0, 0, 0, 20);
      // Lime trim ring
      addCyl(bar, plateRadius * 0.72, plateRadius * 0.72, 0.046, materials.plateAccent, 0, pPos, 0, 0, 0, 0, 18);
      // Outer medium plate
      addCyl(bar, plateRadius * 0.78, plateRadius * 0.78, 0.036, materials.rubberPlate, 0, pPos + side * 0.052, 0, 0, 0, 0, 18);
      // Chrome collar
      addCyl(bar, 0.035, 0.035, 0.032, materials.chrome, 0, pPos + side * 0.095, 0, 0, 0, 0, 12);
    });
    group.add(bar);
    return bar;
  };

  // Reusable Hex Dumbbell (handle along local X by default)
  const buildDumbbell = (scale = 1) => {
    const db = new THREE.Group();
    addCyl(db, 0.017 * scale, 0.017 * scale, 0.16 * scale, materials.knurledSteel, 0, 0, 0, 0, 0, Math.PI / 2, 10);
    [-0.095 * scale, 0.095 * scale].forEach((xOff) => {
      addCyl(db, 0.068 * scale, 0.068 * scale, 0.052 * scale, materials.rubberPlate, xOff, 0, 0, 0, 0, Math.PI / 2, 6);
      addCyl(db, 0.042 * scale, 0.042 * scale, 0.056 * scale, materials.plateAccent, xOff, 0, 0, 0, 0, Math.PI / 2, 6);
    });
    group.add(db);
    return db;
  };

  // Reusable dynamic cable cylinder (unit height = 1m)
  const buildDynamicCable = () => {
    const mesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.006, 0.006, 1, 8)),
      materials.cableLine
    );
    group.add(mesh);
    return mesh;
  };

  // =========================================================================
  // BUILD EQUIPMENT BY TYPE (26 DEDICATED GYM MACHINES & FREE-WEIGHT SETUPS)
  // =========================================================================
  switch (type) {
    case 'floor_mat': {
      // Textured dark athletic exercise mat flush on floor
      addBox(group, 1.95, 0.018, 0.85, materials.leatherPad, 0, 0.009, 0);
      addBox(group, 1.97, 0.008, 0.025, materials.plateAccent, 0, 0.004, 0.425);
      addBox(group, 1.97, 0.008, 0.025, materials.plateAccent, 0, 0.004, -0.425);
      break;
    }

    case 'flat_bench_barbell': {
      buildFlatBench('x', 0, 0, 0.44);
      // Barbell uprights behind head (-X side)
      [-0.52, 0.52].forEach((zOff) => {
        addBox(group, 0.065, 1.18, 0.065, materials.machineFrame, -0.58, 0.59, zOff);
        // J-cup catch
        addBox(group, 0.11, 0.04, 0.075, materials.machineAccent, -0.54, 0.98, zOff);
        // Base stabilizer
        addBox(group, 0.52, 0.04, 0.08, materials.machineFrame, -0.42, 0.02, zOff);
      });
      addBox(group, 0.06, 0.05, 1.08, materials.machineFrame, -0.58, 0.14, 0);

      const bar = buildBarbell(1.72, 0.2);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        _quat.setFromUnitVectors(_vUp, _vDir);
        bar.quaternion.copy(_quat);
      });
      break;
    }

    case 'flat_bench_db': {
      buildFlatBench('x', 0, 0, 0.44);
      const dbL = buildDumbbell(1.05);
      const dbR = buildDumbbell(1.05);
      updaters.push((rig) => {
        dbL.position.copy(rig.leftHandPos);
        dbL.rotation.set(0, Math.PI / 2, 0);
        dbR.position.copy(rig.rightHandPos);
        dbR.rotation.set(0, Math.PI / 2, 0);
      });
      break;
    }

    case 'incline_bench_db': {
      // Adjustable 35° Incline Bench (athlete faces +X/upward, pelvis near [0.16, 0.46, 0], back sloping up to -X)
      addBox(group, 1.25, 0.05, 0.08, materials.machineFrame, -0.05, 0.04, 0);
      addBox(group, 0.08, 0.04, 0.52, materials.machineFrame, -0.62, 0.02, 0);
      addBox(group, 0.08, 0.04, 0.52, materials.machineFrame, 0.52, 0.02, 0);
      // Seat post + angled seat pad
      addBox(group, 0.06, 0.4, 0.06, materials.machineFrame, 0.24, 0.22, 0);
      addBox(group, 0.36, 0.065, 0.3, materials.leatherPad, 0.22, 0.44, 0, 0, 0, 0.22);
      // Incline backrest pad (~36° tilt) + ladder brace
      addBox(group, 0.78, 0.068, 0.3, materials.leatherPad, -0.22, 0.72, 0, 0, 0, -0.64);
      addBox(group, 0.055, 0.68, 0.055, materials.chrome, -0.35, 0.38, 0, 0, 0, 0.32);

      const dbL = buildDumbbell(1.0);
      const dbR = buildDumbbell(1.0);
      updaters.push((rig, _p, pose) => {
        dbL.position.copy(rig.leftHandPos);
        dbR.position.copy(rig.rightHandPos);
        if (pose.gripStyle === 'dumbbell_hammer') {
          // Neutral parallel palms facing each other along torso slope (پرس بالاسینه دمبل موازی)
          dbL.rotation.set(0, 0, -0.64);
          dbR.rotation.set(0, 0, -0.64);
        } else {
          dbL.rotation.set(0, Math.PI / 2, 0);
          dbR.rotation.set(0, Math.PI / 2, 0);
        }
      });
      break;
    }

    case 'pec_deck_fly': {
      // Commercial Seated Pec Deck Machine (athlete faces +Z, weight stack behind at z = -0.68)
      const stack = buildWeightStack(0, -0.72, 1.98, 9);
      // Main floor frame linking tower to seat
      addBox(group, 0.1, 0.05, 1.15, materials.machineFrame, 0, 0.025, -0.2);
      addBox(group, 0.62, 0.04, 0.08, materials.machineFrame, 0, 0.02, 0.35);
      // Vertical seat + backrest spine
      addBox(group, 0.075, 1.32, 0.075, materials.machineFrame, 0, 0.66, -0.2);
      // Seat & Backrest pads
      addBox(group, 0.38, 0.07, 0.4, materials.leatherPad, 0, 0.46, 0.04);
      addBox(group, 0.32, 0.78, 0.075, materials.leatherPad, 0, 0.94, -0.14);
      // Overhead cam boom extending forward from tower
      addBox(group, 0.56, 0.07, 0.78, materials.machineFrame, 0, 1.92, -0.35);

      // Left & Right pivoting overhead fly arms (hinged at top cams [±0.24, 1.88, -0.02])
      const buildFlyArm = (side: -1 | 1) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.24, 1.86, -0.02);
        // Cam disc
        addCyl(pivot, 0.08, 0.08, 0.03, materials.chrome, 0, 0, 0, 0, 0, 0, 14);
        // Horizontal swing bar out to radius 0.54m
        addBox(pivot, 0.045, 0.045, 0.54, materials.machineAccent, 0, -0.02, 0.27);
        // Vertical drop shaft down to chest-height handle (y = 1.06 -> dy = -0.80)
        addCyl(pivot, 0.018, 0.018, 0.86, materials.chrome, 0, -0.45, 0.54, 0, 0, 0, 10);
        // Rubberized lime-trimmed vertical grip handle
        addCyl(pivot, 0.024, 0.024, 0.22, materials.gripAccent, 0, -0.78, 0.54, 0, 0, 0, 10);
        group.add(pivot);
        return pivot;
      };
      const leftArm = buildFlyArm(1);
      const rightArm = buildFlyArm(-1);

      updaters.push((rig, progress) => {
        // Compute yaw angle from overhead cam pivot to actual hand position
        const lAngle = Math.atan2(rig.leftHandPos.x - 0.24, rig.leftHandPos.z + 0.02);
        const rAngle = Math.atan2(rig.rightHandPos.x + 0.24, rig.rightHandPos.z + 0.02);
        leftArm.rotation.y = lAngle;
        rightArm.rotation.y = rAngle;
        stack.movingPlates.position.y = stack.baseY + progress * 0.42;
      });
      break;
    }

    case 'reverse_pec_deck': {
      // Seated Reverse Pec Deck: Athlete sits FACING the pad (-Z) pulling handles backward (+Z)
      const stack = buildWeightStack(0, -0.78, 1.98, 9);
      addBox(group, 0.1, 0.05, 1.2, materials.machineFrame, 0, 0.025, -0.2);
      addBox(group, 0.62, 0.04, 0.08, materials.machineFrame, 0, 0.02, 0.38);
      // Chest support pad in front of athlete (at z = -0.18)
      addBox(group, 0.075, 1.32, 0.075, materials.machineFrame, 0, 0.66, -0.24);
      addBox(group, 0.34, 0.72, 0.08, materials.leatherPad, 0, 0.94, -0.18);
      // Seat behind chest pad (athlete straddles seat facing -Z)
      addBox(group, 0.36, 0.07, 0.4, materials.leatherPad, 0, 0.46, 0.08);
      addBox(group, 0.065, 0.44, 0.065, materials.machineFrame, 0, 0.22, 0.08);
      // Overhead cam boom
      addBox(group, 0.56, 0.07, 0.72, materials.machineFrame, 0, 1.92, -0.44);

      const buildRevArm = (side: -1 | 1) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.22, 1.86, -0.16);
        addCyl(pivot, 0.075, 0.075, 0.03, materials.chrome, 0, 0, 0, 0, 0, 0, 14);
        addBox(pivot, 0.042, 0.042, 0.56, materials.machineAccent, 0, -0.02, -0.28);
        addCyl(pivot, 0.018, 0.018, 0.86, materials.chrome, 0, -0.45, -0.56, 0, 0, 0, 10);
        addCyl(pivot, 0.024, 0.024, 0.22, materials.gripAccent, 0, -0.78, -0.56, 0, 0, 0, 10);
        group.add(pivot);
        return pivot;
      };
      const leftArm = buildRevArm(-1);
      const rightArm = buildRevArm(1);

      updaters.push((rig, progress) => {
        // Facing -Z: leftHand is at -X, rightHand is at +X
        const lAngle = Math.atan2(rig.leftHandPos.x + 0.22, -(rig.leftHandPos.z + 0.16));
        const rAngle = Math.atan2(rig.rightHandPos.x - 0.22, -(rig.rightHandPos.z + 0.16));
        leftArm.rotation.y = -lAngle;
        rightArm.rotation.y = -rAngle;
        stack.movingPlates.position.y = stack.baseY + progress * 0.4;
      });
      break;
    }

    case 'mechanical_chest_press': {
      // Seated Mechanical Chest Press (پرس سینه نشسته مکانیک):
      // Upright seated frame with overhead pivoting converging steel lever arms + weight horns
      const stack = buildWeightStack(0, -0.78, 1.92, 9);
      addBox(group, 0.1, 0.05, 1.25, materials.machineFrame, 0, 0.025, -0.22);
      addBox(group, 0.68, 0.04, 0.08, materials.machineFrame, 0, 0.02, 0.36);
      // Heavy A-frame uprights holding the overhead pivot axle
      [-0.36, 0.36].forEach((xOff) => {
        addBox(group, 0.065, 1.72, 0.065, materials.machineFrame, xOff, 0.86, -0.26, -0.08, 0, 0);
      });
      addCyl(group, 0.032, 0.032, 0.84, materials.chrome, 0, 1.7, -0.2, 0, 0, Math.PI / 2, 14);
      // Seat & angled backrest pad
      addBox(group, 0.4, 0.075, 0.4, materials.leatherPad, 0, 0.46, 0.04);
      addBox(group, 0.07, 0.44, 0.07, materials.machineFrame, 0, 0.22, 0.04);
      addBox(group, 0.34, 0.8, 0.08, materials.leatherPad, 0, 0.94, -0.17, -0.1, 0, 0);
      // Foot assist pedal at base
      addBox(group, 0.34, 0.035, 0.16, materials.machineAccent, 0, 0.12, 0.34);

      // Pivoting mechanical press lever arm assembly hinged at [0, 1.70, -0.20]
      const leverPivot = new THREE.Group();
      leverPivot.position.set(0, 1.7, -0.2);
      [-0.35, 0.35].forEach((xOff) => {
        // Side curved/angled steel arm dropping to chest height
        addBox(leverPivot, 0.05, 0.78, 0.055, materials.machineAccent, xOff, -0.39, 0.15, -0.34, 0, 0);
        // Horizontal press handle bar inward toward hands
        addCyl(leverPivot, 0.022, 0.022, 0.18, materials.gripAccent, xOff - Math.sign(xOff) * 0.08, -0.7, 0.32, 0, 0, Math.PI / 2, 10);
        // Side bumper weight plate mounted on mechanical lever horn
        addCyl(leverPivot, 0.14, 0.14, 0.035, materials.rubberPlate, xOff + Math.sign(xOff) * 0.09, -0.48, 0.18, 0, 0, Math.PI / 2, 18);
        addCyl(leverPivot, 0.095, 0.095, 0.04, materials.plateAccent, xOff + Math.sign(xOff) * 0.09, -0.48, 0.18, 0, 0, Math.PI / 2, 16);
      });
      // Crossbar connecting both arms behind head
      addBox(leverPivot, 0.74, 0.05, 0.05, materials.machineAccent, 0, -0.12, 0.04);
      group.add(leverPivot);

      updaters.push((rig, progress) => {
        // Rotate lever arm forward so handles track the hands cleanly
        const avgZ = (rig.leftHandPos.z + rig.rightHandPos.z) * 0.5;
        const avgY = (rig.leftHandPos.y + rig.rightHandPos.y) * 0.5;
        const angle = Math.atan2(avgZ + 0.2, 1.7 - avgY) - 0.42;
        leverPivot.rotation.x = -angle;
        stack.movingPlates.position.y = stack.baseY + progress * 0.44;
      });
      break;
    }

    case 'cable_low_curl': {
      // Standing Low-Pulley Cable Biceps Curl (جلو بازو سیم کش)
      const stack = buildWeightStack(0, 0.92, 2.08, 9);
      // Low pulley wheel near floor facing athlete
      addCyl(group, 0.055, 0.055, 0.03, materials.chrome, 0, 0.16, 0.68, 0, 0, Math.PI / 2, 14);
      addBox(group, 0.14, 0.16, 0.22, materials.machineFrame, 0, 0.08, 0.74);

      // Straight chrome cable curl bar held in athlete's hands
      const bar = new THREE.Group();
      addCyl(bar, 0.017, 0.017, 0.64, materials.knurledSteel, 0, 0, 0, 0, 0, Math.PI / 2, 12);
      addCyl(bar, 0.024, 0.024, 0.06, materials.gripAccent, 0, 0, 0, 0, 0, Math.PI / 2, 10);
      group.add(bar);

      const cable = buildDynamicCable();
      const pulleyOrigin = new THREE.Vector3(0, 0.16, 0.68);

      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        stretchCylinderBetween(cable, pulleyOrigin, _vMid);
        stack.movingPlates.position.y = stack.baseY + progress * 0.46;
      });
      break;
    }

    case 'preacher_bench': {
      // Commercial Scott Preacher Curl Bench (جلو بازو لاری) + EZ-Curl Bar
      // Base H-frame
      addBox(group, 0.1, 0.045, 0.96, materials.machineFrame, 0, 0.022, 0);
      addBox(group, 0.64, 0.04, 0.075, materials.machineFrame, 0, 0.02, -0.44);
      addBox(group, 0.64, 0.04, 0.075, materials.machineFrame, 0, 0.02, 0.44);
      // Seat post & angled seat (athlete sits at z = -0.26 facing +Z)
      addBox(group, 0.065, 0.48, 0.065, materials.machineFrame, 0, 0.24, -0.26);
      addBox(group, 0.36, 0.07, 0.34, materials.leatherPad, 0, 0.5, -0.26);
      // Angled 45° Preacher Arm Pad in front (at z = +0.20, y = 0.90)
      addBox(group, 0.07, 0.88, 0.07, materials.machineFrame, 0, 0.44, 0.26);
      addBox(group, 0.58, 0.46, 0.085, materials.leatherPad, 0, 0.92, 0.22, -0.74, 0, 0);
      // Bar rest rack forks in front
      [-0.22, 0.22].forEach((xOff) => {
        addBox(group, 0.04, 0.62, 0.04, materials.machineFrame, xOff, 0.32, 0.42);
        addBox(group, 0.045, 0.04, 0.1, materials.chrome, xOff, 0.62, 0.46);
      });

      const ezBar = buildBarbell(1.18, 0.13);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        ezBar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        _quat.setFromUnitVectors(_vUp, _vDir);
        ezBar.quaternion.copy(_quat);
      });
      break;
    }

    case 'standing_db': {
      // Standing Dumbbell Zone (Rubber platform border + pair of hex dumbbells)
      addBox(group, 1.3, 0.014, 1.1, materials.leatherPad, 0, 0.007, 0);
      const dbL = buildDumbbell(0.95);
      const dbR = buildDumbbell(0.95);
      const _vRightAxis = new THREE.Vector3(1, 0, 0);
      const _vForearm = new THREE.Vector3();
      const _vLateral = new THREE.Vector3();
      const _vShaft = new THREE.Vector3();
      updaters.push((rig, _p, pose) => {
        dbL.position.copy(rig.leftHandPos);
        dbR.position.copy(rig.rightHandPos);
        const faceYaw = Math.atan2(pose.facingDir[0], pose.facingDir[2]);
        const twist = pose.dumbbellTwistRad ?? 0;
        if (pose.gripStyle === 'dumbbell_hammer' && Math.abs(twist) < 0.01) {
          // True neutral hammer grip: dumbbell shaft stays perpendicular to each forearm in the sagittal plane
          _vLateral.set(-pose.facingDir[2], 0, pose.facingDir[0]).normalize();
          _vForearm.subVectors(rig.leftHandPos, rig.leftElbowPos);
          if (_vForearm.lengthSq() > 1e-4) {
            _vShaft.crossVectors(_vForearm.normalize(), _vLateral).normalize();
            dbL.quaternion.setFromUnitVectors(_vRightAxis, _vShaft);
          } else {
            dbL.rotation.set(0, faceYaw + Math.PI / 2, 0);
          }
          _vForearm.subVectors(rig.rightHandPos, rig.rightElbowPos);
          if (_vForearm.lengthSq() > 1e-4) {
            _vShaft.crossVectors(_vForearm.normalize(), _vLateral).normalize();
            dbR.quaternion.setFromUnitVectors(_vRightAxis, _vShaft);
          } else {
            dbR.rotation.set(0, faceYaw + Math.PI / 2, 0);
          }
        } else if (pose.gripStyle === 'dumbbell_hammer') {
          dbL.rotation.set(0, faceYaw + Math.PI / 2 + twist, 0);
          dbR.rotation.set(0, faceYaw + Math.PI / 2 - twist, 0);
        } else {
          dbL.rotation.set(0, faceYaw + twist, 0);
          dbR.rotation.set(0, faceYaw - twist, 0);
        }
      });
      break;
    }

    case 'wrist_bench': {
      // Flat bench where athlete sits/kneels resting forearms across pad + straight wrist bar
      buildFlatBench('x', 0, 0.22, 0.48);
      const wristBar = buildBarbell(0.95, 0.1);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        wristBar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        _quat.setFromUnitVectors(_vUp, _vDir);
        wristBar.quaternion.copy(_quat);
      });
      break;
    }

    case 'captains_chair': {
      // Vertical Knee Raise / Captain's Chair Tower (شکم خلبانی)
      // Base frame
      addBox(group, 0.78, 0.05, 0.08, materials.machineFrame, 0, 0.025, -0.32);
      addBox(group, 0.78, 0.05, 0.08, materials.machineFrame, 0, 0.025, 0.42);
      addBox(group, 0.075, 0.05, 0.82, materials.machineFrame, -0.35, 0.025, 0.05);
      addBox(group, 0.075, 0.05, 0.82, materials.machineFrame, 0.35, 0.025, 0.05);
      // Twin tall steel uprights
      [-0.32, 0.32].forEach((xOff) => {
        addBox(group, 0.07, 2.02, 0.07, materials.machineFrame, xOff, 1.01, -0.26);
        // Step-up pedals
        addBox(group, 0.14, 0.035, 0.12, materials.chrome, xOff, 0.38, -0.14);
        // Armrest support arms at y = 1.30
        addBox(group, 0.06, 0.06, 0.56, materials.machineFrame, xOff, 1.24, 0.04);
        // Leather forearm pads
        addBox(group, 0.14, 0.07, 0.42, materials.leatherPad, xOff, 1.3, 0.06);
        // Front vertical grip handles
        addCyl(group, 0.02, 0.02, 0.18, materials.gripAccent, xOff, 1.38, 0.3, 0, 0, 0, 10);
      });
      // Backrest support bar & leather back pad
      addBox(group, 0.64, 0.06, 0.06, materials.machineFrame, 0, 1.48, -0.26);
      addBox(group, 0.36, 0.64, 0.08, materials.leatherPad, 0, 1.42, -0.18);
      break;
    }

    case 'assisted_pullup': {
      // Counterweight Assisted Pull-Up Machine (بارفیکس دستگاه کمکی)
      const stack = buildWeightStack(0, 0.56, 2.22, 10);
      // Heavy step-up frame & twin side pillars
      addBox(group, 0.88, 0.05, 1.15, materials.machineFrame, 0, 0.025, 0.12);
      [-0.42, 0.42].forEach((xOff) => {
        addBox(group, 0.07, 2.22, 0.07, materials.machineFrame, xOff, 1.11, -0.12);
        addBox(group, 0.06, 0.06, 0.72, materials.machineFrame, xOff, 2.18, 0.22);
        // Side step pedals
        addBox(group, 0.14, 0.035, 0.16, materials.chrome, xOff, 0.32, -0.26);
        addBox(group, 0.14, 0.035, 0.16, materials.chrome, xOff, 0.64, -0.26);
      });
      // Wide pull-up overhead bar + angled lime grips
      addCyl(group, 0.02, 0.02, 1.08, materials.chrome, 0, 2.16, -0.12, 0, 0, Math.PI / 2, 12);
      addCyl(group, 0.025, 0.025, 0.22, materials.gripAccent, -0.44, 2.16, -0.12, 0, 0, Math.PI / 2, 10);
      addCyl(group, 0.025, 0.025, 0.22, materials.gripAccent, 0.44, 2.16, -0.12, 0, 0, Math.PI / 2, 10);

      // Vertical chrome rail for the moving assisted knee platform
      addCyl(group, 0.018, 0.018, 1.45, materials.chrome, 0, 0.76, 0.24, 0, 0, 0, 10);

      // Moving padded knee platform (rises with athlete's knees while counterweight descends!)
      const kneePadGroup = new THREE.Group();
      addBox(kneePadGroup, 0.44, 0.075, 0.28, materials.leatherPad, 0, 0, 0);
      addBox(kneePadGroup, 0.09, 0.07, 0.3, materials.machineAccent, 0, -0.05, 0.12);
      group.add(kneePadGroup);

      updaters.push((rig, progress) => {
        const kneeY = (rig.leftKneePos.y + rig.rightKneePos.y) * 0.5 - 0.06;
        const kneeZ = (rig.leftKneePos.z + rig.rightKneePos.z) * 0.5;
        kneePadGroup.position.set(0, Math.max(0.32, kneeY), kneeZ);
        // Counterweight physics: as athlete pulls UP (progress -> 1), counterweight stack descends!
        stack.movingPlates.position.y = stack.baseY + (1 - progress) * 0.44;
      });
      break;
    }

    case 'lat_pulldown_machine': {
      // Lat Pulldown Machine (لت سیم کش از بالا)
      const stack = buildWeightStack(0, 0.72, 2.26, 9);
      // Base rail + overhead beam
      addBox(group, 0.1, 0.05, 1.38, materials.machineFrame, 0, 0.025, 0.1);
      addBox(group, 0.62, 0.04, 0.08, materials.machineFrame, 0, 0.02, -0.52);
      addBox(group, 0.08, 0.08, 0.88, materials.machineFrame, 0, 2.22, 0.34);
      // Front overhead pulley above athlete's hands
      addCyl(group, 0.06, 0.06, 0.03, materials.chrome, 0, 2.16, 0.06, 0, 0, Math.PI / 2, 14);
      // Seat & dual padded thigh hold-down rollers
      addBox(group, 0.07, 0.46, 0.07, materials.machineFrame, 0, 0.23, -0.1);
      addBox(group, 0.36, 0.075, 0.42, materials.leatherPad, 0, 0.47, -0.1);
      addBox(group, 0.06, 0.68, 0.06, materials.chrome, 0, 0.36, 0.24);
      addCyl(group, 0.062, 0.062, 0.44, materials.leatherPad, 0, 0.67, 0.24, 0, 0, Math.PI / 2, 14);

      // Wide bent lat pulldown bar
      const latBar = new THREE.Group();
      addCyl(latBar, 0.017, 0.017, 0.92, materials.knurledSteel, 0, 0, 0, 0, 0, Math.PI / 2, 12);
      addCyl(latBar, 0.023, 0.023, 0.22, materials.gripAccent, -0.46, -0.04, 0, 0, 0, Math.PI / 2 + 0.34, 10);
      addCyl(latBar, 0.023, 0.023, 0.22, materials.gripAccent, 0.46, -0.04, 0, 0, 0, Math.PI / 2 - 0.34, 10);
      group.add(latBar);

      const cable = buildDynamicCable();
      const topPulley = new THREE.Vector3(0, 2.16, 0.06);

      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        latBar.position.copy(_vMid);
        stretchCylinderBetween(cable, topPulley, _vMid);
        stack.movingPlates.position.y = stack.baseY + progress * 0.52;
      });
      break;
    }

    case 'chest_supported_hrow': {
      // Seated Chest-Supported H-Row Machine (اچ جفت نشسته با تکیه‌گاه سینه)
      const stack = buildWeightStack(0, 0.88, 1.88, 9);
      addBox(group, 0.1, 0.05, 1.5, materials.machineFrame, 0, 0.025, 0.18);
      addBox(group, 0.64, 0.04, 0.08, materials.machineFrame, 0, 0.02, -0.48);
      // Seat post + seat pad
      addBox(group, 0.07, 0.46, 0.07, materials.machineFrame, 0, 0.23, -0.2);
      addBox(group, 0.36, 0.075, 0.38, materials.leatherPad, 0, 0.47, -0.2);
      // Chest support upright & firm chest pad in front of torso
      addBox(group, 0.065, 1.04, 0.065, materials.machineFrame, 0, 0.52, 0.16);
      addBox(group, 0.3, 0.42, 0.09, materials.leatherPad, 0, 0.96, 0.09);
      // Footplates on sides
      addBox(group, 0.52, 0.04, 0.22, materials.machineAccent, 0, 0.14, 0.22, -0.35, 0, 0);

      // Pivoting H-Row lever arms hinged near [±0.26, 0.38, 0.58]
      const buildRowArm = (side: -1 | 1) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.28, 0.42, 0.56);
        addCyl(pivot, 0.03, 0.03, 0.08, materials.chrome, 0, 0, 0, 0, 0, Math.PI / 2, 12);
        // Upward lever shaft
        addBox(pivot, 0.045, 0.62, 0.045, materials.machineAccent, 0, 0.31, 0);
        // Handle bar extending back toward hand
        addCyl(pivot, 0.022, 0.022, 0.16, materials.gripAccent, -side * 0.04, 0.58, -0.1, 0, 0, 0, 10);
        // Side weight plate horn
        addCyl(pivot, 0.13, 0.13, 0.036, materials.rubberPlate, side * 0.08, 0.26, 0.06, 0, 0, Math.PI / 2, 16);
        addCyl(pivot, 0.085, 0.085, 0.04, materials.plateAccent, side * 0.08, 0.26, 0.06, 0, 0, Math.PI / 2, 14);
        group.add(pivot);
        return pivot;
      };
      const leftArm = buildRowArm(1);
      const rightArm = buildRowArm(-1);

      updaters.push((rig, progress) => {
        const lAngle = Math.atan2(rig.leftHandPos.z - 0.56, rig.leftHandPos.y - 0.42);
        const rAngle = Math.atan2(rig.rightHandPos.z - 0.56, rig.rightHandPos.y - 0.42);
        leftArm.rotation.x = lAngle + 0.12;
        rightArm.rotation.x = rAngle + 0.12;
        stack.movingPlates.position.y = stack.baseY + progress * 0.42;
      });
      break;
    }

    case 'tbar_landmine': {
      // Landmine T-Bar Row (تی بار): Floor pivot anchor at z = +1.05, angled barbell + V-handle + bumper plates
      addBox(group, 0.42, 0.04, 0.42, materials.machineFrame, 0, 0.02, 1.05);
      addCyl(group, 0.05, 0.05, 0.14, materials.chrome, 0, 0.09, 1.05, 0, 0, 0, 12);

      // Pivoting T-bar shaft rooted at [0, 0.1, 1.05]
      const tbarPivot = new THREE.Group();
      tbarPivot.position.set(0, 0.1, 1.05);
      // Long steel shaft extending toward -Z (distance ~1.18m)
      addCyl(tbarPivot, 0.018, 0.018, 1.24, materials.knurledSteel, 0, 0, -0.62, Math.PI / 2, 0, 0, 12);
      // Loaded Olympic plates near the hand end (at local z = -1.04)
      addCyl(tbarPivot, 0.17, 0.17, 0.04, materials.rubberPlate, 0, 0, -1.04, Math.PI / 2, 0, 0, 18);
      addCyl(tbarPivot, 0.12, 0.12, 0.044, materials.plateAccent, 0, 0, -1.04, Math.PI / 2, 0, 0, 16);
      addCyl(tbarPivot, 0.14, 0.14, 0.036, materials.rubberPlate, 0, 0, -1.09, Math.PI / 2, 0, 0, 18);
      // Close-grip V-handle right behind plates
      addCyl(tbarPivot, 0.022, 0.022, 0.22, materials.gripAccent, -0.09, 0.05, -0.9, 0, 0, 0.35, 10);
      addCyl(tbarPivot, 0.022, 0.022, 0.22, materials.gripAccent, 0.09, 0.05, -0.9, 0, 0, -0.35, 10);
      group.add(tbarPivot);

      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        const dz = 1.05 - _vMid.z;
        const dy = _vMid.y - 0.1;
        const pitch = Math.atan2(dy, Math.max(0.2, dz));
        tbarPivot.rotation.x = pitch;
      });
      break;
    }

    case 'one_arm_bench_row': {
      // Flat bench along Z + single heavy dumbbell in right hand (left hand/knee brace on bench)
      buildFlatBench('z', 0.16, 0, 0.45);
      const db = buildDumbbell(1.12);
      updaters.push((rig) => {
        db.position.copy(rig.rightHandPos);
        db.rotation.set(0, Math.PI / 2, 0);
      });
      break;
    }

    case 'cable_high_pushdown': {
      // Standing Cable Triceps Pushdown with Straight Bar (پشت بازو سیم کش میله صاف)
      const stack = buildWeightStack(0, 0.88, 2.18, 9);
      // Top pulley boom extending toward athlete
      addBox(group, 0.08, 0.08, 0.34, materials.machineFrame, 0, 2.12, 0.72);
      addCyl(group, 0.055, 0.055, 0.03, materials.chrome, 0, 2.04, 0.58, 0, 0, Math.PI / 2, 14);

      // Straight chrome pushdown bar
      const bar = new THREE.Group();
      addCyl(bar, 0.017, 0.017, 0.56, materials.knurledSteel, 0, 0, 0, 0, 0, Math.PI / 2, 12);
      addCyl(bar, 0.024, 0.024, 0.14, materials.gripAccent, -0.18, 0, 0, 0, 0, Math.PI / 2, 10);
      addCyl(bar, 0.024, 0.024, 0.14, materials.gripAccent, 0.18, 0, 0, 0, 0, Math.PI / 2, 10);
      group.add(bar);

      const cable = buildDynamicCable();
      const topPulley = new THREE.Vector3(0, 2.04, 0.58);

      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        stretchCylinderBetween(cable, topPulley, _vMid);
        stack.movingPlates.position.y = stack.baseY + progress * 0.46;
      });
      break;
    }

    case 'seated_overhead_db': {
      // Seated Low-Back Utility Bench + Single Vertical Dumbbell cupped by both hands (پشت بازو سوئیسی بالای سر نشسته)
      addBox(group, 0.08, 0.045, 0.88, materials.machineFrame, 0, 0.022, 0);
      addBox(group, 0.52, 0.04, 0.07, materials.machineFrame, 0, 0.02, -0.4);
      addBox(group, 0.52, 0.04, 0.07, materials.machineFrame, 0, 0.02, 0.4);
      addBox(group, 0.065, 0.44, 0.065, materials.machineFrame, 0, 0.22, 0);
      addBox(group, 0.36, 0.075, 0.42, materials.leatherPad, 0, 0.46, 0.04);
      // Low lumbar support pad so overhead dumbbell has clear space behind head
      addBox(group, 0.06, 0.44, 0.06, materials.machineFrame, 0, 0.64, -0.18);
      addBox(group, 0.3, 0.38, 0.075, materials.leatherPad, 0, 0.72, -0.14);

      const bigDb = buildDumbbell(1.22);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bigDb.position.copy(_vMid);
        // Orient dumbbell vertically so hands cup the upper plate cleanly
        bigDb.rotation.set(0, 0, Math.PI / 2);
      });
      break;
    }

    case 'bench_dips': {
      // Flat bench behind athlete (along X at z = -0.36) for Bench Dips
      buildFlatBench('x', 0, -0.36, 0.46);
      // Optional front foot mat
      addBox(group, 0.7, 0.015, 0.4, materials.leatherPad, 0, 0.008, 0.62);
      break;
    }

    case 'roman_chair': {
      // 45° Hyperextension Roman Chair (فیله کمر روی میز ۴۵ درجه)
      addBox(group, 1.15, 0.05, 0.08, materials.machineFrame, 0, 0.025, 0);
      addBox(group, 0.08, 0.04, 0.58, materials.machineFrame, -0.54, 0.02, 0);
      addBox(group, 0.08, 0.04, 0.58, materials.machineFrame, 0.54, 0.02, 0);
      // Angled 45° main spine beam from rear footplate (-X) up to front hip pad (+X)
      addBox(group, 0.075, 1.08, 0.075, materials.machineFrame, -0.06, 0.44, 0, 0, 0, -0.78);
      // Steel footplate at rear (-0.42, 0.16)
      addBox(group, 0.05, 0.3, 0.44, materials.machineAccent, -0.44, 0.18, 0, 0, 0, -0.78);
      // Rear ankle roller pads holding calves
      addCyl(group, 0.06, 0.06, 0.48, materials.leatherPad, -0.3, 0.34, 0, Math.PI / 2, 0, 0, 14);
      // Front hip support cushion (where pelvis pivots at [0.14, 0.78, 0])
      addBox(group, 0.24, 0.09, 0.44, materials.leatherPad, 0.14, 0.76, 0, 0, 0, -0.78);
      // Side handle bars
      [-0.26, 0.26].forEach((zOff) => {
        addCyl(group, 0.018, 0.018, 0.26, materials.gripAccent, 0.22, 0.68, zOff, 0, 0, -0.78, 10);
      });
      break;
    }

    case 'leg_ext_machine': {
      // Commercial Seated Leg Extension Machine (جلو پا دستگاه)
      const stack = buildWeightStack(-0.66, 0.08, 1.72, 9);
      addBox(group, 0.72, 0.05, 1.18, materials.machineFrame, -0.18, 0.025, 0);
      // Seat & reclined backrest
      addBox(group, 0.075, 0.5, 0.075, materials.machineFrame, 0, 0.25, -0.1);
      addBox(group, 0.48, 0.08, 0.48, materials.leatherPad, 0, 0.52, -0.02);
      addBox(group, 0.42, 0.72, 0.08, materials.leatherPad, 0, 0.94, -0.28, -0.14, 0, 0);
      // Side seat stabilization handles
      [-0.3, 0.3].forEach((xOff) => {
        addCyl(group, 0.018, 0.018, 0.24, materials.gripAccent, xOff, 0.56, 0.02, Math.PI / 2, 0, 0, 10);
      });
      // Knee pivot axle at [0, 0.52, 0.27]
      addCyl(group, 0.04, 0.04, 0.62, materials.chrome, 0, 0.52, 0.27, 0, 0, Math.PI / 2, 14);

      // Dual-side pivoting shin lever arm + wide padded ankle roller
      const legLever = new THREE.Group();
      legLever.position.set(0, 0.52, 0.27);
      addBox(legLever, 0.045, 0.42, 0.045, materials.machineAccent, -0.28, -0.21, 0);
      addBox(legLever, 0.045, 0.42, 0.045, materials.machineAccent, 0.28, -0.21, 0);
      addBox(legLever, 0.6, 0.04, 0.04, materials.machineFrame, 0, -0.37, 0);
      addCyl(legLever, 0.064, 0.064, 0.54, materials.leatherPad, 0, -0.37, 0.065, 0, 0, Math.PI / 2, 14);
      group.add(legLever);

      updaters.push((rig, progress) => {
        const footZ = (rig.leftFootPos.z + rig.rightFootPos.z) * 0.5;
        const footY = (rig.leftFootPos.y + rig.rightFootPos.y) * 0.5;
        const angle = Math.atan2(footZ - 0.27, 0.52 - footY);
        legLever.rotation.x = -angle;
        stack.movingPlates.position.y = stack.baseY + progress * 0.42;
      });
      break;
    }

    case 'lying_curl_machine': {
      // Prone Lying Leg Curl Machine (پشت پا دستگاه خوابیده)
      const stack = buildWeightStack(0.45, -0.62, 1.65, 9);
      addBox(group, 1.56, 0.05, 0.64, materials.machineFrame, 0.02, 0.025, -0.15);
      // Support legs
      addBox(group, 0.07, 0.46, 0.07, materials.machineFrame, -0.52, 0.23, 0);
      addBox(group, 0.07, 0.52, 0.07, materials.machineFrame, 0.14, 0.26, 0);
      // Slight V-angled prone bench cushions (chest at -X, hips at +0.02, knees hang over edge at +0.36)
      addBox(group, 0.72, 0.08, 0.38, materials.leatherPad, -0.32, 0.52, 0, 0, 0, 0.12);
      addBox(group, 0.44, 0.08, 0.38, materials.leatherPad, 0.16, 0.53, 0, 0, 0, -0.14);
      // Front grip handles near head (-X)
      [-0.24, 0.24].forEach((zOff) => {
        addCyl(group, 0.018, 0.018, 0.2, materials.gripAccent, -0.68, 0.42, zOff, 0, 0, 0.3, 10);
      });
      // Knee pivot cam at [0.38, 0.48, 0]
      addCyl(group, 0.04, 0.04, 0.48, materials.chrome, 0.38, 0.48, 0, Math.PI / 2, 0, 0, 14);

      const curlArm = new THREE.Group();
      curlArm.position.set(0.38, 0.48, 0);
      addBox(curlArm, 0.4, 0.05, 0.05, materials.machineAccent, 0.2, 0, -0.24);
      addCyl(curlArm, 0.062, 0.062, 0.46, materials.leatherPad, 0.36, 0.06, 0, Math.PI / 2, 0, 0, 14);
      group.add(curlArm);

      updaters.push((rig, progress) => {
        const footX = (rig.leftFootPos.x + rig.rightFootPos.x) * 0.5;
        const footY = (rig.leftFootPos.y + rig.rightFootPos.y) * 0.5;
        const angle = Math.atan2(footY - 0.48, footX - 0.38);
        curlArm.rotation.z = angle;
        stack.movingPlates.position.y = stack.baseY + progress * 0.42;
      });
      break;
    }

    case 'seated_calf_machine': {
      // Plate-Loaded Seated Calf Raise Machine (ساق پا نشسته دستگاه)
      addBox(group, 0.12, 0.05, 1.18, materials.machineFrame, 0, 0.025, 0.08);
      addBox(group, 0.62, 0.04, 0.075, materials.machineFrame, 0, 0.02, -0.44);
      addBox(group, 0.62, 0.04, 0.075, materials.machineFrame, 0, 0.02, 0.56);
      // Seat post & cushioned pad
      addBox(group, 0.065, 0.44, 0.065, materials.machineFrame, 0, 0.22, -0.2);
      addBox(group, 0.42, 0.075, 0.38, materials.leatherPad, 0, 0.46, -0.2);
      // Wide raised steel toe-block at z = 0.29 (heels dip cleanly below y = 0.15m!)
      addBox(group, 0.56, 0.13, 0.12, materials.machineAccent, 0, 0.065, 0.29);
      addBox(group, 0.56, 0.015, 0.12, materials.gripAccent, 0, 0.138, 0.29);
      // Front lever pivot post & axle
      addBox(group, 0.07, 0.52, 0.07, materials.machineFrame, 0, 0.26, 0.56);
      addCyl(group, 0.026, 0.026, 0.24, materials.chrome, 0, 0.52, 0.56, 0, 0, Math.PI / 2, 12);

      // Pivoting thigh-pad lever arm + front bumper plate horns
      const calfLever = new THREE.Group();
      calfLever.position.set(0, 0.52, 0.56);
      // Main heavy arm extending cleanly back over distal quads
      addBox(calfLever, 0.065, 0.06, 0.44, materials.machineAccent, 0, 0.1, -0.2);
      // Crossbar supporting dual hip-width thigh pads (x = ±0.145m matching separated knees)
      addBox(calfLever, 0.42, 0.045, 0.055, materials.machineFrame, 0, 0.1, -0.34);
      addBox(calfLever, 0.15, 0.085, 0.2, materials.leatherPad, -0.145, 0.065, -0.34);
      addBox(calfLever, 0.15, 0.085, 0.2, materials.leatherPad, 0.145, 0.065, -0.34);
      // Side grip handles on lever
      addCyl(calfLever, 0.018, 0.018, 0.5, materials.gripAccent, 0, 0.16, -0.26, 0, 0, Math.PI / 2, 10);
      // Loaded Olympic plates on front peg
      addCyl(calfLever, 0.022, 0.022, 0.5, materials.chrome, 0, 0.1, -0.02, 0, 0, Math.PI / 2, 10);
      [-0.19, 0.19].forEach((xOff) => {
        addCyl(calfLever, 0.15, 0.15, 0.038, materials.rubberPlate, xOff, 0.1, -0.02, 0, 0, Math.PI / 2, 18);
        addCyl(calfLever, 0.1, 0.1, 0.042, materials.plateAccent, xOff, 0.1, -0.02, 0, 0, Math.PI / 2, 16);
      });
      group.add(calfLever);

      updaters.push((rig) => {
        const kneeY = (rig.leftKneePos.y + rig.rightKneePos.y) * 0.5;
        // Tilt lever gently up and down in lockstep with knee elevation
        calfLever.rotation.x = -(kneeY - 0.52) * 1.9;
      });
      break;
    }

    case 'seated_shoulder_press': {
      // High-Back Utility Shoulder Press Bench (85° upright) + Pair of Hex Dumbbells
      addBox(group, 0.08, 0.045, 0.96, materials.machineFrame, 0, 0.022, 0);
      addBox(group, 0.56, 0.04, 0.075, materials.machineFrame, 0, 0.02, -0.44);
      addBox(group, 0.56, 0.04, 0.075, materials.machineFrame, 0, 0.02, 0.44);
      addBox(group, 0.065, 0.44, 0.065, materials.machineFrame, 0, 0.22, 0.04);
      addBox(group, 0.38, 0.075, 0.42, materials.leatherPad, 0, 0.46, 0.06);
      addBox(group, 0.065, 0.82, 0.065, materials.machineFrame, 0, 0.84, -0.21, -0.1, 0, 0);
      addBox(group, 0.32, 0.78, 0.08, materials.leatherPad, 0, 0.92, -0.17, -0.1, 0, 0);

      const dbL = buildDumbbell(0.98);
      const dbR = buildDumbbell(0.98);
      updaters.push((rig, _p, pose) => {
        const twist = pose.dumbbellTwistRad ?? 0;
        dbL.position.copy(rig.leftHandPos);
        dbL.rotation.set(0, twist, 0);
        dbR.position.copy(rig.rightHandPos);
        dbR.rotation.set(0, -twist, 0);
      });
      break;
    }

    case 'decline_ab_bench': {
      // Decline Sit-Up Bench (دراز نشست روی میز شیب‌دار)
      // Sloped ~24° downward toward -X (head lower), foot rollers high at +X
      addBox(group, 1.38, 0.05, 0.08, materials.machineFrame, 0, 0.025, 0);
      addBox(group, 0.08, 0.04, 0.52, materials.machineFrame, -0.62, 0.02, 0);
      addBox(group, 0.08, 0.04, 0.52, materials.machineFrame, 0.62, 0.02, 0);
      // Tall front post (+X) + short rear post (-X)
      addBox(group, 0.07, 0.66, 0.07, materials.machineFrame, 0.46, 0.33, 0);
      addBox(group, 0.06, 0.22, 0.06, materials.machineFrame, -0.52, 0.11, 0);
      // Sloped leather decline board
      addBox(group, 1.18, 0.075, 0.34, materials.leatherPad, -0.04, 0.44, 0, 0, 0, 0.38);
      // Dual foam knee & ankle lock rollers at high +X end
      addCyl(group, 0.06, 0.06, 0.44, materials.leatherPad, 0.46, 0.68, 0, Math.PI / 2, 0, 0, 14);
      addCyl(group, 0.055, 0.055, 0.44, materials.leatherPad, 0.58, 0.48, 0, Math.PI / 2, 0, 0, 14);
      break;
    }

    case 'squat_rack_barbell': {
      // Commercial Half Power Rack + Loaded Olympic Barbell
      [-0.58, 0.58].forEach((zOff) => {
        // Rear and front base stabilizers
        addBox(group, 1.15, 0.045, 0.08, materials.machineFrame, -0.05, 0.022, zOff);
        // Main vertical uprights
        addBox(group, 0.075, 2.08, 0.075, materials.machineFrame, -0.34, 1.04, zOff);
        // Front spotter arms (safety pins)
        addBox(group, 0.56, 0.04, 0.055, materials.machineAccent, -0.06, 0.68, zOff);
        // J-cups
        addBox(group, 0.12, 0.05, 0.08, materials.plateAccent, -0.26, 1.38, zOff);
      });
      // Top pull-up crossbeam & rear stabilizer
      addBox(group, 0.07, 0.07, 1.24, materials.machineFrame, -0.34, 2.06, 0);
      addBox(group, 0.07, 0.06, 1.24, materials.machineFrame, -0.58, 0.14, 0);

      const bar = buildBarbell(1.86, 0.21);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        if (_vDir.lengthSq() > 0.01) {
          _quat.setFromUnitVectors(_vUp, _vDir);
          bar.quaternion.copy(_quat);
        }
      });
      break;
    }

    case 'floor_barbell': {
      // Athletic lifting platform strip + Loaded Olympic Barbell
      addBox(group, 1.55, 0.022, 1.9, materials.leatherPad, 0, 0.011, 0);
      addBox(group, 1.58, 0.012, 0.04, materials.plateAccent, 0, 0.006, 0.94);
      addBox(group, 1.58, 0.012, 0.04, materials.plateAccent, 0, 0.006, -0.94);

      const bar = buildBarbell(1.88, 0.215);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        if (_vDir.lengthSq() > 0.01) {
          _quat.setFromUnitVectors(_vUp, _vDir);
          bar.quaternion.copy(_quat);
        }
      });
      break;
    }

    case 'leg_press_machine': {
      // 45° Angled Plate-Loaded Leg Press Machine
      addBox(group, 1.75, 0.055, 0.72, materials.machineFrame, 0.15, 0.028, 0);
      // Angled backrest & seat pad (-X)
      addBox(group, 0.42, 0.08, 0.44, materials.leatherPad, -0.25, 0.42, 0, 0, 0, 0.16);
      addBox(group, 0.68, 0.08, 0.44, materials.leatherPad, -0.62, 0.74, 0, 0, 0, -0.95);
      addBox(group, 0.07, 0.64, 0.07, materials.machineFrame, -0.58, 0.34, 0, 0, 0, 0.3);
      // Dual grip handles beside seat
      [-0.3, 0.3].forEach((zOff) => {
        addCyl(group, 0.02, 0.02, 0.38, materials.gripAccent, -0.18, 0.48, zOff, 0, 0, Math.PI / 2, 10);
      });
      // Twin diagonal guide rails (+X, +Y at ~38.6°)
      [-0.34, 0.34].forEach((zOff) => {
        addBox(group, 1.55, 0.05, 0.05, materials.machineAccent, 0.35, 0.84, zOff, 0, 0, 0.68);
        addBox(group, 0.07, 1.4, 0.07, materials.machineFrame, 0.92, 0.7, zOff);
      });

      // Dynamic sliding footplate sled aligned orthogonally to the rails
      const sled = new THREE.Group();
      const plateTilt = new THREE.Group();
      plateTilt.rotation.z = -0.89;
      addBox(plateTilt, 0.055, 0.54, 0.66, materials.leatherPad, 0, 0, 0);
      addBox(plateTilt, 0.065, 0.04, 0.66, materials.plateAccent, 0.01, 0.22, 0);
      // Olympic plate pegs mounted cleanly onto carriage sides
      [-0.4, 0.4].forEach((zOff) => {
        addCyl(plateTilt, 0.024, 0.024, 0.24, materials.chrome, 0.08, -0.02, zOff, Math.PI / 2, 0, 0, 10);
        addCyl(plateTilt, 0.185, 0.185, 0.04, materials.rubberPlate, 0.08, -0.02, zOff * 1.15, Math.PI / 2, 0, 0, 18);
        addCyl(plateTilt, 0.115, 0.115, 0.044, materials.plateAccent, 0.08, -0.02, zOff * 1.15, Math.PI / 2, 0, 0, 16);
      });
      sled.add(plateTilt);
      group.add(sled);

      updaters.push((rig) => {
        _vMid.addVectors(rig.leftFootPos, rig.rightFootPos).multiplyScalar(0.5);
        sled.position.set(_vMid.x + 0.06, _vMid.y + 0.04, 0);
      });
      break;
    }

    case 'hip_thrust_bench': {
      // Anchored Low Hip-Thrust Bench behind athlete (-X) + Padded Barbell
      addBox(group, 0.44, 0.36, 0.92, materials.machineFrame, -0.46, 0.18, 0);
      addBox(group, 0.38, 0.08, 0.96, materials.leatherPad, -0.44, 0.38, 0);
      addBox(group, 0.04, 0.04, 0.96, materials.plateAccent, -0.25, 0.38, 0);

      const bar = buildBarbell(1.78, 0.2);
      // Thick foam hip-thrust pad centered on shaft
      addCyl(bar, 0.056, 0.056, 0.44, materials.leatherPad, 0, 0, 0, 0, 0, 0, 14);
      updaters.push((_rig, _p, pose) => {
        bar.position.set(pose.pelvis[0] + 0.06, pose.pelvis[1] + 0.1, pose.pelvis[2]);
        bar.rotation.set(Math.PI / 2, 0, 0);
      });
      break;
    }

    case 'incline_bench_barbell': {
      // 35° Incline Olympic Bench Press Station
      addBox(group, 1.38, 0.05, 0.08, materials.machineFrame, 0, 0.025, 0);
      addBox(group, 0.08, 0.04, 0.56, materials.machineFrame, -0.52, 0.02, 0);
      addBox(group, 0.08, 0.04, 0.56, materials.machineFrame, 0.52, 0.02, 0);
      addBox(group, 0.34, 0.07, 0.3, materials.leatherPad, 0.28, 0.43, 0, 0, 0, 0.14);
      addBox(group, 0.84, 0.075, 0.31, materials.leatherPad, -0.18, 0.67, 0, 0, 0, -0.54);
      addBox(group, 0.06, 0.42, 0.06, materials.machineFrame, 0.24, 0.22, 0);
      addBox(group, 0.06, 0.72, 0.06, materials.machineFrame, -0.34, 0.36, 0);
      [-0.54, 0.54].forEach((zOff) => {
        addBox(group, 0.065, 1.48, 0.065, materials.machineFrame, -0.58, 0.74, zOff);
        addBox(group, 0.12, 0.04, 0.075, materials.machineAccent, -0.52, 1.24, zOff);
        addBox(group, 0.5, 0.04, 0.08, materials.machineFrame, -0.4, 0.02, zOff);
      });
      addBox(group, 0.06, 0.05, 1.12, materials.machineFrame, -0.58, 0.14, 0);

      const bar = buildBarbell(1.78, 0.2);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        if (_vDir.lengthSq() > 0.01) {
          _quat.setFromUnitVectors(_vUp, _vDir);
          bar.quaternion.copy(_quat);
        }
      });
      break;
    }

    case 'seated_cable_row_station': {
      // Commercial Seated Low-Cable Row Tower + Long Seat + Properly Angled Footplates
      const stack = buildWeightStack(1.06, 0, 1.88, 9);
      addBox(group, 1.45, 0.06, 0.14, materials.machineFrame, 0.34, 0.03, 0);
      addBox(group, 0.07, 0.36, 0.07, materials.machineFrame, -0.14, 0.2, 0);
      addBox(group, 0.68, 0.075, 0.32, materials.leatherPad, -0.14, 0.41, 0);
      // Angled dual steel footplates (tilted -0.48 so broad face meets athlete's soles!)
      addBox(group, 0.05, 0.34, 0.46, materials.machineAccent, 0.68, 0.32, 0, 0, 0, -0.48);
      const pulleyOrigin = new THREE.Vector3(0.86, 0.68, 0);
      addCyl(group, 0.055, 0.055, 0.035, materials.plateAccent, pulleyOrigin.x, pulleyOrigin.y, 0, Math.PI / 2, 0, 0, 14);
      const cable = buildDynamicCable();
      const handle = new THREE.Group();
      addCyl(handle, 0.016, 0.016, 0.26, materials.gripAccent, 0, 0, 0, Math.PI / 2, 0, 0, 10);
      group.add(handle);

      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        handle.position.copy(_vMid);
        stretchCylinderBetween(cable, pulleyOrigin, _vMid);
        stack.movingPlates.position.y = stack.baseY + progress * 0.44;
      });
      break;
    }

    case 'cable_face_pull_station': {
      // High-Pulley Cable Tower + Dual Rope Attachment (knot kept cleanly clear of nose!)
      const stack = buildWeightStack(0.95, 0, 2.04, 8);
      const pulleyOrigin = new THREE.Vector3(0.72, 1.56, 0);
      addBox(group, 0.3, 0.055, 0.09, materials.machineFrame, 0.84, 1.56, 0);
      addCyl(group, 0.055, 0.055, 0.035, materials.plateAccent, pulleyOrigin.x, pulleyOrigin.y, 0, Math.PI / 2, 0, 0, 14);

      const mainCable = buildDynamicCable();
      const ropeL = buildDynamicCable();
      const ropeR = buildDynamicCable();

      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        _v1.set(_vMid.x + 0.28, _vMid.y - 0.02, _vMid.z);
        stretchCylinderBetween(mainCable, pulleyOrigin, _v1);
        stretchCylinderBetween(ropeL, _v1, rig.leftHandPos);
        stretchCylinderBetween(ropeR, _v1, rig.rightHandPos);
        stack.movingPlates.position.y = stack.baseY + progress * 0.36;
      });
      break;
    }

    case 'cable_side_raise_station': {
      // Single-Arm Low-Cable Pulley Tower positioned beside athlete (-Z side)
      const stack = buildWeightStack(0, -0.78, 1.98, 8);
      const pulleyOrigin = new THREE.Vector3(0.14, 0.24, -0.58);
      addBox(group, 0.09, 0.055, 0.22, materials.machineFrame, 0.1, 0.24, -0.68);
      addCyl(group, 0.05, 0.05, 0.03, materials.plateAccent, pulleyOrigin.x, pulleyOrigin.y, pulleyOrigin.z, 0, 0, Math.PI / 2, 14);

      const cable = buildDynamicCable();
      const handle = addCyl(group, 0.016, 0.016, 0.14, materials.gripAccent, 0, 0.8, 0, 0, 0, Math.PI / 2, 10);

      updaters.push((rig, progress) => {
        handle.position.copy(rig.rightHandPos);
        stretchCylinderBetween(cable, pulleyOrigin, rig.rightHandPos);
        stack.movingPlates.position.y = stack.baseY + progress * 0.42;
      });
      break;
    }

    case 'dip_station': {
      // Heavy-Duty Parallel Bar Dip Frame
      [-0.29, 0.29].forEach((zOff) => {
        addBox(group, 0.92, 0.045, 0.075, materials.machineFrame, 0, 0.022, zOff);
        addBox(group, 0.068, 1.18, 0.068, materials.machineFrame, -0.34, 0.59, zOff);
        addBox(group, 0.068, 1.18, 0.068, materials.machineFrame, 0.26, 0.59, zOff);
        addCyl(group, 0.022, 0.022, 0.78, materials.gripAccent, -0.04, 1.14, zOff, 0, 0, Math.PI / 2, 12);
      });
      addBox(group, 0.06, 0.06, 0.64, materials.machineFrame, -0.34, 0.12, 0);
      addBox(group, 0.06, 0.06, 0.64, materials.machineFrame, -0.34, 0.62, 0);
      break;
    }

    // ==================== NEW FIXED & PHOTO-PACK STATIONS ====================

    case 'bulgarian_bench': {
      // Rear foot-elevation bench placed strictly BEHIND the athlete (-X = -0.44) so front leg is 100% clear!
      buildFlatBench('z', -0.42, 0, 0.42);
      const dbL = buildDumbbell(0.96);
      const dbR = buildDumbbell(0.96);
      updaters.push((rig) => {
        dbL.position.copy(rig.leftHandPos);
        dbL.rotation.set(0, 0, 0);
        dbR.position.copy(rig.rightHandPos);
        dbR.rotation.set(0, 0, 0);
      });
      break;
    }

    case 'pullup_bar': {
      // Standalone commercial pull-up rig (NO counterweight stack / knee pad)
      [-0.56, 0.56].forEach((xOff) => {
        addBox(group, 0.08, 0.045, 0.92, materials.machineFrame, xOff, 0.022, 0);
        addBox(group, 0.068, 2.28, 0.068, materials.machineFrame, xOff, 1.14, -0.1);
      });
      // Wide knurled overhead bar + angled lime grip zones
      addCyl(group, 0.019, 0.019, 1.24, materials.chrome, 0, 2.22, -0.1, 0, 0, Math.PI / 2, 12);
      addCyl(group, 0.024, 0.024, 0.24, materials.gripAccent, -0.46, 2.22, -0.1, 0, 0, Math.PI / 2, 10);
      addCyl(group, 0.024, 0.024, 0.24, materials.gripAccent, 0.46, 2.22, -0.1, 0, 0, Math.PI / 2, 10);
      // Lower rear cross-brace
      addBox(group, 1.18, 0.05, 0.06, materials.machineFrame, 0, 0.14, -0.42);
      break;
    }

    case 'smith_machine': {
      // Heavy commercial Smith Machine with twin polished vertical chrome guide rails
      [-0.64, 0.64].forEach((zOff) => {
        addBox(group, 1.18, 0.045, 0.08, materials.machineFrame, 0, 0.022, zOff);
        // Rear frame post + vertical chrome guide rail directly at bar X = 0
        addBox(group, 0.075, 2.16, 0.075, materials.machineFrame, -0.28, 1.08, zOff);
        addCyl(group, 0.018, 0.018, 2.12, materials.chrome, 0, 1.08, zOff, 0, 0, 0, 12);
        // Safety hook latch column
        addBox(group, 0.05, 0.05, 0.09, materials.plateAccent, -0.1, 0.68, zOff);
      });
      addBox(group, 0.075, 0.075, 1.36, materials.machineFrame, -0.28, 2.14, 0);
      addBox(group, 0.07, 0.06, 1.36, materials.machineFrame, 0, 2.14, 0);

      const bar = buildBarbell(1.82, 0.2);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.set(0, _vMid.y, 0);
        bar.rotation.set(Math.PI / 2, 0, 0);
      });
      break;
    }

    case 'hack_squat_sled': {
      // 45° Angled Plate-Loaded Hack Squat Machine (هاک اسکوات دستگاه / هاگ پا)
      addBox(group, 1.85, 0.055, 0.78, materials.machineFrame, 0.05, 0.028, 0);
      // Angled diamond footplate at +X side (+0.52, 0.24)
      addBox(group, 0.06, 0.62, 0.68, materials.machineAccent, 0.46, 0.28, 0, 0, 0, -0.78);
      addBox(group, 0.068, 0.04, 0.68, materials.plateAccent, 0.64, 0.46, 0, 0, 0, -0.78);
      // Twin diagonal guide rails rising from +X floor toward -X top
      [-0.36, 0.36].forEach((zOff) => {
        addBox(group, 1.95, 0.055, 0.055, materials.machineFrame, -0.18, 0.96, zOff, 0, 0, -0.78);
        addBox(group, 0.075, 1.65, 0.075, materials.machineFrame, -0.82, 0.82, zOff);
      });
      // Sliding backrest + dual shoulder yoke pads carriage
      const carriage = new THREE.Group();
      const bodyTilt = new THREE.Group();
      bodyTilt.rotation.z = 0.78; // tilts +Y toward -X so back pad supports supine torso!
      addBox(bodyTilt, 0.08, 0.84, 0.4, materials.leatherPad, -0.06, 0, 0);
      // Twin shoulder pads hugging athlete's traps
      [-0.17, 0.17].forEach((zOff) => {
        addBox(bodyTilt, 0.24, 0.1, 0.12, materials.leatherPad, 0.08, 0.38, zOff);
        addCyl(bodyTilt, 0.022, 0.022, 0.22, materials.gripAccent, 0.2, 0.34, zOff * 1.35, 0, 0, Math.PI / 2, 10);
      });
      // Side plate horns on carriage
      [-0.4, 0.4].forEach((zOff) => {
        addCyl(bodyTilt, 0.022, 0.022, 0.22, materials.chrome, -0.06, 0.05, zOff, Math.PI / 2, 0, 0, 10);
        addCyl(bodyTilt, 0.19, 0.19, 0.04, materials.rubberPlate, -0.06, 0.05, zOff * 1.15, Math.PI / 2, 0, 0, 18);
        addCyl(bodyTilt, 0.115, 0.115, 0.044, materials.plateAccent, -0.06, 0.05, zOff * 1.15, Math.PI / 2, 0, 0, 16);
      });
      carriage.add(bodyTilt);
      group.add(carriage);

      updaters.push((_rig, _p, pose) => {
        const cx = (pose.pelvis[0] + pose.chest[0]) * 0.5 - 0.1;
        const cy = (pose.pelvis[1] + pose.chest[1]) * 0.5 - 0.04;
        carriage.position.set(cx, cy, 0);
      });
      break;
    }

    case 'smith_seated_press': {
      // Smith Machine + Upright 85° Shoulder Press Utility Bench
      [-0.62, 0.62].forEach((zOff) => {
        addBox(group, 1.18, 0.045, 0.08, materials.machineFrame, 0, 0.022, zOff);
        addBox(group, 0.075, 2.18, 0.075, materials.machineFrame, -0.32, 1.09, zOff);
        addCyl(group, 0.018, 0.018, 2.14, materials.chrome, 0.06, 1.09, zOff, 0, 0, 0, 12);
      });
      addBox(group, 0.07, 0.07, 1.32, materials.machineFrame, -0.32, 2.16, 0);
      // Upright seated bench facing +X
      addBox(group, 0.07, 0.44, 0.07, materials.machineFrame, -0.02, 0.22, 0);
      addBox(group, 0.42, 0.075, 0.36, materials.leatherPad, 0.02, 0.45, 0);
      addBox(group, 0.08, 0.78, 0.32, materials.leatherPad, -0.2, 0.88, 0, 0, 0, 0.12);

      const bar = buildBarbell(1.78, 0.18);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.set(0.06, _vMid.y, 0);
        bar.rotation.set(Math.PI / 2, 0, 0);
      });
      break;
    }

    case 'dual_cable_crossover': {
      // Twin High-Pulley Crossover Frame for Cross-Cable Rear Delt Fly
      const pulleyL = new THREE.Vector3(-0.76, 1.56, 0.68);
      const pulleyR = new THREE.Vector3(0.76, 1.56, 0.68);
      const stackL = buildWeightStack(-0.92, 0.68, 2.08, 8);
      const stackR = buildWeightStack(0.92, 0.68, 2.08, 8);
      // Top steel bridge connecting towers
      addBox(group, 1.98, 0.065, 0.08, materials.machineFrame, 0, 2.06, 0.68);
      addCyl(group, 0.05, 0.05, 0.032, materials.plateAccent, pulleyL.x, pulleyL.y, pulleyL.z, 0, 0, Math.PI / 2, 12);
      addCyl(group, 0.05, 0.05, 0.032, materials.plateAccent, pulleyR.x, pulleyR.y, pulleyR.z, 0, 0, Math.PI / 2, 12);

      const cableL = buildDynamicCable();
      const cableR = buildDynamicCable();
      const handleL = addCyl(group, 0.016, 0.016, 0.12, materials.gripAccent, 0, 1.2, 0, 0, 0, 0, 8);
      const handleR = addCyl(group, 0.016, 0.016, 0.12, materials.gripAccent, 0, 1.2, 0, 0, 0, 0, 8);

      updaters.push((rig, progress) => {
        // Crossed cables! Left pulley feeds right hand, right pulley feeds left hand!
        handleL.position.copy(rig.leftHandPos);
        handleR.position.copy(rig.rightHandPos);
        stretchCylinderBetween(cableL, pulleyL, rig.rightHandPos);
        stretchCylinderBetween(cableR, pulleyR, rig.leftHandPos);
        stackL.movingPlates.position.y = stackL.baseY + progress * 0.36;
        stackR.movingPlates.position.y = stackR.baseY + progress * 0.36;
      });
      break;
    }

    case 'standing_barbell': {
      // Minimal studio mat + loaded straight/EZ curl barbell tracking athlete's hands
      addBox(group, 1.35, 0.014, 1.15, materials.leatherPad, 0, 0.007, 0);
      const bar = buildBarbell(1.36, 0.145);
      updaters.push((rig) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        bar.position.copy(_vMid);
        _vDir.subVectors(rig.rightHandPos, rig.leftHandPos).normalize();
        if (_vDir.lengthSq() > 0.01) {
          _quat.setFromUnitVectors(_vUp, _vDir);
          bar.quaternion.copy(_quat);
        }
      });
      break;
    }

    case 'cable_preacher_station': {
      // Scott Preacher Bench facing a low cable pulley tower with live taut cable!
      const stack = buildWeightStack(0, 1.02, 1.98, 8);
      const pulleyOrigin = new THREE.Vector3(0, 0.22, 0.78);
      addBox(group, 0.12, 0.2, 0.24, materials.machineFrame, 0, 0.1, 0.86);
      addCyl(group, 0.05, 0.05, 0.032, materials.plateAccent, pulleyOrigin.x, pulleyOrigin.y, pulleyOrigin.z, 0, 0, Math.PI / 2, 12);

      // Scott bench positioned facing +Z toward pulley
      addBox(group, 0.1, 0.045, 0.96, materials.machineFrame, 0, 0.022, 0);
      addBox(group, 0.64, 0.04, 0.075, materials.machineFrame, 0, 0.02, -0.44);
      addBox(group, 0.64, 0.04, 0.075, materials.machineFrame, 0, 0.02, 0.44);
      addBox(group, 0.065, 0.48, 0.065, materials.machineFrame, 0, 0.24, -0.26);
      addBox(group, 0.36, 0.07, 0.34, materials.leatherPad, 0, 0.5, -0.26);
      addBox(group, 0.07, 0.88, 0.07, materials.machineFrame, 0, 0.44, 0.26);
      addBox(group, 0.58, 0.46, 0.085, materials.leatherPad, 0, 0.92, 0.22, -0.74, 0, 0);

      const curlBar = new THREE.Group();
      addCyl(curlBar, 0.017, 0.017, 0.64, materials.knurledSteel, 0, 0, 0, 0, 0, Math.PI / 2, 12);
      addCyl(curlBar, 0.024, 0.024, 0.08, materials.gripAccent, 0, 0, 0, 0, 0, Math.PI / 2, 10);
      group.add(curlBar);
      const cable = buildDynamicCable();

      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        curlBar.position.copy(_vMid);
        stretchCylinderBetween(cable, pulleyOrigin, _vMid);
        stack.movingPlates.position.y = stack.baseY + progress * 0.42;
      });
      break;
    }

    case 'incline_chest_press_machine': {
      // Authentic Hammer Strength / DHZ Iso-Lateral Plate-Loaded Incline Press (پرس بالاسینه دستگاه)
      // Heavy H-base frame & front foot cross-brace
      addBox(group, 1.56, 0.06, 0.12, materials.machineFrame, -0.06, 0.03, 0);
      addBox(group, 0.11, 0.05, 0.92, materials.machineFrame, -0.74, 0.025, 0);
      addBox(group, 0.11, 0.05, 0.78, materials.machineFrame, 0.58, 0.025, 0);

      // Angled ergonomic seat, backrest (~44° reclined) & headrest matching athlete torso
      addBox(group, 0.07, 0.42, 0.07, materials.machineFrame, 0.2, 0.21, 0);
      addBox(group, 0.36, 0.072, 0.35, materials.leatherPad, 0.19, 0.44, 0, 0, 0, 0.24);
      addBox(group, 0.68, 0.075, 0.34, materials.leatherPad, -0.14, 0.71, 0, 0, 0, -0.74);
      addBox(group, 0.22, 0.072, 0.26, materials.leatherPad, -0.34, 0.95, 0, 0, 0, -0.74);
      addBox(group, 0.065, 0.72, 0.065, materials.chrome, -0.28, 0.42, 0, 0, 0, 0.36);

      // Twin heavy tilted A-frame steel gantry towers behind shoulders + wide overhead pivot axle
      [-0.39, 0.39].forEach((zOff) => {
        addBox(group, 0.085, 1.62, 0.085, materials.machineFrame, -0.62, 0.81, zOff, 0, 0, -0.08);
        addBox(group, 0.065, 1.1, 0.065, materials.machineFrame, -0.44, 0.5, zOff, 0, 0, 0.32);
        // Bearing collar housing cap
        addCyl(group, 0.062, 0.062, 0.075, materials.chrome, -0.56, 1.56, zOff, Math.PI / 2, 0, 0, 14);
      });
      addBox(group, 0.08, 0.08, 0.88, materials.machineFrame, -0.56, 1.56, 0);
      addBox(group, 0.07, 0.07, 0.84, materials.machineFrame, -0.64, 1.05, 0);
      addCyl(group, 0.03, 0.03, 0.94, materials.chrome, -0.56, 1.56, 0, Math.PI / 2, 0, 0, 14);

      // Two independent articulated square-tube iso-lateral lever arm assemblies
      const buildIsoArm = (side: -1 | 1) => {
        const pivot = new THREE.Group();
        pivot.position.set(-0.56, 1.56, side * 0.39);
        // Upper heavy square arm extending downward & forward to elbow bend
        addBox(pivot, 0.072, 0.68, 0.065, materials.machineAccent, 0.24, -0.25, 0, 0, 0, 0.72);
        // Lower forward arm extending into the press handle
        addBox(pivot, 0.062, 0.42, 0.058, materials.machineAccent, 0.54, -0.54, -side * 0.02, 0, 0, 0.46);
        // Horizontal press handle + lime knurled grip zone
        addCyl(pivot, 0.022, 0.022, 0.22, materials.chrome, 0.59, -0.62, -side * 0.08, Math.PI / 2, 0, 0, 12);
        addCyl(pivot, 0.026, 0.026, 0.14, materials.gripAccent, 0.59, -0.62, -side * 0.08, Math.PI / 2, 0, 0, 12);
        // Side Olympic weight horn bracket extending outward with dual stacked bumper plates
        addCyl(pivot, 0.024, 0.024, 0.28, materials.chrome, 0.36, -0.36, side * 0.14, Math.PI / 2, 0, 0, 12);
        addCyl(pivot, 0.175, 0.175, 0.04, materials.rubberPlate, 0.36, -0.36, side * 0.16, Math.PI / 2, 0, 0, 20);
        addCyl(pivot, 0.115, 0.115, 0.044, materials.plateAccent, 0.36, -0.36, side * 0.16, Math.PI / 2, 0, 0, 18);
        addCyl(pivot, 0.135, 0.135, 0.036, materials.rubberPlate, 0.36, -0.36, side * 0.215, Math.PI / 2, 0, 0, 18);
        addCyl(pivot, 0.045, 0.045, 0.034, materials.chrome, 0.36, -0.36, side * 0.26, Math.PI / 2, 0, 0, 12);
        group.add(pivot);
        return pivot;
      };
      const armL = buildIsoArm(-1);
      const armR = buildIsoArm(1);

      updaters.push((rig, progress) => {
        // Pivot smoothly from upper-chest stretch upward & slightly inward (converging press arc)
        const pitchL = Math.atan2(rig.leftHandPos.y - 1.56, rig.leftHandPos.x + 0.56);
        const pitchR = Math.atan2(rig.rightHandPos.y - 1.56, rig.rightHandPos.x + 0.56);
        armL.rotation.z = pitchL + 0.81;
        armR.rotation.z = pitchR + 0.81;
        // Subtle inward convergence toward lockout
        armL.rotation.y = -progress * 0.09;
        armR.rotation.y = progress * 0.09;
      });
      break;
    }

    case 'high_cable_crossover_station': {
      // Wide Twin High-Pulley Crossover Frame (کراس‌اوور سیم‌کش از بالا)
      const pulleyL = new THREE.Vector3(-0.34, 1.98, -0.88);
      const pulleyR = new THREE.Vector3(-0.34, 1.98, 0.88);
      const stackL = buildWeightStack(-0.46, -0.96, 2.14, 8);
      const stackR = buildWeightStack(-0.46, 0.96, 2.14, 8);
      // Top cross-bridge beam connecting twin towers cleanly behind head
      addBox(group, 0.085, 0.065, 2.02, materials.machineFrame, -0.46, 2.12, 0);
      addCyl(group, 0.052, 0.052, 0.032, materials.plateAccent, pulleyL.x, pulleyL.y, pulleyL.z, 0, 0, Math.PI / 2, 12);
      addCyl(group, 0.052, 0.052, 0.032, materials.plateAccent, pulleyR.x, pulleyR.y, pulleyR.z, 0, 0, Math.PI / 2, 12);
      // Subtle floor mat zone
      addBox(group, 1.3, 0.014, 1.4, materials.leatherPad, 0.08, 0.007, 0);

      const cableL = buildDynamicCable();
      const cableR = buildDynamicCable();
      const handleL = addCyl(group, 0.017, 0.017, 0.12, materials.gripAccent, 0, 1.2, 0, 0, 0, 0, 8);
      const handleR = addCyl(group, 0.017, 0.017, 0.12, materials.gripAccent, 0, 1.2, 0, 0, 0, 0, 8);

      updaters.push((rig, progress) => {
        handleL.position.copy(rig.leftHandPos);
        handleR.position.copy(rig.rightHandPos);
        stretchCylinderBetween(cableL, pulleyL, rig.leftHandPos);
        stretchCylinderBetween(cableR, pulleyR, rig.rightHandPos);
        stackL.movingPlates.position.y = stackL.baseY + progress * 0.44;
        stackR.movingPlates.position.y = stackR.baseY + progress * 0.44;
      });
      break;
    }

    case 'overhead_cable_rope_station': {
      // Single rear cable column with high pulley (clears head/neck cleanly) & tricep rope
      const stack = buildWeightStack(-0.92, 0, 2.08, 9);
      const pulleyOrigin = new THREE.Vector3(-0.74, 1.88, 0);
      addBox(group, 0.22, 0.14, 0.14, materials.machineFrame, -0.82, 1.88, 0);
      addCyl(group, 0.052, 0.052, 0.032, materials.plateAccent, pulleyOrigin.x, pulleyOrigin.y, pulleyOrigin.z, Math.PI / 2, 0, 0, 12);
      addBox(group, 1.35, 0.014, 1.05, materials.leatherPad, 0.12, 0.007, 0);

      const cable = buildDynamicCable();
      const ropeL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 1, 8)), materials.leatherPad);
      const ropeR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 1, 8)), materials.leatherPad);
      const knot = addCyl(group, 0.026, 0.026, 0.05, materials.gripAccent, 0, 1.6, 0, 0, 0, 0, 10);
      const knobL = new THREE.Mesh(track(new THREE.SphereGeometry(0.026, 10, 8)), materials.gripAccent);
      const knobR = new THREE.Mesh(track(new THREE.SphereGeometry(0.026, 10, 8)), materials.gripAccent);
      group.add(ropeL, ropeR, knobL, knobR);

      const _ropeKnot = new THREE.Vector3();
      updaters.push((rig, progress) => {
        _vMid.addVectors(rig.leftHandPos, rig.rightHandPos).multiplyScalar(0.5);
        _ropeKnot.set(_vMid.x - 0.12, _vMid.y + 0.02, _vMid.z);
        knot.position.copy(_ropeKnot);
        knobL.position.copy(rig.leftHandPos);
        knobR.position.copy(rig.rightHandPos);
        stretchCylinderBetween(cable, pulleyOrigin, _ropeKnot);
        stretchCylinderBetween(ropeL, _ropeKnot, rig.leftHandPos);
        stretchCylinderBetween(ropeR, _ropeKnot, rig.rightHandPos);
        stack.movingPlates.position.y = stack.baseY + progress * 0.44;
      });
      break;
    }
  }

  return {
    group,
    update: (rig, progress, pose) => {
      for (let i = 0; i < updaters.length; i++) {
        updaters[i](rig, progress, pose);
      }
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
    },
  };
}
