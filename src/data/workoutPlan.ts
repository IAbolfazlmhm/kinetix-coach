import { DayId, Exercise, LocalizedText, MuscleId } from '../types/workout';
import { DAY1_EXERCISES } from './exercisesDay1';
import { DAY2_EXERCISES } from './exercisesDay2';
import { DAY3_EXERCISES } from './exercisesDay3';
import { UNIVERSAL_EXERCISES } from './exercisesUniversal';
import { PHOTO_PACK_EXERCISES } from './exercisesPhotoPack';
import { SHEET_PACK_EXERCISES } from './exercisesSheetPack';

export const ALL_EXERCISES: Exercise[] = [
  ...DAY1_EXERCISES,
  ...DAY2_EXERCISES,
  ...DAY3_EXERCISES,
  ...UNIVERSAL_EXERCISES,
  ...PHOTO_PACK_EXERCISES,
  ...SHEET_PACK_EXERCISES,
];

export const EXERCISES_BY_ID: Record<string, Exercise> = Object.fromEntries(
  ALL_EXERCISES.map((ex) => [ex.id, ex])
);

export interface WarmupItem {
  id: string;
  phase: 'mobility' | 'activation' | 'specific';
  title: LocalizedText;
  durationOrReps: LocalizedText;
  detail: LocalizedText;
}

export const WALK_WARMUP_NOTE: {
  badge: LocalizedText;
  headline: LocalizedText;
  explanation: LocalizedText;
  takeaway: LocalizedText;
} = {
  badge: {
    fa: 'پیاده‌روی ۱ تا ۲ کیلومتری تا باشگاه',
    en: '1–2 km Walk to the Gym',
  },
  headline: {
    fa: 'نیازی به دویدن یا تردمیل داخل باشگاه نیست!',
    en: 'No Treadmill or Running Needed Inside the Gym!',
  },
  explanation: {
    fa: 'پیاده‌روی ۱ تا ۲ کیلومتری (حدود ۱۲ تا ۲۵ دقیقه) تا باشگاه، دمای مرکزی بدن، ضربان قلب و گردش خون عمومی شما را به شکل کامل بالا می‌برد. بنابراین وقتی وارد باشگاه می‌شوید، گرم‌کردن عمومی شما انجام شده است و دویدن روی تردمیل فقط وقت و انرژی تمرین وزنه‌تان را می‌گیرد.',
    en: 'Walking 1–2 km (~12–25 min) to the gym already elevates core body temperature, heart rate, and blood flow. Doing treadmill running inside the gym is redundant and only burns energy better spent on lifting.',
  },
  takeaway: {
    fa: 'کافی است فقط ۳ تا ۵ دقیقه نرمش ساده مفاصل هدف همان روز + ۱ تا ۲ ست سبک از حرکت اول بزنید و مستقیم سراغ ست‌های اصلی بروید.',
    en: 'Just spend 3–5 minutes on simple joint rotations for today’s muscles + 1–2 light warm-up sets on Exercise 1, then start lifting.',
  },
};

export interface WorkoutDayPlan {
  id: DayId;
  dayNumber: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  focusMuscles: MuscleId[];
  exercises: Exercise[];
  warmupRoutine: WarmupItem[];
  dayCoachNote: LocalizedText;
}

