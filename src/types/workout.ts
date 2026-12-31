export type Language = 'fa' | 'en';

export interface LocalizedText {
  fa: string;
  en: string;
}

export type DayId = string;

export type WeightUnit = 'kg' | 'lb';
export type WeekStartDay = 'saturday' | 'monday' | 'sunday';

export type MuscleId =
  | 'chest'
  | 'upper_chest'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'traps'
  | 'lats'
  | 'mid_back'
  | 'lower_back'
  | 'biceps'
  | 'brachialis'
  | 'forearms'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'hip_flexors';

export type EquipmentCategory =
  | 'bodyweight'
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bench';

export type ExerciseType = 'compound' | 'isolation';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type RestCategory = 'heavy_compound' | 'moderate_compound' | 'isolation' | 'abs';
export type EffortTrackingMode = 'off' | 'simple' | 'rir';

/**
 * Clarifies how weight is interpreted and counted in volume math:
 * - 'total': Barbell or machine stack total weight (kg)
 * - 'per_dumbbell': Weight of EACH individual dumbbell (volume = weight * 2 * reps)
 * - 'bodyweight_optional': Primarily bodyweight (Push-ups, Pull-ups, Bench Dips); user can log 0 or added/assisted kg
 * - 'bodyweight_only': Pure bodyweight movement (Bodyweight Squat, Crunches, Knee Raise)
 */
export type WeightMode =
  | 'total'
  | 'per_dumbbell'
  | 'assisted_counterweight'
  | 'bodyweight_optional'
  | 'bodyweight_only';

export type MotionPatternId =
  | 'pushup'
  | 'barbell_bench'
  | 'dumbbell_bench'
  | 'chest_fly'
  | 'incline_db_press'
  | 'machine_chest_press'
  | 'machine_biceps_curl'
  | 'preacher_curl'
  | 'alt_db_curl'
  | 'wrist_curl'
  | 'captains_chair_knee_raise'
  | 'pullup'
  | 'lat_pulldown'
  | 'seated_row_hrow'
  | 'tbar_row'
  | 'bent_over_db_row'
  | 'machine_triceps_ext'
  | 'overhead_triceps_ext'
  | 'bench_dips'
  | 'back_extension'
  | 'leg_extension'
  | 'bodyweight_squat'
  | 'lying_leg_curl'
  | 'seated_calf_raise'
  | 'db_shoulder_press'
  | 'db_lateral_raise'
  | 'db_front_raise'
  | 'reverse_fly'
  | 'db_shrugs'
  | 'crunches'
  | 'barbell_squat'
  | 'romanian_deadlift'
  | 'conventional_deadlift'
  | 'barbell_ohp'
  | 'leg_press'
  | 'bulgarian_split_squat'
  | 'walking_lunge'
  | 'hip_thrust'
  | 'incline_barbell_bench'
  | 'seated_cable_row'
  | 'cable_lateral_raise'
  | 'cable_face_pull'
  | 'parallel_bar_dips'
  | 'hammer_curl'
  | 'plank'
  | 'wide_grip_pull_up'
  | 'smith_machine_squat'
  | 'hack_squat_machine'
  | 'smith_seated_shoulder_press'
  | 'reverse_grip_ohp'
  | 'arnold_press'
  | 'cable_rear_delt_crossover'
  | 'barbell_upright_row'
  | 'barbell_bicep_curl'
  | 'cable_preacher_curl'
  | 'incline_machine_chest_press'
  | 'incline_neutral_db_press'
  | 'high_cable_crossover'
  | 'overhead_cable_triceps_ext'
  | 'close_grip_bench_press'
  | 'close_grip_push_up'
  | 'barbell_curl_half_full'
  | 'dumbbell_sumo_squat'
  | 'standing_calf_raise'
  | 'machine_behind_neck_press'
  | 'incline_rear_delt_raise'
  | 'single_arm_cable_rear_delt'
  | 'neutral_db_shoulder_press'
  | 'hanging_leg_raise'
  | 'floor_crunch'
  | 'jump_rope'
  | 'wide_grip_cable_row'
  | 'incline_db_row'
  | 'vbar_lat_pulldown'
  | 'dumbbell_pullover'
  | 'lying_barbell_triceps_ext'
  | 'neck_flexion'
  | 'incline_dumbbell_fly'
  | 'decline_barbell_bench'
  | 'close_grip_barbell_curl'
  | 'barbell_wrist_curl'
  | 'warmup_cardio'
  | 'warmup_arm_circles'
  | 'warmup_scap_wrist'
  | 'warmup_overhead_lat'
  | 'warmup_torso_twist'
  | 'warmup_leg_swings'
  | 'warmup_cat_cow';

