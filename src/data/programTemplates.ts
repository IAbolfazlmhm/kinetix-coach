import { WORKOUT_DAYS } from './workoutPlan';
import { Language, WorkoutProgram } from '../types/workout';
import { createUniqueId } from '../utils/programEngine';

const NOW_ISO = new Date().toISOString();

export function createClassicProgram(): WorkoutProgram {
  return {
    id: 'classic-3day',
    name: {
      fa: 'برنامه کلاسیک ۳ روزه (اصلی)',
      en: 'Classic 3-Day Split (Original)',
    },
    description: {
      fa: 'نسخه اصلی ۳ روزه با ۳۰ حرکت کامل: سینه/جلو بازو، پشت/پشت بازو، پا/سرشانه/شکم.',
      en: 'Your original 3-day split preserved unchanged: Chest/Biceps, Back/Triceps, Legs/Shoulders/Abs.',
    },
    daysPerWeekGoal: 3,
    category: 'classic_3day',
    difficulty: 'intermediate',
    isTemplate: false,
    updatedAt: NOW_ISO,
    days: WORKOUT_DAYS.map((day) => ({
      id: day.id, // keeps 'day1' | 'day2' | 'day3' for seamless history compatibility!
      name: {
        fa: day.title.fa.replace(/^روز \d+\s*—\s*/, ''),
        en: day.title.en.replace(/^Day \d+\s*—\s*/, ''),
      },
      focusTag: {
        fa:
          day.id === 'day1'
            ? 'سینه · جلو بازو · شکم'
            : day.id === 'day2'
              ? 'پشت · پشت بازو'
              : 'پا · سرشانه · شکم',
        en:
          day.id === 'day1'
            ? 'Chest · Biceps · Abs'
            : day.id === 'day2'
              ? 'Back · Triceps'
              : 'Legs · Shoulders · Abs',
      },
      coachNote: day.dayCoachNote,
      presetKey: day.id,
      exercises: day.exercises.map((ex) => ({
        exerciseId: ex.id,
        prescribedSets: ex.prescribedSets,
        targetReps: ex.targetReps,
      })),
    })),
  };
}

