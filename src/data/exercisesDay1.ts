import { Exercise } from '../types/workout';

export const DAY1_EXERCISES: Exercise[] = [
  {
    id: 'push_ups',
    dayId: 'day1',
    order: 1,
    nameFa: 'شنا سوئدی یا شنا روی زمین',
    nameEn: 'Push-ups',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'وزن بدن (زمین یا مت)', en: 'Bodyweight (Floor / Mat)' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'bodyweight_optional',
    weightIncrementKg: 0,
    motionPattern: 'pushup',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front_delts', 'abs'],
    whatItImproves: {
      fa: 'قدرت هل‌دادن افقی، پایداری کتف (سراتوس قدامی)، استقامت سینه و هماهنگی میان‌تنه به عنوان یک حرکت پایه و گرم‌کننده عصبی برای پرس‌ها.',
      en: 'Horizontal pushing strength, scapular stability (serratus anterior), chest endurance, and core bracing as a foundational press.',
    },
    startingPosition: {
      fa: 'کف دست‌ها کمی بازتر از عرض شانه روی زمین و دقیقاً زیر یا کمی جلوتر از خط سینه. انگشتان باز، بدن از سر تا پاشنه در یک خط صاف، شکم و باسن منقبض.',
      en: 'Hands slightly wider than shoulder-width, directly under or just below shoulder line. Fingers spread, straight line from head to heels, abs and glutes braced.',
    },
    stepByStep: [
      {
        fa: 'نفس عمیق بگیرید، شکم را سفت کنید و باسن را در راستای تنه نگه دارید.',
        en: 'Inhale, brace your abs tightly, and keep your glutes squeezed in a rigid plank.',
      },
      {
        fa: 'آرنج‌ها را با زاویه حدود ۳۵ تا ۴۵ درجه نسبت به تنه (نه کاملاً عمود بر بدن) خم کنید و سینه را کنترل‌شده تا نزدیک زمین پایین بیاورید.',
        en: 'Bend elbows at ~35–45° from your torso (arrow shape, not a wide T) and lower your chest under control until just above the floor.',
      },
      {
        fa: 'در پایین مکث کوتاهی کنید بدون اینکه شکم یا لگن به زمین بیفتد.',
        en: 'Pause briefly at the bottom without letting your hips or belly sag onto the floor.',
      },
      {
        fa: 'زمین را با کف دست‌ها به پایین هل دهید و با بازدم، بدن را یکپارچه بالا بیاورید تا آرنج‌ها نزدیک به صاف شدن شوند.',
        en: 'Press the floor away as you exhale, driving your entire body up as one unit until arms are nearly locked out.',
      },
    ],
    breathing: {
      fa: 'هنگام پایین‌رفتن دم بگیرید؛ در حین هل‌دادن به بالا و عبور از بخش سخت حرکت بازدم کنید.',
      en: 'Inhale as you lower toward the floor; exhale steadily as you press back up through the sticking point.',
    },
    rangeOfMotion: {
      fa: 'پایین‌آمدن تا فاصله ۲ تا ۳ سانتی‌متری سینه از زمین و بالارفتن کامل تا باز شدن کتف‌ها در بالا.',
      en: 'Lower until your chest is 2–3 cm from the floor, then press all the way up to full elbow extension and gentle scapular protraction.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: '۲ تا ۳ ثانیه پایین‌رفتن کنترل‌شده، نیم ثانیه مکث در پایین، ۱ ثانیه فشار قوی به بالا.',
        en: '2–3 seconds controlled lowering, brief bottom pause, 1 second strong press up.',
      },
    },
    postureAlignment: {
      fa: 'گردن خنثی (نگاه کمی جلوتر از خط دست‌ها)، ستون فقرات صاف بدون گودی بیش از حد کمر و بدون افتادگی لگن.',
      en: 'Neutral neck (gaze slightly ahead of fingers), straight spine with no lower-back sag and no hip pike.',
    },
    bodyStabilization: {
      fa: 'عضلات شکم، باسن و چهارسر ران را در تمام طول ست فعال نگه دارید؛ انگار در حال اجرای پلانک متحرک هستید.',
      en: 'Keep abs, glutes, and quads actively braced throughout—think of it as a moving plank.',
    },
    whereToFeel: {
      fa: 'فشار اصلی در وسط و بخش بیرونی عضله سینه، همراه با درگیری پشت بازو و ثبات در شکم.',
      en: 'Primary tension across the chest, supported by the triceps and steady core engagement.',
    },
    whatNotToFeel: {
      fa: 'درد تیز در جلوی مفصل شانه، فشار یا کشیدگی در گودی کمر، یا درد سوزشی در مچ دست.',
      en: 'Sharp front-shoulder pinching, lower-back compression, or painful wrist jamming.',
    },
    coachTips: [
      { fa: 'آرنج‌ها زاویه ۴۵ درجه (شکل پیکان، نه حرف T).', en: 'Keep elbows ~45° from torso (arrow shape, not T).' },
      { fa: 'شکم و باسن را مثل پلانک سفت نگه دارید.', en: 'Brace abs and glutes like a moving plank.' },
      { fa: 'سینه به زمین نزدیک شود، نه فقط پیشانی.', en: 'Lead with your chest, not your chin or forehead.' },
      { fa: 'کف دست را محکم به زمین بچسبانید و کمی به بیرون بپیچانید.', en: 'Grip the floor and gently screw hands outward to stabilize shoulders.' },
    ],
    mistakes: [
      {
        title: { fa: 'افتادگی کمر و لگن', en: 'Sagging Hips and Lower Back' },
        whyItHappens: { fa: 'ضعف یا رها کردن انقباض شکم و باسن در طول حرکت.', en: 'Relaxing the abs and glutes during the descent.' },
        whyItMatters: { fa: 'فشار مستقیم روی مهره‌های کمری وارد می‌کند و انتقال نیرو را خراب می‌کند.', en: 'Compresses lumbar joints and leaks pushing power.' },
        howToFix: { fa: 'قبل از شروع هر تکرار باسن را منقبض کرده و دنده‌ها را کمی به سمت لگن جمع کنید.', en: 'Squeeze glutes and tuck ribs down slightly before every rep.' },
      },
      {
        title: { fa: 'باز شدن بیش از حد آرنج‌ها (زاویه ۹۰ درجه)', en: 'Flaring Elbows Out to 90°' },
        whyItHappens: { fa: 'قرار دادن دست‌ها خیلی جلوتر از خط سینه و نزدیک سر.', en: 'Placing hands too far forward near head level.' },
        whyItMatters: { fa: 'فضای مفصل شانه را تنگ کرده و ریسک درد جلوی شانه را بالا می‌برد.', en: 'Increases anterior shoulder impingement risk.' },
        howToFix: { fa: 'دست‌ها را هم‌راستای وسط سینه بگذارید و آرنج‌ها را مورب به عقب هدایت کنید.', en: 'Align hands with mid-chest and track elbows diagonally back.' },
      },
      {
        title: { fa: 'نصفه رفتن حرکت (دامنه ناقص)', en: 'Cutting Depth Short' },
        whyItHappens: { fa: 'عجله برای رسیدن به تعداد تکرار یا خستگی زودهنگام.', en: 'Rushing reps or fatiguing before full depth.' },
        whyItMatters: { fa: 'کشش کامل فیبرهای سینه که محرک اصلی رشد است از دست می‌رود.', en: 'Misses the stretched bottom position where chest stimulus is highest.' },
        howToFix: { fa: 'اگر ۸ تکرار کامل سخت است، دست‌ها را روی نیمکت (شنا شیب‌دار) بگذارید تا دامنه کامل اجرا شود.', en: 'Elevate hands on a sturdy bench so you can perform all 8 reps with full depth.' },
      },
    ],
    safetyConsiderations: {
      fa: 'در صورت ناراحتی مچ دست، از دستگیره شنا یا دمبل‌های شش‌ضلعی استفاده کنید تا مچ در حالت خنثی بماند. با درد تیز شانه تمرین را متوقف کنید.',
      en: 'Use push-up handles or hex dumbbells if wrists feel strained. Stop immediately if you feel sharp joint pain in the front shoulder.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست؛ سطح سختی با تغییر ارتفاع دست‌ها کاملاً کنترل می‌شود.',
      en: 'No spotter needed; scale difficulty safely by adjusting hand elevation.',
    },
    easierVariations: [
      { fa: 'شنا دست روی نیمکت یا جعبه (شیب مثبت)', en: 'Incline Push-ups (hands on bench)' },
      { fa: 'شنا روی زانو با تنه کاملاً صاف', en: 'Knee Push-ups with rigid torso' },
    ],
    harderVariations: [
      { fa: 'شنا با مکث ۲ ثانیه‌ای در پایین و تمپوی ۳ ثانیه', en: 'Tempo Push-ups (3s down, 2s bottom pause)' },
      { fa: 'شنا پا روی نیمکت (شیب منفی) یا جلیقه وزنه‌دار', en: 'Decline Push-ups (feet elevated) or weighted vest' },
    ],
    warmupProtocol: {
      fa: '۵ تا ۸ تکرار شنا شیب‌دار آرام روی نیمکت همراه با چرخش کتف‌ها قبل از ست اول.',
      en: '5–8 slow incline push-ups on a bench plus scapular circles before Working Set 1.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
  {
    id: 'barbell_bench_press',
    dayId: 'day1',
    order: 2,
    nameFa: 'پرس تخت هالتر',
    nameEn: 'Barbell Bench Press',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'barbell',
    equipmentLabel: { fa: 'هالتر و نیمکت پرس تخت', en: 'Barbell & Flat Bench' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'heavy_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'barbell_bench',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front_delts'],
    whatItImproves: {
      fa: 'حرکت مادر برای ساخت قدرت و حجم عضله سینه و افزایش ظرفیت هل‌دادن بالاتنه با قابلیت اضافه‌بار تدریجی دقیق.',
      en: 'Primary upper-body strength and chest hypertrophy builder with precise progressive overload increments.',
    },
    startingPosition: {
      fa: 'روی نیمکت دراز بکشید طوری که چشم‌ها دقیقاً زیر میله باشد. کف هر دو پا محکم روی زمین، کتف‌ها به عقب و پایین جمع شده (قوس طبیعی و راحت در کمر)، عرض دست حدود ۱.۵ برابر عرض شانه.',
      en: 'Lie flat with eyes directly under the bar. Plant feet firmly, retract and depress shoulder blades into the bench (comfortable natural arch), grip ~1.5× shoulder width.',
    },
    stepByStep: [
      {
        fa: 'میله را محکم بگیرید، مچ‌ها را صاف و هم‌راستای ساعد نگه دارید (مچ به عقب نشکند).',
        en: 'Grip the bar tightly with wrists stacked vertically over forearms (avoid bending wrists back).',
      },
      {
        fa: 'میله را با کمک پایداری کتف‌ها از پایه جدا کنید و دقیقاً بالای خط شانه بیاورید.',
        en: 'Unrack the bar while keeping shoulder blades pinned down and back, bringing it over your shoulders.',
      },
      {
        fa: 'با دم عمیق، میله را کنترل‌شده با مسیر کمی مورب به سمت پایین سینه (نزدیک خط نوک سینه/استخوان جناغ پایینی) پایین بیاورید و آرنج‌ها را حدود ۴۵ تا ۶۰ درجه نگه دارید.',
        en: 'Inhale and lower the bar under control along a slight diagonal path to your lower-mid chest, elbows at ~45–60°.',
      },
      {
        fa: 'میله را بدون ضربه و بدون پرش به آرامی با سینه تماس دهید.',
        en: 'Touch your chest softly with zero bounce.',
      },
      {
        fa: 'با بازدم کنترل‌شده، میله را کمی مورب به بالا و عقب (به سمت خط شانه) پرس کنید بدون اینکه کتف‌ها از نیمکت جدا شوند.',
        en: 'Press upward and slightly back toward your shoulder line as you exhale, keeping shoulder blades retracted.',
      },
    ],
    breathing: {
      fa: 'قبل از پایین‌بردن دم عمیق بگیرید و سینه را پر و پایدار نگه دارید؛ در نیمه دوم بالاآوردن میله بازدم کنید.',
      en: 'Inhale deeply before descending to brace your ribcage; exhale smoothly through the top half of the press.',
    },
    rangeOfMotion: {
      fa: 'لمس نرم و کنترل‌شده میله روی پایین سینه تا نزدیک به قفل کامل آرنج در بالا (بدون رها کردن تنش کتف).',
      en: 'Soft, controlled touch on the lower-mid chest up to near full elbow lockout without losing scapular position.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5-1s',
      concentric: '1s',
      explanation: {
        fa: '۲ تا ۳ ثانیه پایین‌آوردن دقیق، لمس نرم بدون جهش، ۱ ثانیه پرس قدرتمند به بالا.',
        en: '2–3s controlled descent, soft touch with zero bounce, 1s strong drive up.',
      },
    },
    postureAlignment: {
      fa: 'پنج نقطه تماس ثابت: سر، دو کتف، باسن روی نیمکت، و هر دو کف پا محکم روی زمین. قوس طبیعی کمر حفظ شود و باسن از نیمکت بلند نشود.',
      en: 'Five points of contact: head, upper back, glutes on bench, and both feet planted flat. Maintain a natural arch without lifting your glutes.',
    },
    bodyStabilization: {
      fa: 'پاها را کمی به زمین فشار دهید (لگ درایو ملایم) تا تنه مثل یک ستون محکم روی نیمکت قفل شود.',
      en: 'Apply gentle leg drive into the floor to anchor your upper back solidly into the bench.',
    },
    whereToFeel: {
      fa: 'کشش عمیق و انقباض پرقدرت در کل عضله سینه، با کمک منظم پشت بازو و سرشانه قدامی.',
      en: 'Deep stretch and strong contraction across the chest, assisted smoothly by triceps and front delts.',
    },
    whatNotToFeel: {
      fa: 'درد تیز داخل مفصل شانه، درد مچ دست، یا کشیدگی گردن (بلند کردن سر از نیمکت).',
      en: 'Pinching deep in the shoulder joint, wrist joint pain, or neck strain from lifting your head.',
    },
    coachTips: [
      { fa: 'کف پاها را محکم روی زمین قفل کنید.', en: 'Keep your feet firmly planted on the floor.' },
      { fa: 'کتف‌ها را به عقب و پایین روی نیمکت جمع کنید.', en: 'Retract and depress your shoulder blades.' },
      { fa: 'قوس طبیعی و راحت کمر را حفظ کنید و باسن را بلند نکنید.', en: 'Maintain a comfortable natural arch; keep glutes down.' },
      { fa: 'مچ دست صاف و هم‌راستای ساعد باشد.', en: 'Keep wrists stacked directly over forearms.' },
      { fa: 'میله را بدون ضربه و پرش به سینه برسانید.', en: 'Lower under control—never bounce the bar off your chest.' },
      { fa: 'آرنج‌ها را بیش از حد به طرفین باز نکنید.', en: 'Avoid flaring elbows out to 90 degrees.' },
    ],
    mistakes: [
      {
        title: { fa: 'ضربه زدن و پرش میله روی سینه', en: 'Bouncing the Bar Off the Chest' },
        whyItHappens: { fa: 'پایین‌آوردن بیش از حد سریع یا انتخاب وزنه سنگین‌تر از توان کنترل.', en: 'Dropping the bar too fast or using excessive load.' },
        whyItMatters: { fa: 'خطر آسیب به جناغ و دنده‌ها دارد و تنش واقعی عضله سینه را در پایین‌ترین نقطه از بین می‌برد.', en: 'Risks sternum bruising and removes tension at the most effective part of the lift.' },
        howToFix: { fa: 'وزنه را ۵ تا ۱۰٪ سبک‌تر کنید و هر تکرار را با ۲ ثانیه پایین‌رفتن و لمس آرام اجرا کنید.', en: 'Reduce load 5–10% and use a deliberate 2s descent with a soft touch.' },
      },
      {
        title: { fa: 'باز شدن بیش از حد آرنج‌ها (زاویه ۹۰ درجه)', en: 'Excessive Elbow Flaring' },
        whyItHappens: { fa: 'پایین‌آوردن میله به سمت گلو یا بالای سینه به جای پایین سینه.', en: 'Lowering the bar toward the neck/collarbone instead of mid-lower chest.' },
        whyItMatters: { fa: 'فشار شدید بر تاندون‌های شانه و ریسک التهاب روتاتورکاف.', en: 'Places high shear stress on shoulder tendons and rotator cuff.' },
        howToFix: { fa: 'میله را پایین‌تر (حدود خط نوک سینه) فرود بیاورید تا آرنج‌ها طبیعی زاویه ۴۵ تا ۶۰ درجه بگیرند.', en: 'Touch lower on the chest so elbows naturally tuck to 45–60°.' },
      },
      {
        title: { fa: 'از دست دادن ثبات کتف‌ها در بالای حرکت', en: 'Losing Shoulder Blade Stability' },
        whyItHappens: { fa: 'هل‌دادن بیش از حد شانه‌ها به جلو هنگام پرس کردن میله.', en: 'Over-protracting shoulders forward at lockout.' },
        whyItMatters: { fa: 'بار را از سینه به جلوی سرشانه منتقل می‌کند و تعادل میله را بر هم می‌زند.', en: 'Shifts load onto front delts and destabilizes the shoulder joint.' },
        howToFix: { fa: 'تصور کنید پشت کتف‌ها به نیمکت چسبیده و فقط سینه را به سمت میله بالا نگه دارید.', en: 'Keep shoulder blades anchored into the bench throughout the entire set.' },
      },
      {
        title: { fa: 'شکستن مچ دست به عقب', en: 'Bending Wrists Excessively Back' },
        whyItHappens: { fa: 'قرار گرفتن میله روی انگشتان به جای پاشنه کف دست.', en: 'Letting the bar roll back toward the fingers instead of resting over the palm heel.' },
        whyItMatters: { fa: 'درد مچ و هدررفت نیروی انتقال‌یافته از ساعد به میله.', en: 'Causes wrist discomfort and wastes pressing leverage.' },
        howToFix: { fa: 'میله را پایین‌تر در کف دست (روی خط ساعد) بنشانید و بند انگشتان را رو به سقف نگه دارید.', en: 'Seat the bar low in the palm directly over the radius/ulna with knuckles pointing up.' },
      },
      {
        title: { fa: 'وزنه بیش از حد سنگین و نصفه‌رفتن دامنه', en: 'Using Excessive Weight & Shortening ROM' },
        whyItHappens: { fa: 'تمرکز روی عدد وزنه به جای کیفیت اجرا و رها کردن RIR.', en: 'Chasing heavier plates instead of clean technique and target RIR.' },
        whyItMatters: { fa: 'رشد عضلانی کمتر و ریسک گیر افتادن زیر میله.', en: 'Reduces hypertrophy stimulus and increases safety risk.' },
        howToFix: { fa: 'از سیستم کالیبراسیون وزنه استفاده کنید و تا زمانی که ۸ تکرار با لمس کامل و کنترل‌شده ندارید وزنه اضافه نکنید.', en: 'Calibrate your weight and only progress once all 8 full-ROM reps are controlled.' },
      },
    ],
    safetyConsiderations: {
      fa: 'از پایه‌های ایمنی (Safety Arms) در صورت وجود استفاده کنید. اگر تنها تمرین می‌کنید و پایه ایمنی ندارید، گیره‌های دو طرف میله را نبندید تا در شرایط اضطراری امکان تخلیه وزنه وجود داشته باشد، و هرگز تا ناتوانی مطلق بدون یار کمکی نروید.',
      en: 'Set safety arms whenever available. Never train to absolute failure without a spotter or safeties; keep 2–3 RIR when lifting solo.',
    },
    spotterGuidance: {
      fa: 'در ست‌های سنگین یا هنگام تست وزنه جدید، از یار کمکی بخواهید فقط در صورت توقف کامل میله کمک کند و دستش را در طول ست روی میله نگذارد.',
      en: 'Use a spotter on heavier working sets or new weight jumps; ask them not to touch the bar unless it stalls.',
    },
    easierVariations: [
      { fa: 'پرس تخت با میله خالی یا پرس سینه با دستگاه اسمیت/مکانیک', en: 'Empty Barbell Bench Press or Machine Chest Press' },
      { fa: 'پرس سینه با دمبل‌های سبک', en: 'Light Dumbbell Bench Press' },
    ],
    harderVariations: [
      { fa: 'پرس تخت هالتر با مکث ۱ تا ۲ ثانیه‌ای روی سینه', en: 'Paused Barbell Bench Press (1–2s pause)' },
      { fa: 'پرس با تمپوی آهسته (۳ ثانیه پایین‌آوردن)', en: 'Slow-Eccentric Bench Press (3s lowering)' },
    ],
    warmupProtocol: {
      fa: 'ست گرم‌کردن ۱: میله خالی (۲۰ کیلو) × ۱۰ تکرار. ست گرم‌کردن ۲: ۵۰٪ وزنه اصلی × ۶ تکرار. ست گرم‌کردن ۳: ۷۵٪ وزنه اصلی × ۳ تکرار. (این ست‌ها جزو ۳ ست اصلی حساب نمی‌شوند.)',
      en: 'Warm-up 1: Empty bar × 10 reps. Warm-up 2: ~50% working weight × 6 reps. Warm-up 3: ~75% × 3 reps. (Not counted toward the 3 working sets.)',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'dumbbell_bench_press',
    dayId: 'day1',
    order: 3,
    nameFa: 'پرس تخت دمبل',
    nameEn: 'Dumbbell Bench Press',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل و نیمکت تخت', en: 'Pair of Dumbbells & Flat Bench' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'heavy_compound',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'dumbbell_bench',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front_delts'],
    whatItImproves: {
      fa: 'دامنه حرکتی عمیق‌تر برای عضله سینه نسبت به هالتر، اصلاح عدم تقارن قدرت بین دست چپ و راست، و آزادی مفصل شانه.',
      en: 'Deeper chest stretch than barbell pressing, fixes left-right strength imbalances, and lets shoulders track naturally.',
    },
    startingPosition: {
      fa: 'دمبل‌ها را روی ران بگذارید و هم‌زمان با دراز کشیدن روی نیمکت، با کمک زانوها دمبل‌ها را به کنار سینه هدایت کنید. پاها محکم روی زمین، کتف‌ها جمع‌شده.',
      en: 'Place dumbbells on thighs, kick them smoothly to chest level as you lie back. Feet planted, shoulder blades retracted into the bench.',
    },
    stepByStep: [
      {
        fa: 'دمبل‌ها را بالای سینه نگه دارید، کف دست‌ها رو به جلو یا کمی مایل به هم (زاویه ۱۵ تا ۳۰ درجه برای راحتی شانه).',
        en: 'Hold dumbbells above chest with palms facing forward or angled slightly inward (~15–30°) for shoulder comfort.',
      },
      {
        fa: 'با دم، دمبل‌ها را کنترل‌شده به کنار سینه پایین بیاورید تا ساعد تقریباً عمود بر زمین باقی بماند.',
        en: 'Inhale and lower dumbbells under control alongside your chest while keeping forearms vertical.',
      },
      {
        fa: 'در پایین تا جایی پایین بروید که کشش خوب در سینه حس کنید بدون اینکه شانه به جلو بچرخد.',
        en: 'Lower to a comfortable deep chest stretch without letting shoulders roll forward.',
      },
      {
        fa: 'با بازدم دمبل‌ها را در مسیر کمی کمانی به سمت بالا و نزدیک هم پرس کنید، اما آن‌ها را محکم به هم نکوبید.',
        en: 'Exhale and press dumbbells upward along a slight inward arc without clanking them together at the top.',
      },
    ],
    breathing: {
      fa: 'دم هنگام پایین‌آوردن دمبل‌ها، بازدم هنگام پرس به بالا.',
      en: 'Inhale while lowering; exhale as you press up.',
    },
    rangeOfMotion: {
      fa: 'پایین‌آوردن دمبل تا هم‌سطح یا کمی پایین‌تر از خط سینه (تا جایی که مفصل شانه راحت است) تا نزدیک قفل آرنج.',
      en: 'From level with or slightly below chest line (within comfortable shoulder mobility) up to soft lockout.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'پایین‌آوردن آرام و متقارن برای جلوگیری از تاب خوردن دمبل‌ها.',
        en: 'Controlled, symmetrical descent to prevent dumbbells drifting out of line.',
      },
    },
    postureAlignment: {
      fa: 'کتف‌ها روی نیمکت ثابت، ساعدها عمود بر زمین، مچ دست خنثی و بدون انحراف.',
      en: 'Shoulder blades anchored, forearms vertical under wrists, neutral wrist alignment.',
    },
    bodyStabilization: {
      fa: 'فشار متعادل کف دو پا به زمین از چرخش تنه به چپ و راست جلوگیری می‌کند.',
      en: 'Even pressure through both feet prevents torso rocking side to side.',
    },
    whereToFeel: {
      fa: 'کشش و انقباض بسیار شفاف در عضله سینه؛ به ویژه در بخش پایینی حرکت.',
      en: 'Clear stretch and squeeze across the pecs, especially near the bottom transition.',
    },
    whatNotToFeel: {
      fa: 'کشیدگی تیز جلوی شانه یا خستگی زودهنگام ساعد و مچ به دلیل کج نگه داشتن دمبل.',
      en: 'Sharp anterior shoulder pinch or forearm cramping from crooked wrists.',
    },
    coachTips: [
      { fa: 'وزن ثبت‌شده در برنامه، وزن هر یک دمبل است (نه جمع دو دمبل).', en: 'Logged weight = EACH individual dumbbell, not combined.' },
      { fa: 'ساعدها در تمام مسیر عمود بر زمین باشند.', en: 'Keep forearms vertical beneath the dumbbells.' },
      { fa: 'در بالای حرکت دمبل‌ها را به هم نکوبید تا تنش سینه حفظ شود.', en: 'Stop just short of clanking dumbbells at the top to keep tension.' },
      { fa: 'در پایان ست، زانوها را بالا بیاورید و دمبل‌ها را روی ران بگذارید و بنشینید.', en: 'Finish safely by bringing knees up to catch dumbbells onto thighs.' },
    ],
    mistakes: [
      {
        title: { fa: 'انداختن دمبل‌ها به کناره‌ها در پایان ست', en: 'Dropping Dumbbells Out to the Sides' },
        whyItHappens: { fa: 'خستگی زیاد در آخرین تکرار و تلاش برای رها کردن سریع وزنه.', en: 'Fatigue on the last rep and bailing sideways.' },
        whyItMatters: { fa: 'ریسک آسیب جدی به کپسول مفصل شانه و تاندون سینه دارد.', en: 'High risk of shoulder dislocation or rotator cuff strain.' },
        howToFix: { fa: 'همیشه ۲ تکرار ذخیره بگذارید و دمبل‌ها را با بالا آوردن زانوها روی ران منتقل کنید.', en: 'Leave 1–2 RIR and rock up safely using your thighs.' },
      },
      {
        title: { fa: 'کوبیدن دمبل‌ها به هم در بالا', en: 'Clanking Dumbbells Together at the Top' },
        whyItHappens: { fa: 'حرکت بیش از حد سریع بدون کنترل مسیر کمانی.', en: 'Pressing too fast without controlling the arc.' },
        whyItMatters: { fa: 'تعادل مچ را به هم می‌زند و باعث از دست رفتن انقباض مداوم سینه می‌شود.', en: 'Disrupts control and removes constant pec tension.' },
        howToFix: { fa: 'در بالا حدود ۵ تا ۱۰ سانتی‌متر بین دو دمبل فاصله بگذارید.', en: 'Stop with 5–10 cm space between dumbbells at the top.' },
      },
    ],
    safetyConsiderations: {
      fa: 'به خاطر اینکه این حرکت دقیقاً بعد از پرس تخت هالتر در برنامه شماست، ممکن است توان شما کمی کمتر از حالت تازه باشد؛ وزنه را بر اساس کیفیت اجرا انتخاب کنید نه غرور.',
      en: 'Since this follows Barbell Bench Press in your plan, expect slightly more fatigue—choose weight for crisp control, not ego.',
    },
    spotterGuidance: {
      fa: 'در صورت نیاز، یار کمکی باید از مچ دست (نه آرنج) کمک ملایم بدهد.',
      en: 'If using a spotter, ask them to support at the wrists—never push on the elbows.',
    },
    easierVariations: [
      { fa: 'پرس دمبل روی زمین (Floor Press) برای محدود کردن عمق در صورت حساسیت شانه', en: 'Dumbbell Floor Press (limits depth for sensitive shoulders)' },
    ],
    harderVariations: [
      { fa: 'پرس دمبل با مکث ۱ ثانیه‌ای در پایین‌ترین نقطه', en: 'Paused Dumbbell Bench Press' },
    ],
    warmupProtocol: {
      fa: 'از آنجا که تازه پرس تخت هالتر را انجام داده‌اید، تنها ۱ ست کوتاه با ۵۰٪ وزن دمبل × ۵ تکرار برای هماهنگی مسیر کافی است.',
      en: 'Since you just completed Barbell Bench Press, 1 quick feeler set at ~50% load × 5 reps is enough to groove the path.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'chest_fly',
    dayId: 'day1',
    order: 4,
    nameFa: 'فلای دستگاه نشسته',
    nameEn: 'Seated Machine Chest Fly (Pec Deck)',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه فلای نشسته (پک‌دک / پروانه)', en: 'Seated Pec Deck Fly Machine' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'chest_fly',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front_delts'],
    whatItImproves: {
      fa: 'ایزوله‌سازی کامل عضله سینه با تنش یکنواخت دستگاه پک‌دک و ایمنی بالا برای شانه پس از پرس‌ها.',
      en: 'Isolates the pectorals with steady Pec Deck tension and high shoulder stability after presses.',
    },
    startingPosition: {
      fa: 'پشت و سر به پشتی دستگاه (یا نیمکت) چسبیده، سینه کمی بالا، شانه‌ها پایین و دور از گوش، دستگیره‌ها هم‌راستای وسط سینه و آرنج‌ها با خم جزئی ثابت.',
      en: 'Back flat against pad, chest proud, shoulders depressed away from ears, handles aligned with mid-chest, soft fixed bend in elbows.',
    },
    stepByStep: [
      {
        fa: 'در حالت باز شدن، کشش کنترل‌شده‌ای در سینه حس کنید بدون اینکه شانه‌ها به جلو خم شوند.',
        en: 'Start in a controlled stretch across the chest without letting shoulders roll forward.',
      },
      {
        fa: 'به جای کشیدن با دست‌ها، تصور کنید دو آرنج را در یک قوس بزرگ به سمت هم نزدیک می‌کنید (مثل بغل کردن یک درخت بزرگ).',
        en: 'Think about bringing your inner elbows together in a wide arc (like hugging a large tree) rather than pulling with hands.',
      },
      {
        fa: 'در مرکز حرکت ۱ ثانیه مکث کرده و عضله سینه را آگاهانه منقبض کنید.',
        en: 'Pause 1 second at the center and consciously squeeze your chest.',
      },
      {
        fa: 'به آرامی طی ۲ تا ۳ ثانیه به نقطه شروع برگردید بدون اینکه وزنه‌ها به هم بخورند.',
        en: 'Return slowly over 2–3 seconds without letting the weight stack slam.',
      },
    ],
    breathing: {
      fa: 'هنگام جمع کردن دست‌ها به هم بازدم، و هنگام باز کردن کنترل‌شده دم بگیرید.',
      en: 'Exhale as you bring the arms together; inhale as you open back under control.',
    },
    rangeOfMotion: {
      fa: 'باز شدن تا هم‌راستایی بازو با تنه (جایی که کشش سینه حس می‌شود بدون درد شانه) تا نزدیک شدن دستگیره‌ها در جلو.',
      en: 'From arms roughly in line with torso (gentle pec stretch without shoulder pull) to hands meeting in front.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1-2s',
      explanation: {
        fa: 'حرکت ایزوله است؛ کنترل و مکث ۱ ثانیه‌ای در انقباض مهم‌تر از وزنه سنگین است.',
        en: 'An isolation lift—slow control and a 1s squeeze outperform heavy swinging.',
      },
    },
    postureAlignment: {
      fa: 'قفسه سینه بالا، شانه‌ها عقب و پایین، زاویه آرنج در کل حرکت ثابت بماند (به پرس تبدیل نشود).',
      en: 'Chest up, shoulders down/back, elbow angle fixed throughout (do not turn it into a press).',
    },
    bodyStabilization: {
      fa: 'کمر و کتف‌ها را محکم به پشتی دستگاه فشار دهید و پاها را ثابت روی زمین نگه دارید.',
      en: 'Keep upper back firmly planted against the pad and feet grounded.',
    },
    whereToFeel: {
      fa: 'کشش و سوزش متمرکز در بخش میانی و کناری سینه.',
      en: 'Focused stretch and burn across the inner and outer chest.',
    },
    whatNotToFeel: {
      fa: 'کشیدگی شدید در جلوی مفصل شانه یا درد در داخل آرنج و جلو بازو.',
      en: 'Sharp pulling at the front shoulder joint or strain in the inner elbow/biceps tendon.',
    },
    coachTips: [
      { fa: 'تصور کنید آرنج‌ها را به هم نزدیک می‌کنید، نه کف دست‌ها.', en: 'Cue bringing your elbows together, not just your hands.' },
      { fa: 'زاویه خم آرنج را از ابتدا تا انتها ثابت نگه دارید.', en: 'Keep your elbow bend angle constant from start to finish.' },
      { fa: 'شانه‌ها را به سمت گوش بالا نبرید.', en: 'Keep shoulders down away from your ears.' },
      { fa: 'در بخش باز شدن، بیش از حد دست‌ها را عقب نبرید.', en: 'Do not over-stretch arms far behind your torso.' },
    ],
    mistakes: [
      {
        title: { fa: 'تبدیل فلای به پرس (خم و راست کردن آرنج)', en: 'Turning the Fly Into a Press' },
        whyItHappens: { fa: 'انتخاب وزنه بیش از حد سنگین.', en: 'Loading too much weight on the stack or dumbbells.' },
        whyItMatters: { fa: 'هدف ایزوله‌سازی سینه از بین می‌رود و فشار به شانه و پشت بازو منتقل می‌شود.', en: 'Removes pure pec isolation and shifts load to triceps/delts.' },
        howToFix: { fa: 'وزنه را ۲۰٪ سبک‌تر کنید و آرنج را در کل حرکت قفل در زاویه ۱۵ درجه نگه دارید.', en: 'Drop load ~20% and lock in a gentle 15° elbow bend.' },
      },
      {
        title: { fa: 'گرد شدن شانه‌ها به جلو هنگام جمع کردن دست‌ها', en: 'Rolling Shoulders Forward at Peak Contraction' },
        whyItHappens: { fa: 'جدا کردن کتف‌ها از پشتی صندلی برای هل دادن وزنه بیشتر.', en: 'Peeling upper back off the pad to force handles together.' },
        whyItMatters: { fa: 'تنش سینه را کم می‌کند و سرشانه قدامی را خسته می‌کند.', en: 'Takes tension off the pecs and overworks front delts.' },
        howToFix: { fa: 'سینه را بالا نگه دارید و پشت کتف‌ها را به پد بچسبانید.', en: 'Keep chest proud and shoulder blades pinned to the backrest.' },
      },
    ],
    safetyConsiderations: {
      fa: 'در دستگاه پک‌دک، پین محدودکننده دامنه را طوری تنظیم کنید که دستگیره‌ها بیش از حد عقب نروند و در شروع حرکت به شانه شوک وارد نشود.',
      en: 'Adjust the Pec Deck range pin so arms never start far behind your shoulders.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter required.',
    },
    easierVariations: [
      { fa: 'پک‌دک با دامنه کوتاه‌تر و وزنه سبک‌تر', en: 'Pec Deck with conservative range pin and lighter stack' },
    ],
    harderVariations: [
      { fa: 'فلای با مکث ۲ ثانیه‌ای در نقطه انقباض و برگشت ۳ ثانیه‌ای', en: 'Slow eccentric (3s) with 2s peak squeeze' },
    ],
    warmupProtocol: {
      fa: '۱ ست کوتاه ۶ تکراری با وزنه بسیار سبک برای چک کردن ارتفاع صندلی و راحتی مفصل شانه.',
      en: '1 quick 6-rep set at very light weight to verify seat height and comfortable shoulder tracking.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
  {
    id: 'incline_dumbbell_press',
    dayId: 'day1',
    order: 5,
    nameFa: 'پرس بالا دمبل',
    nameEn: 'Incline Dumbbell Press',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل و نیمکت شیب‌دار (۳۰ درجه)', en: 'Dumbbells & Incline Bench (30°)' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'moderate_compound',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'incline_db_press',
    primaryMuscles: ['upper_chest', 'chest'],
    secondaryMuscles: ['front_delts', 'triceps'],
    whatItImproves: {
      fa: 'تقویت بخش بالایی سینه (فیبرهای ترقوه‌ای) و ثبات پرس در زاویه شیب‌دار.',
      en: 'Targets the clavicular (upper) chest fibers while building incline pressing stability.',
    },
    startingPosition: {
      fa: 'شیب نیمکت را روی ۳۰ درجه (حداکثر ۳۵ درجه؛ نه ۴۵ درجه که فشار را زیاد به سرشانه می‌برد) تنظیم کنید. دمبل‌ها را با کمک ران به کنار بالاسینه بیاورید و کتف‌ها را به پشتی قفل کنید.',
      en: 'Set bench to ~30° (avoid overly steep 45°+ which over-recruits front delts). Kick dumbbells to upper chest, feet planted, shoulder blades retracted.',
    },
    stepByStep: [
      {
        fa: 'دمبل‌ها را بالای خط بالاسینه نگه دارید، آرنج‌ها حدود ۴۵ درجه متمایل به داخل.',
        en: 'Hold dumbbells over your upper chest with elbows angled ~45° from torso.',
      },
      {
        fa: 'با دم، دمبل‌ها را کنترل‌شده به سمت کنار بالاسینه پایین بیاورید و ساعدها را عمود بر زمین حفظ کنید.',
        en: 'Inhale and lower dumbbells smoothly to the sides of your upper chest while keeping forearms vertical.',
      },
      {
        fa: 'وقتی دمبل‌ها به کنار بالاسینه رسیدند، نیم ثانیه مکث کنترل‌شده کنید.',
        en: 'Pause briefly at the bottom stretch without dropping elbows behind your torso.',
      },
      {
        fa: 'با بازدم، دمبل‌ها را مستقیم به سمت سقف پرس کنید و شانه‌ها را همچنان روی پشتی نگه دارید.',
        en: 'Exhale and press straight up toward the ceiling while keeping shoulders anchored to the bench.',
      },
    ],
    breathing: {
      fa: 'دم در پایین‌رفتن، بازدم در بالاآوردن.',
      en: 'Inhale on the descent; exhale on the press.',
    },
    rangeOfMotion: {
      fa: 'از کنار بالاسینه با کشش راحت تا نزدیک صاف شدن آرنج در بالا.',
      en: 'From a comfortable deep stretch at upper-chest level to soft lockout overhead.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'پایین‌آوردن ۲ تا ۳ ثانیه‌ای، کنترل کامل و بالاآوردن منظم.',
        en: '2–3s controlled lowering, brief bottom control, 1s press.',
      },
    },
    postureAlignment: {
      fa: 'باسن و پشت به نیمکت چسبیده، سر راحت روی پشتی، سینه بالا و شانه‌ها پایین.',
      en: 'Glutes and upper back anchored on pad, head resting comfortably, chest lifted.',
    },
    bodyStabilization: {
      fa: 'پاها محکم روی زمین باشند تا هنگام پرس به پایین نیمکت سر نخورید.',
      en: 'Plant feet firmly so your hips do not slide down the inclined seat.',
    },
    whereToFeel: {
      fa: 'فشار واضح در بخش بالایی سینه (زیر استخوان ترقوه)، با همراهی ملایم سرشانه جلو و پشت بازو.',
      en: 'Distinct tension across the upper chest just below the collarbone, with moderate front delt and triceps support.',
    },
    whatNotToFeel: {
      fa: 'فشار غالب در جلوی سرشانه یا درد در مفصل شانه و گودی کمر.',
      en: 'Front delts completely taking over, sharp shoulder pain, or excessive lumbar arching.',
    },
    coachTips: [
      { fa: 'شیب نیمکت ۳۰ درجه بهترین زاویه برای بالاسینه است (نه ۴۵ تا ۶۰ درجه).', en: 'Use a 30° bench angle—steeper shifts work to shoulders.' },
      { fa: 'وزن واردشده، وزن هر یک دمبل است.', en: 'Record the weight of EACH dumbbell.' },
      { fa: 'آرنج‌ها را کمی رو به جلو و زیر مچ نگه دارید.', en: 'Keep elbows stacked directly underneath your wrists.' },
      { fa: 'از پرتاب کردن دمبل‌ها به بالا خودداری کنید.', en: 'Press smoothly without heaving your lower back off the pad.' },
    ],
    mistakes: [
      {
        title: { fa: 'شیب بیش از حد زیاد نیمکت (۴۵ تا ۶۰ درجه)', en: 'Setting Bench Angle Too Steep' },
        whyItHappens: { fa: 'عادت رایج قرار دادن نیمکت در شیب بالا با تصور درگیری بیشتر بالاسینه.', en: 'Assuming steeper equals more upper chest.' },
        whyItMatters: { fa: 'حرکت را شبیه پرس سرشانه می‌کند و سرشانه قدامی پیش از سینه خسته می‌شود.', en: 'Turns the movement into a shoulder press and fatigues front delts first.' },
        howToFix: { fa: 'نیمکت را روی اولین یا دومین دندانه (حدود ۳۰ درجه) تنظیم کنید.', en: 'Lower the bench notch to roughly 30 degrees.' },
      },
      {
        title: { fa: 'سر خوردن لگن به جلو و قوس بیش از حد کمر', en: 'Sliding Hips Forward Into Excessive Arch' },
        whyItHappens: { fa: 'تلاش برای تبدیل پرس بالاسینه به پرس تخت هنگام سنگینی وزنه.', en: 'Compensating for heavy dumbbells by turning incline into a flat angle.' },
        whyItMatters: { fa: 'فشار به کمر وارد کرده و هدف تمرینی بالاسینه را از بین می‌برد.', en: 'Stresses the lower back and defeats the incline stimulus.' },
        howToFix: { fa: 'باسن را محکم در کنج صندلی نگه دارید و وزنه را به اندازه کنترل‌پذیر کاهش دهید.', en: 'Anchor glutes into the seat crease and reduce weight slightly.' },
      },
    ],
    safetyConsiderations: {
      fa: 'این پنجمین حرکت سینه در روز ۱ شماست؛ خستگی عضلات تثبیت‌کننده شانه بالاست. وزنه را محافظه‌کارانه انتخاب کنید و با کنترل روی ران پایین بگذارید.',
      en: 'This is your 5th chest exercise of Day 1—shoulder stabilizers will already be fatigued. Stay conservative and return dumbbells to thighs safely.',
    },
    spotterGuidance: {
      fa: 'در صورت استفاده از یار کمکی، فقط کمک در بالا آوردن اولیه یا محافظت زیر مچ‌ها.',
      en: 'If spotted, request assistance at the wrists only.',
    },
    easierVariations: [
      { fa: 'پرس بالاسینه با دستگاه (پایداری بیشتر در زمان خستگی)', en: 'Incline Machine Chest Press (higher stability when fatigued)' },
    ],
    harderVariations: [
      { fa: 'پرس بالا دمبل با مکث ۱.۵ ثانیه‌ای در پایین', en: 'Paused Incline Dumbbell Press' },
    ],
    warmupProtocol: {
      fa: '۱ ست ۵ تکراری با دمبل سبک برای تنظیم زاویه ۳۰ درجه و حس کردن کشش بالاسینه.',
      en: '1 light 5-rep calibration set to check your 30° bench setup and shoulder comfort.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'machine_chest_press',
    dayId: 'day1',
    order: 6,
    nameFa: 'پرس سینه نشسته مکانیک',
    nameEn: 'Seated Machine Chest Press',
    prescribedSets: 3,
    targetReps: 9,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه پرس سینه نشسته مکانیک (اهرم‌دار)', en: 'Seated Mechanical Lever Chest Press' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'total',
    weightIncrementKg: 5,
    motionPattern: 'machine_chest_press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'front_delts'],
    whatItImproves: {
      fa: 'فشار ایمن و پایدار روی عضله سینه در انتهای تمرین سینه زمانی که عضلات تثبیت‌کننده خسته شده‌اند.',
      en: 'Safe, stable chest stimulus late in the workout when free-weight stabilizers are fatigued.',
    },
    startingPosition: {
      fa: 'ارتفاع صندلی را طوری تنظیم کنید که دستگیره‌ها دقیقاً هم‌تراز وسط تا پایین سینه باشند (نه هم‌سطح شانه). پشت و سر به پشتی تکیه داده، شانه‌ها عقب و پایین.',
      en: 'Adjust seat height so handles align with mid-to-lower chest (not shoulder height). Back and head flat on pad, shoulders retracted and down.',
    },
    stepByStep: [
      {
        fa: 'در صورت وجود پدال پا، از آن برای جلو آوردن دستگیره به نقطه شروع امن استفاده کنید.',
        en: 'Use the foot lever (if equipped) to bring handles forward into a comfortable starting stretch.',
      },
      {
        fa: 'دستگیره‌ها را با مچ صاف بگیرید و آرنج‌ها را کمی پایین‌تر از خط شانه قرار دهید.',
        en: 'Grip handles with straight wrists and elbows slightly below shoulder line.',
      },
      {
        fa: 'با بازدم، دستگیره‌ها را روان به جلو پرس کنید بدون اینکه شانه‌ها از پشتی کنده شوند.',
        en: 'Exhale and press handles smoothly forward while keeping shoulders pinned against the backrest.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه دستگیره‌ها را عقب بیاورید تا سینه کشش کنترل‌شده بگیرد و وزنه‌ها به هم نکوبند.',
        en: 'Inhale and return over 2–3 seconds to a controlled stretch without slamming the stack.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام پرس به جلو، دم هنگام بازگشت آرام.',
      en: 'Exhale while pressing forward; inhale during the controlled return.',
    },
    rangeOfMotion: {
      fa: 'از کشش ایمن در موازات سینه تا درست قبل از قفل کامل و خشک آرنج‌ها.',
      en: 'From comfortable stretch beside chest to just shy of hard elbow lockout.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'حرکت روان با دستگاه؛ از کوبیدن وزنه‌ها در انتهای مسیر جلوگیری کنید.',
        en: 'Smooth machine path—avoid slamming plates between reps.',
      },
    },
    postureAlignment: {
      fa: 'کتف‌ها چسبیده به پشتی، سینه بالا، ستون فقرات خنثی.',
      en: 'Shoulder blades anchored to backrest, chest lifted, neutral spine.',
    },
    bodyStabilization: {
      fa: 'کف پاها محکم روی زمین، سر بدون فشار به پشتی تکیه داشته باشد.',
      en: 'Feet flat and grounded; rest head lightly without jutting chin forward.',
    },
    whereToFeel: {
      fa: 'پمپ و خستگی متمرکز در عضله سینه و پشت بازو.',
      en: 'Concentrated fatigue and pump across the chest and triceps.',
    },
    whatNotToFeel: {
      fa: 'درد جلوی شانه (نشانه پایین بودن بیش از حد صندلی یا عقب رفتن بیش از حد دستگیره).',
      en: 'Front-shoulder pinching (usually means seat is too low or start position is too far back).',
    },
    coachTips: [
      { fa: 'دستگیره‌ها باید هم‌راستای وسط سینه باشند، نه شانه‌ها.', en: 'Align handles with mid-chest, never up by your collarbones.' },
      { fa: 'از پدال پا برای شروع و پایان ست کمک بگیرید.', en: 'Use the foot pedal to enter and exit safely.' },
      { fa: 'شانه‌ها را هنگام هل‌دادن به جلو از پشتی جدا نکنید.', en: 'Keep shoulders glued to the pad as you press.' },
      { fa: 'وزنه‌ها را در پایین به هم نکوبید.', en: 'Keep tension—do not let the stack crash between reps.' },
    ],
    mistakes: [
      {
        title: { fa: 'تنظیم اشتباه ارتفاع صندلی (خیلی پایین)', en: 'Seat Set Too Low' },
        whyItHappens: { fa: 'نشستن روی دستگاه بدون تنظیم پین ارتفاع صندلی.', en: 'Jumping on the machine without adjusting seat height.' },
        whyItMatters: { fa: 'دستگیره‌ها بالا می‌افتند و آرنج‌ها هم‌سطح شانه باز می‌شوند که فشار زیادی به مفصل شانه می‌آورد.', en: 'Forces high elbow flare and anterior shoulder irritation.' },
        howToFix: { fa: 'صندلی را بالا بیاورید تا دستگیره روبه‌روی خط سینه قرار بگیرد.', en: 'Raise the seat until handles align cleanly with mid-chest.' },
      },
      {
        title: { fa: 'قفل کردن شدید آرنج و جدا کردن شانه‌ها از پشتی', en: 'Pushing Shoulders Off the Pad' },
        whyItHappens: { fa: 'تلاش برای هل‌دادن چند سانتی‌متر بیشتر در انتهای تکرار.', en: 'Reaching forward at the end of every rep.' },
        whyItMatters: { fa: 'ثبات شانه را می‌شکند و فشار را از سینه می‌گیرد.', en: 'Breaks shoulder stability and offloads the pecs.' },
        howToFix: { fa: 'پشت کتف‌ها را به صندلی فشار دهید و حرکت را با انقباض سینه تمام کنید.', en: 'Keep upper back pressed into the pad and finish by squeezing your chest.' },
      },
    ],
    safetyConsiderations: {
      fa: 'چون آخرین حرکت سینه در روز ۱ (ست‌های ۱۶ تا ۱۸ سینه!) است، اگر احساس خستگی شدید مفصل شانه دارید از وزنه سبک‌تر با کنترل دقیق استفاده کنید.',
      en: 'As your 6th chest movement (sets 16–18 for chest!), prioritize smooth technique over heavy stack weight.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست؛ دستگاه مسیر ایمن دارد.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'کاهش وزنه و استفاده از دستگیره خنثی (اگر دستگاه دارد)', en: 'Lighter stack or neutral-grip handles if available' },
    ],
    harderVariations: [
      { fa: 'اجرای تک‌دست (اگر بازوهای دستگاه مستقل هستند) یا مکث ۱ ثانیه‌ای در کشش', en: 'Unilateral machine press or 1s stretched pause' },
    ],
    warmupProtocol: {
      fa: 'عضله سینه کاملاً گرم است؛ ۳ تا ۴ تکرار سبک برای تنظیم ارتفاع صندلی کافی است.',
      en: 'Chest is fully warm—just 3–4 light reps to confirm seat height.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'machine_biceps_curl',
    dayId: 'day1',
    order: 7,
    nameFa: 'جلو بازو سیم‌کش',
    nameEn: 'Standing Cable Biceps Curl',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'cable',
    equipmentLabel: { fa: 'دستگاه سیم‌کش قرقره پایین با میله صاف یا خم (EZ)', en: 'Low-Pulley Cable Machine (Straight or EZ Bar)' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'machine_biceps_curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['brachialis', 'forearms'],
    whatItImproves: {
      fa: 'تنش پیوسته و یکنواخت روی عضله دو سر بازو از ابتدای کشش تا اوج انقباض به لطف زاویه کشش سیم‌کش.',
      en: 'Delivers smooth, constant biceps tension from the bottom stretch all the way to peak top contraction.',
    },
    startingPosition: {
      fa: 'قرقره سیم‌کش را در پایین‌ترین نقطه تنظیم کنید و میله صاف یا EZ ببندید. یک قدم کوتاه عقب‌تر از دستگاه بایستید، پاها به عرض شانه، میله را با کف دست رو به بالا (عرض شانه) بگیرید و آرنج‌ها را کنار پهلو ثابت کنید.',
      en: 'Set pulley to the lowest notch with a straight or EZ bar. Stand one short step back, feet shoulder-width, grip bar underhand at shoulder width, elbows pinned at your sides.',
    },
    stepByStep: [
      {
        fa: 'شانه‌ها را عقب و پایین نگه دارید، شکم را سفت کنید و بازوها را کنار دنده‌ها قفل کنید.',
        en: 'Keep shoulders back and down, brace your core, and pin upper arms against your sides.',
      },
      {
        fa: 'با بازدم و بدون تاب دادن کمر، میله را در یک قوس نرم تا سطح شانه‌ها بالا بیاورید.',
        en: 'Exhale and curl the bar smoothly upward toward your shoulders without swinging your torso.',
      },
      {
        fa: 'در بالای حرکت ۱ ثانیه مکث کنید و جلو بازو را سفت منقبض کنید (تنش سیم‌کش در بالا برخلاف دمبل حفظ می‌شود!).',
        en: 'Pause 1 second at peak contraction—the cable keeps strong tension right at the top.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه میله را آهسته تا پایین برگردانید بدون اینکه وزنه‌ها به هم بخورند.',
        en: 'Inhale and lower smoothly over 2–3 seconds without letting the stack slam.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن میله، دم هنگام پایین آوردن آهسته.',
      en: 'Exhale while curling up; inhale while lowering under control.',
    },
    rangeOfMotion: {
      fa: 'از باز شدن کنترل‌شده آرنج در پایین تا خم شدن کامل در جلوی شانه بدون جلو آمدن شدید آرنج‌ها.',
      en: 'From controlled arm extension near thighs to full flexion with elbows stationary beside ribs.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'کنترل ۲ تا ۳ ثانیه‌ای در فاز برگشت، حداکثر سوزش و رشد را از تنش مداوم سیم‌کش می‌گیرد.',
        en: 'A slow 2–3s lowering phase capitalizes on constant cable tension.',
      },
    },
    postureAlignment: {
      fa: 'ستون فقرات صاف، سینه بالا، شانه‌ها دور از گوش و مچ دست صاف در امتداد ساعد.',
      en: 'Tall spine, chest up, shoulders relaxed down, straight neutral wrists.',
    },
    bodyStabilization: {
      fa: 'زانوها کمی نرم و باسن منقبض؛ از خم شدن به عقب برای بالا کشیدن میله خودداری کنید.',
      en: 'Soft knees and braced glutes—never lean backward to heave the bar.',
    },
    whereToFeel: {
      fa: 'انقباض مداوم و پمپ قوی در وسط و قله عضله جلو بازو.',
      en: 'Continuous tension and strong pump across the biceps belly.',
    },
    whatNotToFeel: {
      fa: 'درد گودی کمر (از تاب بدن)، درد مچ دست یا خستگی جلوی شانه.',
      en: 'Lower-back ache (from swinging), wrist strain, or front-delt takeover.',
    },
    coachTips: [
      { fa: 'آرنج‌ها را مثل لولا کنار پهلو فیکس نگه دارید.', en: 'Keep elbows pinned at your sides like hinges.' },
      { fa: 'مچ دست را به داخل خم نکنید؛ صاف نگه دارید.', en: 'Keep wrists neutral—do not flex them inward.' },
      { fa: 'در پایین نگذارید وزنه‌های دستگاه به هم بخورند تا تنش حفظ شود.', en: 'Stop just before the weight stack touches down to keep constant tension.' },
      { fa: 'اگر مچ با میله صاف ناراحت است، میله خم (EZ) به سیم‌کش ببندید.', en: 'Attach an EZ bar if a straight bar bothers your wrists.' },
    ],
    mistakes: [
      {
        title: { fa: 'تاب دادن کمر و جلو انداختن آرنج‌ها', en: 'Swinging the Back & Drifting Elbows Forward' },
        whyItHappens: { fa: 'انتخاب وزنه سنگین‌تر از توان کنترل‌شده جلو بازو.', en: 'Pinning too much weight on the stack.' },
        whyItMatters: { fa: 'فشار را از جلو بازو به کمر و سرشانه قدامی منتقل می‌کند.', en: 'Shifts load onto lower back and front delts.' },
        howToFix: { fa: 'وزنه را یک پله سبک‌تر کنید و آرنج‌ها را کنار دنده‌ها نگه دارید.', en: 'Drop one plate and keep elbows anchored by your ribs.' },
      },
      {
        title: { fa: 'رها کردن سریع میله در برگشت', en: 'Letting the Cable Yank Arms Down' },
        whyItHappens: { fa: 'عجله در تکرار و رها کردن تنش اکسنتریک.', en: 'Rushing the lowering phase.' },
        whyItMatters: { fa: 'بخش مهمی از محرک رشد عضله را از بین می‌برد و به تاندون آرنج ضربه می‌زند.', en: 'Wastes eccentric hypertrophy stimulus and jerks the elbow tendon.' },
        howToFix: { fa: 'طی ۲ تا ۳ ثانیه مقابل کشش سیم‌کش مقاومت کنید.', en: 'Resist the cable pull deliberately for 2–3 seconds.' },
      },
    ],
    safetyConsiderations: {
      fa: 'یک قدم کوچک از قرقره فاصله بگیرید تا زاویه سیم‌کش روان باشد و در پایین آرنج را ناگهانی قفل نکنید.',
      en: 'Stand slightly back from the pulley for a smooth cable line and avoid snapping elbows at the bottom.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'جلو بازو سیم‌کش با طناب (حالت چکشی راحت‌تر برای مچ)', en: 'Cable Rope Hammer Curl (wrist-friendly)' },
    ],
    harderVariations: [
      { fa: 'جلو بازو سیم‌کش تک‌دست یا مکث ۲ ثانیه‌ای در بالا', en: 'Single-Arm Cable Curl or 2s Peak Squeeze' },
    ],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۰ تکراری با حدود ۴۰٪ وزن کاری برای خون‌رسانی به تاندون آرنج و جلو بازو.',
      en: '1 light 10-rep set at ~40% working load to warm elbow tendons and biceps.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'preacher_curl',
    dayId: 'day1',
    order: 8,
    nameFa: 'جلو بازو لاری',
    nameEn: 'Preacher Curl (Scott Bench)',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'میز یا دستگاه لاری (پریچر)', en: 'Preacher Bench (EZ-Bar) / Preacher Machine' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'preacher_curl',
    primaryMuscles: ['biceps', 'brachialis'],
    secondaryMuscles: ['forearms'],
    whatItImproves: {
      fa: 'تقویت سر کوتاه جلو بازو و عضله براکیالیس در وضعیت کشش کامل روی پد شیب‌دار لاری با حذف کامل تقلب حرکتی.',
      en: 'Isolates the biceps (especially short head) and brachialis on the angled preacher pad with zero body momentum.',
    },
    startingPosition: {
      fa: 'پشت بازوها کاملاً روی پد شیب‌دار لاری قرار بگیرد، زیر بغل مماس با لبه بالایی پد، سینه چسبیده به پد و شانه‌ها افتاده به پایین.',
      en: 'Full back of upper arms resting flat on the angled preacher pad, armpits snug to the top edge, chest supported, shoulders relaxed down.',
    },
    stepByStep: [
      {
        fa: 'میله هالتر خم (EZ) یا دستگیره دستگاه لاری را با عرض شانه بگیرید و مچ‌ها را در راستای ساعد نگه دارید.',
        en: 'Grip the EZ-bar or preacher handles at shoulder width with wrists aligned straight with forearms.',
      },
      {
        fa: 'با بازدم و بدون جدا کردن آرنج‌ها از پد، وزنه را به سمت شانه‌ها خم کنید.',
        en: 'Exhale and curl smoothly toward your shoulders while keeping elbows glued to the pad.',
      },
      {
        fa: 'لحظه‌ای در نقطه بیشینه انقباض (پیش از عمود شدن کامل ساعد، جایی که تنش روی جلو بازوست) مکث کنید.',
        en: 'Hold briefly at peak contraction while tension remains on the biceps.',
      },
      {
        fa: 'با دم، بسیار آرام طی ۳ ثانیه پایین برگردید و در ۵ درجه آخر قبل از قفل کامل، کنترل حرکت را حفظ کنید.',
        en: 'Inhale and lower very slowly over 3 seconds, keeping active control near the bottom stretch.',
      },
    ],
    breathing: {
      fa: 'بازدم در بالاآوردن، دم آرام در پایین‌بردن.',
      en: 'Exhale curling up; inhale slowly on the way down.',
    },
    rangeOfMotion: {
      fa: 'بسیار مهم: پایین‌رفتن تا کشش عمیق و ایمن (بدون رها کردن ناگهانی مفصل) و بالاآوردن تا پیش از عمود شدن کامل ساعد.',
      en: 'Smooth deep stretch at the bottom (never dropping into lockout) up to strong peak flexion.',
    },
    tempo: {
      eccentric: '3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'لاری در پایین‌ترین نقطه اهرم بسیار سنگینی دارد؛ ۳ ثانیه پایین‌رفتن از تاندون جلو بازو محافظت می‌کند.',
        en: 'Preacher curls load the bottom heavily—a 3s controlled eccentric protects your biceps tendon.',
      },
    },
    postureAlignment: {
      fa: 'تنه بدون خم و راست شدن روی صندلی، شانه‌ها جلو نیفتند و گردن رها باشد.',
      en: 'Torso motionless on seat, shoulders stay back/down, relaxed neck.',
    },
    bodyStabilization: {
      fa: 'پاها محکم روی زیرپایی یا زمین؛ باسن از صندلی جدا نشود.',
      en: 'Feet braced firmly; glutes stay planted on the seat throughout.',
    },
    whereToFeel: {
      fa: 'کشش عمیق در بخش پایینی جلو بازو و انقباض پرحجم در کل بازو.',
      en: 'Deep stretch in the lower biceps transitioning into a strong full-belly contraction.',
    },
    whatNotToFeel: {
      fa: 'کشیدگی تیز یا درد سوزنی در تاندون جلوی آرنج (هشدار وزنه زیاد یا رها کردن سریع).',
      en: 'Sharp pulling in the front elbow tendon (sign of excessive weight or dropping too fast).',
    },
    coachTips: [
      { fa: 'وزنه سبک‌تر از جلو بازو ایستاده انتخاب کنید—اینجا هیچ کمکی از کمر ندارید.', en: 'Use lighter weight than standing curls—there is zero momentum here.' },
      { fa: 'در پایین‌ترین نقطه آرنج را ناگهانی رها نکنید.', en: 'Never drop suddenly into the bottom stretch.' },
      { fa: 'پشت بازوها در کل ۱۲ تکرار به پد لاری بچسبند.', en: 'Keep triceps pinned to the pad for all 12 reps.' },
      { fa: 'تعداد تکرار ۱۲ است؛ روی پمپ و کنترل دقیق تمرکز کنید.', en: 'Target is 12 reps—focus on crisp control and tempo.' },
    ],
    mistakes: [
      {
        title: { fa: 'رها کردن وزنه در بخش پایینی حرکت', en: 'Bouncing Out of the Bottom Stretch' },
        whyItHappens: { fa: 'سنگین بودن وزنه و عجله در شروع تکرار بعدی.', en: 'Too much weight and rushing the turnaround.' },
        whyItMatters: { fa: 'اصلی‌ترین علت کشیدگی تاندون دیستال جلو بازو در میز لاری.', en: 'Leading cause of distal biceps tendon strain on preacher benches.' },
        howToFix: { fa: 'در بخش پایینی سرعت را به نصف برسانید و حرکت را با انقباض آرام برگردانید.', en: 'Slow down the final third of the descent and reverse smoothly.' },
      },
      {
        title: { fa: 'بلند کردن باسن از صندلی برای رد کردن نقطه سخت', en: 'Lifting Hips Off the Seat' },
        whyItHappens: { fa: 'تلاش برای استفاده از وزن بدن جهت شروع حرکت.', en: 'Trying to use body weight to heave past the sticking point.' },
        whyItMatters: { fa: 'تقلب حرکتی ایجاد می‌کند و بار را از عضله هدف می‌دزدد.', en: 'Turns a strict isolation lift into sloppy momentum.' },
        howToFix: { fa: 'وزنه را یک پله کمتر کنید و باسن را کامل روی صندلی ثابت نگه دارید.', en: 'Drop one weight increment and keep hips seated.' },
      },
    ],
    safetyConsiderations: {
      fa: 'در میز لاری فشار پایین حرکت بالاست؛ برای محافظت از تاندون آرنج پس از جلو بازو سیم‌کش، وزنه متوسط و کنترل دقیق انتخاب کنید.',
      en: 'Preacher curls load the stretched bottom heavily; keep weight moderate and controlled after cable curls.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'جلو بازو لاری با دمبل سبک تک‌دست', en: 'Single-Arm Light Dumbbell Preacher Curl' },
    ],
    harderVariations: [
      { fa: 'جلو بازو لاری با مکث ۱ ثانیه‌ای در نیمه‌راه پایین', en: 'Preacher Curl with Controlled Stretched Pause' },
    ],
    warmupProtocol: {
      fa: 'جلو بازو از حرکت قبل گرم است؛ تنها ۴ تا ۵ تکرار سبک برای تنظیم پد و چک کردن راحتی مچ کافی است.',
      en: 'Biceps are already warm—4–5 light reps to verify pad height and wrist comfort.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'alternating_dumbbell_curl',
    dayId: 'day1',
    order: 9,
    nameFa: 'جلو بازو دمبل تناوبی',
    nameEn: 'Alternating Dumbbell Curl',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل (ایستاده یا نشسته)', en: 'Pair of Dumbbells (Standing/Seated)' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 1,
    motionPattern: 'alt_db_curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['brachialis', 'forearms'],
    whatItImproves: {
      fa: 'استفاده از هر دو عملکرد اصلی عضله دو سر بازو: خم کردن آرنج و چرخش ساعد به بیرون (سوپینیشن)، به همراه اصلاح عدم تقارن دو دست.',
      en: 'Trains both biceps functions—elbow flexion and forearm supination—while correcting side-to-side imbalances.',
    },
    startingPosition: {
      fa: 'صاف بایستید (یا روی نیمکت بنشینید)، پاها به عرض شانه، دمبل‌ها در کنار بدن با کف دست رو به داخل (حالت خنثی)، آرنج‌ها نزدیک پهلو و شکم کمی منقبض.',
      en: 'Stand tall (or sit upright), feet shoulder-width, dumbbells at sides with neutral palms facing thighs, elbows close to ribs, core lightly braced.',
    },
    stepByStep: [
      {
        fa: 'بازوی راست را در کنار تنه ثابت نگه دارید و دمبل را بالا بیاورید.',
        en: 'Pin your right upper arm beside your torso and begin curling the dumbbell up.',
      },
      {
        fa: 'در حین بالا آمدن (حدود نیمه‌راه)، مچ و ساعد را بچرخانید تا کف دست کامل رو به بالا قرار بگیرد (سوپینیشن) و انگشت کوچک کمی بالاتر بچرخد.',
        en: 'As you curl past thigh level, rotate (supinate) your forearm so your palm faces upward and pinky turns slightly higher at the top.',
      },
      {
        fa: 'در بالا ۱ ثانیه جلو بازو را منقبض کنید بدون اینکه آرنج زیاد به جلو پرتاب شود.',
        en: 'Squeeze your biceps for 1 second at the top without swinging the elbow far forward.',
      },
      {
        fa: 'دمبل راست را طی ۲ ثانیه کنترل‌شده پایین بیاورید و سپس همین کار را با دست چپ تکرار کنید (۱۰ تکرار برای هر دست).',
        en: 'Lower the right dumbbell over 2 seconds, then repeat cleanly on the left arm (10 reps per arm).',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن هر دمبل، دم هنگام پایین آوردن.',
      en: 'Exhale as you curl each dumbbell up; inhale as you lower it.',
    },
    rangeOfMotion: {
      fa: 'از باز شدن کامل کنار بدن تا انقباض کامل جلوی شانه (با آرنج ثابت در کنار پهلو).',
      en: 'From full extension beside hips up to full flexion in front of the shoulder with elbows staying near ribs.',
    },
    tempo: {
      eccentric: '2s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: '۲ ثانیه پایین‌آوردن، ۱ ثانیه مکث در چرخش کامل مچ، ۱ ثانیه بالاآوردن بدون تاب بدن.',
        en: '2s lowering, 1s supinated squeeze, 1s controlled curl with zero swing.',
      },
    },
    postureAlignment: {
      fa: 'ستون فقرات صاف، شانه‌ها عقب و پایین، بدون خم شدن به عقب یا چرخش تنه به طرفین.',
      en: 'Tall spine, shoulders back and down, zero backward leaning or torso twisting.',
    },
    bodyStabilization: {
      fa: 'زانوها کمی نرم (قفل نباشند)، شکم و باسن ملایم فعال برای جلوگیری از تاب خوردن کمر.',
      en: 'Soft knees, light abs/glutes brace to eliminate torso momentum.',
    },
    whereToFeel: {
      fa: 'انقباض تیز و مشخص در بخش میانی و قله جلو بازو، به ویژه هنگام چرخاندن مچ به بالا.',
      en: 'Distinct contraction through the biceps belly and peak, amplified by full forearm supination.',
    },
    whatNotToFeel: {
      fa: 'درد در گودی کمر (نشانه تاب دادن تنه) یا خستگی شدید جلوی شانه.',
      en: 'Lower-back ache (from swinging) or heavy front-shoulder fatigue.',
    },
    coachTips: [
      { fa: 'وزن ثبت‌شده، وزن هر یک دمبل است و هدف ۱۰ تکرار برای هر دست می‌باشد.', en: 'Log weight per dumbbell; target 10 controlled reps per arm.' },
      { fa: 'آرنج‌ها را مثل لولا کنار پهلو ثابت نگه دارید.', en: 'Treat your elbows like hinges pinned near your ribs.' },
      { fa: 'در بالا کف دست را کامل به سمت سقف بچرخانید (انگشت کوچک بالا).', en: 'Supinate fully at the top—think "pinky up".' },
      { fa: 'اگر کمر تاب می‌خورد، پشت را به دیوار تکیه دهید یا نشسته اجرا کنید.', en: 'If your torso swings, perform seated or with back against a wall.' },
    ],
    mistakes: [
      {
        title: { fa: 'تاب دادن کمر و شانه‌ها برای بالا آوردن دمبل', en: 'Swinging the Torso for Momentum' },
        whyItHappens: { fa: 'استفاده از دمبل خیلی سنگین پس از ۲ حرکت قبلی جلو بازو.', en: 'Picking dumbbells that are too heavy after two earlier biceps exercises.' },
        whyItMatters: { fa: 'فشار را به کمر منتقل می‌کند و رشد جلو بازو را نصف می‌کند.', en: 'Strains the lower back and cuts actual biceps work in half.' },
        howToFix: { fa: 'دمبل سبک‌تر بردارید و حرکت را به صورت نشسته روی نیمکت صاف اجرا کنید.', en: 'Drop weight 1–2 kg per hand and perform seated upright.' },
      },
      {
        title: { fa: 'بالا آوردن زودهنگام دست دوم قبل از تمام شدن دست اول', en: 'Rushing Both Arms Simultaneously (See-Sawing)' },
        whyItHappens: { fa: 'عجله برای اتمام ست.', en: 'Rushing the set tempo.' },
        whyItMatters: { fa: 'باعث چرخش تنه و از دست رفتن کنترل فاز منفی می‌شود.', en: 'Creates torso twist and ruins eccentric control.' },
        howToFix: { fa: 'اجازه دهید یک دست کامل پایین بیاید، سپس دست بعدی را شروع کنید.', en: 'Finish lowering one arm completely before curling the other.' },
      },
    ],
    safetyConsiderations: {
      fa: 'در صورت سابقه درد مچ یا ساعد، دمبل را خیلی محکم و عصبی فشار ندهید و مچ را در خط ساعد نگه دارید.',
      en: 'Keep wrists neutral without over-flexing inward if you have forearm or wrist sensitivity.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'جلو بازو دمبل نشسته با پشتی کاملاً عمودی', en: 'Seated Upright Alternating Dumbbell Curl' },
    ],
    harderVariations: [
      { fa: 'جلو بازو دمبل روی نیمکت شیب‌دار (Incline Curl) برای کشش بیشتر سر دراز', en: 'Incline Dumbbell Curl (greater long-head stretch)' },
    ],
    warmupProtocol: {
      fa: 'جلو بازو کاملاً گرم است؛ مستقیم با وزنه کاری کنترل‌شده شروع کنید.',
      en: 'Biceps are already warmed up; begin directly with your controlled working weight.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
  {
    id: 'wrist_curl_machine',
    dayId: 'day1',
    order: 10,
    nameFa: 'مچ دستگاه',
    nameEn: 'Wrist Curl Machine',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه مچ / سیم‌کش یا دمبل روی نیمکت', en: 'Wrist Curl Machine (or Bench Barbell/DB Fallback)' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'wrist_curl',
    primaryMuscles: ['forearms'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'تقویت عضلات خم‌کننده مچ و ساعد، بهبود قدرت گریپ (پنجه) برای حرکات پشت در روز ۲ و افزایش پایداری مچ.',
      en: 'Builds forearm flexor strength and wrist stability, directly supporting grip endurance for Day 2 pulling.',
    },
    startingPosition: {
      fa: 'ساعدها کاملاً روی پد دستگاه (یا روی ران/نیمکت در صورت نبود دستگاه) ثابت باشند به طوری که فقط مفصل مچ و کف دست از لبه پد بیرون بماند، کف دست‌ها رو به بالا.',
      en: 'Rest forearms solidly on the machine pad (or bench) with only the wrists and hands extending past the edge, palms facing up.',
    },
    stepByStep: [
      {
        fa: 'دستگیره را محکم ولی بدون سفت کردن شانه‌ها بگیرید.',
        en: 'Grip the handle firmly while keeping your shoulders relaxed.',
      },
      {
        fa: 'با دم، مچ را آرام پایین ببرید تا کشش راحت در بخش داخلی ساعد ایجاد شود (بدون درد مفصلی).',
        en: 'Inhale and let the wrists extend downward slowly into a comfortable forearm stretch.',
      },
      {
        fa: 'با بازدم، فقط از مفصل مچ، دستگیره را به سمت بالا خم کنید در حالی که ساعد کاملاً روی پد ثابت است.',
        en: 'Exhale and curl the handle upward strictly through wrist flexion while forearms stay planted.',
      },
      {
        fa: '۱ ثانیه در بالا مکث کرده و آرام به پایین برگردید.',
        en: 'Pause 1 second at peak flexion, then lower smoothly.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن مچ، دم هنگام پایین بردن.',
      en: 'Exhale curling wrists up; inhale lowering down.',
    },
    rangeOfMotion: {
      fa: 'دامنه کامل و نرم مفصل مچ بدون باز کردن بیش از حد انگشتان در صورتی که باعث کشیدگی تاندون می‌شود.',
      en: 'Full smooth wrist flexion and controlled extension without jerky finger-rolling.',
    },
    tempo: {
      eccentric: '2s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'عضلات ساعد به تکرارهای کنترل‌شده با مکث انقباضی عالی پاسخ می‌دهند.',
        en: 'Forearms respond best to smooth, controlled reps with a brief top squeeze.',
      },
    },
    postureAlignment: {
      fa: 'پشت صاف، شانه‌ها پایین، آرنج‌ها در زاویه حدود ۹۰ درجه ثابت روی پد.',
      en: 'Upright posture, shoulders relaxed, elbows steady at ~90° on the pad.',
    },
    bodyStabilization: {
      fa: 'کل ساعد روی تکیه‌گاه فیکس بماند و فقط مچ حرکت کند.',
      en: 'Forearms remain glued to the support pad; motion occurs solely at the wrist.',
    },
    whereToFeel: {
      fa: 'سوزش و پمپ مشخص در بخش داخلی (قدامی) ساعدها.',
      en: 'Clear muscular burn along the inner (anterior) forearms.',
    },
    whatNotToFeel: {
      fa: 'درد تیز استخوانی در مفصل مچ یا گزگز انگشتان (در صورت گزگز فوری متوقف شوید).',
      en: 'Sharp joint pain inside the wrist or finger tingling (stop immediately if tingling occurs).',
    },
    coachTips: [
      { fa: 'وزنه سبک و کنترل‌شده انتخاب کنید؛ مچ مفصل کوچکی است.', en: 'Stay light and strict—the wrist is a small joint.' },
      { fa: 'ساعدها هرگز از روی پد بلند نشوند.', en: 'Keep forearms flat on the pad throughout.' },
      { fa: 'حرکت را با ضربه و سرعت زیاد انجام ندهید.', en: 'Avoid jerking the handle upward.' },
      { fa: 'اگر باشگاه دستگاه مچ ندارد، همین حرکت را با هالتر یا دمبل روی نیمکت اجرا کنید.', en: 'No wrist machine? Perform seated with a light barbell or dumbbells over a bench.' },
    ],
    mistakes: [
      {
        title: { fa: 'انتخاب وزنه خیلی سنگین و بلند کردن ساعد از پد', en: 'Loading Too Heavy & Lifting Forearms' },
        whyItHappens: { fa: 'برخورد با حرکت مچ مثل حرکات بزرگ بالاتنه.', en: 'Treating wrist curls like a heavy compound lift.' },
        whyItMatters: { fa: 'ریسک التهاب تاندون مچ (تاندونیت) و تونل کارپال.', en: 'Increases wrist tendonitis and joint irritation risk.' },
        howToFix: { fa: 'وزنه را سبک کنید و روی ۱۲ تکرار روان با سوزش عضلانی تمرکز کنید.', en: 'Lighten the load and aim for 12 smooth, burn-focused reps.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر سابقه سندرم تونل کارپال یا درد مچ دارید، دامنه باز شدن مچ را کمی محدودتر کنید یا به جای آن حرکت Farmer Hold (نگه‌داشتن دمبل) انجام دهید.',
      en: 'If you have carpal tunnel or wrist pain history, shorten bottom extension or swap to neutral-wrist Farmer Carries.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'مچ دمبل تک‌دست سبک روی نیمکت', en: 'Light Single-Arm Dumbbell Wrist Curl' },
    ],
    harderVariations: [
      { fa: 'مچ با مکث ۲ ثانیه‌ای در بالا و کنترل ۳ ثانیه‌ای در پایین', en: 'Slow Tempo Wrist Curls with 2s Squeeze' },
    ],
    warmupProtocol: {
      fa: 'چرخش نرم مچ‌ها در هر دو جهت (۱۰ ثانیه) و ۵ تکرار خیلی سبک.',
      en: 'Gentle wrist circles (10s each way) and 5 ultra-light reps.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog'],
  },
  {
    id: 'captains_chair_knee_raise',
    dayId: 'day1',
    order: 11,
    nameFa: 'زیر شکم خلبانی',
    nameEn: "Captain's Chair Knee Raise",
    prescribedSets: 3,
    targetReps: 15,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه زیرشکم خلبانی (پد ساعد و پشتی)', en: "Captain's Chair / Vertical Knee Raise Stand" },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'abs',
    weightMode: 'bodyweight_only',
    weightIncrementKg: 0,
    motionPattern: 'captains_chair_knee_raise',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['hip_flexors'],
    whatItImproves: {
      fa: 'تقویت عضله راست شکمی (به ویژه با چرخش کنترل‌شده لگن به بالا) و پایداری کمربند شانه‌ای.',
      en: 'Strengthens the rectus abdominis via controlled posterior pelvic tilt while building shoulder-girdle stability.',
    },
    startingPosition: {
      fa: 'ساعدها را محکم روی پدهای کناری بگذارید، دستگیره‌ها را بگیرید، پشت را کامل به پشتی بچسبانید و شانه‌ها را به پایین فشار دهید (در شانه‌ها فرو نروید). پاها آویزان و بدون تاب.',
      en: 'Rest forearms firmly on pads, grip handles, press lower back against the backrest, and actively push shoulders down away from your ears. Legs hang still.',
    },
    stepByStep: [
      {
        fa: 'قبل از شروع، با بازدم آرام شکم را منقبض کنید و هرگونه تاب خوردن پاها را متوقف کنید.',
        en: 'Stop all leg swing first and brace your abs.',
      },
      {
        fa: 'زانوها را خم کرده و با بازدم بالا بیاورید؛ نکته طلایی اینجاست که در انتهای مسیر، لگن و استخوان دنبالچه را کمی به سمت بالا و به طرف دنده‌ها بپیچانید (Posterior Pelvic Tilt).',
        en: 'Exhale and raise knees upward—crucially, curl your pelvis/tailbone slightly upward toward your ribs at the top so your abs actually flex.',
      },
      {
        fa: 'در بالای حرکت نیم ثانیه مکث کنید و انقباض شکم را حس کنید.',
        en: 'Pause 0.5 seconds at the top feeling a tight abdominal crunch.',
      },
      {
        fa: 'با دم، پاها را طی ۲ ثانیه آرام پایین بیاورید بدون اینکه کمر گود شود یا بدن تاب بخورد.',
        en: 'Inhale and lower legs slowly over 2 seconds without arching your lower back or swinging.',
      },
    ],
    breathing: {
      fa: 'بازدم قوی هنگام بالا آوردن زانوها و جمع کردن لگن؛ دم هنگام پایین آوردن آهسته.',
      en: 'Strong exhale as knees and pelvis curl up; inhale during the controlled descent.',
    },
    rangeOfMotion: {
      fa: 'بالا آوردن زانوها بالاتر از سطح لگن همراه با چرخش جزئی لگن به بالا، و بازگشت کنترل‌شده تا آویزان شدن عمودی بدون تاب.',
      en: 'Raise knees above hip height with slight pelvic curl; lower smoothly to vertical without swinging.',
    },
    tempo: {
      eccentric: '2s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'کنترل در پایین‌آمدن از تاب خوردن جلوگیری کرده و تنش را روی شکم نگه می‌دارد.',
        en: 'A controlled 2s lowering stops momentum and keeps work in your abs.',
      },
    },
    postureAlignment: {
      fa: 'شانه‌ها پایین و فعال (فرو نروند)، کمر در بخش پایین به پد چسبیده، نگاه مستقیم به جلو.',
      en: 'Shoulders pushed down actively, back flat against pad, gaze forward.',
    },
    bodyStabilization: {
      fa: 'ساعدها را به پایین روی پد فشار دهید تا بالاتنه کاملاً بی‌حرکت بماند.',
      en: 'Press forearms firmly downward into the pads to keep your upper body motionless.',
    },
    whereToFeel: {
      fa: 'انقباض عمیق در بخش میانی و پایینی عضلات شکم.',
      en: 'Deep contraction across the lower and middle abdominals.',
    },
    whatNotToFeel: {
      fa: 'سوزش شدید فقط در جلوی ران/لگن (هیپ فلکسور) بدون حس شکم، یا درد در گودی کمر و شانه‌ها.',
      en: 'Burning exclusively in front of hips/thighs with zero ab feel, or lower-back/shoulder aching.',
    },
    coachTips: [
      { fa: 'فقط پاها را بالا نیاورید—لگن را در بالا کمی به سمت دنده‌ها بپیچانید!', en: 'Do not just lift legs—curl your pelvis slightly toward your ribs at the top!' },
      { fa: 'شانه‌ها را به پایین هل دهید و در دستگاه فرو نروید.', en: 'Push shoulders down—never sink your neck between your shoulders.' },
      { fa: 'بین هر تکرار تاب خوردن پاها را کاملاً متوقف کنید.', en: 'Kill all swing between reps.' },
      { fa: 'هنگام بالا آوردن زانوها هوای ریه را کامل بیرون بدهید.', en: 'Exhale fully as you curl up to intensify the ab contraction.' },
    ],
    mistakes: [
      {
        title: { fa: 'بالا آوردن پاها بدون چرخش لگن (کار کردن فقط با هیپ فلکسور)', en: 'Lifting Legs Without Curling the Pelvis' },
        whyItHappens: { fa: 'توقف زانوها در زاویه ۹۰ درجه با لگن ثابت.', en: 'Stopping knees at hip level while keeping the spine stiff.' },
        whyItMatters: { fa: 'بیشتر فشار روی عضلات خم‌کننده ران می‌افتد و شکم فقط کار ایستا انجام می‌دهد.', en: 'Works hip flexors primarily instead of actively training the abs.' },
        howToFix: { fa: 'در انتهای حرکت دنبالچه را کمی از پایین پشتی جدا کرده و به سمت بالا بچرخانید.', en: 'Think of curling your tailbone slightly off the bottom of the pad at the top.' },
      },
      {
        title: { fa: 'تاب دادن پاها با سرعت زیاد', en: 'Swinging Legs With Momentum' },
        whyItHappens: { fa: 'خستگی شکم در تکرارهای پایانی ۱۵ تکراری.', en: 'Abdominal fatigue in later reps of a 15-rep set.' },
        whyItMatters: { fa: 'باعث گود شدن کمر و کاهش شدید کیفیت تمرین می‌شود.', en: 'Arches the lower back and wastes the set on momentum.' },
        howToFix: { fa: 'در پایین هر تکرار نیم ثانیه مکث کنید تا تاب کامل بایستد.', en: 'Pause 0.5s at the bottom of every rep to reset momentum.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر در کمر احساس فشار داشتید، دامنه‌ی پایین‌آمدن را کمی کوتاه‌تر کنید و مطمئن شوید کمر به پشتی چسبیده است.',
      en: 'If lower back feels strained, keep knees slightly bent at the bottom and press your lower back into the pad.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'کرانچ معکوس خوابیده روی زمین (Reverse Crunch)', en: 'Lying Reverse Crunch on Floor' },
      { fa: 'بالا آوردن تک‌پا به صورت تناوبی در خلبانی', en: 'Alternating Single-Knee Raise' },
    ],
    harderVariations: [
      { fa: 'زیرشکم خلبانی با پاهای صاف (Straight-Leg Raise)', en: "Captain's Chair Straight-Leg Raise" },
      { fa: 'زیرشکم آویزان از میله بارفیکس (Hanging Leg Raise)', en: 'Hanging Knee/Leg Raise' },
    ],
    warmupProtocol: {
      fa: '۴ تا ۵ تکرار آرام چرخش لگن (Pelvic Tilt) برای حس کردن انقباض شکم پیش از شروع.',
      en: '4–5 slow controlled pelvic tilts to cue abdominal flexion before Working Set 1.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
];
