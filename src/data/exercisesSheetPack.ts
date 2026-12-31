import { Exercise } from '../types/workout';

/**
 * 19 verified, biomechanically coached movements added after auditing all 4
 * user reference workout sheets (bringing the universal 3D catalog from 62 → 81).
 * Persian gym terms verified online:
 * - "داخل پا دمبل" -> Dumbbell Sumo Squat (wide-stance plié squat targeting adductors/quads)
 * - "دمبل موازی" -> Seated Neutral-Grip Dumbbell Shoulder Press
 * - "کول هالتر" -> Barbell Upright Row (already in bank)
 * - "زیربغل پلارودمبل" -> Dumbbell Pullover
 * - "پشت بازو سوییم طناب از بالا" -> Overhead Cable Rope Triceps Extension (already in bank)
 * - "مچ دستگاه" -> Wrist Curl Machine (already in bank)
 */
export const SHEET_PACK_EXERCISES: Exercise[] = [
  {
    id: 'dumbbell_sumo_squat',
    dayId: 'catalog',
    order: 1,
    nameFa: 'داخل پا دمبل (سومو اسکوات دمبل)',
    nameEn: 'Dumbbell Sumo Squat',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل', en: 'Dumbbell' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'heavy_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'dumbbell_sumo_squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'abs'],
    whatItImproves: {
      fa: 'تقویت هدفمند عضلات داخل ران (نزدیک‌کننده‌ها)، چهارسر و سرینی با فشار کمتر روی کمر نسبت به اسکوات هالتر.',
      en: 'Targets the inner thighs (adductors), quads, and glutes with an upright, lower-back-friendly torso angle.',
    },
    startingPosition: {
      fa: 'پاها را بیش از عرض شانه باز کنید و پنجه‌ها را ۳۰ تا ۴۵ درجه به بیرون بچرخانید. یک دمبل را عمودی با دو دست جلوی ران نگه دارید.',
      en: 'Stand wider than shoulder-width with toes angled 30–45° outward, holding one dumbbell vertically with both hands in front of your hips.',
    },
    stepByStep: [
      { fa: 'سینه را بالا، شکم را سفت و کمر را صاف نگه دارید.', en: 'Lift your chest, brace your core, and keep your spine neutral.' },
      { fa: 'زانوها را هم‌جهت با پنجه‌ها به بیرون هدایت کرده و آرام بنشینید.', en: 'Drive knees out along your toe line as you lower hips straight down.' },
      { fa: 'تا جایی که ران‌ها موازی زمین شوند پایین بروید و یک مکث کوتاه کنید.', en: 'Descend until thighs reach parallel with a brief controlled pause.' },
      { fa: 'با فشار از پاشنه و وسط پا بالا بیایید و در اوج باسن و داخل ران را منقبض کنید.', en: 'Push smoothly through mid-foot and heels, squeezing glutes and inner thighs at the top.' },
    ],
    breathing: {
      fa: 'در پایین رفتن دم بگیرید و هنگام بالا آمدن بازدم کنید.',
      en: 'Inhale on the descent and exhale as you drive back up.',
    },
    rangeOfMotion: {
      fa: 'از ایستاده کامل تا موازی‌شدن ران‌ها با زمین بدون چرخش لگن به داخل.',
      en: 'Full upright stand to parallel hips while maintaining lumbar neutrality.',
    },
    tempo: {
      eccentric: '3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'پایین آمدن آرام، مکث کوتاه در کشش داخل ران، بالا آمدن قدرتی.', en: 'Slow lowering, brief stretch pause, crisp drive up.' },
    },
    postureAlignment: {
      fa: 'بالاتنه تا حد امکان عمود، نگاه روبه‌جلو و شانه‌ها عقب.',
      en: 'Keep torso upright, eyes forward, and shoulders gently packed down.',
    },
    bodyStabilization: {
      fa: 'دمبل باید بدون تاب خوردن در خط وسط بین دو زانو پایین و بالا برود.',
      en: 'Let the dumbbell hang plumb vertically between your knees with zero swinging.',
    },
    whereToFeel: {
      fa: 'داخل ران (خیاطه و نزدیک‌کننده‌ها)، چهارسر و باسن.',
      en: 'Deep tension in inner thighs (adductors), quads, and glutes.',
    },
    whatNotToFeel: {
      fa: 'جمع‌شدن زانو به داخل، درد کشاله یا گردشدن کمر.',
      en: 'Valgus knee collapse, sharp groin pinch, or lower-back rounding.',
    },
    coachTips: [
      { fa: 'در صورت کمبود عمق، یک جفت صفحه یا استپ زیر دو پا بگذارید تا دمبل به زمین نخورد.', en: 'Elevate feet on two low blocks/plates if the dumbbell touches the floor early.' },
    ],
    mistakes: [
      {
        title: { fa: 'ریختن زانوها به داخل', en: 'Knees Caving Inward' },
        whyItHappens: { fa: 'عرض پا بیش از حد یا خستگی سرینی.', en: 'Excessively wide stance or fatigued hip abductors.' },
        whyItMatters: { fa: 'فشار برشی روی رباط داخلی زانو ایجاد می‌کند.', en: 'Places unnecessary valgus stress on the medial knee.' },
        howToFix: { fa: 'پنجه و زانو را کاملاً هم‌جهت نگه دارید و عرض را کمی جمع‌تر کنید.', en: 'Narrow stance slightly and actively push knees outward.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر کشاله ران حساس است، دامنه را تا زاویه راحت محدود کنید و وزن را تدریجی بالا ببرید.',
      en: 'Respect groin/hip mobility; widen stance gradually over a few sessions.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'اسکات نرمشی وزن بدن', en: 'Bodyweight Squat' }],
    harderVariations: [{ fa: 'سومو اسکوات دمبل روی استپ (دامنه عمیق)', en: 'Deficit Dumbbell Sumo Squat' }],
    warmupProtocol: {
      fa: '۱۰ تکرار بدون وزنه با تمرکز بر باز شدن زانوها و کشش نرم داخل ران.',
      en: '10 bodyweight sumo squats pausing 2 seconds at the bottom.',
    },
    referenceSources: ['ExRx Dumbbell Sumo Squat', 'NSCA Strength Manual'],
  },
  {
    id: 'standing_calf_raise',
    dayId: 'catalog',
    order: 2,
    nameFa: 'ساق ایستاده',
    nameEn: 'Standing Calf Raise',
    prescribedSets: 3,
    targetReps: 15,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه ساق ایستاده / پله', en: 'Standing Calf Machine / Step' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'standing_calf_raise',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'ساخت عضله دوقلو (Gastrocnemius) در پشت ساق که با زانوی صاف بیشترین فعال‌سازی را دارد.',
      en: 'Builds gastrocnemius mass and ankle stiffness — straight knees maximize upper calf stretch and output.',
    },
    startingPosition: {
      fa: 'پنجه پا را روی لبه سکو یا دستگاه بگذارید، پاشنه‌ها آزاد، زانوها صاف (بدون قفل شدید) و شکم سفت.',
      en: 'Balls of feet on the edge, heels hanging off, knees straight but softly unlocked, torso tall and braced.',
    },
    stepByStep: [
      { fa: 'آرام پاشنه‌ها را پایین ببرید تا کشش عمیق پشت ساق احساس شود.', en: 'Lower heels slowly into a deep calf stretch below platform level.' },
      { fa: 'یک ثانیه در پایین مکث کنید تا خاصیت کشسانی تاندون آکیل از بین برود.', en: 'Pause 1 second at the bottom to eliminate Achilles bounce.' },
      { fa: 'روی پنجه شست پا تا حداکثر ارتفاع بالا بیایید.', en: 'Press forcefully through the big-toe mound to full plantarflexion.' },
      { fa: 'یک ثانیه در اوج انقباض مکث کرده و با کنترل برگردید.', en: 'Hold 1 second at the peak contraction before lowering smoothly.' },
    ],
    breathing: {
      fa: 'در بالا آمدن بازدم و در پایین آمدن دم بگیرید.',
      en: 'Exhale rising onto toes; inhale lowering heels.',
    },
    rangeOfMotion: {
      fa: 'از حداکثر کشش پاشنه پایین تا بالاترین انقباض روی پنجه.',
      en: 'Full dorsiflexion stretch at bottom to maximum plantarflexion at top.',
    },
    tempo: {
      eccentric: '3s',
      pause: '1s',
      concentric: '1s',
      explanation: { fa: 'مکث پایین و بالا کلید رشد واقعی ساق پا است.', en: 'Strict pauses beat bouncing every time for calf hypertrophy.' },
    },
    postureAlignment: {
      fa: 'لگن و ستون فقرات صاف زیر پد شانه، بدون خم‌کردن زانو.',
      en: 'Stack shoulders, hips, and ankles vertically; avoid bending knees mid-rep.',
    },
    bodyStabilization: {
      fa: 'دستیگیره‌های دستگاه را فقط برای تعادل بگیرید و با دست به بالا کمک ندهید.',
      en: 'Hold handles lightly for balance only.',
    },
    whereToFeel: {
      fa: 'بخش بالایی و برجسته پشت ساق (دوقلو).',
      en: 'Strong burn across the upper gastrocnemius calf belly.',
    },
    whatNotToFeel: {
      fa: 'درد تیز تاندون آشیل یا فشار روی کف پا.',
      en: 'Sharp Achilles pain or arch cramping.',
    },
    coachTips: [
      { fa: 'تکرارهای فنری بی‌اثر هستند — همیشه پایین و بالا مکث کامل داشته باشید.', en: 'Kill momentum at the bottom; 15 paused reps feel like 30 bounced reps.' },
    ],
    mistakes: [
      {
        title: { fa: 'ضربه زدن با پاشنه (Bouncing)', en: 'Bouncing Off the Bottom' },
        whyItHappens: { fa: 'وزنه زیاد یا عجله.', en: 'Too much weight or rushing reps.' },
        whyItMatters: { fa: 'کار عضله را به تاندون آشیل منتقل می‌کند.', en: 'Offloads tension from muscle to the Achilles tendon.' },
        howToFix: { fa: 'وزنه را کم کنید و مکث ۱ ثانیه‌ای در کشش رعایت کنید.', en: 'Lower weight and pause 1 full second in the stretch.' },
      },
    ],
    safetyConsiderations: {
      fa: 'با کفش تخت و ثابت اجرا کنید تا پا از روی لبه سکو لیز نخورد.',
      en: 'Use flat, grippy soles to prevent slipping off the step edge.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'ساق ایستاده وزن بدن روی پله', en: 'Bodyweight Step Calf Raise' }],
    harderVariations: [{ fa: 'ساق ایستاده تک‌پا', en: 'Single-Leg Standing Calf Raise' }],
    warmupProtocol: {
      fa: '۱ ست ۱۵ تایی بدون وزنه با تمرکز بر کشش کامل.',
      en: '1 light bodyweight set of 15 paused reps.',
    },
    referenceSources: ['ExRx Standing Calf Raise'],
  },
  {
    id: 'machine_behind_neck_press',
    dayId: 'catalog',
    order: 3,
    nameFa: 'سرشانه دستگاه از پشت',
    nameEn: 'Machine Behind-the-Neck Shoulder Press',
    prescribedSets: 4,
    targetReps: 9,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه سرشانه', en: 'Shoulder Press Machine' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'moderate_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'machine_behind_neck_press',
    primaryMuscles: ['front_delts', 'side_delts'],
    secondaryMuscles: ['triceps', 'traps'],
    whatItImproves: {
      fa: 'توسعه سرشانه میانی و جلویی با مسیر هدایت‌شده دستگاه و درگیری بالای سه‌سر بازو.',
      en: 'Develops lateral and anterior deltoids along a guided overhead track with triceps support.',
    },
    startingPosition: {
      fa: 'ارتفاع صندلی را طوری تنظیم کنید که دستگیره‌ها هم‌سطح گوش تا چانه باشند. پشت سر صاف، شکم سفت و آرنج‌ها زیر مچ.',
      en: 'Set seat height so handles align around ear level in the bottom position; keep spine tall against pad and forearms vertical.',
    },
    stepByStep: [
      { fa: 'دستگیره‌ها را کمی بازتر از عرض شانه بگیرید و سینه را کمی باز نگه دارید.', en: 'Grip handles slightly wider than shoulders with chest proudly open.' },
      { fa: 'بدون پرتاب سر به جلو، دستگیره‌ها را تا نزدیک صاف‌شدن آرنج به بالا پرس کنید.', en: 'Press smoothly upward to just shy of hard elbow lockout without jutting the head forward.' },
      { fa: 'مکث کوتاه در بالا و پایین آوردن کنترل‌شده فقط تا سطح گوش (یا بالای گردن راحت).', en: 'Pause briefly at top and lower under control strictly to ear height.' },
    ],
    breathing: {
      fa: 'در بالا بردن بازدم و در پایین آمدن دم بگیرید.',
      en: 'Exhale while pressing up; inhale while lowering.',
    },
    rangeOfMotion: {
      fa: 'از هم‌سطح گوش (بدون افت فشار بیش از حد شانه) تا نزدیک صاف‌شدن بازوها.',
      en: 'Ear-level bottom stop (no deep shoulder strain) to near lockout overhead.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'کنترل کامل مسیر پایین برای محافظت از مفصل شانه.', en: 'Measured eccentric protects the glenohumeral joint.' },
    },
    postureAlignment: {
      fa: 'قفسه سینه باز، کمر چسبیده به پشتی و سر کاملاً صاف بدون خم‌کردن به جلو.',
      en: 'Keep head upright against neutral posture; avoid forward-head thrusting.',
    },
    bodyStabilization: {
      fa: 'کف هر دو پا ثابت روی زمین برای جلوگیری از قوس بیش از حد کمر.',
      en: 'Plant both feet firmly to prevent lower-back hyperextension.',
    },
    whereToFeel: {
      fa: 'دلتوئید میانی و جلویی و پشت بازو.',
      en: 'Lateral and anterior deltoids, supported by triceps.',
    },
    whatNotToFeel: {
      fa: 'درد تیز داخل یا پشت مفصل شانه یا کشیدگی گردن.',
      en: 'Pinching shoulder impingement or cervical strain.',
    },
    coachTips: [
      { fa: 'بسیاری از مربیان توصیه می‌کنند اگر تحرک شانه محدود است، تنها تا سطح گوش پایین بیایید و سر را جلو نبرید.', en: 'Stop strictly at ear level if behind-the-head depth feels tight in your shoulders.' },
    ],
    mistakes: [
      {
        title: { fa: 'جلو آوردن گردن و پایین رفتن بیش از حد', en: 'Lowering Too Deep & Forward Head' },
        whyItHappens: { fa: 'تلاش برای دامنه کامل بدون تحرک کافی شانه.', en: 'Forcing full neck depth without enough external rotation.' },
        whyItMatters: { fa: 'فشار بالایی به کپسول شانه و گردن می‌آورد.', en: 'Stresses the anterior shoulder capsule and neck.' },
        howToFix: { fa: 'توقف در سطح گوش یا جابه‌جایی به دستگیره جلویی دستگاه.', en: 'Cap depth at ear height or switch to front-plane handles.' },
      },
    ],
    safetyConsiderations: {
      fa: 'در صورت سابقه درد یا گیرافتادگی شانه، از نسخه پرس سرشانه از جلو (یا دمبل در صفحه کتف) استفاده کنید.',
      en: 'Switch to standard front shoulder press or seated dumbbell press if you have shoulder impingement history.',
    },
    spotterGuidance: {
      fa: 'دستگاه ایمن است اما با پین استاپ مناسب تنظیم کنید.',
      en: 'Guided track; adjust seat/stop height safely before loading.',
    },
    easierVariations: [{ fa: 'پرس سرشانه دمبل نشسته', en: 'Seated Dumbbell Shoulder Press' }],
    harderVariations: [{ fa: 'پرس سرشانه هالتر ایستاده', en: 'Standing Barbell Overhead Press' }],
    warmupProtocol: {
      fa: 'چرخش شانه + ۲ ست سبک با ۳۰–۵۰٪ وزن کاری.',
      en: 'Shoulder circles + 2 light ramp-up sets at 30–50% load.',
    },
    referenceSources: ['ExRx Machine Shoulder Press', 'NSCA Overhead Mechanics'],
  },
  {
    id: 'incline_rear_delt_raise',
    dayId: 'catalog',
    order: 4,
    nameFa: 'نشر خم میز شیب‌دار دست صاف',
    nameEn: 'Chest-Supported Incline Rear Delt Raise',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل + میز شیب‌دار', en: 'Dumbbells & Incline Bench' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 1,
    motionPattern: 'incline_rear_delt_raise',
    primaryMuscles: ['rear_delts'],
    secondaryMuscles: ['mid_back', 'traps'],
    whatItImproves: {
      fa: 'ایزوله کامل سرشانه پشتی (دلتوئید خلفی) بدون تاب خوردن کمر و بدون فشار به ستون فقرات.',
      en: 'Isolates the rear deltoids strictly while chest support eliminates lower-back fatigue and cheating.',
    },
    startingPosition: {
      fa: 'میز را روی زاویه ۳۰ تا ۴۵ درجه تنظیم کنید، به شکم روی آن دراز بکشید و دو دمبل سبک را با دست‌های تقریباً صاف روبه‌پایین نگه دارید.',
      en: 'Set bench to 30–45°, lie prone chest-down, holding light dumbbells directly beneath your shoulders with straight arms (soft elbows).',
    },
    stepByStep: [
      { fa: 'آرنج‌ها را با خمیدگی بسیار جزئی ثابت قفل کنید.', en: 'Maintain a slight soft bend in your elbows throughout.' },
      { fa: 'دمبل‌ها را در راستای شانه (یا کمی متمایل به عقب) به دو طرف بالا ببرید.', en: 'Sweep both arms wide out to the sides in line with shoulders.' },
      { fa: 'یک ثانیه در اوج مکث کرده و با کنترل به نقطه شروع برگردانید.', en: 'Pause 1 second at the top, squeezing rear delts, then lower slowly.' },
    ],
    breathing: {
      fa: 'در بالا بردن بازدم و در پایین آمدن دم بگیرید.',
      en: 'Exhale raising arms; inhale lowering.',
    },
    rangeOfMotion: {
      fa: 'از آویزان عمودی زیر سینه تا هم‌سطح شانه/بدن.',
      en: 'Vertical hang beneath shoulders up to torso plane.',
    },
    tempo: {
      eccentric: '3s',
      pause: '1s',
      concentric: '1s',
      explanation: { fa: 'وزنه سبک و کنترل کامل بهترین نتیجه را برای خلفی شانه می‌دهد.', en: 'Light weight and crisp holds outperform heavy swinging.' },
    },
    postureAlignment: {
      fa: 'سینه کامل روی پد میز، گردن هم‌راستای ستون فقرات با نگاه به پایین.',
      en: 'Keep chest glued to the pad and neck neutral looking toward the floor.',
    },
    bodyStabilization: {
      fa: 'بدون بلند کردن سینه از روی میز هنگام بالا آوردن دمبل‌ها.',
      en: 'Never lift your sternum off the bench to heave weight up.',
    },
    whereToFeel: {
      fa: 'بخش پشتی شانه (دلتوئید خلفی).',
      en: 'Pure burn across the back of the shoulders.',
    },
    whatNotToFeel: {
      fa: 'کشش شدید گردن یا انقباض غالب در ذوزنقه بالا.',
      en: 'Neck tension or upper traps doing all the shrugging.',
    },
    coachTips: [
      { fa: 'فکر کنید دمبل‌ها را «به دورترین نقطه دیواره طرفین» پرتاب می‌کنید تا کول بالا نرود.', en: 'Cue "sweep hands far out to the walls" to keep upper traps relaxed.' },
    ],
    mistakes: [
      {
        title: { fa: 'استفاده از دمبل سنگین و تاب دادن', en: 'Too Heavy & Swinging' },
        whyItHappens: { fa: 'دست‌های صاف اهرم بسیار بلندی می‌سازند.', en: 'Straight arms create a long lever arm.' },
        whyItMatters: { fa: 'فشار به میان‌پشت و کول می‌افتد و خلفی شانه حذف می‌شود.', en: 'Shifts tension away from rear delts to traps/momentum.' },
        howToFix: { fa: 'وزنه را کم کنید و ۱ ثانیه بالا نگه دارید.', en: 'Drop to lighter dumbbells and pause 1 full second at top.' },
      },
    ],
    safetyConsiderations: {
      fa: 'برای کمر بسیار ایمن است؛ در صورت درد مچ یا آرنج، مچ‌ها را خنثی نگه دارید.',
      en: 'Very spine-friendly; keep wrists straight and neutral.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'فلای معکوس دستگاه', en: 'Reverse Fly' }],
    harderVariations: [{ fa: 'نشر خم تک‌دست سیم‌کش از پایین', en: 'Single-Arm Low-Cable Rear Delt Fly' }],
    warmupProtocol: {
      fa: '۱ ست ۱۲ تایی بدون وزنه یا با دمبل بسیار سبک.',
      en: '12 reps with very light dumbbells before working sets.',
    },
    referenceSources: ['ExRx Chest-Supported Rear Delt Raise'],
  },
  {
    id: 'single_arm_cable_rear_delt',
    dayId: 'catalog',
    order: 5,
    nameFa: 'نشر خم تک سیم از پایین',
    nameEn: 'Single-Arm Low-Cable Rear Delt Fly',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'cable',
    equipmentLabel: { fa: 'سیم‌کش (قرقره پایین)', en: 'Low Cable Pulley' },
    exerciseType: 'isolation',
    difficulty: 'intermediate',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 1,
    motionPattern: 'single_arm_cable_rear_delt',
    primaryMuscles: ['rear_delts'],
    secondaryMuscles: ['mid_back', 'abs'],
    whatItImproves: {
      fa: 'کشش مداوم کابل در نقطه کشش (مؤثرترین بخش رشد دلتوئید خلفی) و اصلاح عدم تقارن چپ و راست.',
      en: 'Constant cable tension in the stretched position plus unilateral focus to fix left-right shoulder imbalances.',
    },
    startingPosition: {
      fa: 'پهلو به قرقره پایین بایستید، با دست مخالف دسته (یا توپک کابل) را بگیرید، بالاتنه را از لگن کمی خم کنید و دست آزاد را روی ران/ستون تکیه دهید.',
      en: 'Stand sideways to a low pulley, hinge hips forward ~45°, reach across your body with the outer arm to grab the handle, and brace the free hand on your thigh or frame.',
    },
    stepByStep: [
      { fa: 'کمر را صاف نگه دارید و بالاتنه را ثابت کنید.', en: 'Lock your spine flat and keep your torso still.' },
      { fa: 'دست را با آرنج کمی خم، در یک قوس عریض به پهلو و کمی بالا بکشید.', en: 'Sweep the arm outward in a wide horizontal arc until parallel with your shoulder.' },
      { fa: 'مکث کوتاه در اوج انقباض، سپس بازگشت آرام تا کشش کامل جلوی بدن.', en: 'Squeeze rear delt at top, then return slowly across your body.' },
      { fa: 'پس از اتمام تکرارها، دست دیگر را دقیقاً به همین شکل اجرا کنید.', en: 'Switch sides and match reps cleanly.' },
    ],
    breathing: {
      fa: 'حین کشیدن به بیرون بازدم و در بازگشت دم بگیرید.',
      en: 'Exhale pulling out; inhale returning across.',
    },
    rangeOfMotion: {
      fa: 'از عبور دست از جلوی ران مخالف تا هم‌سطح شانه در پهلو.',
      en: 'Cross-body stretch in front of opposite knee to shoulder-height abduction.',
    },
    tempo: {
      eccentric: '3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'تنشن پیوسته کابل در پایین اجازه می‌دهد کشش را کاملاً حس کنید.', en: 'Own the stretched position where cables outperform dumbbells.' },
    },
    postureAlignment: {
      fa: 'ستون فقرات صاف، لگن عقب، بدون چرخاندن تنه حین کشیدن.',
      en: 'Flat back, hips hinged, zero torso rotation.',
    },
    bodyStabilization: {
      fa: 'تکیه دست آزاد روی زانو یا چارچوب دستگاه از فشار به کمر جلوگیری می‌کند.',
      en: 'Brace your off-hand against a post or thigh for rock-solid stability.',
    },
    whereToFeel: {
      fa: 'بخش خلفی و کناری-پشتی شانه همان سمت.',
      en: 'Back of the working shoulder.',
    },
    whatNotToFeel: {
      fa: 'چرخش کمر یا درد جلوی شانه.',
      en: 'Lower-back twisting or anterior shoulder pinch.',
    },
    coachTips: [
      { fa: 'اگر دستگاه دسته ندارد، مستقیم توپک پلاستیکی کابل را بگیرید تا مچ راحت‌تر باشد.', en: 'Grabbing the cable ball/wrist cuff removes grip fatigue completely.' },
    ],
    mistakes: [
      {
        title: { fa: 'چرخاندن سینه برای بالا بردن وزنه', en: 'Twisting the Torso' },
        whyItHappens: { fa: 'وزنه بیش از حد سنگین.', en: 'Weight exceeds rear delt isolation strength.' },
        whyItMatters: { fa: 'انرژی را به مورب شکم و کمر می‌برد.', en: 'Turns an isolation drill into a rotational swing.' },
        howToFix: { fa: 'پین را یک پله سبک‌تر کنید و فقط از مفصل شانه حرکت کنید.', en: 'Lighten the stack and isolate pure shoulder extension.' },
      },
    ],
    safetyConsiderations: {
      fa: 'شروع با سبک‌ترین پین دستگاه برای یادگیری مسیر درست.',
      en: 'Start at the lightest cable stack plate to dial in the arc.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'نشر خم میز شیب‌دار دست صاف', en: 'Chest-Supported Incline Rear Delt Raise' }],
    harderVariations: [{ fa: 'سرشانه خلفی سیم‌کش ضربدری', en: 'Standing Cross-Cable Rear Delt Fly' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۰ تایی با هر دست.',
      en: '10 light reps per arm to groove the cable path.',
    },
    referenceSources: ['ExRx Single-Arm Cable Rear Delt Fly'],
  },
  {
    id: 'neutral_db_shoulder_press',
    dayId: 'catalog',
    order: 6,
    nameFa: 'پرس سرشانه دمبل موازی',
    nameEn: 'Seated Neutral-Grip Dumbbell Shoulder Press',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل + نیمکت عمودی', en: 'Dumbbells & Bench' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'neutral_db_shoulder_press',
    primaryMuscles: ['front_delts'],
    secondaryMuscles: ['side_delts', 'triceps'],
    whatItImproves: {
      fa: 'ایمن‌ترین نسخه پرس سرشانه برای مفصل شانه با درگیری عالی سر جلویی و میانی دلتوئید و سه‌سر بازو.',
      en: 'The most shoulder-friendly overhead press variation — neutral palms reduce impingement while loading front delts and triceps.',
    },
    startingPosition: {
      fa: 'روی نیمکت با تکیه‌گاه عمودی (یا ۷۵–۸۵ درجه) بنشینید. دو دمبل را کنار شانه با کف دست‌های روبه‌هم (موازی) نگه دارید.',
      en: 'Sit upright on a high-back bench (75–85°), holding dumbbells at shoulder level with palms facing each other (neutral grip).',
    },
    stepByStep: [
      { fa: 'شکم را سفت و پشت را به تکیه‌گاه بچسبانید.', en: 'Brace abs and keep your upper back firmly supported.' },
      { fa: 'دمبل‌ها را موازی با یکدیگر صاف به بالای سر پرس کنید (بدون برخورد محکم).', en: 'Press both dumbbells smoothly overhead along a vertical parallel path.' },
      { fa: 'مکث کوتاه در بالا، سپس آرام تا هم‌سطح شانه و چانه پایین بیاورید.', en: 'Pause briefly overhead, then lower controlled back to shoulder level.' },
    ],
    breathing: {
      fa: 'در بالا بردن بازدم و در پایین آمدن دم بگیرید.',
      en: 'Exhale pressing up; inhale lowering.',
    },
    rangeOfMotion: {
      fa: 'از هم‌سطح شانه/چانه تا صاف شدن کنترل‌شده آرنج‌ها بالای سر.',
      en: 'Chin/shoulder level up to near lockout overhead.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'بالا رفتن نرم در صفحه کتف بدون فشار بر مچ.', en: 'Smooth vertical press in the comfortable scapular plane.' },
    },
    postureAlignment: {
      fa: 'آرنج‌ها کمی جلوتر از خط شانه، نگاه مستقیم روبه‌جلو.',
      en: 'Elbows tucked comfortably slightly forward; eyes level.',
    },
    bodyStabilization: {
      fa: 'پاها محکم روی زمین، بدون قوس دادن شدید به کمر.',
      en: 'Feet flat and driving lightly into the floor to avoid lower-back arching.',
    },
    whereToFeel: {
      fa: 'بخش جلویی و میانی شانه و پشت بازو.',
      en: 'Front/side deltoids and triceps.',
    },
    whatNotToFeel: {
      fa: 'درد تیز جلوی شانه یا کمر درد.',
      en: 'Front shoulder pinching or lower-back compression.',
    },
    coachTips: [
      { fa: 'در باشگاه‌های ایران این حرکت به «دمبل موازی» معروف است — کف دست‌ها در کل مسیر روبه‌هم می‌ماند.', en: 'Keep palms facing each other from start to finish (no twisting like Arnold press).' },
    ],
    mistakes: [
      {
        title: { fa: 'کوبیدن دمبل‌ها به هم در بالا', en: 'Clanging Dumbbells Together' },
        whyItHappens: { fa: 'تاب دادن یا عدم کنترل اوج.', en: 'Pressing too close and losing tension.' },
        whyItMatters: { fa: 'تنش را در اوج از دلتوئید برمی‌دارد و کنترل را کم می‌کند.', en: 'Dumps shoulder tension and destabilizes the lift.' },
        howToFix: { fa: 'بالا یک فاصله چند سانتی‌متری بین دمبل‌ها نگه دارید.', en: 'Stop slightly apart directly over the shoulders.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر هنگام پرس هالتر درد شانه دارید، دمبل موازی بهترین جایگزین است.',
      en: 'Ideal overhead swap for lifters with sensitive shoulders.',
    },
    spotterGuidance: {
      fa: 'یار کمکی از مچ دست (نه آرنج) کمی کمک دهد.',
      en: 'Spot lightly at the wrists if needed.',
    },
    easierVariations: [{ fa: 'پرس سرشانه دمبل نشسته سبک', en: 'Dumbbell Shoulder Press' }],
    harderVariations: [{ fa: 'پرس سرشانه دمبل آرنولدی (چرخشی)', en: 'Seated Dumbbell Arnold Press' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۲ تایی قبل از وزن اصلی.',
      en: '1 light warm-up set of 12 reps.',
    },
    referenceSources: ['ExRx Neutral-Grip Dumbbell Shoulder Press'],
  },
  {
    id: 'hanging_leg_raise',
    dayId: 'catalog',
    order: 7,
    nameFa: 'زیرشکم بارفیکس',
    nameEn: 'Hanging Leg / Knee Raise',
    prescribedSets: 3,
    targetReps: 20,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'میله بارفیکس', en: 'Pull-Up Bar' },
    exerciseType: 'isolation',
    difficulty: 'intermediate',
    restCategory: 'abs',
    weightMode: 'bodyweight_only',
    weightIncrementKg: 0,
    motionPattern: 'hanging_leg_raise',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['hip_flexors', 'forearms'],
    whatItImproves: {
      fa: 'تقویت عمیق بخش پایینی شکم و پایداری لگن همراه با افزایش قدرت پنجه.',
      en: 'Builds strong lower-ab flexion and pelvic control alongside grip endurance.',
    },
    startingPosition: {
      fa: 'از میله بارفیکس به صورت صاف و با شانه‌های فعال (کمی کشیده به پایین) آویزان شوید و پاها را کنار هم نگه دارید.',
      en: 'Hang from a pull-up bar with straight arms, shoulders lightly depressed, and legs together.',
    },
    stepByStep: [
      { fa: 'با انقباض شکم، لگن را به سمت بالا و سینه بپیچانید (تکرار مؤثر شکم).', en: 'Curl your pelvis upward toward your ribs rather than just swinging legs.' },
      { fa: 'زانوها (یا پاهای صاف) را تا بالاتر از ارتفاع لگن بالا بیاورید.', en: 'Raise knees (or straight legs) above hip level.' },
      { fa: 'آرام و بدون تاب خوردن در ۲ ثانیه پاها را پایین بیاورید.', en: 'Lower smoothly over 2 seconds without letting your torso swing.' },
    ],
    breathing: {
      fa: 'هنگام بالا آوردن پاها بازدم کامل کنید و در پایین دم بگیرید.',
      en: 'Exhale forcefully as legs curl upward; inhale lowering.',
    },
    rangeOfMotion: {
      fa: 'از آویزان صاف تا خم شدن واضح لگن و بالا آمدن زانو/پا بالاتر از ۹۰ درجه.',
      en: 'Controlled hang to full posterior pelvic tilt above 90°.',
    },
    tempo: {
      eccentric: '2s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'بدون تاب‌دادن بدن — کنترل لگن کلید فعال‌سازی شکم است.', en: 'Zero swinging — pelvic tuck drives the abs.' },
    },
    postureAlignment: {
      fa: 'کتف‌ها کمی فعال و سر خنثی بین دو بازو.',
      en: 'Keep shoulders packed lightly away from ears.',
    },
    bodyStabilization: {
      fa: 'در پایین هر تکرار نیم‌ثانیه توقف کنید تا تاب متوقف شود.',
      en: 'Briefly pause at the bottom to kill pendulum momentum.',
    },
    whereToFeel: {
      fa: 'قسمت پایینی شکم و ساعد.',
      en: 'Deep burn across the lower abs plus grip work.',
    },
    whatNotToFeel: {
      fa: 'فقط سوزش جلوی ران بدون انقباض شکم، یا درد کمر.',
      en: 'Pure hip-flexor takeover or swinging lumbar ache.',
    },
    coachTips: [
      { fa: 'اگر هنوز ۲۰ تکرار پا صاف سخت است، با زانوی خم شروع کنید اما لگن را خوب به بالا بپیچانید.', en: 'Bend knees slightly if needed, focusing strictly on curling the tailbone upward.' },
    ],
    mistakes: [
      {
        title: { fa: 'تاب دادن بدن مثل پاندول', en: 'Pendulum Swinging' },
        whyItHappens: { fa: 'انجام سریع و با نیروی ضربه.', en: 'Rushing reps using hip momentum.' },
        whyItMatters: { fa: 'تأثیر روی عضله شکم را تقریباً صفر می‌کند.', en: 'Kills abdominal tension.' },
        howToFix: { fa: 'در پایین هر تکرار حرکت را کنترل و کامل متوقف کنید.', en: 'Stop momentum briefly between every single rep.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر پنجه قبل از شکم خسته می‌شود، از بند لیفت یا دستگاه زیرشکم خلبانی استفاده کنید.',
      en: 'Use hanging straps or Captain’s Chair if grip fatigues before abs.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'زیر شکم خلبانی', en: 'Captain’s Chair Knee Raise' }],
    harderVariations: [{ fa: 'زیرشکم بارفیکس پا صاف (Toes-to-Bar)', en: 'Strict Toes-to-Bar' }],
    warmupProtocol: {
      fa: '۲۰ ثانیه آویزان شدن ساده برای آماده شدن شانه و پنجه.',
      en: '20s easy dead hang before your first set.',
    },
    referenceSources: ['ExRx Hanging Leg Raise'],
  },
  {
    id: 'floor_crunch',
    dayId: 'catalog',
    order: 8,
    nameFa: 'شکم کرانچ',
    nameEn: 'Floor Crunch',
    prescribedSets: 3,
    targetReps: 30,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'مت ورزشی / وزن بدن', en: 'Floor Mat / Bodyweight' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'abs',
    weightMode: 'bodyweight_only',
    weightIncrementKg: 0,
    motionPattern: 'floor_crunch',
    primaryMuscles: ['abs'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'تقویت هدفمند بخش بالایی و میانی عضله راست شکمی بدون فشار زیاد روی کمر.',
      en: 'Classic spinal-flexion isolation for upper/mid abs with minimal lumbar load.',
    },
    startingPosition: {
      fa: 'به پشت روی مت دراز بکشید، زانوها خم و کف پاها روی زمین. دست‌ها را کنار گوش یا ضربدری روی سینه بگذارید.',
      en: 'Lie supine on a mat, knees bent, feet planted flat. Place hands lightly behind ears or crossed over chest.',
    },
    stepByStep: [
      { fa: 'کمر را آرام به زمین بچسبانید.', en: 'Gently flatten lower back into the mat.' },
      { fa: 'فقط تیغه‌های شانه و دنده‌ها را به سمت لگن بلند کنید (نیازی به نشستن کامل نیست).', en: 'Curl your ribcage and shoulder blades off the floor — keep lower back grounded.' },
      { fa: 'یک لحظه شکم را محکم منقبض کرده و با بازدم کامل، سپس آرام پایین بروید.', en: 'Exhale hard at the top squeeze, then lower slowly under control.' },
    ],
    breathing: {
      fa: 'در بالا آمدن بازدم کامل و در پایین آمدن دم بگیرید.',
      en: 'Exhale forcefully crunching up; inhale lowering.',
    },
    rangeOfMotion: {
      fa: 'دامنه کوتاه و دقیق تا جدا شدن تیغه شانه از زمین (حدود ۳۰ تا ۴۰ درجه).',
      en: 'Short, controlled thoracic curl (30–40°) lifting only shoulder blades.',
    },
    tempo: {
      eccentric: '2s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'تکرار آرام و سوزش عمیق به جای سرعت بالا.', en: 'Slow, rhythmic crunches build far better abdominal tension.' },
    },
    postureAlignment: {
      fa: 'بین چانه و سینه به اندازه یک مشت فاصله بگذارید تا گردن نکشد.',
      en: 'Imagine holding a tennis ball under your chin to avoid neck pulling.',
    },
    bodyStabilization: {
      fa: 'کف پاها را ثابت و لگن را بدون تکان روی زمین نگه دارید.',
      en: 'Anchor heels gently without thrusting hips.',
    },
    whereToFeel: {
      fa: 'بخش بالایی و میانی عضلات شکم.',
      en: 'Direct contraction across the rectus abdominis.',
    },
    whatNotToFeel: {
      fa: 'درد گردن یا کمر.',
      en: 'Neck strain or lower-back arching.',
    },
    coachTips: [
      { fa: 'اگر به گردنتان فشار می‌آید، دست‌ها را ضربدری روی سینه بگذارید.', en: 'Cross hands over your chest if you catch yourself pulling your head.' },
    ],
    mistakes: [
      {
        title: { fa: 'کشیدن سر و گردن با دست‌ها', en: 'Pulling the Neck With Hands' },
        whyItHappens: { fa: 'خستگی شکم در تکرارهای بالا.', en: 'Trying to force height once abs tire.' },
        whyItMatters: { fa: 'فشار زیادی روی مهره‌های گردن می‌گذارد.', en: 'Strains cervical discs and ligaments.' },
        howToFix: { fa: 'انگشتان را فقط کنار شقیقه بگذارید یا روی سینه بگذارید.', en: 'Keep fingertips resting lightly or cross arms over chest.' },
      },
    ],
    safetyConsiderations: {
      fa: 'ایمن برای اکثر ورزشکاران؛ در صورت دیسک کمر حساس، از پلانک استفاده کنید.',
      en: 'Low-risk classic move; favor Forearm Plank if lumbar flexion bothers your back.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'پلانک ساعد', en: 'Forearm Plank' }],
    harderVariations: [{ fa: 'دراز نشست روی میز شیب‌دار', en: 'Decline Bench Sit-Ups' }],
    warmupProtocol: {
      fa: 'بدون نیاز به گرم‌کردن جداگانه.',
      en: 'Bodyweight-only; start smoothly on the first few reps.',
    },
    referenceSources: ['ACE Floor Crunch Guide'],
  },
  {
    id: 'jump_rope',
    dayId: 'catalog',
    order: 9,
    nameFa: 'طناب',
    nameEn: 'Jump Rope',
    prescribedSets: 4,
    targetReps: 50,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'طناب ورزشی', en: 'Jump Rope' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'abs',
    weightMode: 'bodyweight_only',
    weightIncrementKg: 0,
    motionPattern: 'jump_rope',
    primaryMuscles: ['calves', 'quads'],
    secondaryMuscles: ['abs', 'forearms', 'side_delts'],
    whatItImproves: {
      fa: 'افزایش استقامت قلبی-تنفسی، هماهنگی عصبی-عضلانی، چربی‌سوزی و قدرت کشسانی ساق پا.',
      en: 'Elevates cardio conditioning, footwork rhythm, calf endurance, and calorie burn in minutes.',
    },
    startingPosition: {
      fa: 'راست بایستید، آرنج‌ها نزدیک پهلو، مچ‌ها کمی جلوتر از لگن و نگاه مستقیم روبه‌جلو.',
      en: 'Stand tall with elbows tucked close to your ribs, hands near hip height, knees softly unlocked, gaze forward.',
    },
    stepByStep: [
      { fa: 'طناب را فقط با چرخش مچ دست (نه کل بازو) بچرخانید.', en: 'Turn the rope primarily from your wrists while elbows stay pinned near your sides.' },
      { fa: 'روی پنجه پا، پرش‌های کوتاه و نرم (۲ تا ۳ سانتی‌متر) انجام دهید.', en: 'Hop lightly on the balls of your feet — only 2–3 cm off the floor.' },
      { fa: 'با ریتم منظم تنفس کنید و زانوها را هرگز کاملاً قفل نکنید.', en: 'Keep knees springy and breathe rhythmically throughout the set.' },
    ],
    breathing: {
      fa: 'تنفس پیوسته و منظم از بینی و دهان، بدون حبس نفس.',
      en: 'Steady rhythmic breathing; never hold your breath.',
    },
    rangeOfMotion: {
      fa: 'پرش‌های بسیار کوتاه و فنری روی سینه پا.',
      en: 'Low, elastic ankle bounces clearing the rope cleanly.',
    },
    tempo: {
      eccentric: '0.2s',
      pause: '0s',
      concentric: '0.2s',
      explanation: { fa: 'ریتم سریع، نرم و کم‌صدا روی پنجه.', en: 'Crisp, quiet bounces minimize joint impact.' },
    },
    postureAlignment: {
      fa: 'شکم کمی سفت، قفسه سینه باز، بدون خم‌کردن بیش از حد بالاتنه به جلو.',
      en: 'Tall spine, light core brace, eyes locked ahead.',
    },
    bodyStabilization: {
      fa: 'از برخورد پاشنه با زمین جلوگیری کنید.',
      en: 'Stay light on the forefoot; absorb softly.',
    },
    whereToFeel: {
      fa: 'ساق پا، ساعد و افزایش ضربان قلب.',
      en: 'Calves, forearms, and elevated cardiovascular output.',
    },
    whatNotToFeel: {
      fa: 'درد تیز ساق (Shin Splints) یا زانو درد ناشی از فرود محکم.',
      en: 'Sharp shin pain or loud heavy heel slams.',
    },
    coachTips: [
      { fa: 'هر چه پرش کوتاه‌تر و مچ فعال‌تر باشد، کمتر خسته می‌شوید و سریع‌تر می‌زنید.', en: 'Smaller hops + tighter wrist circles = smoother endurance sets.' },
    ],
    mistakes: [
      {
        title: { fa: 'پرش‌های بیش از حد بلند', en: 'Jumping Too High' },
        whyItHappens: { fa: 'ترس از گیرکردن طناب.', en: 'Worrying about tripping on the rope.' },
        whyItMatters: { fa: 'فشار زیادی به زانو و آشیل وارد کرده و زود خسته‌تان می‌کند.', en: 'Spikes joint impact and drains stamina.' },
        howToFix: { fa: 'روی ریتم مچ تمرکز کنید و فقط به اندازه رد شدن طناب بالا بپرید.', en: 'Practice bare hops clearing just 2–3 cm off the ground.' },
      },
    ],
    safetyConsiderations: {
      fa: 'حتماً با کفش ورزشی مناسب و روی سطح نسبتاً نرم (تشک/پارکت) طناب بزنید.',
      en: 'Jump on a forgiving mat/wood floor wearing cushioned training shoes.',
    },
    spotterGuidance: {
      fa: 'فضای کافی بالای سر و اطراف خود داشته باشید.',
      en: 'Check ceiling and side clearance before spinning.',
    },
    easierVariations: [{ fa: 'طناب بدون طناب (Shadow Jump)', en: 'Shadow Skipping (No Rope)' }],
    harderVariations: [{ fa: 'طناب جفت‌زیر (Double Unders)', en: 'Double-Unders' }],
    warmupProtocol: {
      fa: '۱۰ چرخش مچ پا و چند پرش نرم روی پنجه.',
      en: '10 ankle circles and gentle pogo bounces.',
    },
    referenceSources: ['NSCA Plyometric Conditioning'],
  },
  {
    id: 'wide_grip_cable_row',
    dayId: 'catalog',
    order: 10,
    nameFa: 'زیربغل پارویی دست پهن',
    nameEn: 'Wide-Grip Seated Cable Row',
    prescribedSets: 4,
    targetReps: 10,
    equipmentCategory: 'cable',
    equipmentLabel: { fa: 'دستگاه قایقی (میله پهن)', en: 'Seated Cable Row (Wide Bar)' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'moderate_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'wide_grip_cable_row',
    primaryMuscles: ['mid_back', 'rear_delts'],
    secondaryMuscles: ['lats', 'traps', 'biceps'],
    whatItImproves: {
      fa: 'ضخامت بخش میانی و بالای پشت (لوزی‌ها، ذوزنقه میانی و خلفی شانه) — عالی برای اصلاح قوز و فرم V.',
      en: 'Builds upper-back thickness (rhomboids, mid-traps, rear delts) — a key complement to vertical lat pulls.',
    },
    startingPosition: {
      fa: 'روی دستگاه قایقی بنشینید، میله بلند لت را بازتر از عرض شانه بگیرید، زانوها کمی خم و کمر کاملاً صاف.',
      en: 'Sit at the cable row station gripping a wide bar outside shoulder-width, knees softly bent, chest tall and spine neutral.',
    },
    stepByStep: [
      { fa: 'ابتدا تیغه‌های شانه را به سمت هم و عقب بکشید.', en: 'Lead by pulling shoulder blades back together.' },
      { fa: 'آرنج‌ها را کمی باز (حدود ۶۰–۷۰ درجه) به عقب بکشید و میله را به زیر سینه برسانید.', en: 'Pull elbows out (~60–70°) drawing the bar toward the lower chest.' },
      { fa: 'یک ثانیه در اوج انقباض پشت مکث کرده و با کنترل کامل تا کشش کتف جلو بروید.', en: 'Hold 1 second squeezing mid-back, then extend smoothly back to stretch.' },
    ],
    breathing: {
      fa: 'در کشش به عقب بازدم و در بازگشت به جلو دم بگیرید.',
      en: 'Exhale pulling back; inhale extending forward.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل کتف‌ها به جلو تا رسیدن میله نزدیک زیر سینه.',
      en: 'Full scapular protraction stretch to bar touching just below sternum.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '1s',
      concentric: '1s',
      explanation: { fa: 'مکث یک‌ثانیه‌ای در پشت بیشترین فعال‌سازی را به میانی پشت می‌دهد.', en: 'Pause cleanly at peak contraction rather than rocking back.' },
    },
    postureAlignment: {
      fa: 'بالاتنه عمود با انحنای طبیعی کمر — بدون تکان‌دادن زیاد به عقب و جلو.',
      en: 'Stay nearly vertical; avoid leaning way back on every pull.',
    },
    bodyStabilization: {
      fa: 'پاها محکم روی تکیه‌گاه و شکم منقبض.',
      en: 'Drive lightly through heels and brace core to protect lumbar spine.',
    },
    whereToFeel: {
      fa: 'میان‌پشت (بین دو کتف)، ذوزنقه میانی و پشت شانه.',
      en: 'Between shoulder blades, mid-traps, and rear delts.',
    },
    whatNotToFeel: {
      fa: 'فشار کمر پایین یا غالب شدن کامل جلو بازو.',
      en: 'Lower-back swinging or pure biceps fatigue.',
    },
    coachTips: [
      { fa: 'با بازتر کردن آرنج‌ها، فشار از زیربغل پایین به بخش بالایی پشت و خلفی شانه منتقل می‌شود.', en: 'Slightly flared elbows bias upper-back thickness and rear delts.' },
    ],
    mistakes: [
      {
        title: { fa: 'تاب دادن بالاتنه به عقب', en: 'Excessive Body Rocking' },
        whyItHappens: { fa: 'استفاده از وزنه بیش از حد سنگین.', en: 'Stack loaded heavier than mid-back strength.' },
        whyItMatters: { fa: 'فشار به دیسک کمر می‌آورد و از رشد پشت می‌کاهد.', en: 'Turns the lift into lower-back momentum.' },
        howToFix: { fa: 'وزنه را کم کنید و بالاتنه را در کل ست صاف نگه دارید.', en: 'Drop weight and freeze torso upright.' },
      },
    ],
    safetyConsiderations: {
      fa: 'هرگز کمر را با وزنه سنگین گرد نکنید.',
      en: 'Keep lower back flat when stretching forward between reps.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'زیربغل قایقی سیم‌کش (Seated Cable Row)', en: 'Seated Cable Row' }],
    harderVariations: [{ fa: 'تی بار', en: 'T-Bar Row' }],
    warmupProtocol: {
      fa: '۱ تا ۲ ست سبک ۱۰ تایی با تمرکز بر حرکت کتف.',
      en: '1–2 light warm-up sets emphasizing scapular retraction.',
    },
    referenceSources: ['ExRx Wide-Grip Seated Cable Row'],
  },
  {
    id: 'incline_db_row',
    dayId: 'catalog',
    order: 11,
    nameFa: 'زیربغل جفت دمبل خم میز شیب‌دار',
    nameEn: 'Chest-Supported Incline Dumbbell Row',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل + میز شیب‌دار', en: 'Dumbbells & Incline Bench' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'incline_db_row',
    primaryMuscles: ['mid_back', 'lats'],
    secondaryMuscles: ['rear_delts', 'biceps', 'forearms'],
    whatItImproves: {
      fa: 'ضخامت کامل زیربغل و میان‌پشت بدون کوچک‌ترین فشار روی مهره‌های کمر به دلیل تکیه‌گاه سینه.',
      en: 'Builds strong back thickness and lat control with zero lower-back shear thanks to full chest support.',
    },
    startingPosition: {
      fa: 'میز را روی زاویه ۳۰ تا ۴۵ درجه تنظیم کنید، به شکم روی آن بخوابید و دو دمبل را زیر شانه آویزان نگه دارید.',
      en: 'Set bench to 30–45°, lie chest-down with feet braced on floor, letting dumbbells hang directly beneath shoulders.',
    },
    stepByStep: [
      { fa: 'آرنج‌ها را به سمت عقب و کمی به طرف لگن بکشید.', en: 'Drive elbows back and slightly toward hips.' },
      { fa: 'در اوج، کتف‌ها را به هم نزدیک کرده و ۱ ثانیه مکث کنید.', en: 'Squeeze shoulder blades together for 1 second at top.' },
      { fa: 'آرام و کنترل‌شده دمبل‌ها را تا کشش کامل کتف پایین ببرید.', en: 'Lower smoothly until arms fully extend and lats stretch.' },
    ],
    breathing: {
      fa: 'در بالا کشیدن بازدم و در پایین آمدن دم بگیرید.',
      en: 'Exhale pulling up; inhale lowering.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل دست‌ها زیر میز تا رسیدن آرنج‌ها کمی عقب‌تر از خط کمر.',
      en: 'Full bottom hang stretch to elbows passing just behind torso.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '1s',
      concentric: '1s',
      explanation: { fa: 'سینه روی پد اجازه می‌دهد تمرکز ۱۰۰٪ روی عضلات پشت باشد.', en: 'Bench support prevents cheating — control every rep cleanly.' },
    },
    postureAlignment: {
      fa: 'سینه چسبیده به میز، گردن صاف روبه‌پایین.',
      en: 'Keep sternum pinned and head neutral.',
    },
    bodyStabilization: {
      fa: 'پنجه‌ها را روی زمین ثابت بگذارید تا روی میز نلغزید.',
      en: 'Press toes firmly against floor to anchor torso.',
    },
    whereToFeel: {
      fa: 'میان‌پشت و زیربغل (لت).',
      en: 'Lats, rhomboids, and mid-traps.',
    },
    whatNotToFeel: {
      fa: 'درد گردن یا کوبیدن دمبل‌ها به پایه میز.',
      en: 'Neck craning or slamming weights into the bench frame.',
    },
    coachTips: [
      { fa: 'در بالای حرکت سینه را از روی میز جدا نکنید — اگر جدا شد یعنی وزنه سنگین است.', en: 'If your chest pops off the pad, drop 2 kg per hand.' },
    ],
    mistakes: [
      {
        title: { fa: 'بالا آوردن شانه‌ها به سمت گوش', en: 'Shrugging Toward Ears' },
        whyItHappens: { fa: 'مسیر کشش بیش از حد عمودی به سمت بالا.', en: 'Rowing too high toward shoulders.' },
        whyItMatters: { fa: 'ذوزنقه بالا کار را می‌دزدد و گردن سفت می‌شود.', en: 'Shifts work onto upper traps and neck.' },
        howToFix: { fa: 'آرنج‌ها را به سمت لگن و پهلو هدایت کنید.', en: 'Think "pull elbows down into pockets."' },
      },
    ],
    safetyConsiderations: {
      fa: 'یکی از ایمن‌ترین حرکات پشت برای افراد دارای کمر حساس.',
      en: 'Top spine-safe rowing option for lifters managing lower-back fatigue.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'اچ جفت (نشسته با تکیه‌گاه سینه)', en: 'Seated Chest-Supported H-Row Machine' }],
    harderVariations: [{ fa: 'زیربغل دمبل خم', en: 'Bent-Over Dumbbell Row' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۲ تایی.',
      en: '1 light warm-up set of 12 reps.',
    },
    referenceSources: ['ExRx Chest-Supported Dumbbell Row'],
  },
  {
    id: 'vbar_lat_pulldown',
    dayId: 'catalog',
    order: 12,
    nameFa: 'زیربغل لت گیره دوبل',
    nameEn: 'Close-Grip V-Bar Lat Pulldown',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'cable',
    equipmentLabel: { fa: 'دستگاه لت + گیره دوبل (V-Bar)', en: 'Lat Pulldown (V-Bar)' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'vbar_lat_pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['mid_back', 'biceps', 'forearms'],
    whatItImproves: {
      fa: 'کشش عمیق و قدرتمند بخش پایینی زیربغل (لت) با گریپ خنثی و راحت برای مچ و شانه.',
      en: 'Drives deep lower-lat stretch and strength with a wrist- and shoulder-friendly close neutral grip.',
    },
    startingPosition: {
      fa: 'زیر پد زانو قفل شوید، گیره دوبل (V) را با کف دست‌های روبه‌هم بگیرید و دست‌ها را کاملاً بالا بکشید.',
      en: 'Lock knees under thigh pads, grip the V-bar/double-D handle with palms facing in, starting tall with arms extended overhead.',
    },
    stepByStep: [
      { fa: 'سینه را کمی باز کرده و خیلی جزئی (۱۰–۱۵ درجه) به عقب متمایل شوید.', en: 'Lift chest proudly with a slight 10–15° lean back.' },
      { fa: 'آرنج‌ها را نزدیک به پهلو مستقیم به سمت پایین بکشید تا گیره به بالای سینه برسد.', en: 'Drive elbows straight down close to ribs, pulling the handle to upper chest.' },
      { fa: 'یک لحظه زیربغل را فشرده کنید، سپس آرام اجازه دهید دست‌ها کامل بالا و کشیده شوند.', en: 'Pause briefly at the chest, then control the return to a full overhead lat stretch.' },
    ],
    breathing: {
      fa: 'در کشش به پایین بازدم و در بازگشت به بالا دم بگیرید.',
      en: 'Exhale pulling down; inhale extending upward.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل دست‌ها بالای سر تا رسیدن گیره نزدیک جناغ سینه.',
      en: 'Full overhead stretch down to upper sternum contact.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'بالا رفتن آرام کلید کشش کامل لت است.', en: 'Controlled eccentrics maximize lat hypertrophy.' },
    },
    postureAlignment: {
      fa: 'پشت صاف، سر خنثی، بدون پرتاب لگن و تنه به عقب.',
      en: 'Chest up, neutral neck, zero excessive backward rocking.',
    },
    bodyStabilization: {
      fa: 'ران‌ها کاملاً زیر پد دستگاه محکم شوند.',
      en: 'Set thigh pad snug so body never floats upward.',
    },
    whereToFeel: {
      fa: 'طول و بخش پایینی زیربغل (لت‌ها).',
      en: 'Full length of the lats right under the armpits down to waist.',
    },
    whatNotToFeel: {
      fa: 'فقط ساعد و جلو بازو یا درد کمر از تاب خوردن.',
      en: 'Pure biceps burnout or lower-back hyperextension.',
    },
    coachTips: [
      { fa: 'گیریپ خنثی (موازی) نسبت به دست باز معمولاً اجازه کشش و وزنه بیشتری می‌دهد.', en: 'Close neutral grip lets you pull heavier with less shoulder flare.' },
    ],
    mistakes: [
      {
        title: { fa: 'تبدیل لت به قایقی با خوابیدن به عقب', en: 'Turning It Into a Horizontal Row' },
        whyItHappens: { fa: 'وزنه سنگین و ضربه کمر.', en: 'Excessive lean-back for leverage.' },
        whyItMatters: { fa: 'تنش عمودی روی لت‌ها از بین می‌رود.', en: 'Reduces vertical lat loading.' },
        howToFix: { fa: 'زاویه تنه را ثابت روی ۱۵ درجه نگه دارید.', en: 'Maintain a subtle, fixed 15° lean.' },
      },
    ],
    safetyConsiderations: {
      fa: 'گیره را حتماً جلوی سینه بکشید (هرگز پشت گردن).',
      en: 'Always pull in front of the chest — never behind the head.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'لت جلو دست باز', en: 'Wide-Grip Lat Pulldown' }],
    harderVariations: [{ fa: 'بارفیکس دست باز', en: 'Wide-Grip Pull-Up' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۲ تایی.',
      en: '1 light warm-up set of 12 reps.',
    },
    referenceSources: ['ExRx Close-Grip Lat Pulldown'],
  },
  {
    id: 'dumbbell_pullover',
    dayId: 'catalog',
    order: 13,
    nameFa: 'پلاور دمبل (زیربغل)',
    nameEn: 'Dumbbell Pullover',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل + نیمکت صاف', en: 'Dumbbell & Flat Bench' },
    exerciseType: 'isolation',
    difficulty: 'intermediate',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2,
    motionPattern: 'dumbbell_pullover',
    primaryMuscles: ['lats', 'chest'],
    secondaryMuscles: ['triceps', 'abs'],
    whatItImproves: {
      fa: 'کشش عمیق زیربغل (به‌خصوص با آرنج کمی خم و مسیر کنترل‌شده) و تقویت دنده‌ای و قفسه سینه.',
      en: 'Deep overhead lat stretch and thoracic/serratus strength when performed with tight ribs and controlled elbow angle.',
    },
    startingPosition: {
      fa: 'به پشت (یا به‌صورت عرضی روی بخش بالایی پشت) روی نیمکت صاف قرار بگیرید و یک دمبل را بالای سینه با دو دست به صورت الماسی نگه دارید.',
      en: 'Lie supine along (or across upper back on) a flat bench, holding one dumbbell overhead directly above the chest with both palms cupping the inner plate.',
    },
    stepByStep: [
      { fa: 'آرنج‌ها را با خمیدگی جزئی و ثابت قفل کنید.', en: 'Keep a slight, fixed bend in the elbows.' },
      { fa: 'آرام دمبل را به صورت قوسی به پشت سر ببرید تا زیربغل کامل کش بیاید (لگن را پایین نگه دارید).', en: 'Arc the dumbbell slowly overhead behind your head until you feel a strong lat stretch.' },
      { fa: 'بدون خم‌کردن بیش از حد آرنج، با فشار زیربغل دمبل را تا بالای پیشانی/سینه برگردانید.', en: 'Pull the dumbbell back over your chest/eyes using your lats, stopping while tension stays high.' },
    ],
    breathing: {
      fa: 'هنگام پایین بردن پشت سر دم عمیق و در بالا آوردن بازدم کنید.',
      en: 'Inhale deeply as the weight lowers behind head; exhale pulling over.',
    },
    rangeOfMotion: {
      fa: 'از بالای سینه/پیشانی تا عمق راحت پشت سر (هم‌راستای گوش یا کمی پایین‌تر).',
      en: 'Directly over upper chest to comfortable overhead stretch beside ears.',
    },
    tempo: {
      eccentric: '3s',
      pause: '0.5s',
      concentric: '1.5s',
      explanation: { fa: 'حرکتی کششی است؛ کنترل آرام در انتهای دامنه پشت سر حیاتی است.', en: 'Slow overhead stretch controls shoulder safety and lat activation.' },
    },
    postureAlignment: {
      fa: 'دنده‌ها پایین و شکم سفت تا کمر بیش از حد قوس نگیرد.',
      en: 'Keep ribs tucked down and abs braced rather than flaring the back.',
    },
    bodyStabilization: {
      fa: 'کف پاها محکم روی زمین، باسن ثابت.',
      en: 'Plant feet flat; avoid bouncing hips for leverage.',
    },
    whereToFeel: {
      fa: 'زیربغل (لت)، دنده‌ای قدامی و کشش خفیف سینه.',
      en: 'Deep stretch across the lats, serratus, and chest.',
    },
    whatNotToFeel: {
      fa: 'درد تیز جلوی شانه یا فشار سنگین کمر.',
      en: 'Sharp shoulder pinch or excessive lumbar extension.',
    },
    coachTips: [
      { fa: 'اگر می‌خواهید تمرکز بیشتر روی زیربغل باشد، دمبل را فقط تا بالای صورت بالا بیاورید تا تنش حفظ شود.', en: 'Stop slightly above eye level to keep continuous tension on the lats.' },
    ],
    mistakes: [
      {
        title: { fa: 'خم و باز کردن آرنج‌ها (تبدیل به پشت بازو)', en: 'Bending Elbows Into a Triceps Extension' },
        whyItHappens: { fa: 'وزنه بیش از حد سنگین.', en: 'Load is too heavy for a straight-arm arc.' },
        whyItMatters: { fa: 'تنش را از زیربغل به پشت بازو می‌برد.', en: 'Shifts work away from the lats onto the triceps.' },
        howToFix: { fa: 'زاویه آرنج را در تمام طول ست ثابت نگه دارید.', en: 'Freeze the slight elbow bend throughout.' },
      },
    ],
    safetyConsiderations: {
      fa: 'وزنه را بالای صورت محکم با دو دست روی صفحه بالایی دمبل بگیرید (گرفتن مطمئن).',
      en: 'Check plates are locked firmly before lifting overhead.',
    },
    spotterGuidance: {
      fa: 'در وزن‌های سنگین، تحویل و دریافت دمبل با یار ایمن‌تر است.',
      en: 'A spotter helps hand off heavy dumbbells safely.',
    },
    easierVariations: [{ fa: 'پول‌داون دست صاف سیم‌کش (Straight-Arm Pulldown)', en: 'Straight-Arm Cable Pulldown' }],
    harderVariations: [{ fa: 'پلاور دمبل عرضی روی نیمکت', en: 'Cross-Bench Dumbbell Pullover' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۰ تایی با کنترل کامل کشش.',
      en: '10 controlled reps with a light dumbbell.',
    },
    referenceSources: ['ExRx Dumbbell Pullover', 'NSCA Pullover Mechanics'],
  },
  {
    id: 'lying_barbell_triceps_ext',
    dayId: 'catalog',
    order: 14,
    nameFa: 'پشت بازو هالتر خوابیده',
    nameEn: 'Lying Barbell Triceps Extension (Skull Crusher)',
    prescribedSets: 3,
    targetReps: 9,
    equipmentCategory: 'barbell',
    equipmentLabel: { fa: 'هالتر / EZ + نیمکت صاف', en: 'Barbell / EZ-Bar & Bench' },
    exerciseType: 'isolation',
    difficulty: 'intermediate',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'lying_barbell_triceps_ext',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['forearms'],
    whatItImproves: {
      fa: 'یکی از مؤثرترین حرکات برای حجم و قدرت کل سه‌سر بازو به‌خصوص سر دراز پشت بازو.',
      en: 'Top-tier mass builder for all three heads of the triceps, especially the long head under stretch.',
    },
    startingPosition: {
      fa: 'روی نیمکت صاف دراز بکشید، هالتر (یا میله EZ برای راحتی مچ) را به اندازه عرض شانه گرفته و بالای شانه (کمی متمایل به عقب) نگه دارید.',
      en: 'Lie flat on a bench holding a barbell or EZ-bar shoulder-width overhead with arms angled slightly back toward the head.',
    },
    stepByStep: [
      { fa: 'بازوها را کاملاً ثابت نگه دارید (آرنج‌ها باز نشوند).', en: 'Keep upper arms locked steadily angled slightly behind vertical.' },
      { fa: 'فقط با خم‌کردن آرنج، میله را آرام تا بالای پیشانی یا کمی پشت سر پایین بیاورید.', en: 'Bend only at the elbows, lowering smoothly toward your forehead or just behind the crown.' },
      { fa: 'مکث کوتاه در کشش، سپس با انقباض پشت بازو میله را به نقطه شروع برگردانید.', en: 'Pause briefly in the stretch, then extend cleanly back to the start position.' },
    ],
    breathing: {
      fa: 'در پایین آوردن دم و در صاف کردن آرنج بازدم کنید.',
      en: 'Inhale lowering the bar; exhale extending back up.',
    },
    rangeOfMotion: {
      fa: 'از صاف‌شدن بازوها با زاویه ثابت تا خم کامل آرنج بالای پیشانی/سر.',
      en: 'Full controlled elbow flexion to near extension without dropping tension.',
    },
    tempo: {
      eccentric: '3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'سرعت کنترل‌شده از ضربه به آرنج و پیشانی جلوگیری می‌کند.', en: 'Controlled lowering protects both elbow tendons and your forehead.' },
    },
    postureAlignment: {
      fa: 'پشت و سر کاملاً روی نیمکت، آرنج‌ها موازی روبه‌سقف.',
      en: 'Keep head down on bench and elbows pointing straight ahead/up.',
    },
    bodyStabilization: {
      fa: 'پاها ثابت روی زمین و مچ دست‌ها صاف و قوی.',
      en: 'Brace feet flat and keep wrists neutral — never bent backward.',
    },
    whereToFeel: {
      fa: 'سوزش و انقباض عمیق در تمام طول پشت بازو.',
      en: 'Intense stretch and burn along the full triceps belly.',
    },
    whatNotToFeel: {
      fa: 'درد تیز تاندون آرنج یا مچ دست.',
      en: 'Sharp elbow tendonitis or wrist discomfort.',
    },
    coachTips: [
      { fa: 'پایین آوردن میله به «کمی پشت سر» هم فشار کششی بیشتری می‌دهد و هم ایمن‌تر از پیشانی است.', en: 'Lowering just behind your head keeps constant tension and spares elbow stress.' },
    ],
    mistakes: [
      {
        title: { fa: 'باز شدن آرنج‌ها به طرفین', en: 'Flaring Elbows Out Wide' },
        whyItHappens: { fa: 'وزنه سنگین و جبران با شانه/سینه.', en: 'Too much load.' },
        whyItMatters: { fa: 'تنش سه‌سر کم می‌شود و مفصل آرنج آسیب می‌بیند.', en: 'Irritates the elbow joint and steals triceps tension.' },
        howToFix: { fa: 'از میله EZ و وزنه سبک‌تر استفاده کنید.', en: 'Use an EZ-bar and keep elbows tucked parallel.' },
      },
    ],
    safetyConsiderations: {
      fa: 'حتماً از گیره‌ها/بست‌های هالتر استفاده کنید و در وزن‌های بالا یار کمکی داشته باشید.',
      en: 'Always lock bar collars and use a spotter when lifting heavy.',
    },
    spotterGuidance: {
      fa: 'یار کمکی پشت سر برای کمک ایمن در تکرارهای پایانی بایستد.',
      en: 'Have a spotter stand behind your head ready to catch/assist.',
    },
    easierVariations: [{ fa: 'پشت بازو سیم‌کش (میله صاف)', en: 'Cable Triceps Pushdown (Straight Bar)' }],
    harderVariations: [{ fa: 'پشت بازو هالتر خوابیده با مکث ۲ ثانیه', en: 'Paused Overhead EZ-Bar Extension' }],
    warmupProtocol: {
      fa: '۱ ست ۱۵ تایی پشت بازو سیم‌کش سبک یا میله خالی.',
      en: '15 light cable pushdowns + empty bar reps before loading.',
    },
    referenceSources: ['ExRx Lying Barbell Triceps Extension'],
  },
  {
    id: 'neck_flexion',
    dayId: 'catalog',
    order: 15,
    nameFa: 'گردن (تقویت کنترل‌شده)',
    nameEn: 'Neck Flexion (Controlled Curl)',
    prescribedSets: 1,
    targetReps: 30,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'نیمکت صاف / صفحه سبک', en: 'Flat Bench / Light Plate' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'abs',
    weightMode: 'bodyweight_optional',
    weightIncrementKg: 1.25,
    motionPattern: 'neck_flexion',
    primaryMuscles: ['traps'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'تقویت عضلات جلو و طرفین گردن (SCM) برای پایداری ستون فقرات گردنی و پیشگیری از آسیب.',
      en: 'Strengthens the sternocleidomastoid and anterior neck stabilizers for cervical resilience.',
    },
    startingPosition: {
      fa: 'به پشت روی نیمکت صاف طوری دراز بکشید که سر و گردن کمی بیرون از لبه نیمکت باشد. (در ابتدا فقط با وزن سر یا صفحه بسیار سبک روی حوله).',
      en: 'Lie flat on a bench with your head gently cleared off the end edge. Start with bodyweight only (or a very light wrapped plate held carefully by hand).',
    },
    stepByStep: [
      { fa: 'با آرامش کامل چانه را به سمت جناغ سینه جمع کنید.', en: 'Tuck your chin smoothly down toward your upper chest.' },
      { fa: '۱ ثانیه در انقباض مکث کنید.', en: 'Hold 1 second gently at the top.' },
      { fa: 'در ۲ تا ۳ ثانیه سر را تا خط خنثی (بدون آویزان‌کردن خشن به عقب) برگردانید.', en: 'Lower smoothly back to neutral without violently dropping the head backward.' },
    ],
    breathing: {
      fa: 'تنفس آرام و پیوسته؛ هرگز نفس را حبس نکنید.',
      en: 'Smooth continuous breathing throughout every rep.',
    },
    rangeOfMotion: {
      fa: 'دامنه کوتاه و آرام بدون کشش شدید روبه‌عقب.',
      en: 'Gentle, controlled range — never force extreme hyperextension.',
    },
    tempo: {
      eccentric: '3s',
      pause: '1s',
      concentric: '1.5s',
      explanation: { fa: 'در عضلات گردن، کنترل و آرامی مطلق از وزنه سنگین مهم‌تر است.', en: 'Slow precision beats load — never bounce or jerk the neck.' },
    },
    postureAlignment: {
      fa: 'شانه‌ها و پشت کاملاً ثابت روی نیمکت.',
      en: 'Keep upper back pinned flat on the bench.',
    },
    bodyStabilization: {
      fa: 'اگر از وزنه خیلی سبک استفاده می‌کنید حتماً با دو دست آن را کنترل کنید.',
      en: 'Always support any light plate safely with both hands.',
    },
    whereToFeel: {
      fa: 'گرمای آرام و انقباض در عضلات جلوی گردن.',
      en: 'Mild, steady burn in the front neck muscles.',
    },
    whatNotToFeel: {
      fa: 'سرگیجه، درد تیز مهره‌ها یا گزگز در دست‌ها.',
      en: 'Dizziness, sharp spinal pain, or radiating tingling.',
    },
    coachTips: [
      { fa: 'توصیه ایمنی: در هفته‌های اول فقط با وزن سر خودتان اجرا کنید و به تدریج سراغ تکرار بالا بروید.', en: 'Safety first: stick strictly to bodyweight neck curls for several weeks before ever adding a tiny plate.' },
    ],
    mistakes: [
      {
        title: { fa: 'انجام سریع و با ضربه', en: 'Jerking or Bouncing Reps' },
        whyItHappens: { fa: 'عجله یا وزنه زیاد.', en: 'Moving too fast or using heavy load.' },
        whyItMatters: { fa: 'خطر آسیب جدی به مهره‌های گردن.', en: 'High risk of cervical strain.' },
        howToFix: { fa: 'با تمپوی آهسته ۳ ثانیه پایین و ۱ ثانیه مکث اجرا کنید.', en: 'Use slow 3-second lowering with strict pauses.' },
      },
    ],
    safetyConsiderations: {
      fa: 'در صورت سابقه دیسک گردن، درد مزمن یا سرگیجه، قبل از انجام حتماً با پزشک/فیزیوتراپیست مشورت کنید.',
      en: 'Skip or consult a clinician if you have cervical disc issues, chronic neck pain, or vertigo.',
    },
    spotterGuidance: {
      fa: 'هرگز وزنه سنگین روی سر قرار ندهید.',
      en: 'Never load heavy plates on the forehead.',
    },
    easierVariations: [{ fa: 'انقباض ایزومتریک گردن با فشار کف دست', en: 'Isometric Hand-Resistance Neck Hold' }],
    harderVariations: [{ fa: 'فلکشن گردن با حوله و صفحه ۲.۵ کیلو', en: 'Light Plate Neck Curl' }],
    warmupProtocol: {
      fa: 'چند حرکت بسیار آرام چانه به سینه بدون وزنه.',
      en: 'Gentle chin tucks with zero added weight.',
    },
    referenceSources: ['ExRx Lying Neck Flexion', 'NSCA Cervical Conditioning'],
  },
  {
    id: 'incline_dumbbell_fly',
    dayId: 'catalog',
    order: 16,
    nameFa: 'قفسه بالا دمبل',
    nameEn: 'Incline Dumbbell Chest Fly',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل + نیمکت شیب‌دار', en: 'Dumbbells & Incline Bench' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 1.5,
    motionPattern: 'incline_dumbbell_fly',
    primaryMuscles: ['upper_chest', 'chest'],
    secondaryMuscles: ['front_delts'],
    whatItImproves: {
      fa: 'کشش و انقباض ایزوله فیبرهای بالایی سینه با دامنه باز و کامل.',
      en: 'Isolates the clavicular (upper) chest through a deep horizontal stretch and peak squeeze.',
    },
    startingPosition: {
      fa: 'نیمکت را روی زاویه ۳۰ درجه بگذارید، دراز بکشید و دمبل‌ها را بالای شانه با کف دست‌های روبه‌هم و آرنج کمی خم نگه دارید.',
      en: 'Set bench to ~30°, lie back holding dumbbells above chest with palms facing each other and slightly bent elbows.',
    },
    stepByStep: [
      { fa: 'آرنج‌ها را با زاویه ثابت کمی خم نگه دارید (مثل بغل کردن یک درخت بزرگ).', en: 'Lock a gentle curve in your elbows like hugging a wide barrel.' },
      { fa: 'دمبل‌ها را آرام به طرفین باز کنید تا کشش واضح بالای سینه احساس شود.', en: 'Open arms wide smoothly until you feel a comfortable upper-chest stretch.' },
      { fa: 'با فشردن دو سر بازو به سمت یکدیگر دمبل‌ها را در قوسی آرام بالا برگردانید.', en: 'Squeeze biceps/elbows together along the same arc back over the upper chest.' },
    ],
    breathing: {
      fa: 'در باز کردن دم عمیق و در بستن بازدم کنید.',
      en: 'Inhale opening wide; exhale squeezing up.',
    },
    rangeOfMotion: {
      fa: 'از هم‌سطح شانه در پایین تا نزدیک هم (بدون برخورد) بالای سینه.',
      en: 'Stop slightly before shoulder plane at bottom; stop just apart at top.',
    },
    tempo: {
      eccentric: '3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'حرکتی کششی با وزنه متوسط — کیفیت فرم مهم‌تر از وزن است.', en: 'Smooth controlled stretch maximizes upper-pec fiber recruitment.' },
    },
    postureAlignment: {
      fa: 'تیغه‌های شانه عقب و چسبیده به نیمکت، سینه بالا.',
      en: 'Retract shoulder blades gently into the pad throughout.',
    },
    bodyStabilization: {
      fa: 'پاها ثابت روی زمین و کمر دارای قوس طبیعی جزئی.',
      en: 'Plant both feet firmly; steady hips.',
    },
    whereToFeel: {
      fa: 'بخش بالایی و کناری سینه.',
      en: 'Deep stretch and squeeze across the upper pectorals.',
    },
    whatNotToFeel: {
      fa: 'درد تیز جلوی مفصل شانه یا کشیدگی بازو.',
      en: 'Anterior shoulder pinching or biceps tendon pull.',
    },
    coachTips: [
      { fa: 'زاویه ۳۰ درجه برای بالای سینه بهتر از ۴۵ درجه است (در ۴۵ درجه فشار به دلتوئید جلویی می‌رود).', en: 'Keep the bench near 30° — steeper angles steal work into front delts.' },
    ],
    mistakes: [
      {
        title: { fa: 'پایین آوردن بیش از حد دمبل‌ها', en: 'Over-Stretching Below Shoulder Line' },
        whyItHappens: { fa: 'تصور اینکه دامنه بیشتر همیشه بهتر است.', en: 'Dropping dumbbells past safe joint range.' },
        whyItMatters: { fa: 'خطر کشیدگی تاندون سینه و جلوی شانه.', en: 'Overloads the anterior capsule and pec tendon.' },
        howToFix: { fa: 'در نقطه‌ای که سینه کش آمد و بازوها نزدیک خط شانه شدند مکث کنید.', en: 'Stop smoothly once elbows align around torso plane.' },
      },
    ],
    safetyConsiderations: {
      fa: 'برای جلوگیری از آسیب شانه با دمبل‌های سنگین به پایین نپرید.',
      en: 'Choose controlled moderate weights — flyes are not strength PR lifts.',
    },
    spotterGuidance: {
      fa: 'در وزن‌های سنگین، از یار کمکی برای شروع بخواهید.',
      en: 'Have a spotter assist starting heavy sets if needed.',
    },
    easierVariations: [{ fa: 'فلای دستگاه نشسته', en: 'Seated Machine Chest Fly (Pec Deck)' }],
    harderVariations: [{ fa: 'قفسه بالا دمبل با مکث ۲ ثانیه در کشش', en: 'Paused Incline Dumbbell Fly' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۲ تایی.',
      en: '12 light reps dialing in the shoulder-friendly arc.',
    },
    referenceSources: ['ExRx Incline Dumbbell Fly'],
  },
  {
    id: 'decline_barbell_bench',
    dayId: 'catalog',
    order: 17,
    nameFa: 'زیر سینه هالتر',
    nameEn: 'Decline Barbell Bench Press',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'barbell',
    equipmentLabel: { fa: 'هالتر + نیمکت شیب منفی', en: 'Barbell & Decline Bench' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'heavy_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'decline_barbell_bench',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front_delts'],
    whatItImproves: {
      fa: 'تقویت هدفمند بخش پایینی سینه با فشار کمتر روی جلوی شانه نسبت به پرس تخت.',
      en: 'Emphasizes the lower/sternal pec fibers with a shoulder-friendly pressing angle.',
    },
    startingPosition: {
      fa: 'پاها را زیر پد نیمکت شیب منفی (۱۵ تا ۳۰ درجه) قفل کنید، دراز بکشید و میله را کمی بازتر از عرض شانه بگیرید.',
      en: 'Hook ankles under decline bench pads (15–30°), retract shoulders, and grip the bar slightly wider than shoulder-width.',
    },
    stepByStep: [
      { fa: 'میله را با کنترل از رک خارج کرده و بالای بخش پایینی سینه نگه دارید.', en: 'Unrack steadily above your lower chest.' },
      { fa: 'آرنج‌ها را با زاویه ۴۵ درجه تا لمس آرام خط پایینی سینه پایین بیاورید.', en: 'Lower smoothly with elbows tucked ~45° to lightly touch lower pecs.' },
      { fa: 'میله را در خط صاف و قدرتی دوباره به بالا پرس کنید.', en: 'Press smoothly upward back over the lower-chest/shoulder balance line.' },
    ],
    breathing: {
      fa: 'در پایین آوردن دم بگیرید و در بالا پرس کردن بازدم کنید.',
      en: 'Inhale lowering; exhale pressing up.',
    },
    rangeOfMotion: {
      fa: 'از لمس ملایم پایین سینه تا صاف‌شدن کنترل‌شده آرنج‌ها.',
      en: 'Gentle lower-chest touch to controlled arm extension.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'هرگز هالتر را از روی سینه پرتاب نکنید.', en: 'Clean pause beats bouncing off ribs.' },
    },
    postureAlignment: {
      fa: 'تیغه‌های شانه عقب و چسبیده به نیمکت، مچ‌ها صاف.',
      en: 'Shoulder blades pinned; wrists stacked straight over forearms.',
    },
    bodyStabilization: {
      fa: 'قفل کامل مچ پاها زیر رولر نیمکت.',
      en: 'Keep legs locked securely against roller pads.',
    },
    whereToFeel: {
      fa: 'بخش پایینی و وسط سینه و سه‌سر بازو.',
      en: 'Lower/mid pectorals and triceps.',
    },
    whatNotToFeel: {
      fa: 'درد شانه یا فشار زیاد روی مچ و گردن.',
      en: 'Shoulder pinch or wrist strain.',
    },
    coachTips: [
      { fa: 'در وزن‌های سنگین بدون یار کمکی تا ناتوانی نروید چون گیر افتادن میله در شیب منفی خطرناک است.', en: 'Never train to failure solo on decline bench — use a spotter or safety pins.' },
    ],
    mistakes: [
      {
        title: { fa: 'گرفتن بدون شست (Suicide Grip)', en: 'Thumbless Grip' },
        whyItHappens: { fa: 'عادت اشتباه.', en: 'Habit on pressing movements.' },
        whyItMatters: { fa: 'در شیب منفی خطر سر خوردن میله به سمت صورت/گردن بسیار بالاست.', en: 'High risk of bar slipping toward face or neck.' },
        howToFix: { fa: 'همیشه شست را کامل دور میله قفل کنید.', en: 'Always wrap thumbs fully around the barbell.' },
      },
    ],
    safetyConsiderations: {
      fa: 'حتماً از گیره‌ها، گریپ کامل و یار کمکی یا پین ایمنی استفاده کنید.',
      en: 'Use collars, full thumb grip, and a spotter or power-rack safeties.',
    },
    spotterGuidance: {
      fa: 'یار کمکی برای برداشتن و برگرداندن ایمن میله ضروری است.',
      en: 'Spotter strongly recommended for lift-offs and heavy sets.',
    },
    easierVariations: [{ fa: 'پرس تخت هالتر', en: 'Barbell Bench Press' }, { fa: 'دیپ پارالل (سینه و پشت بازو)', en: 'Parallel Bar Dips' }],
    harderVariations: [{ fa: 'پرس زیرسینه هالتر مکث‌دار', en: 'Paused Decline Barbell Press' }],
    warmupProtocol: {
      fa: '۱ ست میله خالی + ۱ ست سبک قبل از وزنه اصلی.',
      en: 'Empty bar × 10 + 1 light ramp-up set.',
    },
    referenceSources: ['ExRx Decline Barbell Bench Press'],
  },
  {
    id: 'close_grip_barbell_curl',
    dayId: 'catalog',
    order: 18,
    nameFa: 'جلو بازو هالتر دست جمع',
    nameEn: 'Close-Grip Barbell Curl',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'barbell',
    equipmentLabel: { fa: 'هالتر / EZ', en: 'Barbell / EZ-Bar' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'close_grip_barbell_curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms', 'brachialis'],
    whatItImproves: {
      fa: 'تأکید بیشتر روی سر دراز (خارجی) دوسر بازو برای ساخت قله بازو (Peak).',
      en: 'Emphasizes the long (outer) head of the biceps to build arm peak.',
    },
    startingPosition: {
      fa: 'راست بایستید و هالتر (یا میله EZ) را کمی جمع‌تر از عرض شانه (کف دست روبه‌بالا) بگیرید.',
      en: 'Stand tall holding a barbell or EZ-bar slightly narrower than shoulder-width, palms facing forward.',
    },
    stepByStep: [
      { fa: 'آرنج‌ها را کاملاً کنار پهلو ثابت نگه دارید.', en: 'Pin elbows gently at your sides.' },
      { fa: 'میله را در یک قوس کنترل‌شده تا سطح شانه/بالای سینه بالا بیاورید.', en: 'Curl smoothly up toward shoulder height without swinging your hips.' },
      { fa: 'یک لحظه در بالا منقبض کنید، سپس در ۲ تا ۳ ثانیه تا صاف‌شدن آرنج پایین ببرید.', en: 'Squeeze peak briefly, then lower smoothly over 2–3 seconds.' },
    ],
    breathing: {
      fa: 'در بالا آوردن بازدم و در پایین آمدن دم بگیرید.',
      en: 'Exhale curling up; inhale lowering.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل آرنج در پایین تا انقباض کامل جلو بازو در بالا.',
      en: 'Full elbow extension to full biceps squeeze at shoulder height.',
    },
    tempo: {
      eccentric: '2–3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'تمرکز بر کنترل بخش منفی بدون تکان دادن کمر.', en: 'Strict posture drives peak biceps isolation.' },
    },
    postureAlignment: {
      fa: 'شکم و باسن منقبض، کمر کاملاً صاف.',
      en: 'Tall spine, slight glute/core brace to prevent rocking.',
    },
    bodyStabilization: {
      fa: 'آرنج‌ها نباید زیاد جلوتر از بدن یا عقب بروند.',
      en: 'Keep upper arms nearly vertical throughout.',
    },
    whereToFeel: {
      fa: 'قسمت بیرونی و قله جلو بازو.',
      en: 'Strong peak burn in the outer/long head of the biceps.',
    },
    whatNotToFeel: {
      fa: 'درد مچ دست (در این صورت از میله EZ استفاده کنید) یا کمر درد.',
      en: 'Wrist twisting pain (swap to EZ-bar) or lower-back swinging.',
    },
    coachTips: [
      { fa: 'اگر میله صاف به مچتان فشار می‌آورد، از میله خم (EZ) در قسمت داخلی آن استفاده کنید.', en: 'Close-grip EZ-bar feels much kinder on wrists while hitting the exact same outer head.' },
    ],
    mistakes: [
      {
        title: { fa: 'تاب دادن کمر برای شروع تکرار', en: 'Swinging the Lower Back' },
        whyItHappens: { fa: 'وزنه بیش از حد سنگین.', en: 'Chasing ego weight.' },
        whyItMatters: { fa: 'فشار از روی جلو بازو برداشته می‌شود.', en: 'Turns isolation curl into hip swing.' },
        howToFix: { fa: 'وزنه را کم کنید و پشت را ثابت نگه دارید.', en: 'Lighten slightly and stand with glutes squeezed.' },
      },
    ],
    safetyConsiderations: {
      fa: 'از قفل‌شدن ناگهانی مچ در پایین پرهیز کنید.',
      en: 'Avoid dumping weight violently at bottom lockout.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'جلو بازو هالتر ایستاده', en: 'Standing Barbell Bicep Curl' }],
    harderVariations: [{ fa: 'جلو بازو هالتر (نیمه پایین + کامل)', en: 'Barbell Curl (Bottom-Half + Full)' }],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۲ تایی.',
      en: '1 light warm-up set of 12 reps.',
    },
    referenceSources: ['ExRx Close-Grip Barbell Curl'],
  },
  {
    id: 'barbell_wrist_curl',
    dayId: 'catalog',
    order: 19,
    nameFa: 'ساعد هالتر (مچ هالتر)',
    nameEn: 'Seated Barbell Wrist Curl',
    prescribedSets: 3,
    targetReps: 15,
    equipmentCategory: 'barbell',
    equipmentLabel: { fa: 'هالتر + نیمکت صاف', en: 'Barbell & Flat Bench' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 1.5,
    motionPattern: 'barbell_wrist_curl',
    primaryMuscles: ['forearms'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'تقویت و حجم‌دهی عضلات خم‌کننده ساعد و افزایش قدرت گرفتن (Grip Strength) در حرکات پشت و ددلیفت.',
      en: 'Builds wrist flexor strength and forearm mass, boosting grip endurance across pulling lifts.',
    },
    startingPosition: {
      fa: 'روی نیمکت بنشینید، ساعدها را با کف دست روبه‌بالا روی ران‌ها یا نیمکت قرار دهید به‌طوری‌که مچ‌ها آزادانه بیرون از لبه باشند.',
      en: 'Sit at a flat bench resting forearms palms-up on your thighs or bench pad, with wrists hanging freely just past the edge.',
    },
    stepByStep: [
      { fa: 'آرام اجازه دهید هالتر با بازشدن مچ و کمی سر خوردن روی انگشتان پایین بیاید.', en: 'Let wrists extend downward smoothly, letting the bar roll slightly toward your fingers.' },
      { fa: 'با قدرت ساعد، انگشتان و مچ را تا حداکثر زاویه به سمت بالا جمع کنید.', en: 'Curl fingers closed and flex wrists smoothly upward.' },
      { fa: 'یک لحظه در اوج مکث کرده و با کنترل کامل پایین بیاورید.', en: 'Hold 0.5–1s at peak contraction, then lower controlled.' },
    ],
    breathing: {
      fa: 'در بالا جمع کردن بازدم و در پایین رفتن دم بگیرید.',
      en: 'Exhale curling wrists up; inhale extending down.',
    },
    rangeOfMotion: {
      fa: 'از باز شدن کامل مچ تا انقباض کامل خم‌کننده‌های ساعد.',
      en: 'Full wrist extension stretch to complete flexion.',
    },
    tempo: {
      eccentric: '2s',
      pause: '0.5s',
      concentric: '1s',
      explanation: { fa: 'حرکت آهسته و سوزشی با وزنه سبک تا متوسط.', en: 'Controlled high-rep burn beats heavy wrist bouncing.' },
    },
    postureAlignment: {
      fa: 'ساعدها کاملاً ثابت و چسبیده به ران/نیمکت، فقط مچ حرکت کند.',
      en: 'Anchor forearms flat; isolate purely at the wrists.',
    },
    bodyStabilization: {
      fa: 'پشت صاف و شانه‌ها آرام.',
      en: 'Relax shoulders and keep spine upright.',
    },
    whereToFeel: {
      fa: 'قسمت داخلی و گوشتی ساعد.',
      en: 'Deep pump across the inner forearm flexors.',
    },
    whatNotToFeel: {
      fa: 'درد تیز استخوان مچ یا آرنج.',
      en: 'Sharp carpal/wrist joint pinching.',
    },
    coachTips: [
      { fa: 'در صورت ناراحتی مچ، از میله EZ یا دمبل‌های تکی استفاده کنید.', en: 'Swap to dumbbells or an EZ-bar if a straight bar irritates your wrists.' },
    ],
    mistakes: [
      {
        title: { fa: 'بلند کردن ساعد از روی نیمکت', en: 'Lifting Forearms Off Support' },
        whyItHappens: { fa: 'وزنه سنگین و جبران با جلو بازو.', en: 'Load too heavy.' },
        whyItMatters: { fa: 'فشار را از ساعد به جلو بازو منتقل می‌کند.', en: 'Turns wrist curls into mini biceps curls.' },
        howToFix: { fa: 'وزنه را کم کنید و ساعدها را چسبیده نگه دارید.', en: 'Lighten slightly and pin forearms down.' },
      },
    ],
    safetyConsiderations: {
      fa: 'همیشه با وزن سبک شروع کنید چون تاندون‌های مچ نسبتاً حساس هستند.',
      en: 'Progress conservatively — wrist tendons adapt slower than muscle bellies.',
    },
    spotterGuidance: {
      fa: 'نیازی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [{ fa: 'مچ دستگاه', en: 'Wrist Curl Machine' }],
    harderVariations: [{ fa: 'ساعد هالتر معکوس (پشت ساعد)', en: 'Reverse Barbell Wrist Curl' }],
    warmupProtocol: {
      fa: '۱۰ چرخش آرام مچ دست قبل از اولین ست.',
      en: '10 slow wrist circles before starting.',
    },
    referenceSources: ['ExRx Seated Barbell Wrist Curl'],
  },
];
