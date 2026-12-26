import {
  CoachingInsight,
  Exercise,
  Language,
  LocalizedText,
  MuscleId,
  ResolvedExercise,
  RestSettings,
  WeightUnit,
  WorkoutDayConfig,
  WorkoutProgram,
} from '../types/workout';
import { toFaDigits } from '../data/i18n';

const KG_TO_LB = 2.20462262;

export function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function toDisplayWeight(kg: number, unit: WeightUnit): number {
  if (!Number.isFinite(kg) || kg <= 0) return 0;
  if (unit === 'lb') {
    return Math.round(kg * KG_TO_LB * 2) / 2;
  }
  return Math.round(kg * 100) / 100;
}

export function fromDisplayWeight(value: number, unit: WeightUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (unit === 'lb') {
    return Math.round((value / KG_TO_LB) * 4) / 4;
  }
  return Math.round(value * 100) / 100;
}

export function formatWeightValue(kg: number, unit: WeightUnit, lang: Language = 'en'): string {
  const converted = toDisplayWeight(kg, unit);
  const rounded = Number.isInteger(converted) ? String(converted) : converted.toFixed(1).replace(/\.0$/, '');
  if (lang === 'fa') {
    return `${toFaDigits(rounded)} ${unit === 'lb' ? 'پوند' : 'کیلو'}`;
  }
  return `${rounded} ${unit}`;
}

export function formatVolumeValue(volumeKg: number, unit: WeightUnit, lang: Language = 'en'): string {
  const val = unit === 'lb' ? Math.round(volumeKg * KG_TO_LB) : Math.round(volumeKg);
  const formatted = val.toLocaleString('en-US');
  if (lang === 'fa') {
    return `${toFaDigits(formatted.replace(/,/g, '٬'))} ${unit === 'lb' ? 'پوند' : 'کیلو'}`;
  }
  return `${formatted} ${unit}`;
}

export function getExerciseRestSeconds(
  ex: Pick<Exercise, 'restCategory'> & { restSecondsOverride?: number },
  restSettings: RestSettings
): number {
  if (ex.restSecondsOverride && ex.restSecondsOverride > 0) {
    return ex.restSecondsOverride;
  }
  return restSettings[ex.restCategory] ?? 90;
}

/**
 * Hydrates a WorkoutDayConfig's PlanExerciseEntry array into full ResolvedExercise objects
 * carrying the plan's custom sets, reps, rest overrides, notes, and ordering.
 */
export function resolveDayExercises(
  day: WorkoutDayConfig | undefined,
  exercisesById: Record<string, Exercise>
): ResolvedExercise[] {
  if (!day) return [];
  const resolved: ResolvedExercise[] = [];
  day.exercises.forEach((entry, idx) => {
    const base = exercisesById[entry.exerciseId];
    if (!base) return;
    resolved.push({
      ...base,
      dayId: day.id,
      order: idx + 1,
      prescribedSets: Math.max(1, entry.prescribedSets),
      targetReps: Math.max(1, entry.targetReps),
      restSecondsOverride: entry.restSecondsOverride,
      planNotes: entry.notes,
    });
  });
  return resolved;
}

export function getActiveProgram(
  programs: WorkoutProgram[],
  activeProgramId: string
): WorkoutProgram | undefined {
  return programs.find((p) => p.id === activeProgramId) ?? programs[0];
}

export function findDayInPrograms(
  programs: WorkoutProgram[],
  dayId: string,
  preferredProgramId?: string
): { program: WorkoutProgram; day: WorkoutDayConfig; dayIndex: number } | null {
  if (preferredProgramId) {
    const prog = programs.find((p) => p.id === preferredProgramId);
    if (prog) {
      const idx = prog.days.findIndex((d) => d.id === dayId);
      if (idx !== -1) return { program: prog, day: prog.days[idx], dayIndex: idx };
    }
  }
  for (const prog of programs) {
    const idx = prog.days.findIndex((d) => d.id === dayId);
    if (idx !== -1) return { program: prog, day: prog.days[idx], dayIndex: idx };
  }
  return null;
}

export function getDayPrimaryMuscles(
  day: WorkoutDayConfig | undefined,
  exercisesById: Record<string, Exercise>
): MuscleId[] {
  if (!day) return [];
  const set = new Set<MuscleId>();
  day.exercises.forEach((entry) => {
    const ex = exercisesById[entry.exerciseId];
    ex?.primaryMuscles.forEach((m) => set.add(m));
  });
  return Array.from(set);
}