export interface MistakeItem {
  title: LocalizedText;
  whyItHappens: LocalizedText;
  whyItMatters: LocalizedText;
  howToFix: LocalizedText;
}

export interface EquipmentVariationOption {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  cueAdjustment: LocalizedText;
}

export interface Exercise {
  id: string;
  dayId: DayId;
  order: number;
  nameFa: string;
  nameEn: string;
  prescribedSets: number;
  targetReps: number;
  equipmentCategory: EquipmentCategory;
  equipmentLabel: LocalizedText;
  exerciseType: ExerciseType;
  difficulty: DifficultyLevel;
  restCategory: RestCategory;
  weightMode: WeightMode;
  weightIncrementKg: number; // e.g., 2.5 for barbell, 2 for dumbbell, 2.5/5 for machine, 0 for bodyweight
  motionPattern: MotionPatternId;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  // 20-point detailed coaching guide
  whatItImproves: LocalizedText;
  startingPosition: LocalizedText;
  stepByStep: LocalizedText[];
  breathing: LocalizedText;
  rangeOfMotion: LocalizedText;
  tempo: {
    eccentric: string;
    pause: string;
    concentric: string;
    explanation: LocalizedText;
  };
  postureAlignment: LocalizedText;
  bodyStabilization: LocalizedText;
  whereToFeel: LocalizedText;
  whatNotToFeel: LocalizedText;
  coachTips: LocalizedText[];
  mistakes: MistakeItem[];
  safetyConsiderations: LocalizedText;
  spotterGuidance: LocalizedText;
  easierVariations: LocalizedText[];
  harderVariations: LocalizedText[];
  warmupProtocol: LocalizedText;
  // Optional equipment ambiguity clarifier (for Persian gym names like "اچ جفت" and "پشت بازو سوئیسی")
  isAmbiguousName?: boolean;
  ambiguityNote?: LocalizedText;
  variationOptions?: EquipmentVariationOption[];
  // Reputable external reference library names (no invented/broken URLs)
  referenceSources: string[];
}

export interface SetLog {
  id: string;
  setNumber: number;
  isWarmup: boolean;
  weightKg: number;
  reps: number;
  rir: number | null; // 0 to 5+
  completed: boolean;
  notes?: string;
  completedAt?: string;
}

export interface ExerciseLog {
  exerciseId: string;
  selectedVariationId?: string;
  sets: SetLog[];
  exerciseNotes?: string;
}

export interface PlanExerciseEntry {
  exerciseId: string;
  prescribedSets: number;
  targetReps: number;
  restSecondsOverride?: number;
  notes?: string;
}

export interface WorkoutDayConfig {
  id: string;
  name: LocalizedText;
  focusTag?: LocalizedText;
  exercises: PlanExerciseEntry[];
  coachNote?: LocalizedText;
  presetKey?: string;
}

export type ProgramCategory =
  | 'custom'
  | 'ppl'
  | 'upper_lower'
  | 'full_body'
  | 'athletic_5day'
  | 'classic_3day';

export interface WorkoutProgram {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  daysPerWeekGoal: number;
  category: ProgramCategory;
  difficulty: DifficultyLevel;
  isTemplate?: boolean;
  updatedAt: string;
  days: WorkoutDayConfig[];
}