export const WORKOUT_DAYS: WorkoutDayPlan[] = [
  {
    id: 'day1',
    dayNumber: 1,
    title: { fa: 'روز ۱ — سینه، جلو بازو و شکم', en: 'Day 1 — Chest, Biceps & Abs' },
    subtitle: { fa: '۱۱ حرکت · ۳۳ ست کاری', en: '11 Exercises · 33 Working Sets' },
    estimatedMinutes: 75,
    focusMuscles: ['chest', 'upper_chest', 'biceps', 'forearms', 'abs'],
    exercises: DAY1_EXERCISES,
    dayCoachNote: {
      fa: 'حجم پرس سینه در این روز بالاست (۶ حرکت / ۱۸ ست کاری). در حرکات ابتدایی (شنا و پرس هالتر) حتماً ۲ تا ۳ تکرار ذخیره نگه دارید تا تا حرکت ششم کیفیت تکنیک و سلامت شانه حفظ شود.',
      en: 'Pressing volume is high today (6 chest lifts / 18 working sets). Keep a strict 2–3 RIR on early exercises so shoulder stability and form stay sharp through exercise 6.',
    },
    warmupRoutine: [
      {
        id: 'd1-w1',
        phase: 'mobility',
        title: { fa: 'چرخش ساده شانه و بازوها (جلو و عقب)', en: 'Simple Arm & Shoulder Circles (Forward & Back)' },
        durationOrReps: { fa: '۱۰ جلو + ۱۰ عقب', en: '10 fwd + 10 back' },
        detail: { fa: 'شانه‌ها را آرام و با دامنه نرم بچرخانید تا مفصل شانه برای پرس‌ها آماده شود.', en: 'Smooth, relaxed circles to lubricate the shoulder joints before pressing.' },
      },
      {
        id: 'd1-w2',
        phase: 'mobility',
        title: { fa: 'باز و بسته کردن دست‌ها جلوی سینه (بغل کردن)', en: 'Chest Openers / Standing Arm Hugs' },
        durationOrReps: { fa: '۱۲ تکرار نرم', en: '12 smooth reps' },
        detail: { fa: 'دست‌ها را آرام به طرفین باز کنید تا سینه کش بیاید و دوباره جلوی بدن ببندید.', en: 'Open arms wide to gently stretch the chest, then cross in front of your torso.' },
      },
      {
        id: 'd1-w3',
        phase: 'activation',
        title: { fa: 'نرمش مچ دست و آرنج + چرخش شانه', en: 'Wrist Circles & Elbow Flexion Prep' },
        durationOrReps: { fa: '۳۰ ثانیه', en: '30 sec' },
        detail: { fa: 'چند چرخش نرم مچ دست و خم و باز کردن آرنج برای آماده شدن قبل از شنا و پرس.', en: 'Gentle wrist circles and light elbow bends to warm tendons before pressing and curls.' },
      },
      {
        id: 'd1-w4',
        phase: 'specific',
        title: { fa: 'ست سبک آماده‌سازی (جدا از ست کاری)', en: 'Light Ramp-Up Sets (Separate From Working Sets)' },
        durationOrReps: { fa: '۵ شنا آرام + میله خالی پرس × ۱۰', en: '5 easy push-ups + empty bar × 10' },
        detail: { fa: 'قبل از پرس تخت هالتر، ۱ ست با میله خالی و ۱ ست با ۵۰٪ وزن کاری (۶ تکرار) بزنید.', en: 'Before Barbell Bench Press, do 1 set with the empty bar + 1 set at 50% load for 6 reps.' },
      },
    ],
  },
  {
    id: 'day2',
    dayNumber: 2,
    title: { fa: 'روز ۲ — پشت و پشت بازو', en: 'Day 2 — Back & Triceps' },
    subtitle: { fa: '۹ حرکت · ۲۷ ست کاری', en: '9 Exercises · 27 Working Sets' },
    estimatedMinutes: 65,
    focusMuscles: ['lats', 'mid_back', 'lower_back', 'triceps'],
    exercises: DAY2_EXERCISES,
    dayCoachNote: {
      fa: 'در بارفیکس دستگاه کمکی، پیشرفت یعنی کم‌کردن وزنه کمکی در طول هفته‌ها. در دیپ نیمکت از زاویه ۹۰ درجه آرنج پایین‌تر نروید و در فیله کمر در خط صاف توقف کنید.',
      en: 'On Assisted Pull-Ups, progress by reducing counterweight kg over time. Cap Bench Dips at 90° elbow bend and stop Back Extensions at a neutral straight line.',
    },
    warmupRoutine: [
      {
        id: 'd2-w1',
        phase: 'mobility',
        title: { fa: 'چرخش شانه، گردن و کمر (نرمش ساده ایستاده)', en: 'Gentle Neck, Shoulder & Torso Twists' },
        durationOrReps: { fa: '۱ دقیقه', en: '1 min' },
        detail: { fa: 'چند چرخش آرام شانه به عقب و چرخش نرم کمر به چپ و راست برای باز شدن ستون فقرات.', en: 'Relaxed backward shoulder rolls and gentle torso rotations to loosen your spine.' },
      },
      {
        id: 'd2-w2',
        phase: 'mobility',
        title: { fa: 'کشش بالاسر و جمع‌کردن کتف‌ها (شبیه لت بدون وزنه)', en: 'Overhead Reach & Scapular Pull-Downs' },
        durationOrReps: { fa: '۱۲ تکرار', en: '12 reps' },
        detail: { fa: 'دست‌ها را بالای سر ببرید و سپس آرنج‌ها را به پهلو پایین بکشید تا کتف‌ها بیدار شوند.', en: 'Reach arms overhead, then pull elbows down to your sides while squeezing shoulder blades.' },
      },
      {
        id: 'd2-w3',
        phase: 'activation',
        title: { fa: 'نرمش آرنج و مچ قبل از کشش‌ها', en: 'Elbow & Wrist Warm-Up Circles' },
        durationOrReps: { fa: '۳۰ ثانیه', en: '30 sec' },
        detail: { fa: 'خم و راست کردن نرم آرنج‌ها و چرخش مچ برای محافظت از تاندون‌ها در بارفیکس و پشت بازو.', en: 'Smooth elbow bends and wrist rotations to prep joints for rows and triceps.' },
      },
      {
        id: 'd2-w4',
        phase: 'specific',
        title: { fa: 'ست سبک بارفیکس کمکی / لت (جدا از ست کاری)', en: 'Light Assisted Pull-Up / Lat Prep Set' },
        durationOrReps: { fa: '۱ ست سبک × ۸ تا ۱۰ تکرار', en: '1 light set × 8–10 reps' },
        detail: { fa: 'یک ست سبک با وزنه کمکی بیشتر در بارفیکس (یا لت سبک) و همچنین ۱ ست سبک پشت بازو سیم‌کش قبل از شروع بخش پشت بازو.', en: 'Do 1 easy set with extra counterweight on Assisted Pull-Up, plus 1 light cable pushdown set before triceps.' },
      },
    ],
  },
  {
    id: 'day3',
    dayNumber: 3,
    title: { fa: 'روز ۳ — پا، سرشانه و شکم', en: 'Day 3 — Legs, Shoulders & Abs' },
    subtitle: { fa: '۱۰ حرکت · ۳۰ ست کاری', en: '10 Exercises · 30 Working Sets' },
    estimatedMinutes: 70,
    focusMuscles: ['quads', 'hamstrings', 'glutes', 'calves', 'front_delts', 'side_delts', 'rear_delts', 'traps', 'abs'],
    exercises: DAY3_EXERCISES,
    dayCoachNote: {
      fa: 'بعد از حرکات پا و قبل از پرس سرشانه دمبل، ۱ دقیقه شانه را نرمش دهید. بین روز ۱ و روز ۳ حداقل ۴۸ ساعت ریکاوری بگذارید.',
      en: 'Do 1 minute of quick shoulder circles before switching from legs to Shoulder Press. Space Day 3 at least 48h away from Day 1.',
    },
    warmupRoutine: [
      {
        id: 'd3-w1',
        phase: 'mobility',
        title: { fa: 'چرخش مچ پا، زانو و لگن (پاها از پیاده‌روی گرم‌اند)', en: 'Ankle, Knee & Hip Circles (Legs Already Warm From Walk)' },
        durationOrReps: { fa: '۱ دقیقه', en: '1 min' },
        detail: { fa: 'چون تا باشگاه پیاده آمده‌اید، فقط چند چرخش آرام مچ پا، زانو و کمر کافی است.', en: 'Since your walk already warmed your legs, gentle ankle, knee, and hip circles are plenty.' },
      },
      {
        id: 'd3-w2',
        phase: 'mobility',
        title: { fa: 'تاب ملایم پا (جلو/عقب و پهلو) + اسکوات نیمه نرم', en: 'Easy Leg Swings + Slow Bodyweight Half-Squats' },
        durationOrReps: { fa: '۸ تکرار هر پا + ۶ اسکوات آرام', en: '8/leg + 6 slow squats' },
        detail: { fa: 'با تکیه دست به دستگاه، پا را آرام تاب دهید و ۶ اسکوات آهسته و سبک بزنید.', en: 'Hold a rack for balance, swing each leg smoothly, then perform 6 easy squats.' },
      },
      {
        id: 'd3-w3',
        phase: 'specific',
        title: { fa: 'ست سبک جلو پا دستگاه (جدا از ست کاری)', en: 'Light Leg Extension Prep Set' },
        durationOrReps: { fa: '۱ ست ۴۰٪ وزنه × ۱۲ تکرار', en: '1 set @ 40% × 12 reps' },
        detail: { fa: 'برای گرم شدن تاندون کشکک زانو قبل از شروع ست‌های کاری پا.', en: 'Warms up the patellar tendon before loading working leg sets.' },
      },
      {
        id: 'd3-w4',
        phase: 'activation',
        title: { fa: 'گرم‌کردن سریع شانه (در میانه تمرین، قبل از پرس سرشانه)', en: 'Mid-Session Shoulder Prep (Before Exercise 5)' },
        durationOrReps: { fa: '۱۰ چرخش شانه + ۱ ست دمبل خیلی سبک × ۸', en: '10 arm circles + 1 light DB set × 8' },
        detail: { fa: 'بعد از اتمام ساق پا و قبل از پرس سرشانه دمبل، ۱ دقیقه شانه را آماده کنید.', en: 'Right after seated calf raises and before Shoulder Press, take 1 minute to warm shoulders.' },
      },
    ],
  },
];