export function getDaySecondaryMuscles(
  day: WorkoutDayConfig | undefined,
  exercisesById: Record<string, Exercise>
): MuscleId[] {
  if (!day) return [];
  const primary = new Set<MuscleId>(getDayPrimaryMuscles(day, exercisesById));
  const secondary = new Set<MuscleId>();
  day.exercises.forEach((entry) => {
    const ex = exercisesById[entry.exerciseId];
    ex?.secondaryMuscles.forEach((m) => {
      if (!primary.has(m)) secondary.add(m);
    });
  });
  return Array.from(secondary);
}

export function summarizeDaySubtitle(
  day: WorkoutDayConfig,
  exercisesById: Record<string, Exercise>,
  lang: Language
): string {
  const valid = day.exercises.filter((e) => Boolean(exercisesById[e.exerciseId]));
  const totalSets = valid.reduce((sum, e) => sum + Math.max(1, e.prescribedSets), 0);
  if (lang === 'fa') {
    return `${toFaDigits(valid.length)} حرکت · ${toFaDigits(totalSets)} ست کاری`;
  }
  return `${valid.length} Exercise${valid.length === 1 ? '' : 's'} · ${totalSets} Sets`;
}

export type VolumeBand = 'none' | 'low' | 'optimal' | 'high' | 'excessive';

export interface MuscleVolumeStat {
  muscle: MuscleId;
  directSets: number;
  indirectSets: number;
  effectiveSets: number;
  band: VolumeBand;
}

export interface ProgramBalanceAnalysis {
  totalExercises: number;
  totalWeeklySets: number;
  muscleStats: Record<MuscleId, MuscleVolumeStat>;
  muscleHeatIntensity: Partial<Record<MuscleId, number>>;
  pushSets: number;
  pullSets: number;
  upperSets: number;
  lowerSets: number;
  quadSets: number;
  hingeSets: number;
  pushPullRatio: number | null;
  upperLowerRatio: number | null;
  insights: CoachingInsight[];
  balanceScore: number; // 0-100
}

const ALL_MUSCLES: MuscleId[] = [
  'chest',
  'upper_chest',
  'front_delts',
  'side_delts',
  'rear_delts',
  'traps',
  'lats',
  'mid_back',
  'lower_back',
  'biceps',
  'brachialis',
  'forearms',
  'triceps',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'abs',
  'hip_flexors',
];

const CORE_MAJOR_MUSCLES: MuscleId[] = [
  'chest',
  'lats',
  'mid_back',
  'front_delts',
  'side_delts',
  'quads',
  'hamstrings',
  'glutes',
  'biceps',
  'triceps',
  'abs',
];

function classifyMuscleBand(effectiveSets: number): VolumeBand {
  if (effectiveSets <= 0) return 'none';
  if (effectiveSets < 6) return 'low';
  if (effectiveSets <= 16) return 'optimal';
  if (effectiveSets <= 22) return 'high';
  return 'excessive';
}

/**
 * Dynamically analyzes ANY WorkoutProgram for weekly muscle volume, movement balance,
 * single-session overload risks, and actionable coaching guidance.
 */
