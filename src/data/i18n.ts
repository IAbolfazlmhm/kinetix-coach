import { Language } from '../types/workout';

export const UI_TEXT = {
  brand: { fa: 'مربی کینتیکس', en: 'Kinetix Coach' },
  nav: {
    dashboard: { fa: 'داشبورد', en: 'Dashboard' },
    plan: { fa: 'برنامه من', en: 'My Plan' },
    warmup: { fa: 'گرم‌کردن', en: 'Warm-Up' },
    library: { fa: 'حرکات', en: 'Exercises' },
    progress: { fa: 'پیشرفت', en: 'Progress' },
    profile: { fa: 'پروفایل', en: 'Profile' },
  },
  common: {
    startWorkout: { fa: 'شروع تمرین', en: 'Start Workout' },
    resumeWorkout: { fa: 'ادامه تمرین', en: 'Resume Workout' },
    viewCoachGuide: { fa: 'آموزش حرکت', en: 'Coach Guide' },
    calibrateWeight: { fa: 'کالیبراسیون وزنه', en: 'Calibrate Weight' },
    sets: { fa: 'ست', en: 'Sets' },
    reps: { fa: 'تکرار', en: 'Reps' },
    kg: { fa: 'کیلو', en: 'kg' },
    eachDumbbell: { fa: 'هر دمبل', en: 'per dumbbell' },
    bodyweight: { fa: 'وزن بدن', en: 'Bodyweight' },
    save: { fa: 'ذخیره', en: 'Save' },
    cancel: { fa: 'انصراف', en: 'Cancel' },
    close: { fa: 'بستن', en: 'Close' },
    back: { fa: 'بازگشت', en: 'Back' },
    completed: { fa: 'تکمیل شده', en: 'Completed' },
    upcoming: { fa: 'در برنامه', en: 'Upcoming' },
    minutes: { fa: 'دقیقه', en: 'min' },
    seconds: { fa: 'ثانیه', en: 'sec' },
    compound: { fa: 'ترکیبی', en: 'Compound' },
    isolation: { fa: 'تک‌مفصلی', en: 'Isolation' },
    beginner: { fa: 'مبتدی', en: 'Beginner' },
    intermediate: { fa: 'متوسط', en: 'Intermediate' },
    advanced: { fa: 'پیشرفته', en: 'Advanced' },
    ambiguousTag: { fa: 'نیاز به تأیید دستگاه', en: 'Confirm Equipment' },
    coachNotes: { fa: 'نکته مربی', en: "Coach's Note" },
    all: { fa: 'همه', en: 'All' },
    favorites: { fa: 'علاقه‌مندی‌ها', en: 'Favorites' },
    noDataYet: { fa: 'هنوز داده‌ای ثبت نشده است', en: 'No data logged yet' },
  },
  dashboard: {
    greeting: { fa: 'آماده تمرین دقیق؟', en: 'Ready to train smart?' },
    trainingWeek: { fa: 'هفته تمرینی', en: 'Training Week' },
    weeklyRate: { fa: 'تکمیل هفته', en: 'Weekly Rate' },
    streak: { fa: 'تداوم', en: 'Streak' },
    weeksUnit: { fa: 'هفته', en: 'wk' },
    lastSession: { fa: 'آخرین جلسه', en: 'Last Session' },
    noneLogged: { fa: 'ثبت نشده', en: 'None yet' },
    nextPlanned: { fa: 'تمرین بعدی', en: 'Up Next' },
    threeDaySplit: { fa: 'برنامه ۳ روزه هفتگی', en: '3-Day Weekly Plan' },
    flexibleHint: {
      fa: 'حداقل ۱ روز استراحت بین جلسات',
      en: 'Keep at least 1 rest day between sessions',
    },
    smartCoachTitle: { fa: 'توصیه مربی', en: 'Coach Insight' },
    recentPrs: { fa: 'رکوردهای شخصی', en: 'Personal Records' },
    noPrsYet: {
      fa: 'پس از ثبت ۲ جلسه، رکوردهای واقعی شما اینجا نمایش داده می‌شود.',
      en: 'Real PRs appear once you beat a prior logged session.',
    },
    markManualLog: { fa: 'ثبت تاریخ دستی', en: 'Log Date' },
    quickWarmup: { fa: 'گرم‌کردن قبل از تمرین', en: 'Pre-Workout Warm-Up' },
  },
  plan: {
    title: { fa: 'برنامه من', en: 'My Plan' },
    subtitle: {
      fa: 'برنامه قابل‌ویرایش با تحلیل هوشمند تعادل عضلات',
      en: 'Fully customizable split with live muscle-balance coaching',
    },
    programReviewTitle: { fa: 'تحلیل هوشمند تعادل', en: 'Balance Audit' },
    programReviewSubtitle: {
      fa: 'تحلیل زنده حجم هفتگی، نسبت فشار/کشش و ایمنی بر اساس برنامه فعال شما:',
      en: 'Live weekly volume, push/pull ratio, and safety analysis for your active plan:',
    },
    warmupSectionTitle: { fa: 'گرم‌کردن هوشمند جلسه', en: 'Dynamic Warm-Up Routine' },
    recoveryTab: { fa: 'ریکاوری و ایمنی', en: 'Recovery & Safety' },
  },
  live: {
    workoutInProgress: { fa: 'تمرین در حال اجرا', en: 'Live Workout Mode' },
    exerciseOf: { fa: 'حرکت', en: 'Exercise' },
    of: { fa: 'از', en: 'of' },
    target: { fa: 'هدف', en: 'Target' },
    recommended: { fa: 'پیشنهاد مربی', en: 'Coach Target' },
    previousBest: { fa: 'جلسه قبل', en: 'Previous Session' },
    addWarmupSet: { fa: '+ افزودن ست گرم‌کردن', en: '+ Add Warm-Up Set' },
    warmupBadge: { fa: 'گرم‌کردن (بدون محاسبه در ست کاری)', en: 'Warm-up (not counted)' },
    workingSet: { fa: 'ست کاری', en: 'Working Set' },
    weight: { fa: 'وزنه', en: 'Weight' },
    reps: { fa: 'تکرار', en: 'Reps' },
    rir: { fa: 'ذخیره (RIR)', en: 'RIR' },
    effort: { fa: 'حس سختی', en: 'Feel' },
    done: { fa: 'ثبت ست', en: 'Log Set' },
    completedSet: { fa: 'انجام شد', en: 'Done' },
    restTimer: { fa: 'تایمر استراحت', en: 'Rest Timer' },
    skipRest: { fa: 'رد کردن استراحت', en: 'Skip Rest' },
    pause: { fa: 'توقف', en: 'Pause' },
    resume: { fa: 'ادامه', en: 'Resume' },
    reset: { fa: 'شروع مجدد', en: 'Reset' },
    prevExercise: { fa: 'حرکت قبلی', en: 'Previous' },
    nextExercise: { fa: 'حرکت بعدی', en: 'Next Exercise' },
    finishWorkout: { fa: 'پایان و ذخیره تمرین', en: 'Finish & Save Workout' },
    discardWorkout: { fa: 'لغو تمرین', en: 'Cancel Session' },
    notesPlaceholder: { fa: 'یادداشت ست یا حس عضله (مثلاً کنترل عالی، کمی خستگی شانه)...', en: 'Set or form notes (e.g. crisp control, mild fatigue)...' },
    summaryTitle: { fa: 'خلاصه جلسه تمرینی', en: 'Workout Session Summary' },
    exercisesDone: { fa: 'حرکات انجام‌شده', en: 'Exercises Done' },
    workingSetsDone: { fa: 'ست‌های کاری', en: 'Working Sets' },
    totalReps: { fa: 'مجموع تکرارها', en: 'Total Reps' },
    totalVolume: { fa: 'حجم کل جابه‌جاشده', en: 'Total Volume' },
    duration: { fa: 'مدت زمان', en: 'Duration' },
    vsPrevious: { fa: 'مقایسه با جلسه قبل همین روز', en: 'Compared to Previous Session' },
    backToDashboard: { fa: 'بازگشت به داشبورد', en: 'Back to Dashboard' },
  },
  exerciseDetail: {
    visualDemo: { fa: 'نمایش بیومکانیکی حرکت و مسیر نیرو', en: 'Biomechanical Demonstration & Force Path' },
    muscleActivation: { fa: 'نقشه درگیری عضلات', en: 'Muscle Activation Map' },
    primaryMuscles: { fa: 'عضلات اصلی', en: 'Primary Muscles' },
    secondaryMuscles: { fa: 'عضلات کمکی', en: 'Secondary Muscles' },
    coachTipsTitle: { fa: 'نکات طلایی مربی (Coach\'s Tips)', en: "Coach's Tips" },
    mistakesTitle: { fa: 'اشتباهات رایج و نحوه اصلاح', en: 'Common Mistakes & Corrections' },
    whyHappens: { fa: 'چرا اتفاق می‌افتد؟', en: 'Why it happens' },
    whyMatters: { fa: 'چرا مهم است؟', en: 'Why it matters' },
    howToFix: { fa: 'چگونه اصلاح کنیم؟', en: 'How to fix it' },
    whatImproves: { fa: 'این حرکت دقیقاً چه چیزی را تقویت می‌کند؟', en: 'What This Exercise Improves' },
    startPos: { fa: 'وضعیت شروع صحیح', en: 'Correct Starting Position' },
    steps: { fa: 'اجرای گام‌به‌گام حرکت', en: 'Step-by-Step Instructions' },
    breathing: { fa: 'تکنیک تنفس صحیح', en: 'Breathing Technique' },
    rom: { fa: 'دامنه حرکتی استاندارد', en: 'Recommended Range of Motion' },
    tempo: { fa: 'تمپو و ریتم اجرا', en: 'Tempo (Eccentric · Pause · Concentric)' },
    posture: { fa: 'قامت و هم‌راستایی بدن', en: 'Posture & Alignment' },
    stabilization: { fa: 'نحوه تثبیت بدن', en: 'How to Stabilize Your Body' },
    whereFeel: { fa: 'کجا باید فشار را حس کنید؟', en: 'Where You Should Feel It' },
    whereNotFeel: { fa: 'چه چیزی را نباید حس کنید؟ (هشدار)', en: 'What You Should NOT Feel' },
    safety: { fa: 'نکات ایمنی و یار کمکی', en: 'Safety & Spotter Guidance' },
    variations: { fa: 'انواع ساده‌تر و چالشی‌تر', en: 'Easier & Harder Variations' },
    easier: { fa: 'نسخه ساده‌تر', en: 'Easier Variations' },
    harder: { fa: 'نسخه چالشی‌تر', en: 'More Challenging Variations' },
    warmup: { fa: 'گرم‌کردن اختصاصی این حرکت', en: 'Exercise-Specific Warm-Up' },
    phaseStart: { fa: 'شروع', en: 'Start' },
    phaseMid: { fa: 'اوج حرکت', en: 'Mid / Peak' },
    phaseEnd: { fa: 'پایان', en: 'Finish' },
    playDemo: { fa: 'پخش متحرک', en: 'Animate' },
    pauseDemo: { fa: 'توقف', en: 'Pause' },
  },
  calibration: {
    title: { fa: 'انتخاب هوشمند وزنه شروع', en: 'Smart Starting Weight Finder' },
    subtitle: {
      fa: 'به جای حدس زدن، یک ست تست سبک و کنترل‌شده بزنید و بگویید چطور حس شد تا بهترین وزنه شروع را پیشنهاد دهیم.',
      en: 'Do one controlled test set and tell us how it felt—we will calculate your ideal starting weight.',
    },
    rirExplainTitle: { fa: 'چطور وزنه مناسب را پیدا کنیم؟', en: 'How to Pick the Right Weight' },
    rirExplainBody: {
      fa: 'وزنه مناسب وزنه‌ای است که بتوانید همه تکرارها را با فرم تمیز و بدون تقلب بزنید، اما در ۲–۳ تکرار آخر احساس فشار واقعی و چالش داشته باشید.',
      en: 'Your ideal working weight lets you complete all reps with crisp form while feeling a solid challenge on the final 2–3 reps.',
    },
    step1: { fa: '۱. گرم‌کردن قبل از تست', en: '1. Warm Up First' },
    step2: { fa: '۲. ثبت نتیجه ست تست سبک', en: '2. Log Your Controlled Test Set' },
    testWeight: { fa: 'وزنه تست (کیلوگرم)', en: 'Test Weight (kg)' },
    testReps: { fa: 'تعداد تکرار تمیز انجام‌شده', en: 'Clean Reps Completed' },
    difficultyLabel: { fa: 'این ست چطور حس شد؟', en: 'How did that set feel?' },
    rirLabel: { fa: 'چند تکرار دیگر توان داشتید؟', en: 'How many reps left in the tank?' },
    calculateBtn: { fa: 'محاسبه وزنه پیشنهادی', en: 'Calculate Working Weight' },
    saveCalibration: { fa: 'ذخیره به عنوان وزنه پیشنهادی من', en: 'Save Recommended Weight' },
  },
  library: {
    title: { fa: 'بانک آموزشی حرکات برنامه', en: 'Personal Exercise Library' },
    searchPlaceholder: { fa: 'جستجوی نام فارسی یا انگلیسی حرکت...', en: 'Search Persian or English exercise name...' },
    filterDay: { fa: 'روز تمرین', en: 'Workout Day' },
    filterMuscle: { fa: 'عضله', en: 'Muscle' },
    filterEquipment: { fa: 'تجهیزات', en: 'Equipment' },
    filterType: { fa: 'نوع', en: 'Type' },
    filterDifficulty: { fa: 'سطح', en: 'Difficulty' },
    onlyFavorites: { fa: 'فقط علاقه‌مندی‌ها', en: 'Favorites Only' },
    noResults: { fa: 'حرکتی با این فیلترها پیدا نشد.', en: 'No exercises match your current filters.' },
  },
  progress: {
    title: { fa: 'پیشرفت و آمار تمرینی', en: 'Progress & Analytics' },
    subtitle: {
      fa: 'تمامی نمودارها و رکوردها منحصراً بر اساس تمرین‌های واقعی ثبت‌شده شما ساخته می‌شوند.',
      en: 'All charts and personal records are calculated strictly from your real recorded workouts.',
    },
    exerciseChartTitle: { fa: 'روند پیشرفت وزنه و تکرار حرکت', en: 'Exercise Weight & Rep Progression' },
    weeklyVolumeTitle: { fa: 'حجم کل تمرینی در جلسات', en: 'Session Training Volume (kg)' },
    bodyWeightTitle: { fa: 'روند وزن بدن و اندازه‌گیری‌ها', en: 'Body Weight & Measurements Over Time' },
    compareTitle: { fa: 'مقایسه دو جلسه تمرینی', en: 'Compare Two Training Sessions' },
    historyTitle: { fa: 'تاریخچه جلسات ثبت‌شده', en: 'Recorded Workout History' },
    logBodyBtn: { fa: 'ثبت وزن و اندازه بدن', en: 'Log Body Measurement' },
  },
  profile: {
    title: { fa: 'پروفایل، ارزیابی اولیه و تنظیمات', en: 'Profile, Initial Assessment & Settings' },
    assessmentTitle: { fa: 'ارزیابی اولیه ورزشکار (برای راهنمایی دقیق‌تر مربی)', en: 'Initial Athlete Assessment' },
    assessmentNote: {
      fa: 'این اطلاعات فقط به عنوان زمینه ایمنی و سطح‌بندی استفاده می‌شود—وزنه‌های شما هرگز صرفاً بر اساس سن یا جنسیت حدس زده نمی‌شوند.',
      en: 'Used strictly as coaching and safety context—working weights are never guessed arbitrarily from age or body weight.',
    },
    languageTitle: { fa: 'زبان و جهت رابط کاربری', en: 'Language & Layout Direction' },
    effortTitle: { fa: 'ثبت میزان سختی ست‌ها', en: 'Set Effort Tracking' },
    restTitle: { fa: 'تنظیمات زمان استراحت بین ست‌ها', en: 'Rest Timer Defaults' },
    dataTitle: { fa: 'پشتیبان‌گیری و مدیریت داده‌ها (ذخیره آفلاین)', en: 'Offline Data Backup & Management' },
  },
} as const;

export function t(obj: { fa: string; en: string }, lang: Language): string {
  return obj[lang];
}

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/**
 * Converts ASCII digits 0-9 to Persian digits ۰-۹ when lang === 'fa'.
 * Leaves input untouched for English so numeric formatting stays native in both locales.
 */
export function toFaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export function fmtNum(value: string | number, lang: Language): string {
  return lang === 'fa' ? toFaDigits(value) : String(value);
}

export function fmtPercent(value: number, lang: Language): string {
  const safe = Math.round(value);
  return lang === 'fa' ? `${toFaDigits(safe)}٪` : `${safe}%`;
}