export const WORKOUT_DAYS_BY_ID: Record<DayId, WorkoutDayPlan> = {
  day1: WORKOUT_DAYS[0],
  day2: WORKOUT_DAYS[1],
  day3: WORKOUT_DAYS[2],
};

export const MUSCLE_LABELS: Record<MuscleId, LocalizedText> = {
  chest: { fa: 'سینه (پکتورالیس)', en: 'Chest (Pectoralis Major)' },
  upper_chest: { fa: 'بالاسینه', en: 'Upper Chest (Clavicular)' },
  front_delts: { fa: 'سرشانه قدامی (جلو)', en: 'Front Delts (Anterior)' },
  side_delts: { fa: 'سرشانه میانی (جانبی)', en: 'Side Delts (Lateral)' },
  rear_delts: { fa: 'سرشانه خلفی (پشت)', en: 'Rear Delts (Posterior)' },
  traps: { fa: 'کول (ذوزنقه)', en: 'Trapezius (Upper/Mid)' },
  lats: { fa: 'زیربغل (لاتیسیموس)', en: 'Lats (Latissimus Dorsi)' },
  mid_back: { fa: 'میان‌پشت (رومبوئید)', en: 'Mid-Back (Rhomboids/Mid-Traps)' },
  lower_back: { fa: 'فیله کمر', en: 'Lower Back (Erectors)' },
  biceps: { fa: 'جلو بازو (بایسپس)', en: 'Biceps Brachii' },
  brachialis: { fa: 'براکیالیس (بازویی)', en: 'Brachialis' },
  forearms: { fa: 'ساعد و مچ', en: 'Forearms & Grip' },
  triceps: { fa: 'پشت بازو (ترایسپس)', en: 'Triceps Brachii' },
  quads: { fa: 'چهارسر ران (جلو پا)', en: 'Quadriceps' },
  hamstrings: { fa: 'همسترینگ (پشت پا)', en: 'Hamstrings' },
  glutes: { fa: 'باسن (سرینی)', en: 'Glutes' },
  calves: { fa: 'ساق پا', en: 'Calves (Soleus / Gastroc)' },
  abs: { fa: 'شکم (راست شکمی)', en: 'Abs (Rectus Abdominis)' },
  hip_flexors: { fa: 'خم‌کننده ران', en: 'Hip Flexors' },
};