export interface ResolvedExercise extends Exercise {
  restSecondsOverride?: number;
  planNotes?: string;
}

export interface WorkoutSession {
  id: string;
  programId?: string;
  dayId: DayId;
  dayNameSnapshot?: LocalizedText;
  dateISO: string; // YYYY-MM-DD
  startedAt: string;
  completedAt: string;
  durationMinutes: number;
  exercises: ExerciseLog[];
  sessionNotes?: string;
}

export interface ActiveWorkoutDraft {
  programId?: string;
  dayId: DayId;
  dayNameSnapshot?: LocalizedText;
  startedAt: string;
  pausedAt?: string | null;
  accumulatedPausedMs?: number;
  currentExerciseIndex: number;
  exercises: ExerciseLog[];
  warmupCheckedIds: string[];
  sessionNotes?: string;
}

export interface CalibrationRecord {
  exerciseId: string;
  updatedAt: string;
  testWeightKg: number;
  testReps: number;
  reportedRir: number;
  difficultyRating: 'easy' | 'moderate' | 'hard' | 'very_hard';
  recommendedStartWeightKg: number;
  targetReps: number;
  targetRirMin: number;
  targetRirMax: number;
  notes?: string;
}

export interface BodyMeasurement {
  id: string;
  dateISO: string;
  bodyWeightKg: number;
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  thighCm?: number;
  notes?: string;
}

export interface UserProfile {
  name: string;
  age?: number;
  bodyWeightKg?: number;
  heightCm?: number;
  experienceLevel: 'beginner' | 'novice' | 'intermediate' | 'advanced';
  monthsTraining?: number;
  injuriesOrLimitations: string;
  knownStrengthNotes: string;
  assessmentCompleted: boolean;
  walksToGym?: boolean;
}

export interface RestSettings {
  heavy_compound: number; // seconds, default 150 (2.5 min)
  moderate_compound: number; // seconds, default 120 (2 min)
  isolation: number; // seconds, default 90 (1.5 min)
  abs: number; // seconds, default 60 (1 min)
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface CoachingInsight {
  id: string;
  severity: 'positive' | 'info' | 'caution';
  category: 'progression' | 'recovery' | 'technique' | 'consistency' | 'onboarding' | 'balance';
  exerciseId?: string;
  title: LocalizedText;
  message: LocalizedText;
}

export interface AppState {
  schemaVersion: number;
  onboardingCompleted: boolean;
  weightUnit: WeightUnit;
  weekStartDay: WeekStartDay;
  language: Language;
  effortTrackingMode: EffortTrackingMode;
  profile: UserProfile;
  restSettings: RestSettings;
  programs: WorkoutProgram[];
  activeProgramId: string;
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  calibrations: Record<string, CalibrationRecord>;
  selectedVariations: Record<string, string>;
  favoriteExerciseIds: string[];
  bodyMeasurements: BodyMeasurement[];
  completedWarmupsCount?: number;
  warmupHistoryDates?: string[];
}

export interface ProgressionRecommendation {
  status: 'increase' | 'maintain' | 'deload_check' | 'calibrate' | 'bodyweight_progress';
  recommendedWeightKg: number | null;
  lastWorkingWeightKg: number | null;
  lastRepsSummary: string;
  lastAvgRir: number | null;
  message: LocalizedText;
}

export interface PersonalRecordItem {
  exerciseId: string;
  type: 'max_weight' | 'max_reps' | 'best_volume';
  value: number;
  previousValue: number;
}

export interface SessionSummaryMetrics {
  exercisesCompleted: number;
  totalExercisesInDay: number;
  workingSetsCompleted: number;
  warmupSetsCompleted: number;
  totalWorkingReps: number;
  totalVolumeKg: number;
  durationMinutes: number;
  personalRecords: PersonalRecordItem[];
  volumeDeltaPct: number | null;
  repsDelta: number | null;
}

export type NavTab = 'dashboard' | 'plan' | 'warmup' | 'library' | 'progress' | 'profile';