export function analyzeProgramBalance(
  program: WorkoutProgram,
  exercisesById: Record<string, Exercise>
): ProgramBalanceAnalysis {
  const muscleStats = {} as Record<MuscleId, MuscleVolumeStat>;
  for (const m of ALL_MUSCLES) {
    muscleStats[m] = { muscle: m, directSets: 0, indirectSets: 0, effectiveSets: 0, band: 'none' };
  }

  let totalExercises = 0;
  let totalWeeklySets = 0;
  let pushSets = 0;
  let pullSets = 0;
  let upperSets = 0;
  let lowerSets = 0;
  let quadSets = 0;
  let hingeSets = 0;

  const sessionOverloads: Array<{ dayName: LocalizedText; muscle: MuscleId; sets: number }> = [];

  for (const day of program.days) {
    const dayDirect: Partial<Record<MuscleId, number>> = {};

    for (const entry of day.exercises) {
      const ex = exercisesById[entry.exerciseId];
      if (!ex) continue;
      const sets = Math.max(1, entry.prescribedSets);
      totalExercises += 1;
      totalWeeklySets += sets;

      ex.primaryMuscles.forEach((m) => {
        muscleStats[m].directSets += sets;
        dayDirect[m] = (dayDirect[m] ?? 0) + sets;
      });
      ex.secondaryMuscles.forEach((m) => {
        if (!ex.primaryMuscles.includes(m)) {
          muscleStats[m].indirectSets += sets;
        }
      });

      const prim = new Set(ex.primaryMuscles);
      if (prim.has('chest') || prim.has('upper_chest') || prim.has('front_delts') || prim.has('triceps')) {
        pushSets += sets;
      }
      if (prim.has('lats') || prim.has('mid_back') || prim.has('rear_delts') || prim.has('biceps') || prim.has('brachialis')) {
        pullSets += sets;
      }
      if (
        prim.has('quads') ||
        prim.has('hamstrings') ||
        prim.has('glutes') ||
        prim.has('calves')
      ) {
        lowerSets += sets;
      } else if (!prim.has('abs') && !prim.has('hip_flexors')) {
        upperSets += sets;
      }

      if (prim.has('quads')) quadSets += sets;
      if (prim.has('hamstrings') || prim.has('glutes')) hingeSets += sets;
    }

    (Object.entries(dayDirect) as Array<[MuscleId, number]>).forEach(([m, sets]) => {
      if (sets >= 12 && m !== 'abs') {
        sessionOverloads.push({ dayName: day.name, muscle: m, sets });
      }
    });
  }

  const muscleHeatIntensity: Partial<Record<MuscleId, number>> = {};
  for (const m of ALL_MUSCLES) {
    const stat = muscleStats[m];
    stat.effectiveSets = Math.round((stat.directSets + stat.indirectSets * 0.5) * 10) / 10;
    stat.band = classifyMuscleBand(stat.effectiveSets);
    // Normalize 0..1 around ~16 sets for smooth heatmap shading
    muscleHeatIntensity[m] = Math.min(1, stat.effectiveSets / 18);
  }

  const pushPullRatio = pullSets > 0 ? Math.round((pushSets / pullSets) * 100) / 100 : null;
  const upperLowerRatio = lowerSets > 0 ? Math.round((upperSets / lowerSets) * 100) / 100 : null;

  const insights: CoachingInsight[] = [];

  if (totalWeeklySets === 0) {
    insights.push({
      id: 'empty-program',
      severity: 'info',
      category: 'onboarding',
      title: { fa: 'برنامه خالی است', en: 'Add Exercises to Analyze Balance' },
      message: {
        fa: 'برای بررسی حجم عضلات و تعادل تمرینی، چند حرکت به روزهای برنامه اضافه کنید.',
        en: 'Add movements to your workout days to unlock live volume & balance coaching.',
      },
    });
  } else {
    // Single-session overload warnings
    sessionOverloads.slice(0, 2).forEach((item, idx) => {
      insights.push({
        id: `overload-${item.muscle}-${idx}`,
        severity: 'caution',
        category: 'recovery',
        title: {
          fa: `حجم بالای تک‌جلسه در ${item.dayName.fa}`,
          en: `High Single-Session Volume: ${item.dayName.en}`,
        },
        message: {
          fa: `${toFaDigits(item.sets)} ست مستقیم برای یک گروه عضلانی در یک جلسه ثبت شده است. برای جلوگیری از خستگی تجمعی و افت کیفیت تکنیک، تقسیم کردن این حجم بین ۲ روز معمولاً بازدهی بهتری دارد.`,
          en: `${item.sets} direct sets hit one muscle group in a single workout. Splitting heavy volume across 2 days usually preserves better form and growth stimulus.`,
        },
      });
    });

    // Push/Pull imbalance check
    if (pushSets >= 6 && pullSets === 0) {
      insights.push({
        id: 'missing-pull',
        severity: 'caution',
        category: 'balance',
        title: { fa: 'نبود حرکات کششی پشت', en: 'Missing Pulling Volume' },
        message: {
          fa: 'برنامه شامل حرکات پرس است اما حرکت کششی پشت ندارد. افزودن لت، بارفیکس یا روئینگ به تعادل شانه کمک می‌کند.',
          en: 'You have pressing sets but no back/pulling work. Add rows, pulldowns, or pull-ups to protect shoulder balance.',
        },
      });
    } else if (pushPullRatio !== null && pushPullRatio > 1.5 && pushSets >= 10) {
      insights.push({
        id: 'push-heavy',
        severity: 'caution',
        category: 'balance',
        title: { fa: 'فشار بیشتر از کشش', en: 'Push-Heavy Split Ratio' },
        message: {
          fa: `نسبت پرس به کشش ${toFaDigits(pushPullRatio)}:۱ است (${toFaDigits(pushSets)} ست پرس در برابر ${toFaDigits(pullSets)} ست کشش). اضافه کردن روئینگ یا فیس‌پول به حفظ سلامت شانه کمک می‌کند.`,
          en: `Your push-to-pull ratio is ${pushPullRatio}:1 (${pushSets} vs ${pullSets} sets). Adding rows or face pulls balances shoulder health.`,
        },
      });
    }

    // Lower-body check
    if (upperSets >= 16 && lowerSets < 6) {
      insights.push({
        id: 'low-legs',
        severity: 'info',
        category: 'balance',
        title: { fa: 'حجم پایین‌تنه کمتر از بالاتنه', en: 'Light Lower-Body Volume' },
        message: {
          fa: `در کل هفته ${toFaDigits(upperSets)} ست بالاتنه و فقط ${toFaDigits(lowerSets)} ست پایین‌تنه دارید. افزودن اسکوات، ددلیفت رومانیایی یا پرس پا تعادل برنامه را بهتر می‌کند.`,
          en: `You have ${upperSets} upper-body sets vs ${lowerSets} lower-body sets per week. Adding squats, RDLs, or leg presses creates a stronger split.`,
        },
      });
    }

    // Quad vs hinge balance
    if (quadSets >= 8 && hingeSets < 3) {
      insights.push({
        id: 'missing-hinge',
        severity: 'info',
        category: 'balance',
        title: { fa: 'نیاز به حرکت لولای لگن', en: 'Add a Hip-Hinge Movement' },
        message: {
          fa: 'حجم جلو پا خوب است، اما همسترینگ/باسن حجم کمی دارد. ددلیفت رومانیایی یا هیپ‌تراست تعادل پایین‌تنه را کامل می‌کند.',
          en: 'Quad work looks solid, while hamstring/glute volume is light. Romanian Deadlifts or Hip Thrusts round out lower-body strength.',
        },
      });
    }

    // Long day check
    const veryLongDay = program.days.find(
      (d) => d.exercises.reduce((s, e) => s + (exercisesById[e.exerciseId] ? e.prescribedSets : 0), 0) > 30
    );
    if (veryLongDay) {
      const sets = veryLongDay.exercises.reduce(
        (s, e) => s + (exercisesById[e.exerciseId] ? e.prescribedSets : 0),
        0
      );
      insights.push({
        id: `long-day-${veryLongDay.id}`,
        severity: 'info',
        category: 'recovery',
        title: {
          fa: `جلسه طولانی: ${veryLongDay.name.fa}`,
          en: `High-Duration Day: ${veryLongDay.name.en}`,
        },
        message: {
          fa: `این روز شامل ${toFaDigits(sets)} ست کاری است که ممکن است بیش از ۷۵ تا ۹۰ دقیقه طول بکشد. ست‌های پایانی را با کنترل و بدون ناتوانی کامل بزنید.`,
          en: `This session totals ${sets} working sets (75–90+ min). Consider keeping early sets at 2–3 RIR or moving accessories to another day.`,
        },
      });
    }

    if (insights.length === 0) {
      insights.push({
        id: 'well-balanced',
        severity: 'positive',
        category: 'balance',
        title: { fa: 'تعادل عضلانی بسیار خوب!', en: 'Well-Balanced Program Structure' },
        message: {
          fa: 'توزیع حجم هفتگی بین عضلات اصلی، فشار/کشش و بالاتنه/پایین‌تنه متوازن است.',
          en: 'Weekly volume distribution across push, pull, upper, and lower body hits a healthy coaching range.',
        },
      });
    }
  }

  // Score calculation (0..100)
  let optimalOrHigh = 0;
  for (const m of CORE_MAJOR_MUSCLES) {
    const b = muscleStats[m].band;
    if (b === 'optimal' || b === 'high') optimalOrHigh += 1;
    else if (b === 'low') optimalOrHigh += 0.45;
  }
  let balanceScore = totalWeeklySets === 0 ? 0 : Math.round((optimalOrHigh / CORE_MAJOR_MUSCLES.length) * 100);
  if (pushPullRatio !== null && pushPullRatio >= 0.7 && pushPullRatio <= 1.35) balanceScore = Math.min(100, balanceScore + 8);
  if (upperLowerRatio !== null && upperLowerRatio >= 0.8 && upperLowerRatio <= 2.2) balanceScore = Math.min(100, balanceScore + 6);
  balanceScore -= Math.min(20, sessionOverloads.length * 8);
  balanceScore = Math.max(0, Math.min(100, balanceScore));

  return {
    totalExercises,
    totalWeeklySets,
    muscleStats,
    muscleHeatIntensity,
    pushSets,
    pullSets,
    upperSets,
    lowerSets,
    quadSets,
    hingeSets,
    pushPullRatio,
    upperLowerRatio,
    insights,
    balanceScore,
  };
}