export interface ProgramCritiqueItem {
  id: string;
  severity: 'caution' | 'info';
  dayScope: LocalizedText;
  title: LocalizedText;
  observation: LocalizedText;
  practicalSuggestion: LocalizedText;
}

/**
 * Honest professional assessment of the user's exact 3-day split.
 * Preserves the user's prescribed routine 100% untouched while transparently
 * explaining volume, overlap, recovery, and joint-safety considerations.
 */
export const COACH_PROGRAM_ASSESSMENT: ProgramCritiqueItem[] = [
  {
    id: 'critique-day1-chest-volume',
    severity: 'caution',
    dayScope: { fa: 'روز ۱ — حجم و همپوشانی پرس سینه', en: 'Day 1 — Pressing Volume & Overlap' },
    title: {
      fa: 'حجم بسیار بالای سینه (۱۸ ست کاری در یک جلسه) و ۴ پرس تخت مشابه',
      en: 'Very High Single-Session Chest Volume (18 Sets) & Pressing Overlap',
    },
    observation: {
      fa: 'روز ۱ شامل ۶ حرکت سینه (شنا، پرس تخت هالتر، پرس تخت دمبل، فلای، پرس بالا دمبل، پرس سینه مکانیک) یعنی ۱۸ ست کاری در یک جلسه است. به ویژه شنا، پرس تخت هالتر، پرس تخت دمبل و پرس مکانیک الگوی مکانیکی بسیار نزدیکی دارند و تا حرکت پنجم و ششم خستگی جلوی شانه و پشت بازو می‌تواند باعث افت کیفیت اجرا شود. همچنین کل روز ۱ شامل ۳۳ ست کاری (حدود ۷۵ تا ۹۰ دقیقه) است.',
      en: 'Day 1 prescribes 6 chest exercises (18 working sets), including four flat horizontal presses (Push-ups, Barbell Bench, Dumbbell Bench, Machine Chest Press). By sets 13–18, front-delt and triceps fatigue often degrades form, and 33 total sets can push session duration to 75–90+ minutes.',
    },
    practicalSuggestion: {
      fa: 'برنامه شما عیناً حفظ شده است، اما در اجرا: (۱) هیچ ست را در حرکات اول تا ناتوانی نبرید (RIR 2–3)، (۲) اگر پس از چند هفته حس کردید ریکاوری شانه کم است یا ست‌های آخر فقط «حجم بی‌کیفیت» هستند، می‌توانید در آینده از هر حرکت ۲ ست باکیفیت‌تر بزنید یا یکی از پرس‌های تخت تکراری را حذف کنید.',
      en: 'Your exact plan is preserved unchanged. In practice: keep 2–3 RIR on early presses so form holds up, and if you notice shoulder fatigue or junk volume over several weeks, consider trimming duplicate flat presses or running 2 high-quality sets on later accessory lifts.',
    },
  },
  {
    id: 'critique-day1-biceps-overlap',
    severity: 'info',
    dayScope: { fa: 'روز ۱ — حجم جلو بازو و مچ', en: 'Day 1 — Biceps & Forearm Volume' },
    title: {
      fa: '۹ ست مستقیم جلو بازو + ۳ ست مچ در انتهای تمرین سنگین سینه',
      en: '9 Direct Biceps Sets + 3 Wrist Curl Sets After Heavy Chest',
    },
    observation: {
      fa: 'اجرای «جلو بازو سیم‌کش»، «جلو بازو لاری» و «جلو بازو دمبل تناوبی» (۹ ست مستقیم + ۳ ست مچ) حجم بالایی به تاندون آرنج و ساعد وارد می‌کند.',
      en: 'Stacking Standing Cable Curl, Preacher Curl, and Alternating Dumbbell Curl (9 direct biceps sets + 3 wrist curl sets) heavily taxes the elbow flexors and tendons.',
    },
    practicalSuggestion: {
      fa: 'وزنه‌ها را کنترل‌شده انتخاب کنید، در «جلو بازو لاری» در پایین ضربه نزنید، و در صورت ناراحتی ساعد/آرنج، وزنه را کمی سبک‌تر و با کنترل بیشتر اجرا کنید.',
      en: 'Keep loads strictly controlled—never bounce out of the bottom of Preacher curls—and watch for elbow tendon soreness.',
    },
  },
  {
    id: 'critique-day2-volume-dips',
    severity: 'caution',
    dayScope: { fa: 'روز ۲ — ریسک شانه در دیپ نیمکت و خستگی پنجه', en: 'Day 2 — Bench Dips Shoulder Safety & Grip Fatigue' },
    title: {
      fa: 'فشار کپسول شانه در دیپ نیمکت و ۱۵ ست کشش پشت',
      en: 'Anterior Shoulder Stress in Bench Dips & 15 Pulling Sets',
    },
    observation: {
      fa: '۵ حرکت پشت (۱۵ ست کشش) پنجه و ساعد را (مخصوصاً اگر روز قبل روز ۱ را تمرین کرده باشید) شدیداً خسته می‌کند. همچنین «دیپ رو نیمکت» وقتی خسته هستید و شانه به جلو می‌چرخد می‌تواند باعث درد جلوی مفصل شانه شود.',
      en: 'Five pulling lifts (15 sets) heavily tax grip—especially if Day 2 follows Day 1 without a rest day. Additionally, Bench Dips place shoulders into internal rotation + extension, which irritates many lifters if done too deep.',
    },
    practicalSuggestion: {
      fa: 'حتماً بین روز ۱ و روز ۲ حداقل یک روز استراحت بگذارید (مثلاً شنبه، دوشنبه، چهارشنبه). در دیپ نیمکت دقیقاً در زاویه ۹۰ درجه آرنج توقف کنید و در صورت ناراحتی شانه از دستگاه دیپ نشسته استفاده کنید.',
      en: 'Place at least 1 rest day between Day 1 and Day 2 (e.g., Sat / Mon / Wed). Stop Bench Dips strictly at 90° elbow bend or use a Seated Dip Machine if shoulders complain.',
    },
  },
  {
    id: 'critique-day3-balance',
    severity: 'info',
    dayScope: { fa: 'روز ۳ — تعادل پایین‌تنه و سرشانه قدامی', en: 'Day 3 — Leg Loading vs. Front-Delt Overlap' },
    title: {
      fa: 'حجم پایین‌تر پا نسبت به بالاتنه و همپوشانی نشر جلو',
      en: 'Lighter Leg Loading Compared to Upper Body & Front-Delt Overlap',
    },
    observation: {
      fa: 'در کل برنامه هفتگی، ۱۸ ست سینه، ۱۵ ست پشت و ۱۵ ست سرشانه/کول دارید، در حالی که برای پایین‌تنه فقط ۱۲ ست (که ۳ ست آن اسکوات بدون وزنه و ۳ ست ساق است) در نظر گرفته شده و حرکت لولای لگن وزنه‌دار (مثل ددلیفت رومانیایی) وجود ندارد. همچنین «نشر جلو دمبل» عضله‌ای را تمرین می‌دهد که پیش‌تر در ۱۸ ست سینه روز ۱ و ۳ ست پرس شانه روز ۳ بسیار کار کرده است.',
      en: 'Weekly volume has 18 chest sets, 15 back sets, and 15 shoulder/trap sets versus 12 lower-body sets (including unweighted Bodyweight Squats and Calves, with no loaded hip hinge). Meanwhile, Front Raises hit anterior delts already heavily trained by Day 1 pressing and Day 3 Shoulder Press.',
    },
    practicalSuggestion: {
      fa: 'اسکوات نرمشی را با تمپوی بسیار آهسته (۳ ثانیه پایین، ۱ ثانیه مکث) اجرا کنید تا حداکثر بازده را بگیرید و وقتی فرم آن عالی شد، با مربی برای پیشرفت به «گابلت اسکوات دمبل» مشورت کنید. همچنین در نشر جلو وزنه سبک و کنترل‌شده بزنید تا سرشانه قدامی دچار بیش‌تمرینی نشود.',
      en: 'Perform Bodyweight Squats with a 3s slow lowering + 1s pause (and consider progressing to Goblet Squats once mastered). Keep Front Raises light and high-control so front delts recover cleanly.',
    },
  },
];

