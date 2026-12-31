import { MotionPatternId } from '../../types/workout';

export type Vec3 = [number, number, number];

export type CameraPresetId = 'three_quarter' | 'side' | 'front' | 'top';

export type Equipment3DType =
  | 'floor_mat'
  | 'flat_bench_barbell'
  | 'flat_bench_db'
  | 'incline_bench_db'
  | 'pec_deck_fly'
  | 'mechanical_chest_press'
  | 'cable_low_curl'
  | 'preacher_bench'
  | 'standing_db'
  | 'wrist_bench'
  | 'captains_chair'
  | 'assisted_pullup'
  | 'lat_pulldown_machine'
  | 'chest_supported_hrow'
  | 'tbar_landmine'
  | 'one_arm_bench_row'
  | 'cable_high_pushdown'
  | 'seated_overhead_db'
  | 'bench_dips'
  | 'roman_chair'
  | 'leg_ext_machine'
  | 'lying_curl_machine'
  | 'seated_calf_machine'
  | 'seated_shoulder_press'
  | 'reverse_pec_deck'
  | 'decline_ab_bench'
  | 'squat_rack_barbell'
  | 'floor_barbell'
  | 'leg_press_machine'
  | 'hip_thrust_bench'
  | 'incline_bench_barbell'
  | 'seated_cable_row_station'
  | 'cable_face_pull_station'
  | 'cable_side_raise_station'
  | 'dip_station'
  | 'bulgarian_bench'
  | 'pullup_bar'
  | 'smith_machine'
  | 'hack_squat_sled'
  | 'smith_seated_press'
  | 'dual_cable_crossover'
  | 'standing_barbell'
  | 'cable_preacher_station'
  | 'incline_chest_press_machine'
  | 'high_cable_crossover_station'
  | 'overhead_cable_rope_station';

/**
 * Full 3D anatomical keyframe pose in meters (Y-up, right-handed, floor at y = 0).
 * Athlete generally faces +Z (front) or +X (side) depending on the machine layout.
 */
export interface Pose3D {
  pelvis: Vec3;
  chest: Vec3;
  head: Vec3;
  /** Direction the athlete's face/chest looks toward (normalized internally) */
  facingDir: Vec3;
  /** Shoulder width offset perpendicular to torso up & facing */
  shoulderSpread?: number;
  hipSpread?: number;
  leftHand: Vec3;
  rightHand: Vec3;
  leftFoot: Vec3;
  rightFoot: Vec3;
  /** Pole hint vectors telling the 2-bone IK solver which direction elbows & knees bend */
  leftElbowPole: Vec3;
  rightElbowPole: Vec3;
  leftKneePole: Vec3;
  rightKneePole: Vec3;
  /** Optional explicit shoulder positions (e.g. for shrugs elevation) */
  shoulderLift?: number;
  /** Optional dumbbell orientation override ('horizontal' | 'vertical' | 'hammer') */
  gripStyle?: 'bar' | 'dumbbell_horiz' | 'dumbbell_hammer' | 'dumbbell_overhead_single';
  /** Optional extra yaw angle in radians for continuous rotational moves (e.g. Arnold Press) */
  dumbbellTwistRad?: number;
}

export interface Exercise3DConfig {
  pattern: MotionPatternId;
  equipment: Equipment3DType;
  start: Pose3D;
  peak: Pose3D;
  /** Optional mid-point override for alternating or curved movements */
  alternating?: boolean;
  /** True when start -> peak represents lowering/eccentric (squats, push-ups, dips, RDL) */
  loweringFirst?: boolean;
  /** True for static holds like plank */
  isIsometric?: boolean;
  /** Continuous procedural override for fluid mobility warm-up loops */
  cyclicOverride?: 'arm_circles' | 'leg_swings' | 'torso_twist' | 'march' | 'overhead_lat' | 'scap_prep' | 'half_full_curl' | 'jump_rope';
  /** Recommended camera framing */
  defaultCamera: CameraPresetId;
  cameraTarget: Vec3;
  cameraDistance: number;
  /** Cycle duration in seconds for 1 full realistic repetition */
  cycleSeconds: number;
}