export const PROGRAM_TEMPLATES: WorkoutProgram[] = [
  {
    id: 'tpl-ppl-3',
    name: { fa: 'پوش / پول / لگ (PPL)', en: 'Push / Pull / Legs (PPL)' },
    description: {
      fa: 'متوازن‌ترین برنامه ۳ روزه مدرن بر پایه حرکات ترکیبی استاندارد و تعادل فشار/کشش.',
      en: 'Balanced modern 3-day split built around compound staples, smart pressing/pulling ratios, and recovery.',
    },
    daysPerWeekGoal: 3,
    category: 'ppl',
    difficulty: 'intermediate',
    isTemplate: true,
    updatedAt: NOW_ISO,
    days: [
      {
        id: 'ppl-push',
        name: { fa: 'روز فشار (Push)', en: 'Push Day' },
        focusTag: { fa: 'سینه · سرشانه · پشت بازو', en: 'Chest · Delts · Triceps' },
        exercises: [
          { exerciseId: 'barbell_bench_press', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'incline_dumbbell_press', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'barbell_ohp', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'cable_lateral_raise', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'parallel_bar_dips', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'overhead_triceps_ext', prescribedSets: 3, targetReps: 12 },
        ],
      },
      {
        id: 'ppl-pull',
        name: { fa: 'روز کشش (Pull)', en: 'Pull Day' },
        focusTag: { fa: 'پشت · خلفی شانه · جلو بازو', en: 'Back · Rear Delts · Biceps' },
        exercises: [
          { exerciseId: 'pull_ups', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'seated_cable_row', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'wide_grip_lat_pulldown', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'cable_face_pull', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'dumbbell_hammer_curl', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'preacher_curl', prescribedSets: 2, targetReps: 12 },
        ],
      },
      {
        id: 'ppl-legs',
        name: { fa: 'روز پا و شکم (Legs)', en: 'Legs & Core Day' },
        focusTag: { fa: 'چهارسر · همسترینگ · باسن · شکم', en: 'Quads · Hamstrings · Glutes · Abs' },
        exercises: [
          { exerciseId: 'barbell_back_squat', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'romanian_deadlift', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'leg_press_45', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'lying_leg_curl', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'seated_calf_raise', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'forearm_plank', prescribedSets: 3, targetReps: 45 },
        ],
      },
    ],
  },
  {
    id: 'tpl-ul-4',
    name: { fa: 'بالاتنه / پایین‌تنه (۴ روزه)', en: 'Upper / Lower (4-Day)' },
    description: {
      fa: 'استاندارد طلایی حجم و قدرت: هر عضله دو بار در هفته با ریکاوری ایده‌آل تمرین داده می‌شود.',
      en: 'Gold-standard hypertrophy & strength split hitting every muscle group twice per week with optimal recovery.',
    },
    daysPerWeekGoal: 4,
    category: 'upper_lower',
    difficulty: 'intermediate',
    isTemplate: true,
    updatedAt: NOW_ISO,
    days: [
      {
        id: 'ul-upper-a',
        name: { fa: 'بالاتنه A (قدرت)', en: 'Upper A (Strength)' },
        focusTag: { fa: 'سینه · پشت · سرشانه', en: 'Chest · Back · Delts' },
        exercises: [
          { exerciseId: 'barbell_bench_press', prescribedSets: 3, targetReps: 6 },
          { exerciseId: 'seated_cable_row', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'barbell_ohp', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'wide_grip_lat_pulldown', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'dumbbell_hammer_curl', prescribedSets: 2, targetReps: 12 },
          { exerciseId: 'machine_triceps_ext', prescribedSets: 2, targetReps: 12 },
        ],
      },
      {
        id: 'ul-lower-a',
        name: { fa: 'پایین‌تنه A (چهارسر محور)', en: 'Lower A (Quad Focus)' },
        focusTag: { fa: 'چهارسر · باسن · شکم', en: 'Quads · Glutes · Core' },
        exercises: [
          { exerciseId: 'barbell_back_squat', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'romanian_deadlift', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'bulgarian_split_squat', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'leg_extension', prescribedSets: 2, targetReps: 12 },
          { exerciseId: 'seated_calf_raise', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'captains_chair_knee_raise', prescribedSets: 3, targetReps: 12 },
        ],
      },
      {
        id: 'ul-upper-b',
        name: { fa: 'بالاتنه B (حجم)', en: 'Upper B (Hypertrophy)' },
        focusTag: { fa: 'بالاسینه · پشت · بازو', en: 'Upper Chest · Back · Arms' },
        exercises: [
          { exerciseId: 'incline_barbell_bench', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'pull_ups', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'chest_fly', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'cable_face_pull', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'cable_lateral_raise', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'alternating_dumbbell_curl', prescribedSets: 3, targetReps: 10 },
        ],
      },
      {
        id: 'ul-lower-b',
        name: { fa: 'پایین‌تنه B (زنجیره خلفی)', en: 'Lower B (Hinge Focus)' },
        focusTag: { fa: 'همسترینگ · باسن · ساق', en: 'Hamstrings · Glutes · Calves' },
        exercises: [
          { exerciseId: 'conventional_deadlift', prescribedSets: 3, targetReps: 5 },
          { exerciseId: 'barbell_hip_thrust', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'leg_press_45', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'lying_leg_curl', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'walking_lunge', prescribedSets: 2, targetReps: 10 },
          { exerciseId: 'forearm_plank', prescribedSets: 3, targetReps: 45 },
        ],
      },
    ],
  },
  {
    id: 'tpl-fullbody-3',
    name: { fa: 'فول بادی پایه (۳ روزه)', en: 'Full Body Foundation (3-Day)' },
    description: {
      fa: 'بهترین نقطه شروع برای مبتدیان و افراد پرمشغله: جلسات کوتاه و متعادل ۴۵ تا ۶۰ دقیقه‌ای.',
      en: 'Ideal for beginners or busy schedules: crisp 45–60 min total-body sessions with balanced progression.',
    },
    daysPerWeekGoal: 3,
    category: 'full_body',
    difficulty: 'beginner',
    isTemplate: true,
    updatedAt: NOW_ISO,
    days: [
      {
        id: 'fb-a',
        name: { fa: 'جلسه A', en: 'Session A' },
        focusTag: { fa: 'تمام بدن · پایه', en: 'Total Body · Foundation' },
        exercises: [
          { exerciseId: 'leg_press_45', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'dumbbell_bench_press', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'seated_cable_row', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'db_lateral_raise', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'forearm_plank', prescribedSets: 3, targetReps: 40 },
        ],
      },
      {
        id: 'fb-b',
        name: { fa: 'جلسه B', en: 'Session B' },
        focusTag: { fa: 'تمام بدن · لولا و کشش', en: 'Total Body · Hinge & Pull' },
        exercises: [
          { exerciseId: 'romanian_deadlift', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'incline_dumbbell_press', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'wide_grip_lat_pulldown', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'cable_face_pull', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'dumbbell_hammer_curl', prescribedSets: 2, targetReps: 12 },
        ],
      },
      {
        id: 'fb-c',
        name: { fa: 'جلسه C', en: 'Session C' },
        focusTag: { fa: 'تمام بدن · قدرت و تعادل', en: 'Total Body · Balance' },
        exercises: [
          { exerciseId: 'walking_lunge', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'machine_chest_press', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'bent_over_db_row', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'db_shoulder_press', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'machine_triceps_ext', prescribedSets: 2, targetReps: 12 },
        ],
      },
    ],
  },
  {
    id: 'tpl-athletic-5',
    name: { fa: 'بدنسازی ورزشی ۵ روزه', en: 'Athletic Aesthetics (5-Day)' },
    description: {
      fa: 'برنامه ۵ روزه پیشرفته با تمرکز روی تقارن عضلات، شانه‌های پهن و حجم بالا.',
      en: 'High-volume 5-day hybrid split built for upper-body proportion, athletic legs, and detailed arm work.',
    },
    daysPerWeekGoal: 5,
    category: 'athletic_5day',
    difficulty: 'advanced',
    isTemplate: true,
    updatedAt: NOW_ISO,
    days: [
      {
        id: 'ath-upper',
        name: { fa: 'روز ۱ — بالاتنه قدرت', en: 'Upper Power' },
        focusTag: { fa: 'سینه · پشت', en: 'Chest · Back' },
        exercises: [
          { exerciseId: 'barbell_bench_press', prescribedSets: 3, targetReps: 6 },
          { exerciseId: 'seated_cable_row', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'incline_barbell_bench', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'pull_ups', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'cable_face_pull', prescribedSets: 3, targetReps: 15 },
        ],
      },
      {
        id: 'ath-legs-a',
        name: { fa: 'روز ۲ — پا (اسکوات)', en: 'Lower Power' },
        focusTag: { fa: 'چهارسر · همسترینگ', en: 'Quads · Hamstrings' },
        exercises: [
          { exerciseId: 'barbell_back_squat', prescribedSets: 4, targetReps: 6 },
          { exerciseId: 'romanian_deadlift', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'leg_press_45', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'seated_calf_raise', prescribedSets: 4, targetReps: 15 },
        ],
      },
      {
        id: 'ath-push',
        name: { fa: 'روز ۳ — فشار (حجم)', en: 'Push Hypertrophy' },
        focusTag: { fa: 'سینه · سرشانه · پشت بازو', en: 'Chest · Delts · Triceps' },
        exercises: [
          { exerciseId: 'incline_dumbbell_press', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'barbell_ohp', prescribedSets: 3, targetReps: 8 },
          { exerciseId: 'chest_fly', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'cable_lateral_raise', prescribedSets: 4, targetReps: 15 },
          { exerciseId: 'parallel_bar_dips', prescribedSets: 3, targetReps: 10 },
        ],
      },
      {
        id: 'ath-pull',
        name: { fa: 'روز ۴ — کشش و بازو', en: 'Pull & Arms' },
        focusTag: { fa: 'زیربغل · جلو بازو · ساعد', en: 'Lats · Biceps · Rear Delts' },
        exercises: [
          { exerciseId: 'wide_grip_lat_pulldown', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 't_bar_row', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'reverse_fly', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'preacher_curl', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'dumbbell_hammer_curl', prescribedSets: 3, targetReps: 12 },
        ],
      },
      {
        id: 'ath-legs-b',
        name: { fa: 'روز ۵ — باسن و شکم', en: 'Glutes, Legs & Core' },
        focusTag: { fa: 'باسن · همسترینگ · شکم', en: 'Glutes · Hams · Abs' },
        exercises: [
          { exerciseId: 'barbell_hip_thrust', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'bulgarian_split_squat', prescribedSets: 3, targetReps: 10 },
          { exerciseId: 'lying_leg_curl', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'captains_chair_knee_raise', prescribedSets: 3, targetReps: 12 },
          { exerciseId: 'forearm_plank', prescribedSets: 3, targetReps: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-user-3day-sheets',
    name: {
      fa: 'برنامه ۳ روزه افزایش حجم (شیت اختصاصی)',
      en: '3-Day Hypertrophy Sheet (Chest / Delts / Back+Legs)',
    },
    description: {
      fa: 'هر ۳ روز دقیق مطابق برنامه ارسالی شما (روز ۱: سینه و پشت بازو، روز ۲: سرشانه و جلو بازو، روز ۳: زیربغل، پشت و پا) همراه با تمام سوپرست‌ها و دراپ‌ست.',
      en: 'Exact 3-day split from your training sheets (Chest & Triceps, Shoulders & Biceps, Lats/Back & Legs) with all supersets, drop-sets, and AMRAP notes.',
    },
    daysPerWeekGoal: 3,
    category: 'custom',
    difficulty: 'intermediate',
    isTemplate: true,
    updatedAt: NOW_ISO,
    days: [
      {
        id: 'sheet-day1-chest-tri',
        name: { fa: 'روز اول — سینه و پشت بازو', en: 'Day 1 — Chest & Triceps' },
        focusTag: { fa: 'سینه · پشت بازو', en: 'Chest · Triceps' },
        coachNote: {
          fa: 'حرکات سوپرست را بدون استراحت پشت‌سرهم انجام دهید و پس از هر جفت استراحت کنید.',
          en: 'Perform paired superset exercises back-to-back with minimal transition, then rest.',
        },
        exercises: [
          { exerciseId: 'incline_dumbbell_press', prescribedSets: 4, targetReps: 8 },
          {
            exerciseId: 'incline_machine_chest_press',
            prescribedSets: 3,
            targetReps: 10,
            notes: 'سوپرست A1 (۱۰ تکرار) با دمبل موازی بالا — در صورت نبود دستگاه، پرس بالاسینه هالتر',
          },
          {
            exerciseId: 'incline_neutral_db_press',
            prescribedSets: 3,
            targetReps: 10,
            notes: 'سوپرست A2 (۱۰ تکرار) بلافاصله پس از دستگاه بالاسینه',
          },
          { exerciseId: 'barbell_bench_press', prescribedSets: 3, targetReps: 12, notes: '۱۰–۱۲ تکرار' },
          {
            exerciseId: 'chest_fly',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'سوپرست B1 (۱۲ تکرار) با شنا',
          },
          {
            exerciseId: 'push_ups',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'سوپرست B2 (حداکثر تکرار / AMRAP) بلافاصله پس از فلای دستگاه',
          },
          {
            exerciseId: 'parallel_bar_dips',
            prescribedSets: 3,
            targetReps: 10,
            notes: 'سوپرست C1 (۱۰ تکرار) با کراس‌اوور از بالا',
          },
          {
            exerciseId: 'high_cable_crossover',
            prescribedSets: 3,
            targetReps: 15,
            notes: 'سوپرست C2 (۱۵ تکرار) بلافاصله پس از پارالل',
          },
          { exerciseId: 'overhead_cable_triceps_ext', prescribedSets: 3, targetReps: 12, notes: '۱۰–۱۲ تکرار' },
          {
            exerciseId: 'close_grip_bench_press',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'سوپرست D1 (۱۲ تکرار) با شنا دست جمع',
          },
          {
            exerciseId: 'close_grip_push_up',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'سوپرست D2 (۱۲ تکرار) بلافاصله پس از پشت بازو پرسی',
          },
        ],
      },
      {
        id: 'sheet-day2-delt-bi',
        name: { fa: 'روز دوم — سرشانه و جلو بازو', en: 'Day 2 — Shoulders & Biceps' },
        focusTag: { fa: 'سرشانه · جلو بازو', en: 'Shoulders · Biceps' },
        exercises: [
          { exerciseId: 'smith_seated_shoulder_press', prescribedSets: 4, targetReps: 8 },
          {
            exerciseId: 'reverse_grip_ohp',
            prescribedSets: 3,
            targetReps: 10,
            notes: 'سوپرست A1 (۱۰ تکرار) با دمبل چرخشی',
          },
          {
            exerciseId: 'arnold_press',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'سوپرست A2 (۱۲ تکرار) بلافاصله پس از مچ برعکس',
          },
          {
            exerciseId: 'db_lateral_raise',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'دراپ‌ست: ۸ + ۱۰ + ۱۲ تکرار با کاهش وزنه بدون استراحت',
          },
          {
            exerciseId: 'cable_rear_delt_crossover',
            prescribedSets: 3,
            targetReps: 10,
            notes: 'سوپرست B1 (۱۰ تکرار) با کول هالتر',
          },
          {
            exerciseId: 'barbell_upright_row',
            prescribedSets: 3,
            targetReps: 12,
            notes: 'سوپرست B2 (۱۲ تکرار) بلافاصله پس از ضربدری روبرو',
          },
          {
            exerciseId: 'barbell_curl_half_full',
            prescribedSets: 3,
            targetReps: 20,
            notes: '۱۰ تکرار نیمه پایین + ۱۰ تکرار کامل بدون توقف',
          },
          { exerciseId: 'cable_preacher_curl', prescribedSets: 3, targetReps: 12, notes: '۱۰–۱۲ تکرار' },
          {
            exerciseId: 'alternating_dumbbell_curl',
            prescribedSets: 3,
            targetReps: 12,
            notes: '۱۲ تکرار برای هر دست (چرخشی)',
          },
        ],
      },
      {
        id: 'sheet-day3-back-legs',
        name: { fa: 'روز سوم — زیربغل، پشت و پا', en: 'Day 3 — Back, Lats & Legs' },
        focusTag: { fa: 'زیربغل · پشت · پا · ساق', en: 'Lats · Back · Quads · Calves' },
        exercises: [
          { exerciseId: 'wide_grip_lat_pulldown', prescribedSets: 4, targetReps: 12 },
          { exerciseId: 'seated_cable_row', prescribedSets: 3, targetReps: 12, notes: 'قایقی دست جمع' },
          { exerciseId: 'wide_grip_pull_up', prescribedSets: 3, targetReps: 10, notes: 'به توان (AMRAP)' },
          { exerciseId: 'leg_extension', prescribedSets: 3, targetReps: 15 },
          { exerciseId: 'smith_machine_squat', prescribedSets: 3, targetReps: 12, notes: '۱۰–۱۲ تکرار' },
          { exerciseId: 'hack_squat_machine', prescribedSets: 3, targetReps: 12, notes: 'هاگ پا تمرکزی' },
          { exerciseId: 'seated_calf_raise', prescribedSets: 4, targetReps: 20, notes: '۱۵–۲۰ تکرار' },
        ],
      },
    ],
  },
  createClassicProgram(),
];

export function cloneTemplateAsProgram(template: WorkoutProgram): WorkoutProgram {
  return {
    ...template,
    id: createUniqueId('prog'),
    isTemplate: false,
    updatedAt: new Date().toISOString(),
    name: { ...template.name },
    description: { ...template.description },
    days: template.days.map((day) => ({
      ...day,
      id: template.category === 'classic_3day' ? day.id : createUniqueId('day'),
      name: { ...day.name },
      focusTag: day.focusTag ? { ...day.focusTag } : undefined,
      coachNote: day.coachNote ? { ...day.coachNote } : undefined,
      exercises: day.exercises.map((e) => ({ ...e })),
    })),
  };
}

export function createBlankProgram(lang: Language): WorkoutProgram {
  const id = createUniqueId('prog');
  return {
    id,
    name: {
      fa: lang === 'fa' ? 'برنامه اختصاصی من' : 'My Custom Plan',
      en: 'My Custom Plan',
    },
    description: {
      fa: 'ساخته‌شده بر اساس هدف، زمان و تجهیزات دلخواه شما.',
      en: 'Built around your schedule, goals, and favorite movements.',
    },
    daysPerWeekGoal: 3,
    category: 'custom',
    difficulty: 'intermediate',
    isTemplate: false,
    updatedAt: new Date().toISOString(),
    days: [
      {
        id: createUniqueId('day'),
        name: { fa: 'روز ۱ — تمرین اصلی', en: 'Day 1 — Workout A' },
        focusTag: { fa: 'سفارشی', en: 'Custom' },
        exercises: [],
      },
    ],
  };
}