export interface DynamicWarmupItem {
  id: string;
  phase: 'general' | 'mobility' | 'activation' | 'specific';
  title: LocalizedText;
  durationOrReps: LocalizedText;
  detail: LocalizedText;
  motionPattern: Exercise['motionPattern'];
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  recommendedSeconds: number;
  rampExerciseId?: string;
}

/**
 * Generates a tailored warm-up routine dynamically for ANY custom workout day
 * based on the actual muscles and first compound lift scheduled that day,
 * complete with 3D mobility patterns and timer durations.
 */
export function generateDynamicWarmup(
  day: WorkoutDayConfig | undefined,
  exercisesById: Record<string, Exercise>,
  walksToGym = false
): DynamicWarmupItem[] {
  const items: DynamicWarmupItem[] = [];

  if (walksToGym) {
    items.push({
      id: 'gen-walk',
      phase: 'general',
      title: { fa: 'پیاده‌روی تا باشگاه انجام شده', en: 'Commute Walk Complete' },
      durationOrReps: { fa: '۳۰ ثانیه تنفس و آمادگی', en: '30s settle & breathe' },
      detail: {
        fa: 'چون تا باشگاه پیاده یا با دوچرخه آمده‌اید، دمای مرکزی بدن بالاست و نیازی به تردمیل نیست — ۳۰ ثانیه نرم نفس بکشید و مستقیم سراغ نرمش مفصلی بروید.',
        en: 'Your walk or bike ride already raised core temperature — skip the treadmill, take 30s to reset breath, and head straight into joint prep.',
      },
      motionPattern: 'warmup_cardio',
      primaryMuscles: ['quads', 'calves'],
      secondaryMuscles: ['glutes', 'abs'],
      recommendedSeconds: 30,
    });
  } else {
    items.push({
      id: 'gen-cardio',
      phase: 'general',
      title: { fa: 'افزایش ملایم ضربان قلب', en: 'Light Pulse Raiser' },
      durationOrReps: { fa: '۹۰ ثانیه ریتم آرام', en: '90s steady pace' },
      detail: {
        fa: 'درجا قدم زدن پرانرژی، پیاده‌روی سریع روی شیب کم یا دوچرخه سبک — فقط تا حدی که بدن گرم شود، نه خسته.',
        en: 'Brisk marching in place, incline walk, or easy bike spin — raise warmth smoothly without tiring your legs.',
      },
      motionPattern: 'warmup_cardio',
      primaryMuscles: ['quads', 'glutes', 'calves'],
      secondaryMuscles: ['abs', 'hamstrings'],
      recommendedSeconds: 90,
    });
  }

  const primaries = new Set<MuscleId>(getDayPrimaryMuscles(day, exercisesById));
  const hasUpperPush =
    primaries.has('chest') || primaries.has('upper_chest') || primaries.has('front_delts') || primaries.has('side_delts') || primaries.has('triceps');
  const hasUpperPull =
    primaries.has('lats') || primaries.has('mid_back') || primaries.has('rear_delts') || primaries.has('biceps') || primaries.has('brachialis');
  const hasLegs =
    primaries.has('quads') || primaries.has('hamstrings') || primaries.has('glutes') || primaries.has('calves');

  if (hasUpperPush) {
    items.push({
      id: 'mob-shoulder',
      phase: 'mobility',
      title: { fa: 'چرخش نرم شانه و باز کردن سینه', en: 'Arm Circles & Shoulder Mobility' },
      durationOrReps: { fa: '۴۵ ثانیه (جلو و عقب)', en: '45s (fwd & back)' },
      detail: {
        fa: 'دست‌ها را آرام در دایره‌های کنترل‌شده بچرخانید تا کپسول مفصل شانه قبل از پرس‌ها روان شود.',
        en: 'Draw smooth, controlled circles with both arms to lubricate the shoulder capsule before pressing.',
      },
      motionPattern: 'warmup_arm_circles',
      primaryMuscles: ['front_delts', 'side_delts', 'chest'],
      secondaryMuscles: ['rear_delts', 'upper_chest', 'traps'],
      recommendedSeconds: 45,
    });
    items.push({
      id: 'act-wrist',
      phase: 'activation',
      title: { fa: 'باز کردن سینه و فعال‌سازی کتف‌ها', en: 'Chest Openers & Scapular Prep' },
      durationOrReps: { fa: '۴۵ ثانیه (۱۲ تکرار)', en: '45s (12 smooth reps)' },
      detail: {
        fa: 'دست‌ها را جلوی سینه باز و بسته کنید و در عقب کتف‌ها را به هم نزدیک کنید تا پشت شانه قفل و پایدار شود.',
        en: 'Open arms wide then squeeze shoulder blades together to wake up upper-back stability before bench or overhead work.',
      },
      motionPattern: 'warmup_scap_wrist',
      primaryMuscles: ['mid_back', 'rear_delts'],
      secondaryMuscles: ['chest', 'forearms'],
      recommendedSeconds: 45,
    });
  }

  if (hasUpperPull) {
    items.push({
      id: 'mob-pull',
      phase: 'mobility',
      title: { fa: 'کشش بالاسر و فعال‌سازی لت', en: 'Overhead Reach & Lat Pulldowns' },
      durationOrReps: { fa: '۴۵ ثانیه (۱۲ تکرار آرام)', en: '45s (12 slow reps)' },
      detail: {
        fa: 'دست‌ها را بلند بالای سر بکشید و سپس آرنج‌ها را به پهلو پایین بیاورید تا عضلات زیربغل بیدار شوند.',
        en: 'Reach tall overhead then drive elbows down toward your ribs while depressing shoulder blades to prime the lats.',
      },
      motionPattern: 'warmup_overhead_lat',
      primaryMuscles: ['lats', 'mid_back'],
      secondaryMuscles: ['biceps', 'rear_delts'],
      recommendedSeconds: 45,
    });
    if (!hasUpperPush) {
      items.push({
        id: 'act-thoracic',
        phase: 'activation',
        title: { fa: 'چرخش نرم ستون فقرات سینه‌ای', en: 'Controlled Torso Rotations' },
        durationOrReps: { fa: '۴۵ ثانیه آرام', en: '45s smooth flow' },
        detail: {
          fa: 'لگن را ثابت نگه دارید و بالاتنه را با بازدم نرم به چپ و راست بچرخانید تا ستون فقرات آزاد شود.',
          en: 'Keep hips square and gently rotate your upper torso side to side to unlock thoracic mobility before rowing.',
        },
        motionPattern: 'warmup_torso_twist',
        primaryMuscles: ['abs', 'mid_back'],
        secondaryMuscles: ['lower_back', 'lats'],
        recommendedSeconds: 45,
      });
    }
  }

  if (hasLegs) {
    items.push({
      id: 'mob-hips',
      phase: 'mobility',
      title: { fa: 'تاب پا و آزادسازی مفصل لگن', en: 'Dynamic Leg Swings & Hip Prep' },
      durationOrReps: { fa: '۴۵ ثانیه (۱۰ تکرار هر پا)', en: '45s (10 per leg)' },
      detail: {
        fa: 'با تکیه دست به پایه یا دیوار، هر پا را نرم جلو و عقب تاب دهید تا دامنه لگن و همسترینگ باز شود.',
        en: 'Hold a rack lightly and swing each leg smoothly front-to-back to unlock hip flexion and warm hamstrings.',
      },
      motionPattern: 'warmup_leg_swings',
      primaryMuscles: ['hip_flexors', 'hamstrings', 'glutes'],
      secondaryMuscles: ['quads', 'calves'],
      recommendedSeconds: 45,
    });
    items.push({
      id: 'act-squat',
      phase: 'activation',
      title: { fa: 'اسکوات نرمشی آرام (بدون وزنه)', en: 'Slow Bodyweight Squats' },
      durationOrReps: { fa: '۴۵ ثانیه (۸ تا ۱۰ تکرار)', en: '45s (8–10 slow reps)' },
      detail: {
        fa: 'بسیار آرام و کنترل‌شده تا عمق راحت پایین بنشینید تا زانو، چهارسر و باسن برای ست‌های سنگین آماده شوند.',
        en: 'Lower slowly into comfortable depth to prime quads, glutes, and ankles before touching working loads.',
      },
      motionPattern: 'bodyweight_squat',
      primaryMuscles: ['quads', 'glutes'],
      secondaryMuscles: ['hamstrings', 'calves', 'abs'],
      recommendedSeconds: 45,
    });
  }

  if (!hasUpperPush && !hasUpperPull && !hasLegs) {
    items.push({
      id: 'mob-core',
      phase: 'mobility',
      title: { fa: 'کشش گربه-گاو ستون فقرات', en: 'Cat-Cow Spine Flow' },
      durationOrReps: { fa: '۶۰ ثانیه آرام', en: '60s calm flow' },
      detail: {
        fa: 'همگام با دم و بازدم عمیق، کمر را آرام قوس دهید و گرد کنید تا ستون فقرات و شکم بیدار شوند.',
        en: 'Flow smoothly between spinal extension and flexion synced to calm diaphragmatic breathing.',
      },
      motionPattern: 'warmup_cat_cow',
      primaryMuscles: ['lower_back', 'abs'],
      secondaryMuscles: ['mid_back', 'glutes'],
      recommendedSeconds: 60,
    });
  }

  // Specific ramp-up recommendation showcasing the day's ACTUAL first compound lift in 3D!
  const resolved = resolveDayExercises(day, exercisesById);
  const firstCompound = resolved.find((e) => e.exerciseType === 'compound') ?? resolved[0];
  if (firstCompound) {
    items.push({
      id: `spec-${firstCompound.id}`,
      phase: 'specific',
      title: {
        fa: `ست‌های آماده‌سازی سبک: ${firstCompound.nameFa}`,
        en: `Ramp-Up Sets: ${firstCompound.nameEn}`,
      },
      durationOrReps: { fa: '۲ ست سبک (۴۰٪ و ۶۵٪)', en: '2 sets (40% & 65%)' },
      detail: {
        fa: 'قبل از ست‌های اصلی، ۱ ست × ۱۰ تکرار با حدود ۴۰٪ وزنه کاری و ۱ ست × ۵ تکرار با حدود ۶۵٪ بزنید (جزو ست کاری محاسبه نمی‌شوند).',
        en: 'Before working sets, perform 1 crisp set × 10 reps at ~40% load and 1 set × 5 reps at ~65% load (excluded from working volume).',
      },
      motionPattern: firstCompound.motionPattern,
      primaryMuscles: firstCompound.primaryMuscles,
      secondaryMuscles: firstCompound.secondaryMuscles,
      recommendedSeconds: 90,
      rampExerciseId: firstCompound.id,
    });
  }

  return items;
}

/**
 * Returns top replacement candidates for one-tap exercise swapping inside Live Workout
 * or the Plan Builder, ranked by primary muscle match and secondary overlap.
 */
export function getSwapCandidates(
  current: Exercise,
  allExercises: Exercise[],
  excludeIds: string[] = []
): Exercise[] {
  const excluded = new Set([current.id, ...excludeIds]);
  const primarySet = new Set(current.primaryMuscles);
  const secondarySet = new Set(current.secondaryMuscles);

  return allExercises
    .filter((ex) => !excluded.has(ex.id))
    .map((ex) => {
      let score = 0;
      ex.primaryMuscles.forEach((m) => {
        if (primarySet.has(m)) score += 10;
        else if (secondarySet.has(m)) score += 3;
      });
      ex.secondaryMuscles.forEach((m) => {
        if (primarySet.has(m)) score += 4;
        else if (secondarySet.has(m)) score += 1;
      });
      if (ex.exerciseType === current.exerciseType) score += 2;
      if (ex.equipmentCategory !== current.equipmentCategory) score += 1; // handy if a machine is taken!
      return { ex, score };
    })
    .filter((item) => item.score >= 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((item) => item.ex);
}
