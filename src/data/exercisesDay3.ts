import { Exercise } from '../types/workout';

export const DAY3_EXERCISES: Exercise[] = [
  {
    id: 'leg_extension',
    dayId: 'day3',
    order: 1,
    nameFa: 'جلو پا ماشین',
    nameEn: 'Leg Extension',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه جلو پا نشسته', en: 'Seated Leg Extension Machine' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 5,
    motionPattern: 'leg_extension',
    primaryMuscles: ['quads'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'ایزوله‌سازی کامل عضله چهارسر ران (به ویژه عضله رکتوس فموریس) و گرم‌کردن عالی تاندون کشکک پیش از اسکوات.',
      en: 'Pure quadriceps isolation (especially the rectus femoris) while warming up the knee joint before squats.',
    },
    startingPosition: {
      fa: 'پشتی صندلی را طوری تنظیم کنید که پشت زانو دقیقاً در لبه صندلی و مفصل زانو هم‌راستای محور چرخش دستگاه (دایره قرمز/محور اهرم) باشد. پد مچ پا دقیقاً بالای مچ و روی ساق پایینی قرار بگیرد.',
      en: 'Adjust backrest so the back of your knees rests comfortably against the seat edge and knee joints align exactly with the machine pivot axis. Set lower pad just above ankles.',
    },
    stepByStep: [
      {
        fa: 'دستگیره‌های کناری صندلی را محکم بگیرید تا باسن و ران‌ها به صندلی قفل شوند.',
        en: 'Grip side handles tightly to pull your hips down and anchor them into the seat.',
      },
      {
        fa: 'با بازدم، ساق پاها را روان و کنترل‌شده بالا بیاورید تا زانوها صاف شوند (بدون پرتاب و ضربه زدن به پد).',
        en: 'Exhale and extend your knees smoothly upward until legs are straight—never kick or jerk the pad.',
      },
      {
        fa: 'در بالاترین نقطه ۱ ثانیه مکث کنید و عضله چهارسر ران را محکم منقبض کنید.',
        en: 'Pause 1 second at full extension and squeeze your quads hard.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه وزنه را کنترل‌شده پایین بیاورید تا به کشش راحت برسید بدون اینکه صفحات به هم بکوبند.',
        en: 'Inhale and lower smoothly over 2–3 seconds without slamming the weight stack.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن و صاف کردن پا؛ دم هنگام پایین آوردن آهسته.',
      en: 'Exhale while extending legs; inhale while lowering slowly.',
    },
    rangeOfMotion: {
      fa: 'از زاویه حدود ۹۰ تا ۱۰۰ درجه خم زانو تا صاف شدن کامل و کنترل‌شده زانو در بالا.',
      en: 'From ~90–100° knee bend up to smooth full knee extension at the top.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1-2s',
      explanation: {
        fa: 'اجرای روان و مکث ۱ ثانیه‌ای بالا بهترین راه حفظ سلامت زانو و ایجاد سوزش واقعی در چهارسر است.',
        en: 'Smooth lifting with a 1s top squeeze protects the patellar tendon and maximizes quad tension.',
      },
    },
    postureAlignment: {
      fa: 'پشت و باسن کاملاً چسبیده به صندلی، پنجه‌های پا رو به جلو و کمی به سمت خود کشیده (دورسی‌فلکشن ملایم).',
      en: 'Back and hips planted solidly on seat, toes pointing straight ahead and slightly pulled back.',
    },
    bodyStabilization: {
      fa: 'با کشیدن دستگیره‌های کناری به پایین، باسن را به تشک بچسبانید تا در طول ست بلند نشود.',
      en: 'Pull yourself down into the seat via the side handles so your hips never lift.',
    },
    whereToFeel: {
      fa: 'انقباض و سوزش قوی در بخش جلویی ران‌ها (چهارسر ران)، به ویژه بالای زانو.',
      en: 'Strong contraction and burn across the front of the thighs (quadriceps).',
    },
    whatNotToFeel: {
      fa: 'درد تیز یا ساییدگی پشت کاسه زانو (در صورت بروز، وزنه را کم کنید و زاویه شروع را کمی بازتر بگذارید).',
      en: 'Sharp pain behind or under the kneecap (lighten load and adjust start angle if felt).',
    },
    coachTips: [
      { fa: 'محور چرخش دستگاه را دقیقاً هم‌راستای مفصل زانو تنظیم کنید.', en: 'Line up your knee joint directly with the machine pivot axis.' },
      { fa: 'وزنه را با ضربه به بالا پرتاب نکنید—صاف و پیوسته بالا بیاورید.', en: 'Lift smoothly—never kick the pad with momentum.' },
      { fa: '۱ ثانیه در بالا مکث کرده و چهارسر را منقبض کنید.', en: 'Hold a strict 1-second squeeze at full extension.' },
      { fa: 'دستگیره‌ها را محکم بگیرید تا باسن از صندلی جدا نشود.', en: 'Pull yourself into the seat using the side handles.' },
    ],
    mistakes: [
      {
        title: { fa: 'پرتاب کردن وزنه با ضربه در شروع حرکت', en: 'Kicking the Weight Up With Momentum' },
        whyItHappens: { fa: 'انتخاب وزنه سنگین‌تر از توان کنترل زانو.', en: 'Loading too much weight on the stack.' },
        whyItMatters: { fa: 'نیروی برشی ناگهانی به تاندون کشکک و مفصل زانو وارد می‌کند.', en: 'Creates sudden shear force across the knee joint and patellar tendon.' },
        howToFix: { fa: 'وزنه را کاهش دهید و هر تکرار را با شروع آرام و مکث ۱ ثانیه‌ای بالا اجرا کنید.', en: 'Lower the pin and start each rep smoothly with a 1s top pause.' },
      },
      {
        title: { fa: 'تنظیم اشتباه پد مچ پا (خیلی بالا روی ساق یا روی انگشتان)', en: 'Misaligned Ankle Pad Placement' },
        whyItHappens: { fa: 'نشستن روی دستگاه بدون چک کردن پین پد پا.', en: 'Skipping quick machine adjustments.' },
        whyItMatters: { fa: 'اهرم حرکت را بر هم می‌زند و باعث درد ساق یا مچ پا می‌شود.', en: 'Creates awkward leverage and shin/ankle discomfort.' },
        howToFix: { fa: 'پد را درست بالای چین مچ پا تنظیم کنید.', en: 'Set the roller pad right above your ankle crease.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر سابقه آسیب رباط صلیبی (ACL) یا درد کشکک زانو دارید، از وزنه‌های متوسط و تکرارهای روان ۱۲ تکراری استفاده کنید و در صورت درد مفصلی عمق خم شدن زانو را کمتر کنید.',
      en: 'If you have anterior knee sensitivity or past ACL history, keep loads moderate, move smoothly, and limit extreme bottom flexion if uncomfortable.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'جلو پا ماشین با دامنه کنترل‌شده و وزنه سبک', en: 'Light Leg Extension with controlled range' },
    ],
    harderVariations: [
      { fa: 'جلو پا تک‌پا (Single-Leg Extension) یا مکث ۲ ثانیه‌ای در بالا', en: 'Single-Leg Extension or 2s Top Squeeze' },
    ],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۲ تکراری با ۴۰٪ وزنه کاری + ۱۰ حرکت چرخش نرم لگن و زانو.',
      en: '1 light 12-rep warm-up set at ~40% working load after 3–5 minutes light cycling/walking.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'bodyweight_squat',
    dayId: 'day3',
    order: 2,
    nameFa: 'اسکاوات نرمشی',
    nameEn: 'Bodyweight Squat',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'وزن بدن (فضای آزاد)', en: 'Bodyweight (Open Floor)' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'bodyweight_only',
    weightIncrementKg: 0,
    motionPattern: 'bodyweight_squat',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'abs', 'lower_back', 'calves'],
    whatItImproves: {
      fa: 'الگوی حرکتی بنیادی پایین‌تنه: هماهنگی مچ پا، زانو و لگن، قدرت چهارسر و باسن و آماده‌سازی تکنیکی برای اسکوات‌های وزنه‌دار آینده.',
      en: 'Foundational lower-body movement pattern: ankle/hip/knee mobility, quad and glute strength, and technical prep for loaded squats.',
    },
    startingPosition: {
      fa: 'پاها حدود عرض شانه یا کمی بازتر، پنجه‌ها ۱۵ تا ۳۰ درجه به بیرون. وزن به طور مساوی روی سه نقطه کف پا (پاشنه، زیر انگشت شست و زیر انگشت کوچک). سینه بالا و شکم منقبض.',
      en: 'Feet roughly shoulder-width or slightly wider, toes turned out 15–30°. Weight balanced evenly across your whole foot (tripod: heel, big toe, pinky toe). Chest tall, abs braced.',
    },
    stepByStep: [
      {
        fa: 'نفس عمیق بگیرید، شکم را سفت کنید و دست‌ها را برای تعادل جلو یا ضربدری روی سینه نگه دارید.',
        en: 'Inhale, brace your core, and extend arms forward for balance or fold across chest.',
      },
      {
        fa: 'هم‌زمان باسن را کمی عقب بدهید و زانوها را دقیقاً در راستای پنجه‌های پا خم کرده و پایین بنشینید.',
        en: 'Simultaneously hinge hips back slightly and bend knees—tracking knees directly over your toes.',
      },
      {
        fa: 'تا جایی پایین بروید که ران‌ها موازی زمین یا کمی پایین‌تر شوند بدون اینکه پاشنه‌ها از زمین بلند شوند یا کمر قوز کند.',
        en: 'Descend until thighs reach at least parallel (or deeper if mobile) while keeping heels flat and spine neutral.',
      },
      {
        fa: 'با فشار کل کف پا (به ویژه میانه و پاشنه) به زمین و بازدم، صاف بایستید و در بالا باسن را طبیعی منقبض کنید.',
        en: 'Drive evenly through your whole foot and exhale to stand tall, squeezing glutes gently at the top.',
      },
    ],
    breathing: {
      fa: 'دم پیش و حین پایین رفتن؛ بازدم در نیمه دوم بلند شدن.',
      en: 'Inhale before/during descent; exhale as you drive back up.',
    },
    rangeOfMotion: {
      fa: 'پایین رفتن تا موازی شدن ران با زمین (یا کمی عمیق‌تر با حفظ کمر صاف) تا ایستادن کامل.',
      en: 'Thighs parallel to floor (or deeper with neutral spine) up to full standing posture.',
    },
    tempo: {
      eccentric: '3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'چون حرکت وزن بدن است، ۳ ثانیه پایین رفتن و ۱ ثانیه مکث در پایین کیفیت عضله‌سازی و یادگیری تکنیک را فوق‌العاده بالا می‌برد.',
        en: 'For bodyweight squats, a 3s slow lowering plus 1s bottom pause turns a basic warm-up into serious leg work.',
      },
    },
    postureAlignment: {
      fa: 'ستون فقرات خنثی، نگاه به روبه‌رو، زانوها هم‌جهت با پنجه‌ها (به داخل جمع نشوند)، پاشنه‌ها کاملاً روی زمین.',
      en: 'Neutral spine, gaze forward, knees tracking over toes (never caving inward), heels glued to the floor.',
    },
    bodyStabilization: {
      fa: 'تصور کنید کف پاها مثل ریشه به زمین چسبیده و کمی زمین را به بیرون باز می‌کنید تا قوس کف پا و ثبات زانو حفظ شود.',
      en: 'Grip the floor with your feet and gently push knees outward in line with toes.',
    },
    whereToFeel: {
      fa: 'درگیری متوازن در جلوی ران‌ها (چهارسر) و عضلات باسن، با ثبات ملایم در شکم.',
      en: 'Balanced tension across your quadriceps and glutes with light core bracing.',
    },
    whatNotToFeel: {
      fa: 'درد تیز داخل زانو، بلند شدن پاشنه‌ها و فشار روی پنجه، یا گرد شدن دردناک کمر در پایین.',
      en: 'Sharp inner-knee pain, heels popping off the floor, or painful lumbar rounding at the bottom.',
    },
    coachTips: [
      { fa: 'زانوها در راستای پنجه‌های پا حرکت کنند—به داخل خم نشوند.', en: 'Track knees cleanly over toes—never let them cave inward.' },
      { fa: 'پاشنه‌ها در تمام طول حرکت روی زمین بمانند.', en: 'Keep heels flat on the ground throughout.' },
      { fa: 'سینه بالا و ستون فقرات صاف بماند.', en: 'Keep chest proud and spine neutral.' },
      { fa: 'اگر ۱۲ تکرار وزن بدن خیلی راحت شد، سرعت پایین رفتن را ۳ ثانیه کنید یا در آینده گابلت اسکوات (با دمبل) امتحان کنید.', en: 'Once 3×12 feels easy, add a 3s eccentric + 1s pause, or progress toward Goblet Squats.' },
    ],
    mistakes: [
      {
        title: { fa: 'جمع شدن زانوها به داخل (والگوس زانو)', en: 'Knees Caving Inward (Knee Valgus)' },
        whyItHappens: { fa: 'ضعف یا عدم فعال‌سازی عضلات کناری باسن هنگام بلند شدن.', en: 'Weak or unengaged glute medius while driving up.' },
        whyItMatters: { fa: 'فشار جانبی نامطلوب به رباط‌ها و منیسک زانو وارد می‌کند.', en: 'Increases unwanted stress on knee ligaments.' },
        howToFix: { fa: 'پنجه‌ها را کمی به بیرون بچرخانید و هنگام بلند شدن آگاهانه زانوها را در راستای انگشت دوم و سوم پا هل دهید.', en: 'Turn toes slightly out and actively push knees in line with your 2nd/3rd toes.' },
      },
      {
        title: { fa: 'بلند شدن پاشنه‌ها از زمین', en: 'Heels Lifting Off the Floor' },
        whyItHappens: { fa: 'محدودیت انعطاف مچ پا یا جلو انداختن بیش از حد وزن روی پنجه‌ها.', en: 'Limited ankle dorsiflexion or shifting weight onto toes.' },
        whyItMatters: { fa: 'تعادل را بر هم می‌زند و فشار اضافی به جلوی زانو می‌آورد.', en: 'Destabilizes the squat and overloads the front of the knee.' },
        howToFix: { fa: 'کمی پاها را بازتر بگذارید، باسن را کمی عقب‌تر بدهید، یا دو صفحه کوچک ۱.۲۵ کیلویی زیر پاشنه‌ها قرار دهید.', en: 'Widen stance slightly, sit hips back, or elevate heels slightly on thin plates while improving ankle mobility.' },
      },
    ],
    safetyConsiderations: {
      fa: 'یکی از ایمن‌ترین حرکات دنیا وقتی با کنترل و عمق متناسب با انعطاف فرد اجرا شود. اگر زانو درد دارید، روی یک نیمکت (Box Squat) بنشینید و بلند شوید.',
      en: 'Very safe when matched to your mobility. If knees feel sensitive, squat down gently to a bench (Box Squat) to control depth.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'اسکوات روی نیمکت (Box Squat) برای کنترل دقیق عمق', en: 'Bodyweight Box Squat (tap a bench)' },
      { fa: 'اسکوات با گرفتن دستگیره TRX یا میله دستگاه برای تعادل', en: 'Assisted Squat holding a rack/TRX' },
    ],
    harderVariations: [
      { fa: 'اسکوات وزن بدن با تمپوی ۳-۱-۱ (۳ ثانیه پایین، ۱ ثانیه مکث)', en: 'Tempo Bodyweight Squat (3s down, 1s pause)' },
      { fa: 'اسکوات گابلت با یک دمبل جلوی سینه (Goblet Squat)', en: 'Dumbbell Goblet Squat' },
    ],
    warmupProtocol: {
      fa: 'چهارسر از حرکت قبل گرم است؛ ۵ تکرار نرم با تمرکز بر باز شدن لگن و مچ پا انجام دهید.',
      en: 'Quads are warm from Leg Extensions; perform 5 slow mobility squats checking heel contact.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
  {
    id: 'lying_leg_curl',
    dayId: 'day3',
    order: 3,
    nameFa: 'پشت پا خوابیده',
    nameEn: 'Lying Leg Curl',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه پشت پا خوابیده', en: 'Lying (Prone) Leg Curl Machine' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 5,
    motionPattern: 'lying_leg_curl',
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['calves', 'glutes'],
    whatItImproves: {
      fa: 'تقویت و ایزوله‌سازی عضلات پشت ران (همسترینگ) برای تعادل با چهارسر و محافظت از مفصل زانو.',
      en: 'Isolates the hamstrings to balance quad strength and support knee joint resilience.',
    },
    startingPosition: {
      fa: 'به شکم روی تشک دستگاه دراز بکشید طوری که زانوها دقیقاً در لبه پایینی پد و هم‌راستای محور چرخش دستگاه باشند. غلطک پایینی روی تاندون آشیل (پشت مچ پا، نه روی ساق بالا) قرار گیرد.',
      en: 'Lie face down with knees just off the pad edge aligned with the machine pivot axis. Place the roller pad cleanly across the back of your ankles/lower calves.',
    },
    stepByStep: [
      {
        fa: 'دستگیره‌ها را محکم بگیرید و لگن (باسن) را آگاهانه به تشک فشار دهید.',
        en: 'Grip handles firmly and press your hips flat down into the bench.',
      },
      {
        fa: 'با بازدم، غلطک را با انقباض پشت ران به سمت باسن بالا بیاورید بدون اینکه باسن از تشک بلند شود!',
        en: 'Exhale and curl the pad smoothly toward your glutes while keeping your hips glued to the bench!',
      },
      {
        fa: 'در بالاترین نقطه ۱ ثانیه مکث کرده و همسترینگ را محکم منقبض کنید.',
        en: 'Hold a 1-second contraction at the top.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه پاها را آرام پایین بیاورید تا نزدیک صاف شدن زانو (بدون قفل ناگهانی و کوبیدن وزنه).',
        en: 'Inhale and lower smoothly over 2–3 seconds to near full extension without letting plates slam.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن پاها؛ دم هنگام بازگشت آهسته.',
      en: 'Exhale curling up; inhale lowering slowly.',
    },
    rangeOfMotion: {
      fa: 'از باز شدن کنترل‌شده زانوها تا بیشترین خم شدن بدون جدا شدن لگن از تشک.',
      en: 'From controlled full extension to maximum knee flexion while hips remain pressed down.',
    },
    tempo: {
      eccentric: '3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'همسترینگ به فاز منفی آهسته (۳ ثانیه پایین‌آوردن) فوق‌العاده پاسخ می‌دهد و از گرفتگی ساق جلوگیری می‌کند.',
        en: 'Hamstrings respond strongly to a slow 3s eccentric, which also reduces calf cramping.',
      },
    },
    postureAlignment: {
      fa: 'لگن کاملاً چسبیده به تشک، سر خنثی و راحت (گردن را بیش از حد بالا نگیرید)، ستون فقرات بدون قوس شدید.',
      en: 'Hips pressed flat against pad, relaxed neutral neck, no excessive lumbar arching.',
    },
    bodyStabilization: {
      fa: 'باسن و شکم را کمی منقبض نگه دارید تا هنگام خم کردن زانو کمر قوس برندارد.',
      en: 'Lightly brace abs and glutes so your lower back does not arch during curls.',
    },
    whereToFeel: {
      fa: 'انقباض شدید و سوزش متمرکز در کل پشت ران‌ها (همسترینگ).',
      en: 'Strong contraction and burn throughout the back of your thighs (hamstrings).',
    },
    whatNotToFeel: {
      fa: 'درد در گودی کمر (نشانه بلند شدن باسن) یا گرفتگی شدید ساق پا.',
      en: 'Lower-back pinching (hips lifting) or overwhelming calf cramping.',
    },
    coachTips: [
      { fa: 'قانون طلایی: باسن و لگن را مثل چسب به تشک فشار دهید!', en: 'Golden rule: glue your hips down into the pad on every rep!' },
      { fa: 'اگر ساق پایتان گرفت، پنجه پا را به سمت ساق بکشید (دورسی‌فلکشن) یا ریلکس نگه دارید.', en: 'If calves cramp, relax your ankles or gently point toes slightly depending on comfort.' },
      { fa: 'از پرتاب کردن وزنه در شروع حرکت پرهیز کنید.', en: 'Avoid jerking the weight off the stack.' },
      { fa: 'در مسیر پایین آمدن ۳ ثانیه کنترل داشته باشید.', en: 'Control the lowering phase for a full 3 seconds.' },
    ],
    mistakes: [
      {
        title: { fa: 'بلند شدن باسن از تشک و قوس شدن کمر', en: 'Hips Lifting Off the Bench' },
        whyItHappens: { fa: 'انتخاب وزنه خیلی سنگین که باعث کوتاه شدن همسترینگ و کشیدن لگن به بالا می‌شود.', en: 'Weight too heavy causing pelvic tilt to cheat the curl.' },
        whyItMatters: { fa: 'تنش را از همسترینگ کم می‌کند و فشار زیادی به گودی کمر وارد می‌کند.', en: 'Reduces hamstring leverage and compresses the lower back.' },
        howToFix: { fa: 'وزنه را کم کنید و در تمام طول ۱۰ تکرار، استخوان لگن را محکم به تشک بچسبانید.', en: 'Lighten the stack and actively push your hips into the bench.' },
      },
    ],
    safetyConsiderations: {
      fa: 'همسترینگ‌ها اگر سرد باشند مستعد کشیدگی هستند؛ حتماً قبل از ست اصلی یک ست گرم‌کردن سبک اجرا کنید.',
      en: 'Always do 1 light warm-up set—cold hamstrings can cramp or strain under sudden heavy curls.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'پشت پا نشسته دستگاه (Seated Leg Curl) — عالی برای کشش بیشتر همسترینگ', en: 'Seated Leg Curl Machine' },
    ],
    harderVariations: [
      { fa: 'پشت پا خوابیده تک‌پا یا با تمپوی ۳-۱-۱', en: 'Single-Leg Lying Curl or 3s Eccentric Tempo' },
    ],
    warmupProtocol: {
      fa: '۱ ست ۱۰ تکراری با ۴۰٪ وزنه کاری برای گرم‌کردن همسترینگ و چک کردن محل غلطک روی مچ پا.',
      en: '1 light 10-rep warm-up set at ~40% load to warm hamstrings and verify pad position.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'seated_calf_raise',
    dayId: 'day3',
    order: 4,
    nameFa: 'ساق نشسته',
    nameEn: 'Seated Calf Raise',
    prescribedSets: 3,
    targetReps: 12,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه ساق نشسته (پد روی ران)', en: 'Seated Calf Raise Machine' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 5,
    motionPattern: 'seated_calf_raise',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    whatItImproves: {
      fa: 'تقویت تخصصی عضله نعلی ساق پا (Soleus) که هنگام خم بودن زانو بیشترین نقش را دارد، به همراه پایداری مچ پا.',
      en: 'Specifically targets the soleus calf muscle (active with bent knees) and strengthens ankle stability.',
    },
    startingPosition: {
      fa: 'بنشینید و سینه پنجه‌های پا را روی لبه سکوی زیرپایی بگذارید به طوری که پاشنه‌ها آزاد باشند. پد بالایی را محکم روی بخش پایینی ران (دقیقاً بالای زانو، نه روی کاسه زانو) قفل کنید. اهرم ایمنی را آزاد کنید.',
      en: 'Place the balls of your feet solidly on the footplate with heels free. Lock the thigh pad snugly just above your knees (never on the kneecap) and release the safety lever.',
    },
    stepByStep: [
      {
        fa: 'با دم، پاشنه‌ها را بسیار آرام تا پایین‌ترین نقطه راحت پایین ببرید تا کشش عمیقی در ساق و تاندون آشیل حس کنید.',
        en: 'Inhale and lower heels slowly all the way down into a deep, controlled calf stretch.',
      },
      {
        fa: 'نکته کلیدی: در پایین‌ترین نقطه ۱ تا ۲ ثانیه کامل مکث کنید! (این کار خاصیت فنری تاندون آشیل را خنثی کرده و خود عضله ساق را مجبور به رشد می‌کند.)',
        en: 'Key coaching cue: pause 1–2 full seconds in the bottom stretch! This removes Achilles bounce and forces the calf muscle to work.',
      },
      {
        fa: 'با بازدم، روی سینه پنجه (به ویژه پشت انگشت شست) به بالاترین نقطه بالا بیایید و ۱ ثانیه ساق را منقبض کنید.',
        en: 'Exhale and press up smoothly through the balls of your feet (especially big-toe side), pausing 1s at peak contraction.',
      },
      {
        fa: 'دوباره آرام طی ۲ تا ۳ ثانیه به پایین برگردید. در پایان ست اهرم ایمنی را دوباره قفل کنید.',
        en: 'Lower over 2–3 seconds and repeat. Re-engage the safety latch before standing up.',
      },
    ],
    breathing: {
      fa: 'دم هنگام پایین بردن پاشنه؛ بازدم هنگام بالا آوردن.',
      en: 'Inhale lowering heels; exhale pressing up.',
    },
    rangeOfMotion: {
      fa: 'بیشترین کشش کنترل‌شده در پایین تا حداکثر ارتفاع انقباض در بالا (دامنه کامل مچ پا).',
      en: 'Full ankle dorsiflexion stretch at the bottom to full plantarflexion squeeze at the top.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1-2s bottom + 1s top',
      concentric: '1s',
      explanation: {
        fa: 'مکث در پایین ساق، بزرگ‌ترین تفاوت بین تمرین مؤثر ساق و صرفاً بالا و پایین پریدن روی تاندون آشیل است.',
        en: 'Pausing at the bottom is the difference between real calf growth and useless Achilles bouncing.',
      },
    },
    postureAlignment: {
      fa: 'کمر صاف، زانوها هم‌راستای پنجه‌ها (مچ پا به بیرون کج نشود).',
      en: 'Upright torso, knees aligned over toes without rolling ankles outward.',
    },
    bodyStabilization: {
      fa: 'دست‌ها روی دستگیره‌های پد برای پایداری و حفظ تماس پد با ران.',
      en: 'Hold the pad handles lightly to keep everything aligned.',
    },
    whereToFeel: {
      fa: 'کشش عمیق و سوزش مشخص در کل بخش پایینی و میانی ساق پا.',
      en: 'Deep stretch and intense burn across the lower and mid calf (soleus).',
    },
    whatNotToFeel: {
      fa: 'درد تیز روی تاندون آشیل یا فشار روی کف پا/انگشتان به دلیل قرار دادن اشتباه پا.',
      en: 'Sharp Achilles pain or toe cramping from placing feet too far back on the edge.',
    },
    coachTips: [
      { fa: 'هرگز مثل فنر بالا و پایین نپرید—در پایین ۱ تا ۲ ثانیه مکث کنید!', en: 'Never bounce—pause 1–2 full seconds in the bottom stretch!' },
      { fa: 'فشار را از طریق ریشه انگشت شست و دوم پا اعمال کنید تا مچ به بیرون نچرخد.', en: 'Drive evenly through the big-toe ball so ankles do not roll outward.' },
      { fa: 'دامنه کامل با وزنه متوسط بسیار مؤثرتر از نیمه‌تکرار با وزنه سنگین است.', en: 'Full range with moderate load beats heavy half-reps every time.' },
      { fa: 'پس از اتمام ست، حتماً قفل ایمنی دستگاه را ببندید.', en: 'Always engage the safety stopper before exiting.' },
    ],
    mistakes: [
      {
        title: { fa: 'بالا و پایین پریدن سریع (استفاده از کشسانی تاندون آشیل)', en: 'Bouncing Quickly Through Reps' },
        whyItHappens: { fa: 'وزنه سنگین و عادت رایج اجرای سریع ساق.', en: 'Heavy loading and rushing calf sets.' },
        whyItMatters: { fa: 'تاندون آشیل مانند فنر کار را انجام می‌دهد و عضله ساق تقریباً تحریکی نمی‌گیرد.', en: 'The Achilles tendon acts like a spring and steals nearly all muscle stimulus.' },
        howToFix: { fa: 'وزنه را سبک‌تر کنید و در پایین هر ۱۲ تکرار ۲ ثانیه مکث کامل داشته باشید.', en: 'Lighten the weight and hold a full 2-second dead-stop stretch at the bottom.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اطمینان حاصل کنید کفش روی لبه فلزی سُر نمی‌خورد؛ سینه پنجه پا (نه فقط نوک انگشتان) را محکم روی سکو بگذارید.',
      en: 'Place the full ball of your foot securely on the plate so your shoes never slip off.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'ساق نشسته با دمبل روی زانوها روی نیمکت', en: 'Seated Dumbbell Calf Raise (dumbbells on thighs)' },
    ],
    harderVariations: [
      { fa: 'ساق نشسته با مکث ۲ ثانیه‌ای در پایین و ۲ ثانیه‌ای در بالا', en: '2s Bottom Pause + 2s Top Squeeze Calf Raise' },
    ],
    warmupProtocol: {
      fa: '۱۰ تکرار بدون وزنه (فقط وزن اهرم دستگاه) با مکث در کشش پایین برای آماده کردن تاندون آشیل.',
      en: '10 unloaded reps pausing in the bottom stretch to warm the Achilles and ankle.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'db_shoulder_press',
    dayId: 'day3',
    order: 5,
    nameFa: 'پرس سر شونه دمبل',
    nameEn: 'Dumbbell Shoulder Press',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل و نیمکت با پشتی (حدود ۸۰ درجه)', en: 'Pair of Dumbbells & Upright Bench (~80°)' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'heavy_compound',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'db_shoulder_press',
    primaryMuscles: ['front_delts', 'side_delts'],
    secondaryMuscles: ['triceps', 'traps', 'upper_chest'],
    whatItImproves: {
      fa: 'حرکت اصلی قدرت و حجم برای سرشانه‌ها (دلتوئید قدامی و میانی) و توانایی پرس بالای سر با مسیر طبیعی شانه.',
      en: 'Primary compound strength and hypertrophy lift for front and side delts with shoulder-friendly dumbbell freedom.',
    },
    startingPosition: {
      fa: 'پشتی نیمکت را یک دندانه عقب‌تر از ۹۰ درجه (حدود ۷۵ تا ۸۰ درجه—خیلی راحت‌تر برای شانه و کمر!) تنظیم کنید. دمبل‌ها را با کمک زانوها به کنار گوش‌ها/شانه‌ها بیاورید، کف دست‌ها رو به جلو، آرنج‌ها حدود ۳۰ درجه جلوتر از خط بدن (صفحه کتف، نه کاملاً به پهلو).',
      en: 'Set bench one notch back from vertical (~75–80° for healthier shoulder tracking). Bring dumbbells to ear/shoulder level, palms forward, elbows angled ~30° slightly forward in the scapular plane (not flared straight out).',
    },
    stepByStep: [
      {
        fa: 'کف پاها را محکم روی زمین قفل کنید، شکم را سفت نگه دارید تا کمر قوس شدید نگیرد، و ساعدها را عمود بر زمین تنظیم کنید.',
        en: 'Plant feet solidly, brace abs to prevent excessive lower-back arch, and stack forearms vertically under the dumbbells.',
      },
      {
        fa: 'با بازدم، دمبل‌ها را روان و کنترل‌شده به سمت بالا پرس کنید تا نزدیک هم شوند (بدون کوبیدن به هم در بالا).',
        en: 'Exhale and press dumbbells smoothly overhead along a natural slight inward path—stop just shy of clanking them together.',
      },
      {
        fa: 'در بالا شانه‌ها را به گوش نچسبانید و آرنج را لحظه‌ای کنترل‌شده نزدیک صاف نگه دارید.',
        en: 'Control the top without shrugging excessively or slamming joints into hard lockout.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه دمبل‌ها را آرام تا هم‌تراز گوش/چانه (یا کمی پایین‌تر در صورت راحتی شانه) پایین بیاورید.',
        en: 'Inhale and lower smoothly over 2–3 seconds to ear/chin height (comfortable shoulder depth).',
      },
    ],
    breathing: {
      fa: 'دم هنگام پایین‌آوردن؛ بازدم هنگام پرس به بالا.',
      en: 'Inhale on the descent; exhale through the press.',
    },
    rangeOfMotion: {
      fa: 'از هم‌سطح گوش/کنار شانه (ساعد عمود) تا نزدیک قفل آرنج بالای سر.',
      en: 'From ear/shoulder level (vertical forearms) to smooth near-lockout overhead.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'پایین‌آوردن کنترل‌شده کلید سلامت مفصل شانه و جلوگیری از جهش در پایین است.',
        en: 'A controlled 2–3s descent protects the shoulder joint and prevents bottom bounce.',
      },
    },
    postureAlignment: {
      fa: 'کمر و پشت چسبیده به پشتی، سر راحت به پشتی تکیه داده، مچ‌ها صاف روی ساعد، آرنج‌ها در صفحه کتف (کمی جلوتر از خط شانه).',
      en: 'Upper back anchored on pad, wrists stacked straight over forearms, elbows angled ~30° forward in the scapular plane.',
    },
    bodyStabilization: {
      fa: 'شکم را منقبض کنید و پاها را محکم به زمین فشار دهید تا در تکرارهای پایانی کمر از پشتی جدا نشود.',
      en: 'Brace abs and drive feet into the floor so your lower back does not arch off the backrest.',
    },
    whereToFeel: {
      fa: 'کار پرقدرت در جلوی و کنار سرشانه (دلتوئید قدامی و میانی) همراه با کمک پشت بازو.',
      en: 'Strong activation across the front and side deltoids with triceps assistance.',
    },
    whatNotToFeel: {
      fa: 'درد تیز داخل مفصل شانه، فشار در گودی کمر یا درد گردن.',
      en: 'Sharp shoulder joint pinching, lower-back compression, or neck cramping.',
    },
    coachTips: [
      { fa: 'وزن ثبت‌شده، وزن هر یک دمبل است (نه مجموع دو دمبل).', en: 'Log the weight of EACH dumbbell individually.' },
      { fa: 'آرنج‌ها را ۳۰ درجه به جلو (صفحه کتف) نگه دارید—خیلی به طرفین باز نکنید.', en: 'Keep elbows angled ~30° forward (scapular plane) for joint safety.' },
      { fa: 'پشتی نیمکت روی ۸۰ درجه بهتر از ۹۰ درجه کاملاً عمود است.', en: 'An 80° bench angle feels far better on shoulders than strict 90°.' },
      { fa: 'در پایان ست، دمبل‌ها را با کنترل روی شانه و سپس ران پایین بیاورید.', en: 'Lower dumbbells safely to shoulders then thighs at the end of the set.' },
    ],
    mistakes: [
      {
        title: { fa: 'قوس بیش از حد کمر و تبدیل حرکت به پرس بالاسینه', en: 'Excessive Lower-Back Arching' },
        whyItHappens: { fa: 'انتخاب دمبل خیلی سنگین یا ضعف انعطاف شانه بالای سر.', en: 'Too much weight or tight lats/thoracic spine.' },
        whyItMatters: { fa: 'فشار سنگینی به مهره‌های کمری وارد کرده و حرکت را از شانه منحرف می‌کند.', en: 'Compresses lumbar vertebrae and turns it into an incline chest press.' },
        howToFix: { fa: 'دنده‌ها را پایین بکشید، شکم را سفت کنید و دمبل سبک‌تر با کنترل بردارید.', en: 'Tuck ribs down, brace abs hard, and drop weight 1–2 kg per hand.' },
      },
      {
        title: { fa: 'باز کردن کامل آرنج‌ها در یک خط با گوش (زاویه ۱۸۰ درجه)', en: 'Flaring Elbows Straight Out to the Sides' },
        whyItHappens: { fa: 'تقلید فرم‌های قدیمی پرس شانه.', en: 'Following outdated straight-side pressing cues.' },
        whyItMatters: { fa: 'باعث سایش و گیرافتادگی تاندون شانه می‌شود.', en: 'Increases shoulder impingement risk.' },
        howToFix: { fa: 'آرنج‌ها را کمی (حدود ۳۰ درجه) جلوتر از خط بدن نگه دارید.', en: 'Bring elbows ~30° forward into the natural scapular plane.' },
      },
    ],
    safetyConsiderations: {
      fa: 'نکته مهم برای برنامه شما: روز ۱ شما ۱۸ ست پرس سینه داشتید که سرشانه قدامی را زیاد درگیر می‌کند. حتماً حداقل ۴۸ ساعت بین روز ۱ و روز ۳ فاصله بگذارید و قبل از پرس شانه، شانه را با کش یا دمبل خیلی سبک گرم کنید.',
      en: 'Plan note: Day 1 had heavy pressing volume that stresses front delts. Allow at least 48h between Day 1 and Day 3, and warm up shoulders thoroughly first.',
    },
    spotterGuidance: {
      fa: 'در وزنه‌های سنگین، یار کمکی می‌تواند از زیر مچ‌ها (نه آرنج‌ها) برای بالا آوردن تکرار اول کمک کند.',
      en: 'For heavier sets, a spotter can assist at the wrists—never push on the elbows.',
    },
    easierVariations: [
      { fa: 'پرس سرشانه دمبل با کف دست خنثی (رو به هم) — بسیار ملایم برای شانه', en: 'Neutral-Grip Dumbbell Shoulder Press (most shoulder-friendly)' },
      { fa: 'پرس سرشانه دستگاه نشسته', en: 'Seated Shoulder Press Machine' },
    ],
    harderVariations: [
      { fa: 'پرس سرشانه ایستاده با دمبل (درگیری بیشتر شکم) یا مکث در پایین', en: 'Standing Dumbbell Overhead Press or Paused Press' },
    ],
    warmupProtocol: {
      fa: '۱۰ چرخش نرم شانه + ۱۰ حرکت بند پول‌آپارت/چرخش خارجی سبک + ۱ ست گرم‌کردن ۸ تکراری با ۵۰٪ وزن دمبل کاری.',
      en: '10 arm circles + 10 light external rotations + 1 warm-up set of 8 reps at ~50% working dumbbell weight.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'db_lateral_raise',
    dayId: 'day3',
    order: 6,
    nameFa: 'نشر جانب دمبل',
    nameEn: 'Dumbbell Lateral Raise',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل سبک', en: 'Pair of Light Dumbbells' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 1,
    motionPattern: 'db_lateral_raise',
    primaryMuscles: ['side_delts'],
    secondaryMuscles: ['traps', 'front_delts'],
    whatItImproves: {
      fa: 'پهنای سرشانه و ساخت بخش میانی (جانبی) عضله دلتوئید که بیشترین نقش را در فرم ورزشی شانه‌ها دارد.',
      en: 'Isolates the lateral (side) deltoid—the key muscle for shoulder width and balanced shoulder aesthetics.',
    },
    startingPosition: {
      fa: 'صاف بایستید (یا روی لبه نیمکت بنشینید)، پاها عرض لگن، دمبل‌ها در کنار ران، آرنج‌ها با خم جزئی و ثابت (۱۰ تا ۱۵ درجه)، شانه‌ها رها و پایین، سینه کمی بالا.',
      en: 'Stand tall (or sit upright), feet hip-width, dumbbells at sides, soft fixed elbow bend (~10–15°), shoulders relaxed down away from ears.',
    },
    stepByStep: [
      {
        fa: 'تنه را ثابت نگه دارید (از زانو و کمر تاب ندهید) و دست‌ها را کمی رو به جلو (حدود ۱۵ تا ۲۰ درجه جلوتر از خط پهلو—صفحه کتف) هدایت کنید.',
        en: 'Keep torso still and raise arms slightly forward of your exact sides (~15–20° in the scapular plane).',
      },
      {
        fa: 'با بازدم، تصور کنید دمبل‌ها را «به سمت دیوارهای چپ و راست دور می‌کنید» نه صرفاً به سمت سقف بالا می‌برید—آرنج‌ها و مچ در یک سطح تا هم‌ارتفاع شانه بالا بیایند.',
        en: 'Exhale and sweep dumbbells OUT toward the side walls (not straight up with traps) until arms reach shoulder height.',
      },
      {
        fa: 'در سطح شانه نیم ثانیه مکث کنترل‌شده کنید (از چرخاندن شست به پایین مثل خالی کردن پارچ خودداری کنید؛ کف دست موازی زمین یا شست کمی بالاتر ایمن‌تر است).',
        en: 'Pause 0.5 seconds at shoulder height with palms flat or thumbs slightly up (avoid the outdated "pour the pitcher" thumb-down tilt).',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه دمبل‌ها را بسیار آرام پایین بیاورید بدون اینکه به ران‌ها بکوبند.',
        en: 'Inhale and lower slowly over 2–3 seconds without slamming dumbbells into your thighs.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن دست‌ها؛ دم هنگام پایین آوردن آهسته.',
      en: 'Exhale raising arms; inhale during the slow lowering phase.',
    },
    rangeOfMotion: {
      fa: 'از فاصله کمی کنار ران (جایی که تنش حفظ می‌شود) تا هم‌تراز خط شانه (بالاتر بردن باعث درگیری کول می‌شود).',
      en: 'From just beside hips up to shoulder height (going higher recruits upper traps).',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'نشر جانب با دمبل سبک و پایین‌آوردن آهسته ۳ ثانیه‌ای، چندین برابر مؤثرتر از دمبل سنگین با تاب بدن است.',
        en: 'Light dumbbells with a strict 2–3s descent build side delts far better than heavy swinging.',
      },
    },
    postureAlignment: {
      fa: 'گردن آزاد و بدون انقباض، شانه‌ها پایین، ستون فقرات صاف بدون تاب خوردن به جلو و عقب.',
      en: 'Relaxed neck, depressed shoulders, completely steady upright torso.',
    },
    bodyStabilization: {
      fa: 'شکم و باسن ملایم فعال؛ اگر تمایل به تاب دادن دارید، حرکت را نشسته اجرا کنید.',
      en: 'Light core brace; perform seated if you notice any body swing.',
    },
    whereToFeel: {
      fa: 'سوزش متمرکز و شفاف در بخش بیرونی (کناری) سرشانه.',
      en: 'Focused burn right on the outer cap of your shoulder (lateral delt).',
    },
    whatNotToFeel: {
      fa: 'گرفتگی شدید در بالای گردن و کول (نشانه وزنه زیاد یا بالا کشیدن شانه) یا درد تیز داخل مفصل شانه.',
      en: 'Upper-trap/neck cramping (weight too heavy or shrugging) or sharp impingement inside the shoulder.',
    },
    coachTips: [
      { fa: 'وزنه ثبت‌شده وزن هر یک دمبل است—در این حرکت از دمبل سبک نترسید!', en: 'Log weight per dumbbell—stay humble with weight here!' },
      { fa: 'دمبل را به سمت «دیوارهای کناری» دور کنید، نه به سمت گوش بالا بکشید.', en: 'Reach OUT toward the side walls rather than lifting UP with your traps.' },
      { fa: 'دست‌ها حدود ۲۰ درجه جلوتر از پهلو بالا بیایند (ایمن‌ترین مسیر برای شانه).', en: 'Raise arms ~20° forward of straight sides (scapular plane).' },
      { fa: 'شست دست را به پایین نچرخانید؛ کف دست موازی زمین یا کمی رو به جلو باشد.', en: 'Avoid turning thumbs down—keep palms level or thumbs slightly up.' },
    ],
    mistakes: [
      {
        title: { fa: 'انتخاب دمبل سنگین و تاب دادن کمر و زانوها', en: 'Using Heavy Dumbbells & Swinging Body' },
        whyItHappens: { fa: 'تصور اشتباه اینکه دمبل ۲ تا ۶ کیلویی سبک است.', en: 'Underestimating the long lever arm of lateral raises.' },
        whyItMatters: { fa: 'اهرم نشر جانب بسیار بلند است؛ وزنه زیاد کار را به کول و شتاب کمر می‌دهد.', en: 'Long leverage means heavy loads shift work straight to upper traps and momentum.' },
        howToFix: { fa: 'دمبل را نصف کنید، بنشینید و ۱۰ تکرار با پایین‌آوردن ۲ تا ۳ ثانیه‌ای بزنید.', en: 'Cut weight down, sit upright, and do 10 strict reps with 2–3s lowering.' },
      },
      {
        title: { fa: 'چرخاندن شست به پایین (قانون قدیمی خالی کردن پارچ)', en: 'Internal Rotation ("Pouring the Pitcher" Thumb-Down)' },
        whyItHappens: { fa: 'توصیه قدیمی بدنسازی.', en: 'Outdated bodybuilding advice.' },
        whyItMatters: { fa: 'در حالت بازوی بالا، چرخش داخلی فضای تاندون سوپرااسپیناتوس را تنگ کرده و ایجاد درد شانه می‌کند.', en: 'Internally rotating an elevated arm narrows the subacromial space and risks impingement.' },
        howToFix: { fa: 'کف دست را موازی زمین یا انگشت شست را کمی رو به بالا نگه دارید.', en: 'Keep hands flat or pinky slightly lower than thumb.' },
      },
    ],
    safetyConsiderations: {
      fa: 'همیشه در صفحه کتف (۲۰ درجه جلوتر از خط پهلو) و تا حداکثر ارتفاع شانه اجرا کنید تا مفصل شانه کاملاً سالم بماند.',
      en: 'Always lift in the scapular plane (~20° forward) and stop at shoulder height for optimal joint longevity.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'نشر جانب نشسته با دمبل سبک‌تر', en: 'Seated Light Dumbbell Lateral Raise' },
      { fa: 'نشر جانب سیم‌کش تک‌دست (تنش یکنواخت‌تر در پایین)', en: 'Single-Arm Cable Lateral Raise' },
    ],
    harderVariations: [
      { fa: 'نشر جانب با مکث ۱ ثانیه‌ای در بالا و پایین‌آوردن ۳ ثانیه‌ای', en: 'Paused Slow-Eccentric Lateral Raise' },
    ],
    warmupProtocol: {
      fa: 'شانه‌ها از پرس سرشانه گرم هستند؛ ۵ تکرار سبک برای تنظیم مسیر ۲۰ درجه جلوتر از پهلو.',
      en: 'Shoulders are warm from Overhead Press; 5 light reps to dial in the scapular-plane path.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'db_front_raise',
    dayId: 'day3',
    order: 7,
    nameFa: 'نشر جلو دمبل',
    nameEn: 'Dumbbell Front Raise',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل سبک', en: 'Pair of Light Dumbbells' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 1,
    motionPattern: 'db_front_raise',
    primaryMuscles: ['front_delts'],
    secondaryMuscles: ['upper_chest', 'side_delts'],
    whatItImproves: {
      fa: 'ایزوله‌سازی بخش قدامی (جلویی) عضله سرشانه و تقویت کنترل بازو در مسیر فلکشن جلوی بدن.',
      en: 'Isolates the anterior (front) deltoid through controlled shoulder flexion.',
    },
    startingPosition: {
      fa: 'صاف بایستید، پاها عرض شانه، دمبل‌ها جلوی ران‌ها با کف دست رو به داخل (چکشی/خنثی—ایمن‌تر برای شانه) یا رو به ران. آرنج‌ها کمی خم و ثابت، شکم سفت و کتف‌ها آرام در جای خود.',
      en: 'Stand tall, feet shoulder-width, dumbbells in front of thighs with palms neutral (thumbs up—gentler on shoulders) or palms down. Soft fixed elbow bend, core braced.',
    },
    stepByStep: [
      {
        fa: 'با بازدم، دمبل‌ها را (هم‌زمان یا تناوبی برای کنترل بیشتر کمر) صاف به سمت جلو بالا بیاورید.',
        en: 'Exhale and raise dumbbells smoothly in front of you (together or alternating for stricter torso control).',
      },
      {
        fa: 'دقیقاً در سطح شانه (موازی زمین) توقف کرده و نیم ثانیه مکث کنید.',
        en: 'Stop cleanly at shoulder height (arms parallel to floor) and pause 0.5 seconds.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه کنترل‌شده به جلوی ران برگردید بدون اینکه بدن عقب و جلو برود.',
        en: 'Inhale and lower smoothly over 2–3 seconds without swinging your torso.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا آوردن؛ دم هنگام پایین آوردن آهسته.',
      en: 'Exhale raising; inhale lowering slowly.',
    },
    rangeOfMotion: {
      fa: 'از جلوی ران تا هم‌سطح ارتفاع شانه (۹۰ درجه).',
      en: 'From front of thighs up to shoulder height (~90°).',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'اجرای آرام با دمبل سبک از قوس افتادن کمر جلوگیری می‌کند.',
        en: 'Slow, strict reps with light dumbbells stop your lower back from leaning back.',
      },
    },
    postureAlignment: {
      fa: 'شکم منقبض، دنده‌ها پایین، شانه‌ها عقب و بدون بالا کشیدن به سمت گوش.',
      en: 'Abs braced, ribs down, shoulders depressed without shrugging.',
    },
    bodyStabilization: {
      fa: 'باسن و شکم را سفت نگه دارید تا هنگام بالا رفتن دمبل‌ها، تنه به عقب خم نشود.',
      en: 'Squeeze glutes and abs lightly so your torso does not lean backward to counterbalance.',
    },
    whereToFeel: {
      fa: 'سوزش متمرکز در جلوی سرشانه (دلتوئید قدامی).',
      en: 'Focused burn right on the front of the shoulder (anterior deltoid).',
    },
    whatNotToFeel: {
      fa: 'درد در گودی کمر (از عقب خم شدن تنه) یا درد تیز جلوی مفصل شانه.',
      en: 'Lower-back strain (from leaning back) or front-shoulder joint pinching.',
    },
    coachTips: [
      { fa: 'وزن ثبت‌شده، وزن هر یک دمبل است.', en: 'Logged weight is EACH individual dumbbell.' },
      { fa: 'گیرش چکشی (شست رو به بالا) فضای بیشتری به مفصل شانه می‌دهد و راحت‌تر است.', en: 'Neutral thumbs-up grip gives your shoulder joint more clearance.' },
      { fa: 'فقط تا ارتفاع شانه بالا بیاورید—بالاتر بردن مزیتی ندارد.', en: 'Stop at shoulder height—raising higher adds no benefit.' },
      { fa: 'یادداشت مربی: چون روز ۱ پرس‌های زیادی داشتید و الان پرس شانه هم زدید، این حرکت را با وزنه سبک و کنترل بالا بزنید.', en: 'Coach note: Front delts already get heavy work from Day 1 presses and Overhead Press—keep this light and controlled.' },
    ],
    mistakes: [
      {
        title: { fa: 'خم کردن کمر به عقب برای بالا کشیدن دمبل سنگین', en: 'Leaning Back to Heave Heavy Dumbbells' },
        whyItHappens: { fa: 'انتخاب دمبل بیش از حد سنگین.', en: 'Picking dumbbells that are too heavy.' },
        whyItMatters: { fa: 'به مهره‌های کمر فشار آورده و کنترل شانه را از بین می‌برد.', en: 'Strains the lumbar spine and ruins anterior delt isolation.' },
        howToFix: { fa: 'دمبل سبک‌تر بردارید و حرکت را به صورت تناوبی (یک دست در میان) یا نشسته اجرا کنید.', en: 'Drop weight and perform alternating or seated against a backrest.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر جلوی شانه شما از تمرین روز ۱ خسته یا حساس است، این حرکت را با گیرش خنثی (شست رو به بالا) و وزنه سبک با RIR 3 اجرا کنید.',
      en: 'If front delts feel tired from Day 1 chest presses, use a neutral thumbs-up grip and stay light around RIR 3.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'نشر جلو تناوبی نشسته با گیرش چکشی', en: 'Seated Alternating Neutral-Grip Front Raise' },
    ],
    harderVariations: [
      { fa: 'نشر جلو با صفحه وزنه یا مکث ۱ ثانیه‌ای در بالا', en: 'Paused Front Raise (1s hold at shoulder height)' },
    ],
    warmupProtocol: {
      fa: 'شانه‌ها کاملاً گرم هستند؛ مستقیم با وزنه سبک و کنترل‌شده وارد ست اول شوید.',
      en: 'Shoulders are fully warm; begin directly with your light controlled working weight.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
  {
    id: 'reverse_fly',
    dayId: 'day3',
    order: 8,
    nameFa: 'فلای معکوس',
    nameEn: 'Reverse Fly',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه فلای معکوس (پک‌دک برعکس) / دمبل خم', en: 'Reverse Pec Deck Machine / Bent-Over DB' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'reverse_fly',
    primaryMuscles: ['rear_delts'],
    secondaryMuscles: ['mid_back', 'traps'],
    whatItImproves: {
      fa: 'تقویت بخش پشتی سرشانه (دلتوئید خلفی) که برای تعادل با تمام پرس‌های روز ۱، سلامت مفصل شانه و صاف شدن قامت حیاتی است.',
      en: 'Builds the rear deltoids—essential for balancing Day 1 pressing volume, shoulder health, and upright posture.',
    },
    startingPosition: {
      fa: 'برعکس روی دستگاه پک‌دک بنشینید (سینه روی پد)، صندلی را طوری تنظیم کنید که دستگیره‌ها هم‌سطح شانه باشند. دستگیره‌های خنثی (عمودی) یا افقی را بگیرید، آرنج‌ها تقریباً صاف با خم جزئی، شانه‌ها پایین.',
      en: 'Sit facing the Pec Deck backrest (chest against pad), seat adjusted so handles are at shoulder height. Grip handles (neutral palms facing each other works great), arms nearly straight with soft elbow bend, shoulders down.',
    },
    stepByStep: [
      {
        fa: 'سینه را محکم به پد بچسبانید و شانه‌ها را از گوش‌ها دور کنید.',
        en: 'Keep chest anchored to the pad and depress shoulders away from ears.',
      },
      {
        fa: 'با بازدم، دست‌ها را به صورت کمانی به سمت طرفین و عقب باز کنید—تصور کنید دستانتان را به سمت دیوارهای کناری دور می‌کنید (نه اینکه فقط کتف‌ها را به هم بفشارید).',
        en: 'Exhale and sweep arms out and back in a wide arc—think "push hands outward toward the walls" to keep tension on rear delts.',
      },
      {
        fa: 'وقتی بازوها کمی پشت خط شانه رسیدند ۱ ثانیه مکث کنید و پشت سرشانه را منقبض کنید.',
        en: 'Pause 1 second once arms align with or slightly pass your torso line.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه کنترل‌شده به جلو برگردید بدون اینکه وزنه‌ها به هم بخورند.',
        en: 'Inhale and return slowly over 2–3 seconds without letting the stack slam.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام باز کردن دست‌ها به عقب؛ دم هنگام بازگشت آهسته.',
      en: 'Exhale sweeping arms back; inhale returning under control.',
    },
    rangeOfMotion: {
      fa: 'از جلوی بدن تا هم‌راستایی بازوها با خط شانه‌ها (عقب‌تر بردن بیش از حد فشار را از پشت شانه به میان‌پشت و جلوی شانه منتقل می‌کند).',
      en: 'From front stretch out until arms align cleanly with your shoulders/torso line.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'پشت سرشانه عضله کوچکی است؛ مکث ۱ ثانیه‌ای و کنترل کامل بدون ضربه کلید فعال‌سازی آن است.',
        en: 'Rear delts are small—smooth tempo with a 1s squeeze ensures they—not upper traps—do the work.',
      },
    },
    postureAlignment: {
      fa: 'سینه چسبیده به پد، گردن صاف و رها، شانه‌ها پایین (بالا نروند).',
      en: 'Chest planted on pad, neutral relaxed neck, shoulders stayed depressed.',
    },
    bodyStabilization: {
      fa: 'پاها محکم روی زمین؛ از عقب انداختن سر و سینه برای هل دادن وزنه پرهیز کنید.',
      en: 'Feet grounded; never peel your chest off the pad to swing the arms back.',
    },
    whereToFeel: {
      fa: 'سوزش دقیق و متمرکز در بخش پشتی سرشانه (پشت مفصل شانه).',
      en: 'Targeted burn right across the back of your shoulders (posterior deltoids).',
    },
    whatNotToFeel: {
      fa: 'گرفتگی بالای گردن و کول، یا درد جلوی شانه به دلیل خیلی عقب بردن بازوها.',
      en: 'Upper-trap/neck cramping or anterior shoulder pinching from pulling arms too far behind your back.',
    },
    coachTips: [
      { fa: 'دست‌ها را به سمت «بیرون» باز کنید نه فقط عقب—این پشت سرشانه را آتش می‌زند!', en: 'Sweep hands OUTWARD as well as back to isolate rear delts.' },
      { fa: 'شانه‌ها را پایین و دور از گوش نگه دارید.', en: 'Keep shoulders depressed away from your ears.' },
      { fa: 'سینه را از پد جدا نکنید.', en: 'Keep your chest glued to the pad.' },
      { fa: 'اگر دستگاه نبود، فلای معکوس با دمبل سبک (سینه روی نیمکت شیب‌دار ۳۰ درجه) جایگزین عالی است.', en: 'No Reverse Pec Deck? Chest-Supported Incline Dumbbell Reverse Fly is an ideal substitute.' },
    ],
    mistakes: [
      {
        title: { fa: 'انتخاب وزنه سنگین و جدا کردن سینه از پد با تکان بدن', en: 'Loading Too Heavy & Heaving Chest Off Pad' },
        whyItHappens: { fa: 'تخمین بیش از حد قدرت عضله کوچک پشت سرشانه.', en: 'Overestimating rear-delt strength.' },
        whyItMatters: { fa: 'کل کار را به عضلات بزرگ پشت و کول می‌دهد و پشت سرشانه ضعیف می‌ماند.', en: 'Lets mid-back and upper traps steal the exercise.' },
        howToFix: { fa: 'وزنه را کم کنید، سینه را به پد بچسبانید و ۸ تکرار فوق‌العاده آرام و کنترل‌شده بزنید.', en: 'Lower the pin, pin chest to pad, and perform 8 ultra-controlled reps.' },
      },
    ],
    safetyConsiderations: {
      fa: 'یکی از بهترین حرکات پیشگیری از آسیب شانه است؛ بازوها را بیش از حد پشت خط بدن نبرید تا به کپسول جلوی شانه کشش اضافه وارد نشود.',
      en: 'Excellent for shoulder health—just stop arms around torso line so you do not over-compress the front shoulder.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'فلای معکوس با کش مقاومتی (Band Pull-Apart)', en: 'Resistance Band Pull-Apart' },
    ],
    harderVariations: [
      { fa: 'فلای معکوس سیم‌کش ضربدری (Cross-Body Cable Rear Delt Fly)', en: 'Cross-Body Cable Rear Delt Fly' },
    ],
    warmupProtocol: {
      fa: '۵ تکرار سبک برای تنظیم ارتفاع صندلی در راستای شانه و حس کردن درگیری پشت سرشانه.',
      en: '5 light reps to confirm shoulder-height seat alignment and feel rear-delt activation.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'db_shrugs',
    dayId: 'day3',
    order: 9,
    nameFa: 'شراگز دمبل',
    nameEn: 'Dumbbell Shrugs',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'جفت دمبل', en: 'Pair of Dumbbells' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'db_shrugs',
    primaryMuscles: ['traps'],
    secondaryMuscles: ['forearms'],
    whatItImproves: {
      fa: 'تقویت بخش بالایی عضله ذوزنقه (کول) و استقامت پنجه، به همراه پشتیبانی از کمربند شانه‌ای در حمل وزنه‌های سنگین.',
      en: 'Strengthens the upper trapezius and grip endurance while supporting shoulder-girdle stability.',
    },
    startingPosition: {
      fa: 'صاف بایستید، پاها عرض لگن، دمبل‌ها در دو طرف بدن (کمی کنار ران‌ها با کف دست رو به داخل). بازوها کاملاً صاف و مثل طناب آویزان، گردن خنثی و نگاه مستقیم به جلو.',
      en: 'Stand tall, feet hip-width, dumbbells hanging naturally at your sides with palms facing in. Arms completely straight like cables, neck neutral looking straight ahead.',
    },
    stepByStep: [
      {
        fa: 'در پایین اجازه دهید شانه‌ها آرام و کنترل‌شده پایین بروند تا کشش ملایم در بالای کول حس شود.',
        en: 'Start with shoulders relaxed downward into a controlled upper-trap stretch.',
      },
      {
        fa: 'با بازدم، شانه‌ها را مستقیم به سمت بالا و کمی متمایل به عقب (به سمت گوش‌ها) بالا بکشید—بدون چرخاندن دایره‌ای شانه!',
        en: 'Exhale and elevate shoulders straight UP (and very slightly back) toward your ears—never roll shoulders in circles!',
      },
      {
        fa: 'در بالاترین نقطه ۱ تا ۲ ثانیه کامل مکث کنید و عضلات کول را سفت منقبض کنید.',
        en: 'Hold a strict 1–2 second squeeze at the very top.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه شانه‌ها را کنترل‌شده پایین بیاورید (آرنج‌ها در کل حرکت صاف بمانند).',
        en: 'Inhale and lower shoulders slowly over 2–3 seconds while keeping elbows completely straight.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا کشیدن شانه‌ها؛ دم هنگام پایین آوردن آهسته.',
      en: 'Exhale elevating shoulders; inhale lowering slowly.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل شانه‌ها در پایین تا بیشترین ارتفاع انقباض عمودی در بالا.',
      en: 'From full relaxed scapular depression at bottom to maximum vertical elevation at top.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1-2s top',
      concentric: '1s',
      explanation: {
        fa: 'مکث ۱ تا ۲ ثانیه‌ای در بالا کلید اثرگذاری شراگز است؛ بدون مکث فقط وزنه را تکان می‌دهید.',
        en: 'A 1–2 second top pause makes shrugs actually build traps instead of just bouncing weight.',
      },
    },
    postureAlignment: {
      fa: 'گردن کاملاً ثابت و صاف (چانه را جلو ندهید و سر را پایین نیندازید)، سینه بالا، آرنج‌ها صاف.',
      en: 'Neutral head looking straight forward (never jut chin out), tall chest, straight arms.',
    },
    bodyStabilization: {
      fa: 'زانوها کمی نرم، شکم منقبض برای جلوگیری از پرتاب کردن وزنه با پاها.',
      en: 'Soft knees and braced abs so legs do not bounce the dumbbells up.',
    },
    whereToFeel: {
      fa: 'انقباض عمیق و محکم در بالای شانه‌ها و دو طرف گردن (عضله کول بالایی).',
      en: 'Strong squeeze along the top of your shoulders (upper trapezius).',
    },
    whatNotToFeel: {
      fa: 'درد تیرکشنده در مهره‌های گردن یا سردرد تنشی (نشانه جلو دادن سر یا چرخاندن شانه).',
      en: 'Sharp cervical neck pain or tension headaches (sign of jutting head forward or rolling shoulders).',
    },
    coachTips: [
      { fa: 'شانه‌ها را «مستقیم بالا» بکشید—هرگز دایره‌ای نچرخانید!', en: 'Shrug straight UP—never roll your shoulders in circles!' },
      { fa: 'وزن ثبت‌شده، وزن هر یک دمبل است.', en: 'Logged weight is EACH individual dumbbell.' },
      { fa: '۱ تا ۲ ثانیه در بالا مکث کنید تا انقباض واقعی کول را حس کنید.', en: 'Pause 1–2 full seconds at the top of every rep.' },
      { fa: 'آرنج‌ها را خم نکنید و سر را به جلو نکشید.', en: 'Keep elbows straight and head still looking forward.' },
    ],
    mistakes: [
      {
        title: { fa: 'چرخاندن دایره‌ای شانه‌ها به جلو و عقب', en: 'Rolling Shoulders in Circles' },
        whyItHappens: { fa: 'باور قدیمی و رایج باشگاهی.', en: 'Common old gym myth.' },
        whyItMatters: { fa: 'جاذبه فقط عمودی به پایین عمل می‌کند؛ چرخاندن شانه زیر بار سنگین هیچ سود اضافه‌ای ندارد و صرفاً مفصل شانه را می‌ساید.', en: 'Gravity pulls straight down—rolling adds zero trap stimulus while irritating the shoulder joint.' },
        howToFix: { fa: 'حرکت را فقط در خط مستقیم بالا و پایین با مکث در بالا اجرا کنید.', en: 'Move strictly up and down with a crisp top squeeze.' },
      },
      {
        title: { fa: 'جلو دادن سر و خم کردن گردن حین شراگز', en: 'Jutting the Head Forward ("Turtle Neck")' },
        whyItHappens: { fa: 'وزنه بیش از حد سنگین و سفت کردن عضلات گردن.', en: 'Overloading weight and straining neck muscles.' },
        whyItMatters: { fa: 'باعث گرفتگی و درد شدید گردن بعد از تمرین می‌شود.', en: 'Causes post-workout neck stiffness and cervical strain.' },
        howToFix: { fa: 'وزنه را کنترل‌پذیر انتخاب کنید و نگاه را به یک نقطه ثابت روبه‌رو قفل کنید.', en: 'Use controllable dumbbells and fix your gaze straight ahead.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر سابقه گردن‌درد یا تنش مزمن شانه دارید، وزنه متوسط با مکث آرام انتخاب کنید و از وزنه‌های فوق‌سنگین با دامنه ۲ سانتی‌متری بپرهیزید.',
      en: 'If prone to neck tension, stay moderate with full-range paused reps rather than ultra-heavy micro-shrugs.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'شراگز دمبل نشسته روی نیمکت (حذف کامل کمک پاها)', en: 'Seated Dumbbell Shrugs (zero leg bounce)' },
    ],
    harderVariations: [
      { fa: 'شراگز با مکث ۲ ثانیه‌ای و خم جزئی تنه به جلو (۱۰ درجه) برای درگیری بیشتر الیاف میانی کول', en: 'Slight-Lean (10°) Paused Dumbbell Shrugs' },
    ],
    warmupProtocol: {
      fa: '۵ تکرار سبک با مکث ۲ ثانیه‌ای برای هماهنگی حرکت عمودی شانه.',
      en: '5 light reps with 2s pauses to groove clean vertical elevation.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'crunches_situps',
    dayId: 'day3',
    order: 10,
    nameFa: 'شکم سر سینه ای، دراز نشست',
    nameEn: 'Crunches / Sit-ups',
    prescribedSets: 3,
    targetReps: 20,
    equipmentCategory: 'bodyweight',
    equipmentLabel: { fa: 'مت ورزشی روی زمین (یا میز شیب‌دار شکم)', en: 'Exercise Mat (or Decline Ab Bench)' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'abs',
    weightMode: 'bodyweight_only',
    weightIncrementKg: 0,
    motionPattern: 'crunches',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['hip_flexors'],
    isAmbiguousName: true,
    ambiguityNote: {
      fa: 'در برنامه شما عبارت «شکم سر سینه ای، دراز نشست» آمده است. کرانچ استاندارد (جمع کردن دنده‌ها به سمت لگن با کمر روی زمین) برای اکثر افراد ایمن‌تر از درازنشست کامل با کشیدن گردن است. نوع اجرای خود را انتخاب کنید:',
      en: 'Your plan lists "Crunches / Sit-ups". Standard Crunches (rib-to-pelvis spinal flexion with lower back grounded) are typically safer for the lower back and neck than anchored full sit-ups. Select your variation:',
    },
    variationOptions: [
      {
        id: 'floor_crunch',
        label: { fa: 'کرانچ استاندارد روی زمین (پیشنهاد مربی برای ایمنی کمر)', en: 'Standard Floor Crunch (Coach Recommended for Spine Safety)' },
        description: { fa: 'تمرکز خالص روی راست شکمی بدون درگیری بیش از حد خم‌کننده ران و بدون فشار به کمر.', en: 'Pure rectus abdominis flexion with minimal hip-flexor takeover and low lumbar stress.' },
        cueAdjustment: { fa: 'کمر را به زمین بچسبانید و فقط شانه‌ها و تیغه کتف را با جمع کردن دنده‌ها به سمت لگن بلند کنید.', en: 'Press lower back gently to mat and curl shoulder blades off floor by bringing ribs toward hips.' },
      },
      {
        id: 'full_situp_unanchored',
        label: { fa: 'دراز نشست کامل بدون قفل کردن پاها', en: 'Unanchored Full Sit-ups (Hands Crossed on Chest)' },
        description: { fa: 'دامنه حرکتی کامل‌تر با دست‌های ضربدری روی سینه؛ قفل نکردن پاها از تقلب شدید هیپ فلکسور جلوگیری می‌کند.', en: 'Longer range of motion with hands across chest; keeping feet unanchored limits hip-flexor momentum.' },
        cueAdjustment: { fa: 'دست‌ها ضربدری روی سینه، با بازدم آرام مهره به مهره بالا بیایید و با کنترل کامل پایین برگردید.', en: 'Keep hands crossed on chest, curl up smoothly vertebra by vertebra, and lower under full control.' },
      },
      {
        id: 'decline_bench_crunch',
        label: { fa: 'شکم روی میز شیب‌دار (نیمه کرانچ کنترل‌شده)', en: 'Decline Bench Crunch (Controlled)' },
        description: { fa: 'مقاومت بیشتر به لطف شیب منفی؛ مراقب گود نشدن کمر در پایین حرکت باشید.', en: 'Greater gravity resistance; keep lower back rounded/braced rather than hyperextending at the bottom.' },
        cueAdjustment: { fa: 'تنها تا جایی پایین بروید که شکم زیر تنش بماند و کمر قوس برندارد، سپس دنده‌ها را جمع کنید.', en: 'Lower only while abs stay braced and lower back remains flat, then curl ribs down.' },
      },
    ],
    whatItImproves: {
      fa: 'استقامت و قدرت عضله راست شکمی (شکم ۶ تکه) از طریق خم کردن کنترل‌شده ستون فقرات سینه‌ای.',
      en: 'Builds rectus abdominis strength and endurance through controlled thoracic/spinal flexion.',
    },
    startingPosition: {
      fa: 'به پشت روی مت دراز بکشید، زانوها خم و کف پاها روی زمین به عرض لگن. دست‌ها ضربدری روی سینه یا نوک انگشتان خیلی آرام کنار شقیقه‌ها (هرگز پشت گردن قفل نکنید و سر را نکشید!).',
      en: 'Lie on your back on a mat with knees bent and feet flat hip-width apart. Cross hands over chest or touch fingertips lightly beside temples (never interlace hands behind neck to yank your head!).',
    },
    stepByStep: [
      {
        fa: 'قبل از بالا آمدن، کمر را به آرامی به زمین نزدیک کنید و یک دم کوتاه بگیرید.',
        en: 'Gently flatten your lower back toward the mat and take a quick breath in.',
      },
      {
        fa: 'با بازدم عمیق و کامل، دنده‌های پایینی را به سمت استخوان لگن جمع کنید و تیغه کتف‌ها را از زمین بلند کنید.',
        en: 'Exhale forcefully as you curl your lower ribs toward your pelvis, lifting your shoulder blades smoothly off the mat.',
      },
      {
        fa: 'در بالا ۱ ثانیه مکث کنید و شکم را محکم منقبض کنید (چانه یک مشت فاصله از سینه داشته باشد، نگاه مورب به سقف).',
        en: 'Pause 1 second at peak contraction (keep a fist-width space under your chin, gaze diagonally up).',
      },
      {
        fa: 'با دم، طی ۲ ثانیه کنترل‌شده پایین برگردید بدون اینکه سر را به زمین بکوبید یا تنش شکم را کامل رها کنید.',
        en: 'Inhale and lower smoothly over 2 seconds without flopping back onto the floor.',
      },
    ],
    breathing: {
      fa: 'بازدم قوی و کامل در بالا آمدن (خالی کردن ریه انقباض شکم را دو برابر می‌کند!)؛ دم در پایین رفتن.',
      en: 'Strong full exhale as you crunch up (emptying air deepens abdominal contraction); inhale as you lower.',
    },
    rangeOfMotion: {
      fa: 'در کرانچ: بلند شدن کامل کتف‌ها از زمین با جمع شدن دنده‌ها به سمت لگن؛ در درازنشست: بالا آمدن کنترل‌شده بدون پرتاب کردن دست‌ها.',
      en: 'Crunches: curl shoulder blades cleanly off the floor; Sit-ups: controlled roll up without arm throwing.',
    },
    tempo: {
      eccentric: '2s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: '۲۰ تکرار آرام با بازدم کامل و مکث ۱ ثانیه‌ای بسیار مؤثرتر از ۵۰ تکرار سریع با تکان گردن است.',
        en: '20 slow reps with full exhales and 1s squeezes outperform 50 rushed neck-yanking reps.',
      },
    },
    postureAlignment: {
      fa: 'گردن خنثی (فاصله یک سیب یا مشت بین چانه و سینه)، آرنج‌ها باز در صورت قرار دادن انگشتان کنار شقیقه.',
      en: 'Neutral neck with an apple-sized space between chin and chest; elbows wide if fingers are by temples.',
    },
    bodyStabilization: {
      fa: 'کف پاها بدون بلند شدن روی زمین ثابت باشند.',
      en: 'Keep feet quiet and grounded on the floor.',
    },
    whereToFeel: {
      fa: 'سوزش عمیق و متمرکز در بخش بالایی و میانی عضله شکم.',
      en: 'Deep burning sensation across the upper and middle abs.',
    },
    whatNotToFeel: {
      fa: 'درد و خستگی در جلوی گردن یا درد در گودی کمر.',
      en: 'Front-of-neck fatigue/strain or lower-back aching.',
    },
    coachTips: [
      { fa: 'هرگز با دست‌ها پشت سر و گردن را به جلو نکشید!', en: 'Never pull on your head or neck with your hands!' },
      { fa: 'تصور کنید دنده‌ها را به سمت لگن تا می‌کنید، نه اینکه فقط قفسه سینه را صاف بالا ببرید.', en: 'Curl ribs toward pelvis—focus on spinal flexion, not just sitting straight up.' },
      { fa: 'در اوج حرکت تمام هوا را با صدای «فوت» بیرون بدهید.', en: 'Exhale completely at the top to maximize ab squeeze.' },
      { fa: 'اگر ۲۰ تکرار با کنترل کامل آسان شد، مکث ۲ ثانیه‌ای در بالا اضافه کنید یا به کرانچ سیم‌کش (Cable Crunch) بروید.', en: 'When 3×20 feels easy, add 2s top holds or progress to Kneeling Cable Crunches.' },
    ],
    mistakes: [
      {
        title: { fa: 'کشیدن گردن با دست‌های قفل‌شده پشت سر', en: 'Pulling the Neck With Interlaced Hands' },
        whyItHappens: { fa: 'خستگی شکم در تکرارهای ۱۵ تا ۲۰ و کمک گرفتن ناخودآگاه از دست‌ها.', en: 'Ab fatigue near reps 15–20 causing arms to pull the head.' },
        whyItMatters: { fa: 'ایجاد گردن‌درد و فشار شدید روی مهره‌های گردنی.', en: 'Strains cervical vertebrae and neck flexors.' },
        howToFix: { fa: 'دست‌ها را ضربدری روی سینه بگذارید و چانه را دور از سینه نگه دارید.', en: 'Cross arms across your chest and keep your chin off your chest.' },
      },
      {
        title: { fa: 'انجام فوق‌سریع با ضربه و پرتاب تنه', en: 'Rushing Fast Momentum Reps' },
        whyItHappens: { fa: 'تلاش برای تمام کردن سریع ۲۰ تکرار.', en: 'Rushing to get through 20 reps.' },
        whyItMatters: { fa: 'کار را از شکم به هیپ فلکسور منتقل کرده و فشار تکراری به کمر وارد می‌کند.', en: 'Transfers work to hip flexors and creates repetitive spinal shear.' },
        howToFix: { fa: 'هر تکرار را با ۱ ثانیه بالا، ۱ ثانیه مکث بازدم، ۲ ثانیه پایین اجرا کنید.', en: 'Use a strict 1s up, 1s exhaling pause, 2s lowering cadence.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر سابقه دیسک کمر (فتق دیسک) دارید، خم شدن تکراری کمر در درازنشست ممکن است مناسب نباشد؛ در این صورت با مشورت متخصص از حرکات پایدارکننده مانند Dead Bug، پلانک و McGill Curl-up استفاده کنید.',
      en: 'If you have a lumbar disc herniation history, repetitive full sit-ups may aggravate symptoms—consult a specialist and prefer Dead Bugs, Planks, or McGill Curl-ups.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست (از گرفتن مچ پا توسط یار پرهیز کنید چون فشار را به هیپ فلکسور می‌برد).',
      en: 'No spotter needed—avoid having someone hold your feet down, as it encourages hip-flexor cheating.',
    },
    easierVariations: [
      { fa: 'کرانچ کوتاه (McGill Curl-up) یا Dead Bug روی مت', en: 'McGill Curl-up or Floor Dead Bug' },
    ],
    harderVariations: [
      { fa: 'کرانچ با مکث ۲ ثانیه‌ای و دست‌های کشیده بالای سر', en: 'Long-Lever Crunch (arms extended overhead) with 2s Pause' },
      { fa: 'کرانچ سیم‌کش زانوزده (Kneeling Cable Crunch)', en: 'Kneeling Cable Crunch' },
    ],
    warmupProtocol: {
      fa: 'نیاز به گرم‌کردن جداگانه ندارد؛ ۳ تنفس عمیق شکمی برای حس کردن انقباض دیواره شکم قبل از ست اول.',
      en: 'No extra warm-up needed; take 3 braced belly-to-rib exhales before Set 1.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
];