export interface RecoveryTopic {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  bullets: LocalizedText[];
}

export const RECOVERY_EDUCATION: RecoveryTopic[] = [
  {
    id: 'rest-days',
    title: { fa: 'فاصله بین روزهای تمرین (برنامه انعطاف‌پذیر ۳ روزه)', en: 'Spacing Your 3 Weekly Training Days' },
    summary: {
      fa: 'چون این برنامه ۳ روزه است، بهترین حالت قرار دادن حداقل ۱ روز استراحت بین جلسات است (مثلاً شنبه / دوشنبه / چهارشنبه، یا یکشنبه / سه‌شنبه / پنج‌شنبه). نیازی نیست به روز خاصی قفل شوید؛ مهم فاصله ریکاوری عضلات و مفاصل است.',
      en: 'With a 3-day weekly split, spacing workouts with at least 1 rest day between sessions (e.g., Mon / Wed / Fri or Sat / Mon / Wed) optimizes recovery—without locking you to rigid weekdays.',
    },
    bullets: [
      { fa: 'حداقل ۴۸ ساعت بین روز ۱ (پرس سینه زیاد) و روز ۳ (پرس سرشانه) فاصله بگذارید.', en: 'Leave at least 48 hours between Day 1 (heavy pressing) and Day 3 (shoulder pressing).' },
      { fa: 'در روزهای غیرتمرینی پیاده‌روی سبک ۲۰ تا ۳۰ دقیقه‌ای به کاهش کوفتگی کمک می‌کند.', en: 'Light 20–30 minute walking on rest days supports blood flow and soreness relief.' },
    ],
  },
  {
    id: 'sleep',
    title: { fa: 'خواب باکیفیت (ستون اصلی ریکاوری)', en: 'Sleep Quality (Primary Recovery Driver)' },
    summary: {
      fa: 'ترمیم بافت عضلانی، بازیابی سیستم عصبی و تثبیت یادگیری حرکتی عمدتاً در طول خواب عمیق اتفاق می‌افتد. کم‌خوابی مستقیماً قدرت و تمرکز روی تکنیک را کاهش می‌دهد.',
      en: 'Muscle tissue repair, nervous system recovery, and motor-skill consolidation occur largely during sleep. Poor sleep directly reduces strength and technical focus.',
    },
    bullets: [
      { fa: 'هدف واقع‌بینانه برای اکثر بزرگسالان فعال: ۷ تا ۹ ساعت خواب منظم در شبانه‌روز.', en: 'Target 7–9 hours of consistent sleep per night for most active adults.' },
      { fa: 'اگر زیر ۵–۶ ساعت خوابیده‌اید، جلسه تمرین را با تمرکز بر تکنیک و وزنه‌های ثابت (بدون رکوردزنی) انجام دهید.', en: 'After a short night (<6h), focus on clean technique rather than chasing heavy PRs.' },
    ],
  },
  {
    id: 'hydration-nutrition',
    title: { fa: 'آب‌رسانی، پروتئین و تغذیه پایه', en: 'Hydration, Protein & Practical Nutrition' },
    summary: {
      fa: 'بدن برای بازسازی عضلات و حفظ توان در جلسات ۶۰ تا ۷۵ دقیقه‌ای به آب کافی، کربوهیدرات پیش از تمرین و پروتئین روزانه منظم نیاز دارد.',
      en: 'Sustaining 60–75 minute workouts and supporting tissue repair requires steady hydration, pre-session energy, and consistent daily protein.',
    },
    bullets: [
      { fa: 'در طول تمرین جرعه‌جرعه آب بنوشید؛ حتی کم‌آبی خفیف توان عضلانی و تمرکز را کم می‌کند.', en: 'Sip water regularly during sessions; even mild dehydration reduces power and focus.' },
      { fa: 'پروتئین کافی را در ۳ تا ۴ وعده روزانه تقسیم کنید (تخم‌مرغ، مرغ، ماهی، لبنیات، حبوبات) و ۱ تا ۲ ساعت قبل از تمرین یک وعده سبک با کربوهیدرات قابل هضم بخورید.', en: 'Spread protein across 3–4 daily meals and eat a light carbohydrate-rich snack 1–2 hours before training.' },
    ],
  },
  {
    id: 'fatigue-signals',
    title: { fa: 'نشانه‌های ریکاوری ناکافی و تفاوت فشار عضله با درد مفصل', en: 'Signs of Under-Recovery & Muscle Fatigue vs. Joint Pain' },
    summary: {
      fa: 'مربی خوب به شما یاد می‌دهد چه زمانی فشار بیاورید و چه زمانی یک قدم هوشمندانه عقب بروید. هرگز از روی «درد تیز مفصلی» تمرین نکنید.',
      en: 'Smart lifters know when to push and when to dial back. Never train through sharp joint pain.',
    },
    bullets: [
      { fa: 'فشار طبیعی عضلانی: سوزش ملایم در شکم عضله، خستگی متقارن و کوفتگی خفیف ۲۴ تا ۴۸ ساعته که با گرم‌کردن بهتر می‌شود.', en: 'Normal muscular effort: local muscle burn, symmetrical fatigue, and mild soreness that eases with warm-up.' },
      { fa: 'هشدار جدی (توقف فوری): درد تیز، تیرکشنده، سوزنی، بی‌حسی/گزگز، یا درد داخل مفصل شانه/آرنج/زانو/مهره‌های کمر. در صورت تداوم، ارزیابی پزشک یا فیزیوتراپیست ضروری است.', en: 'Warning signs (STOP): sharp, shooting, pinching pain inside a joint, numbness/tingling, or sudden asymmetric pain—seek medical/physio evaluation if persistent.' },
      { fa: 'زمان کاهش شدت (Deload): اگر در ۲ جلسه متوالی عملکردتان افت کرده، انگیزه و کیفیت خواب پایین آمده یا مفاصل خشکی مداوم دارند، یک هفته وزنه‌ها را ۱۵ تا ۲۰٪ سبک‌تر با RIR 4 بزنید.', en: 'When to deload: if performance drops for 2 consecutive sessions alongside poor sleep or lingering joint aches, run 1 lighter week (~15–20% lighter, RIR 4).' },
    ],
  },
];
