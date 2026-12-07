import { Exercise } from '../types/workout';

export const DAY2_EXERCISES: Exercise[] = [
  {
    id: 'pull_ups',
    dayId: 'day2',
    order: 1,
    nameFa: 'بارفیکس دستگاه کمکی',
    nameEn: 'Assisted Pull-Up Machine',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه بارفیکس کمکی (با پد زانو و وزنه تعادلی)', en: 'Assisted Pull-Up Machine (Counterweight Knee Pad)' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'heavy_compound',
    weightMode: 'assisted_counterweight',
    weightIncrementKg: 5,
    motionPattern: 'pullup',
    primaryMuscles: ['lats', 'mid_back'],
    secondaryMuscles: ['biceps', 'brachialis', 'rear_delts', 'forearms', 'abs'],
    whatItImproves: {
      fa: 'ساخت تدریجی قدرت واقعی زیربغل، کتف و بازوها برای رسیدن به بارفیکس آزاد بدون آسیب و بدون تاب خوردن.',
      en: 'Progressively builds lat, scapular, and arm strength toward unassisted pull-ups with full range and control.',
    },
    startingPosition: {
      fa: 'وزنه کمکی را انتخاب کنید (توجه: هرچه وزنه پین بیشتر باشد کمک دستگاه بیشتر و حرکت سبک‌تر است!). روی پله‌ها بالا بروید، دستگیره‌های بارفیکس را کمی بازتر از عرض شانه بگیرید و به آرامی یک زانو و سپس زانوی دیگر را روی پد بگذارید.',
      en: 'Set counterweight pin (higher weight = MORE help / easier!). Climb onto steps, grip upper handles slightly wider than shoulder-width, and place knees gently onto the pad one at a time.',
    },
    stepByStep: [
      {
        fa: 'ابتدا کتف‌ها را به سمت پایین بکشید تا شانه‌ها از گوش فاصله بگیرند (شروع فعال).',
        en: 'Initiate each rep by depressing your shoulder blades down away from your ears.',
      },
      {
        fa: 'با بازدم، سینه را به سمت دستگیره‌ها بالا بکشید و آرنج‌ها را به سمت پهلو و پایین هدایت کنید.',
        en: 'Exhale and pull your chest upward while driving your elbows down toward your sides.',
      },
      {
        fa: 'تا عبور کامل چانه از سطح دستگیره‌ها بالا بروید و نیم ثانیه مکث کنید.',
        en: 'Pull smoothly until your chin clears the handles and pause 0.5 seconds.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه کنترل‌شده پایین بیایید تا آرنج‌ها کاملاً باز شوند (پد زانو را ناگهانی رها نکنید!).',
        en: 'Inhale and lower under full control over 2–3 seconds into a full stretch—never let the pad shoot up suddenly.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام بالا کشیدن بدن؛ دم آرام هنگام پایین آمدن.',
      en: 'Exhale while pulling up; inhale slowly as you lower down.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل دست‌ها در پایین تا عبور تمیز چانه از سطح دستگیره‌ها در بالا.',
      en: 'From full arm extension at the bottom to chin cleanly clearing handle height.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1-2s',
      explanation: {
        fa: 'پایین‌آمدن ۲ تا ۳ ثانیه‌ای بهترین روش برای افزایش قدرت واقعی جهت کاهش تدریجی وزنه کمکی است.',
        en: 'Controlled 2–3s descents build the real strength needed to steadily reduce assistance weight.',
      },
    },
    postureAlignment: {
      fa: 'تنه صاف و کمی مایل به بالا، سینه باز، شکم سفت و گردن در راستای ستون فقرات.',
      en: 'Tall torso, chest proud, abs lightly braced, neutral neck.',
    },
    bodyStabilization: {
      fa: 'زانوها آرام و متقارن روی پد بمانند و پاها تکان نخورند.',
      en: 'Keep knees centered evenly on the pad with quiet legs.',
    },
    whereToFeel: {
      fa: 'انقباض قوی در عضلات زیربغل (کناره‌های پشت) و وسط کتف‌ها، همراه با جلو بازو.',
      en: 'Strong work along the lats and mid-back, supported by biceps and forearms.',
    },
    whatNotToFeel: {
      fa: 'بالا رفتن شانه‌ها به سمت گوش یا درد در جلوی مفصل شانه و داخل آرنج.',
      en: 'Shrugged shoulders, anterior shoulder pinching, or sharp inner-elbow pain.',
    },
    coachTips: [
      { fa: 'نکته کلیدی: در این دستگاه، پیشرفت یعنی «کم کردن» وزنه کمکی (مثلاً از ۳۵ کیلو به ۳۰ کیلو)!', en: 'Key rule: Progress means REDUCING counterweight kg over time (e.g., 35 kg → 30 kg)!' },
      { fa: 'موقع پیاده شدن، اول یک پا را محکم روی پله بگذارید و پد را آرام بالا بفرستید تا نکوبد.', en: 'Step off carefully: place one foot on the side step first and guide the knee pad up smoothly.' },
      { fa: 'اول کتف‌ها را پایین بکشید، بعد با آرنج به پایین فشار بیاورید.', en: 'Depress shoulder blades first, then drive elbows down.' },
      { fa: 'وزنه کمکی را طوری تنظیم کنید که ۸ تکرار تمیز با ۲ تکرار ذخیره بزنید.', en: 'Pick counterweight that lets you complete 8 crisp reps with ~2 RIR.' },
    ],
    mistakes: [
      {
        title: { fa: 'انتخاب وزنه کمکی خیلی کم (تلاش زودهنگام با فرم خراب)', en: 'Using Too Little Assistance Too Soon' },
        whyItHappens: { fa: 'عجله برای کم کردن وزنه تعادلی قبل از ساخت قدرت کافی.', en: 'Dropping counterweight before owning full range of motion.' },
        whyItMatters: { fa: 'باعث نصفه‌رفتن دامنه حرکت و بالا رفتن شانه‌ها به سمت گوش می‌شود.', en: 'Causes half-reps and shoulder shrugging.' },
        howToFix: { fa: 'وزنه کمکی بیشتری بگذارید تا هر ۸ تکرار با کشش کامل پایین و چانه بالای میله اجرا شود.', en: 'Add a bit more assistance so all 8 reps are full-range and smooth.' },
      },
      {
        title: { fa: 'رها کردن ناگهانی پد زانو در پایان ست', en: 'Letting the Knee Pad Slam Upward' },
        whyItHappens: { fa: 'پایین پریدن سریع از دستگاه پس از آخرین تکرار.', en: 'Jumping off the pad immediately after the final rep.' },
        whyItMatters: { fa: 'پد با نیروی وزنه تعادلی به شدت به بالا پرتاب شده و می‌تواند به زانو یا دستگاه آسیب بزند.', en: 'The counterweight snaps the pad upward violently.' },
        howToFix: { fa: 'در انتهای ست، یک پا را روی پله کناری بگذارید و با پای دیگر پد را کنترل‌شده تا بالا همراهی کنید.', en: 'Place one foot on the side step and control the pad back up with your other foot.' },
      },
    ],
    safetyConsiderations: {
      fa: 'این دستگاه دقیقاً برای همین ساخته شده که قدرت بارفیکس را مرحله‌به‌مرحله بسازید. هر وقت ۳×۸ را با ۲ تکرار ذخیره تمیز زدید، ۵ کیلو از وزنه کمکی کم کنید!',
      en: 'This machine is designed to build real pull-up strength safely. Once 3×8 feels clean at ~2 RIR, reduce counterweight by 5 kg!',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست؛ وزنه تعادلی دستگاه کار یار کمکی را دقیق‌تر انجام می‌دهد.',
      en: 'No spotter needed—the counterweight stack provides exact, trackable assistance.',
    },
    easierVariations: [
      { fa: 'افزایش ۵ تا ۱۰ کیلو وزنه کمکی یا استفاده از دستگیره موازی (خنثی)', en: 'Increase counterweight by 5–10 kg or use parallel neutral handles' },
    ],
    harderVariations: [
      { fa: 'کاهش تدریجی وزنه کمکی (۵ کیلو ۵ کیلو) تا رسیدن به بارفیکس آزاد بدون پد', en: 'Gradually reduce counterweight by 5 kg steps toward unassisted pull-ups' },
    ],
    warmupProtocol: {
      fa: '۱ ست ۸ تکراری با وزنه کمکی زیاد (خیلی سبک) برای بیدار کردن کتف‌ها و مسیر کشش.',
      en: '1 very easy 8-rep warm-up set with generous counterweight to wake up scapulae and lats.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'wide_grip_lat_pulldown',
    dayId: 'day2',
    order: 2,
    nameFa: 'لت جلو دست باز',
    nameEn: 'Wide-Grip Lat Pulldown',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'cable',
    equipmentLabel: { fa: 'دستگاه سیم‌کش لت بالا (میله بلند)', en: 'Lat Pulldown Cable Machine (Long Bar)' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'total',
    weightIncrementKg: 5,
    motionPattern: 'lat_pulldown',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['mid_back', 'biceps', 'rear_delts', 'forearms'],
    whatItImproves: {
      fa: 'توسعه پهنای عضله زیربغل (لت) با قابلیت تنظیم دقیق وزنه در تکرارهای متوسط و کنترل کامل تکنیک.',
      en: 'Builds lat width and vertical pulling volume with precise load scaling and clean technique control.',
    },
    startingPosition: {
      fa: 'پد زانو را طوری تنظیم کنید که ران‌ها محکم زیر آن قفل شوند. میله را حدود ۱.۳ تا ۱.۵ برابر عرض شانه بگیرید (نه بیش از حد باز). تنه صاف با میلان جزئی حدود ۱۰ تا ۱۵ درجه به عقب.',
      en: 'Lock thighs snugly under knee pad. Grip bar ~1.3–1.5× shoulder-width (avoid ultra-wide gripping). Sit tall with a slight 10–15° torso lean back.',
    },
    stepByStep: [
      {
        fa: 'در بالا اجازه دهید کتف‌ها به شکل کنترل‌شده بالا بروند و زیربغل کشش کامل بگیرد.',
        en: 'Allow a controlled stretch at the top with arms fully extended.',
      },
      {
        fa: 'ابتدا کتف‌ها را به پایین بکشید، سپس با بازدم میله را به سمت بالای سینه (نزدیک استخوان ترقوه) پایین بیاورید.',
        en: 'Depress shoulder blades first, then exhale and pull the bar smoothly toward your upper chest/collarbone.',
      },
      {
        fa: 'آرنج‌ها را به سمت پایین و کمی به طرفین هدایت کنید—تصور کنید دستانتان فقط قلاب هستند.',
        en: 'Drive elbows straight down toward your ribs—think of your hands as hooks.',
      },
      {
        fa: 'در پایین ۱ ثانیه مکث کنید و زیربغل را منقبض کنید، سپس طی ۲ تا ۳ ثانیه کنترل‌شده به بالا برگردید.',
        en: 'Pause 1 second at your upper chest, then return under control over 2–3 seconds.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام کشیدن میله به پایین؛ دم هنگام بازگشت آهسته میله به بالا.',
      en: 'Exhale while pulling the bar down; inhale during the slow controlled return.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل دست‌ها در بالا تا رسیدن میله به نزدیکی بالای سینه (هرگز پشت گردن نکشید).',
      en: 'Full overhead stretch down to upper-chest level (always pull in front—never behind the neck).',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'کشش کنترل‌شده بالا و مکث ۱ ثانیه‌ای پایین، اتصال ذهن و عضله زیربغل را دوچندان می‌کند.',
        en: 'Controlled stretch at top and 1s bottom pause maximize lat engagement.',
      },
    },
    postureAlignment: {
      fa: 'سینه بالا، قوس طبیعی خنثی در کمر، میلان تنه ثابت (در طول ست عقب و جلو تاب نخورد).',
      en: 'Chest lifted, neutral spine, torso angle stays steady without rocking backward.',
    },
    bodyStabilization: {
      fa: 'ران‌ها محکم زیر پد زانو قفل شوند و کف پاها روی زمین قرار بگیرند.',
      en: 'Anchor thighs snugly under the pad with feet flat on the floor.',
    },
    whereToFeel: {
      fa: 'کشش و انقباض مشخص در پهلوهای پشت (زیربغل) و پایین کتف‌ها.',
      en: 'Clear stretch and squeeze along the outer back (lats) and lower shoulder blades.',
    },
    whatNotToFeel: {
      fa: 'سوزش غالب فقط در ساعد و جلو بازو، یا درد در مفصل شانه و گودی کمر.',
      en: 'Forearms/biceps burning out before your back feels anything, or shoulder/lower-back ache.',
    },
    coachTips: [
      { fa: 'دست‌ها را «قلاب» تصور کنید و با آرنج به پایین بکشید.', en: 'Think of hands as hooks—pull through your elbows.' },
      { fa: 'میله را همیشه به جلوی سینه بکشید، نه پشت گردن.', en: 'Always pull to your upper chest, never behind the neck.' },
      { fa: 'از خم شدن زیاد به عقب (مثل قایقی شدن حرکت) خودداری کنید.', en: 'Avoid leaning far back and turning it into a row.' },
      { fa: 'عرض دست خیلی خیلی باز نکنید؛ ۱.۵ برابر عرض شانه بهترین دامنه است.', en: 'Avoid excessively wide grips; ~1.5× shoulder-width gives better lat range.' },
    ],
    mistakes: [
      {
        title: { fa: 'تاب دادن شدید تنه به عقب برای پایین آوردن وزنه', en: 'Leaning Far Back With Body Momentum' },
        whyItHappens: { fa: 'سنگین بودن وزنه و تلاش برای استفاده از وزن بالاتنه.', en: 'Overloading the stack and using torso weight to heave it down.' },
        whyItMatters: { fa: 'فشار از زیربغل برداشته می‌شود و به کمر آسیب می‌زند.', en: 'Removes lat tension and stresses the lumbar spine.' },
        howToFix: { fa: 'وزنه را یک تا دو پله سبک‌تر کنید و زاویه تنه را ثابت (حدود ۱۵ درجه) نگه دارید.', en: 'Drop 1–2 plates and freeze your torso angle at ~15°.' },
      },
      {
        title: { fa: 'کشیدن بیش از حد پایین (تا شکم) و چرخش شانه‌ها به جلو', en: 'Pulling Too Low & Rolling Shoulders Forward' },
        whyItHappens: { fa: 'تلاش برای ادامه حرکت پس از اتمام دامنه واقعی زیربغل.', en: 'Over-pulling past upper chest level.' },
        whyItMatters: { fa: 'فشار به جلوی شانه و پشت بازو منتقل می‌شود.', en: 'Rolls shoulders forward and irritates the anterior capsule.' },
        howToFix: { fa: 'حرکت را دقیقاً در سطح بالای سینه/ترقوه متوقف کنید و سینه را بالا نگه دارید.', en: 'Stop the bar at collarbone/upper chest height with chest proud.' },
      },
    ],
    safetyConsiderations: {
      fa: 'از اجرای «لت پشت گردن» جداً خودداری کنید چون فشار چرخشی نامطلوبی به مفصل شانه و مهره‌های گردنی وارد می‌کند.',
      en: 'Avoid behind-the-neck pulldowns; pulling to the upper chest is safer for shoulders and neck.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'لت جلو با دستگیره خنثی (دست جمع/موازی)', en: 'Neutral-Grip Lat Pulldown' },
    ],
    harderVariations: [
      { fa: 'لت جلو با مکث ۲ ثانیه‌ای پایین و بازگشت ۳ ثانیه‌ای', en: 'Paused Slow-Eccentric Lat Pulldown' },
    ],
    warmupProtocol: {
      fa: 'بعد از بارفیکس عضلات زیربغل گرم هستند؛ ۵ تکرار سبک برای تنظیم پد زانو کافی است.',
      en: 'Lats are warm from pull-ups; 5 light reps to confirm knee-pad height.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'seated_row_hrow',
    dayId: 'day2',
    order: 3,
    nameFa: 'اچ جفت (نشسته با تکیه‌گاه سینه)',
    nameEn: 'Seated Chest-Supported H-Row Machine',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'دستگاه اچ جفت نشسته با تکیه‌گاه سینه', en: 'Chest-Supported Seated H-Row Machine' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'total',
    weightIncrementKg: 5,
    motionPattern: 'seated_row_hrow',
    primaryMuscles: ['mid_back', 'lats'],
    secondaryMuscles: ['rear_delts', 'biceps', 'forearms', 'traps'],
    whatItImproves: {
      fa: 'افزایش ضخامت میان‌پشت و زیربغل با تکیه‌گاه سینه برای محافظت کامل از کمر و تمرکز خالص روی انقباض کتف‌ها.',
      en: 'Builds mid-back thickness and lower lats with full chest support to protect your lower back.',
    },
    startingPosition: {
      fa: 'صندلی و فاصله پد سینه را طوری تنظیم کنید که با دست‌های کشیده به دستگیره‌ها برسید و سینه کاملاً به پد بچسبد. دستگیره‌های خنثی را با کف دست رو به هم بگیرید، شانه‌ها پایین.',
      en: 'Adjust seat and chest pad so you reach the handles cleanly with chest glued to the pad. Grip neutral handles with palms facing each other, shoulders depressed.',
    },
    stepByStep: [
      {
        fa: 'در شروع اجازه دهید کتف‌ها با کنترل کمی به جلو باز شوند تا کشش ملایمی در میان‌پشت حس کنید (بدون گرد کردن کمر).',
        en: 'Allow shoulder blades to protract slightly forward for a gentle mid-back stretch without rounding your lower back.',
      },
      {
        fa: 'با بازدم، ابتدا کتف‌ها را به هم نزدیک کنید و سپس آرنج‌ها را نزدیک پهلوها به سمت عقب بکشید.',
        en: 'Exhale, draw shoulder blades together, and pull elbows back close to your sides.',
      },
      {
        fa: 'در انتهای کشش ۱ ثانیه مکث کنید و عضلات بین دو کتف را محکم منقبض کنید.',
        en: 'Pause 1 second at peak contraction, squeezing the muscles between your shoulder blades.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه وزنه را کنترل‌شده به جلو برگردانید.',
        en: 'Inhale and return smoothly over 2–3 seconds to the controlled stretch.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام کشیدن دستگیره به عقب؛ دم هنگام بازگشت به جلو.',
      en: 'Exhale while rowing back; inhale during the controlled return.',
    },
    rangeOfMotion: {
      fa: 'از کشش کنترل‌شده کتف‌ها در جلو تا رسیدن آرنج‌ها کمی پشت خط تنه با انقباض کامل میان‌پشت.',
      en: 'From controlled scapular stretch forward until elbows pass slightly behind your torso.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'مکث ۱ ثانیه‌ای در عقب تضمین می‌کند که عضلات پشت کار می‌کنند نه فقط جلو بازو.',
        en: 'A 1-second hold at the back ensures your mid-back—not momentum—does the work.',
      },
    },
    postureAlignment: {
      fa: 'ستون فقرات صاف، سر در راستای بدن، شانه‌ها پایین و دور از گوش‌ها.',
      en: 'Tall neutral spine, head aligned, shoulders depressed away from ears.',
    },
    bodyStabilization: {
      fa: 'در دستگاه H-Row سینه از پد جدا نشود؛ در قایقی سیم‌کش شکم را سفت نگه دارید تا تنه مثل قایق عقب و جلو نرود.',
      en: 'Keep chest pinned to pad (H-Row) or brace core firmly (Cable Row) to prevent rocking.',
    },
    whereToFeel: {
      fa: 'انقباض عمیق در وسط پشت (بین دو کتف) و کناره‌های زیربغل.',
      en: 'Deep squeeze across the middle back (between shoulder blades) and lower lats.',
    },
    whatNotToFeel: {
      fa: 'درد در گودی کمر، گرفتگی بالای کول/گردن، یا خستگی صرفاً در جلو بازو.',
      en: 'Lower-back ache, upper-trap/neck cramping, or biceps doing all the pulling.',
    },
    coachTips: [
      { fa: 'آرنج‌ها را به سمت عقب و کمی پایین (به طرف لگن) بکشید.', en: 'Drive elbows back and slightly down toward your hips.' },
      { fa: 'در انتهای حرکت کتف‌ها را مثل فشردن یک مداد بین آن‌ها جمع کنید.', en: 'Squeeze shoulder blades together as if pinching a pencil.' },
      { fa: 'شانه‌ها را بالا نیندازید (به گوش نزدیک نشوند).', en: 'Keep shoulders down—avoid shrugging.' },
      { fa: 'سینه را به پد یا رو به جلو ثابت نگه دارید.', en: 'Keep torso steady—zero backward heaving.' },
    ],
    mistakes: [
      {
        title: { fa: 'بالا انداختن شانه‌ها به سمت گوش حین کشش', en: 'Shrugging Shoulders Up Toward Ears' },
        whyItHappens: { fa: 'کشیدن وزنه خیلی بالا به سمت سینه یا وزنه بیش از حد سنگین.', en: 'Pulling too high or using excessive weight.' },
        whyItMatters: { fa: 'عضلات گردن و کول بالایی را منقبض کرده و فشار را از زیربغل و میان‌پشت می‌دزدد.', en: 'Overloads upper traps and causes neck stiffness.' },
        howToFix: { fa: 'شانه‌ها را آگاهانه پایین بدهید و آرنج را در مسیر افقی پایین‌تر بکشید.', en: 'Consciously depress shoulders and pull lower toward your lower ribs.' },
      },
      {
        title: { fa: 'عقب و جلو تاب خوردن کمر در قایقی سیم‌کش', en: 'Excessive Torso Rocking' },
        whyItHappens: { fa: 'استفاده از شتاب کمر برای شروع حرکت.', en: 'Using lower-back momentum to move heavy stacks.' },
        whyItMatters: { fa: 'خطر فشار به دیسک‌های کمری و کاهش کارایی پشت.', en: 'Risks lumbar strain and steals tension from the back.' },
        howToFix: { fa: 'وزنه را کم کنید و بالاتنه را عمود و بی‌حرکت نگه دارید.', en: 'Reduce stack weight and keep your torso upright and motionless.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر کمر حساسی دارید، مدل تکیه‌گاه سینه (دستگاه H-Row) بهترین و ایمن‌ترین انتخاب است.',
      en: 'If you have lower-back sensitivity, choose the chest-supported H-Row variation.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی ندارد.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'دستگاه H-Row با وزنه سبک و اجرای تک‌دست برای تمرکز بیشتر', en: 'Light Single-Arm Chest-Supported Row' },
    ],
    harderVariations: [
      { fa: 'مکث ۲ ثانیه‌ای در انقباض کامل با برگشت ۳ ثانیه‌ای', en: '2-Second Peak Squeeze with 3s Eccentric' },
    ],
    warmupProtocol: {
      fa: '۱ ست کوتاه ۶ تکراری با ۵۰٪ وزنه کاری برای هماهنگی ارتفاع صندلی و مسیر کتف‌ها.',
      en: '1 light 6-rep feeler set at ~50% load to confirm pad position and scapular glide.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 't_bar_row',
    dayId: 'day2',
    order: 4,
    nameFa: 'تی بار',
    nameEn: 'T-Bar Row',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'barbell',
    equipmentLabel: { fa: 'دستگاه تی‌بار (ایستاده یا سینه روی پد) / لندماین', en: 'T-Bar Row Machine / Landmine Barbell' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'heavy_compound',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'tbar_row',
    primaryMuscles: ['mid_back', 'lats'],
    secondaryMuscles: ['traps', 'rear_delts', 'biceps', 'lower_back', 'forearms'],
    whatItImproves: {
      fa: 'ساخت حجم و ضخامت پرقدرت در کل بخش میانی و بالایی پشت با قابلیت بارگذاری سنگین‌تر در مسیر ثابت.',
      en: 'Builds serious thickness across the mid-back, lats, and rhomboids with stable heavy loading.',
    },
    startingPosition: {
      fa: 'اگر دستگاه سینه روی پد (Chest-Supported T-Bar) دارید، سینه را محکم روی پد بگذارید. اگر تی‌بار ایستاده است: پاها به عرض شانه، زانوها کمی خم، باسن به عقب (Hip Hinge)، کمر کاملاً صاف با زاویه حدود ۴۵ درجه.',
      en: 'On chest-supported T-bar: anchor chest on pad. On standing T-bar/landmine: feet shoulder-width, soft knees, hinge hips back with a flat neutral spine at ~45°.',
    },
    stepByStep: [
      {
        fa: 'دستگیره V یا دستگیره‌های دستگاه را محکم بگیرید، شکم را سفت کرده و کمر را قفل و صاف نگه دارید.',
        en: 'Grip handles firmly, brace your abs hard, and lock your lower back in a flat neutral position.',
      },
      {
        fa: 'با بازدم، وزنه را با کشیدن آرنج‌ها به عقب و بالا (به سمت پایین سینه / بالای شکم) بالا بکشید.',
        en: 'Exhale and row the weight up by driving elbows back toward your lower ribs/upper abs.',
      },
      {
        fa: 'در بالا کتف‌ها را به هم بفشارید بدون اینکه تنه را صاف کنید یا کمر را پرتاب کنید.',
        en: 'Squeeze shoulder blades together at the top without standing upright or jerking your torso.',
      },
      {
        fa: 'با دم، وزنه را طی ۲ تا ۳ ثانیه کنترل‌شده پایین بیاورید تا دست‌ها کامل کشیده شوند بدون اینکه کمر گرد شود.',
        en: 'Inhale and lower smoothly over 2–3 seconds to full arm stretch while keeping your spine completely flat.',
      },
    ],
    breathing: {
      fa: 'در مدل ایستاده: قبل از کشش دم گرفته و شکم را محکم کنید (بریسینگ)؛ در اوج کشش یا پایین‌آمدن بازدم کنترل‌شده انجام دهید.',
      en: 'On standing T-bar: brace core with a steady breath before pulling, exhale near the top/controlled descent.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل دست‌ها و کتف‌ها در پایین تا نزدیک شدن دستگیره/صفحه به زیر سینه در بالا.',
      en: 'From full arm extension/scapular stretch at bottom until handle nears your lower chest/ribs.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5-1s',
      concentric: '1s',
      explanation: {
        fa: 'توقف کوتاه در بالا و کنترل در پایین‌آمدن از کشیدگی کمر جلوگیری می‌کند.',
        en: 'Controlled lowering and brief top squeeze prevent momentum and protect the spine.',
      },
    },
    postureAlignment: {
      fa: 'کمر کاملاً صاف (هرگز قوز نکند)، گردن در امتداد ستون فقرات (نگاه به زمین ۱.۵ متر جلوتر)، زاویه تنه ثابت بماند.',
      en: 'Flat neutral spine (zero rounding), neck aligned (gaze ~1.5m ahead on floor), fixed torso angle.',
    },
    bodyStabilization: {
      fa: 'وزن بدن روی وسط پا و پاشنه‌ها، همسترینگ و شکم فعال برای قفل کردن لگن در مدل ایستاده.',
      en: 'Weight balanced over mid-foot, hamstrings and abs actively braced to stabilize your hinge.',
    },
    whereToFeel: {
      fa: 'فشار عمیق در وسط پشت، زیربغل و بخش پشتی شانه.',
      en: 'Heavy work across the mid-back, lats, and rear delts.',
    },
    whatNotToFeel: {
      fa: 'درد تیز یا تیرکشنده در مهره‌های کمر (خستگی خفیف عضلات نگهدارنده طبیعی است، درد مفصلی خیر).',
      en: 'Sharp lumbar spine pain (mild muscular holding fatigue is normal; joint/sharp pain is a stop signal).',
    },
    coachTips: [
      { fa: 'کمر را مثل یک تخته صاف نگه دارید—هیچ‌وقت قوز نکنید.', en: 'Keep your back flat like a board—never round the lower back.' },
      { fa: 'زاویه بدن را در کل ست ثابت نگه دارید و با کمر ضربه نزنید.', en: 'Hold your ~45° torso angle steady—do not stand up to cheat reps.' },
      { fa: 'اگر دستگاه تی‌بار پد سینه دارد، برای کاهش خستگی کمر عالی است.', en: 'If your gym has a chest-supported T-bar, it saves lower-back fatigue.' },
      { fa: 'از صفحه‌های کوچک‌تر (مثل ۱۰ کیلویی به جای ۲۰ کیلویی) استفاده کنید تا دامنه حرکتی به سینه محدود نشود.', en: 'Use smaller diameter plates (10 kg vs 20 kg) on landmine bars for deeper range of motion.' },
    ],
    mistakes: [
      {
        title: { fa: 'قوز کردن کمر هنگام برداشتن و اجرای حرکت', en: 'Rounding the Lower Back' },
        whyItHappens: { fa: 'انتخاب وزنه بیش از حد سنگین یا ضعف در بریسینگ شکم.', en: 'Excessive load or failing to brace the core.' },
        whyItMatters: { fa: 'بالاترین عامل آسیب دیسک کمر در حرکات پارویی ایستاده.', en: 'Primary cause of lumbar disc strain during bent-over rows.' },
        howToFix: { fa: 'وزنه را کم کنید، سینه را به جلو بدهید، شکم را سفت کنید و یا از تی‌بار سینه روی پد استفاده کنید.', en: 'Drop load, push chest out, brace abs hard, or use chest-supported T-bar.' },
      },
      {
        title: { fa: 'خیلی صاف ایستادن (تبدیل تی‌بار به شراگز)', en: 'Standing Too Upright (Turning It Into a Shrug)' },
        whyItHappens: { fa: 'سنگینی وزنه باعث می‌شود بدن برای اهرم ساده‌تر بالا بیاید.', en: 'Overloading causes the torso to rise up to ~70°.' },
        whyItMatters: { fa: 'کار را از زیربغل و میان‌پشت گرفته و فقط به کول بالایی می‌دهد.', en: 'Shifts tension away from lats/mid-back onto upper traps.' },
        howToFix: { fa: 'زاویه تنه را حدود ۴۵ درجه حفظ کنید و وزنه را سبک‌تر کنید.', en: 'Maintain ~45° hinge angle with a controllable weight.' },
      },
    ],
    safetyConsiderations: {
      fa: 'به خاطر اینکه در پایان روز ۲ «فیله کمر» و قبلش چند حرکت پشت دارید، در تی‌بار ایستاده حتماً کمر را صاف و شکم را سفت نگه دارید.',
      en: 'Protect your lower back by bracing firmly—especially since Bent-Over DB Row and Back Extensions follow later in Day 2.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست؛ وزنه در صورت خستگی به راحتی روی زمین قرار می‌گیرد.',
      en: 'No spotter needed; set the load down smoothly if form degrades.',
    },
    easierVariations: [
      { fa: 'تی‌بار سینه روی پد (Chest-Supported T-Bar)', en: 'Chest-Supported T-Bar Row' },
    ],
    harderVariations: [
      { fa: 'تی‌بار ایستاده با مکث ۱ ثانیه‌ای در بالا', en: 'Paused Standing T-Bar Row' },
    ],
    warmupProtocol: {
      fa: '۱ ست ۶ تکراری با ۵۰٪ وزنه کاری برای تمرین فرم صاف کمر و زاویه ۴۵ درجه.',
      en: '1 warm-up set of 6 reps at ~50% working weight to dial in your flat-back hinge.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'bent_over_db_row',
    dayId: 'day2',
    order: 5,
    nameFa: 'زیربغل دمبل خم',
    nameEn: 'Bent-Over Dumbbell Row',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'دمبل و نیمکت (تک‌دست با تکیه‌گاه یا جفت‌دست)', en: 'Dumbbell & Bench (Single-Arm Supported or Dual)' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'moderate_compound',
    weightMode: 'per_dumbbell',
    weightIncrementKg: 2,
    motionPattern: 'bent_over_db_row',
    primaryMuscles: ['lats', 'mid_back'],
    secondaryMuscles: ['rear_delts', 'biceps', 'forearms'],
    whatItImproves: {
      fa: 'ایزوله‌سازی عمیق هر سمت زیربغل به صورت جداگانه، اصلاح عدم تقارن چپ و راست و محافظت از کمر با تکیه‌گاه نیمکت.',
      en: 'Unilateral lat and mid-back development that fixes strength imbalances while protecting the lower back via bench support.',
    },
    startingPosition: {
      fa: 'برای حفاظت از کمر (مخصوصاً بعد از تی‌بار)، مدل تک‌دست روی نیمکت توصیه می‌شود: یک دست و یک زانو روی نیمکت (یا هر دو پا روی زمین و یک دست روی نیمکت)، کمر کاملاً صاف و موازی زمین، دمبل در دست آزاد آویزان.',
      en: 'Single-arm bench-supported style is recommended after T-Bar Row: one hand and knee on bench (or tripod stance with both feet grounded and one hand on bench), back completely flat, dumbbell hanging vertically.',
    },
    stepByStep: [
      {
        fa: 'شکم را منقبض کرده و شانه‌ها را هم‌تراز نگه دارید (تنه نچرخد).',
        en: 'Brace your abs and keep shoulders squared toward the floor.',
      },
      {
        fa: 'در پایین اجازه دهید شانه و کتف کمی با کنترل پایین بروند تا زیربغل کشیده شود.',
        en: 'Allow a controlled bottom stretch through the lat without twisting your spine.',
      },
      {
        fa: 'با بازدم، دمبل را در مسیر کمانی به سمت لگن/جیب شلوار (نه مستقیم به سمت شانه!) بالا بکشید.',
        en: 'Exhale and sweep the dumbbell back in an arc toward your hip pocket (not straight up to your armpit!).',
      },
      {
        fa: '۱ ثانیه در بالا مکث کنید و زیربغل را منقبض کنید، سپس طی ۲ تا ۳ ثانیه کنترل‌شده پایین بیاورید. ۱۰ تکرار هر دست.',
        en: 'Squeeze the lat for 1 second at top, then lower over 2–3 seconds. Perform 10 reps per side.',
      },
    ],
    breathing: {
      fa: 'بازدم در بالا کشیدن دمبل به سمت لگن؛ دم در پایین آوردن آهسته.',
      en: 'Exhale rowing toward the hip; inhale lowering slowly.',
    },
    rangeOfMotion: {
      fa: 'از کشش کامل دست در پایین تا رسیدن آرنج کمی بالاتر از خط پشت در بالا.',
      en: 'From full bottom stretch until your elbow travels just past your torso line.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'حرکت آهسته و مسیر کمانی به سمت لگن، بیشترین فعال‌سازی را در زیربغل ایجاد می‌کند.',
        en: 'Controlled tempo sweeping toward the hip maximizes lat fiber recruitment.',
      },
    },
    postureAlignment: {
      fa: 'ستون فقرات صاف و افقی، سر خنثی (نگاه به نیمکت یا زمین)، عدم چرخش لگن.',
      en: 'Flat horizontal spine, neutral head looking down at bench, level hips.',
    },
    bodyStabilization: {
      fa: 'دست تکیه‌گاه را محکم روی نیمکت فشار دهید تا بالاتنه کاملاً پایدار بماند.',
      en: 'Push your support hand firmly into the bench to stabilize the ribcage.',
    },
    whereToFeel: {
      fa: 'انقباض عمیق در بخش کناری و پایینی زیربغل همان سمت.',
      en: 'Strong contraction along the lat on the working side.',
    },
    whatNotToFeel: {
      fa: 'درد کمر، چرخش شدید تنه یا خستگی زودرس فقط در جلو بازو.',
      en: 'Lower-back twisting pain or biceps fatiguing before the lat.',
    },
    coachTips: [
      { fa: 'مسیر کشش به سمت «جیب شلوار» است، نه زیر بغل!', en: 'Row toward your hip pocket, not straight up to your shoulder!' },
      { fa: 'وزن ثبت‌شده، وزن هر یک دمبل است و هدف ۱۰ تکرار برای هر سمت.', en: 'Logged weight is EACH dumbbell; perform 10 reps per side.' },
      { fa: 'تنه را برای بالا کشیدن وزنه نچرخانید.', en: 'Avoid twisting your torso like starting a lawnmower.' },
      { fa: 'از دست ضعیف‌تر شروع کنید تا هر دو طرف متعادل رشد کنند.', en: 'Start each set with your weaker arm to keep sides balanced.' },
    ],
    mistakes: [
      {
        title: { fa: 'کشیدن عمودی دمبل به سمت سینه/شانه', en: 'Pulling Straight Up Into the Shoulder' },
        whyItHappens: { fa: 'خم کردن زیاد آرنج بدون عقب بردن بازو.', en: 'Flexing the biceps instead of extending the shoulder back.' },
        whyItMatters: { fa: 'باعث درگیری شدید جلو بازو و شانه و بی‌تأثیر شدن حرکت برای زیربغل می‌شود.', en: 'Turns the lat row into a sloppy biceps pull.' },
        howToFix: { fa: 'ساعد را عمود نگه دارید و آرنج را به سمت عقب و لگن هدایت کنید.', en: 'Keep forearm vertical and sweep elbow back toward your hip.' },
      },
      {
        title: { fa: 'چرخاندن شدید کمر و شانه‌ها (حرکت اره برقی)', en: 'Excessive Torso Twisting' },
        whyItHappens: { fa: 'برداشتن دمبل بیش از حد سنگین.', en: 'Using a dumbbell too heavy to control cleanly.' },
        whyItMatters: { fa: 'تنش را از زیربغل می‌دزدد و به کمر فشار چرخشی می‌آورد.', en: 'Stresses the lumbar spine and steals lat tension.' },
        howToFix: { fa: 'وزنه را سبک‌تر کنید و هر دو شانه را موازی زمین نگه دارید.', en: 'Lighten the dumbbell and keep both shoulders level.' },
      },
    ],
    safetyConsiderations: {
      fa: 'این پنجمین حرکت پشت در روز ۲ است (۱۵ ست کشش). استفاده از تکیه‌گاه نیمکت (تک‌دست) ایمنی کمر را تضمین می‌کند و به شما اجازه می‌دهد با تمرکز کامل ست را تمام کنید.',
      en: 'This is your 5th back exercise (15 total pulling sets). Using bench support keeps your lower back fresh and safe.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'زیربغل دمبل روی نیمکت شیب‌دار (سینه روی نیمکت ۳۰ درجه)', en: 'Chest-Supported Incline Dumbbell Row' },
    ],
    harderVariations: [
      { fa: 'مکث ۲ ثانیه‌ای در بالا بدون تکیه‌گاه زانو (سه نقطه تماس)', en: 'Tripod Stance Row with 2s Top Pause' },
    ],
    warmupProtocol: {
      fa: 'عضلات پشت کاملاً گرم هستند؛ ۳ تا ۴ تکرار سبک برای پیدا کردن مسیر کشش به سمت لگن کافی است.',
      en: 'Back is fully warm; 3–4 light reps to groove the hip-pocket arc.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'machine_triceps_ext',
    dayId: 'day2',
    order: 6,
    nameFa: 'پشت بازو سیم‌کش (میله صاف)',
    nameEn: 'Cable Triceps Pushdown (Straight Bar)',
    prescribedSets: 3,
    targetReps: 10,
    equipmentCategory: 'cable',
    equipmentLabel: { fa: 'دستگاه سیم‌کش قرقره بالا با میله صاف', en: 'High-Pulley Cable Machine (Straight Bar)' },
    exerciseType: 'isolation',
    difficulty: 'beginner',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2.5,
    motionPattern: 'machine_triceps_ext',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['forearms'],
    whatItImproves: {
      fa: 'ایزوله‌سازی کلاسیک و فوق‌العاده مؤثر سر جانبی و میانی پشت بازو با تنش پیوسته سیم‌کش و کنترل دقیق آرنج.',
      en: 'Classic, effective isolation of the lateral and medial triceps heads with steady high-pulley cable tension.',
    },
    startingPosition: {
      fa: 'قرقره را در بالاترین نقطه قرار دهید و میله صاف ببندید. روبه‌روی دستگاه بایستید، کمی (حدود ۱۰ درجه) از لگن به جلو خم شوید، میله را با کف دست رو به پایین و عرض شانه بگیرید و آرنج‌ها را دقیقاً کنار پهلو قفل کنید.',
      en: 'Set pulley to the top notch with a straight bar. Stand facing the stack with a slight 10° hip lean, grip bar overhand at shoulder width, and pin elbows tight to your ribs.',
    },
    stepByStep: [
      {
        fa: 'شانه‌ها را به پایین و عقب نگه دارید و بازوها را کنار دنده‌ها کاملاً بی‌حرکت قفل کنید.',
        en: 'Keep shoulders down and lock upper arms motionless beside your ribs.',
      },
      {
        fa: 'با بازدم، فقط با صاف کردن آرنج‌ها میله صاف را مستقیم به سمت جلوی ران‌ها پایین فشار دهید.',
        en: 'Exhale and press the straight bar smoothly down toward your thighs strictly by extending your elbows.',
      },
      {
        fa: 'در پایین ۱ ثانیه مکث کنید و پشت بازو را سفت منقبض کنید بدون اینکه مچ‌ها بشکنند.',
        en: 'Pause 1 second at full extension, squeezing triceps firmly with neutral wrists.',
      },
      {
        fa: 'با دم، طی ۲ تا ۳ ثانیه میله را تا کمی بالاتر از زاویه ۹۰ درجه (تا جایی که آرنج‌ها تکان نخورند) بالا برگردانید.',
        en: 'Inhale and return slowly over 2–3 seconds to just above 90° elbow bend without letting elbows drift forward.',
      },
    ],
    breathing: {
      fa: 'بازدم هنگام فشار دادن میله به پایین؛ دم هنگام بازگشت آهسته به بالا.',
      en: 'Exhale pushing the bar down; inhale controlling it back up.',
    },
    rangeOfMotion: {
      fa: 'از خم شدن آرنج حدود ۱۰۰ تا ۱۱۰ درجه در بالا تا صاف شدن کامل و کنترل‌شده در پایین.',
      en: 'From ~100–110° elbow flexion at top to full controlled lockout at thighs.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1s',
      explanation: {
        fa: 'بالا رفتن آهسته (۲ تا ۳ ثانیه) و مکث ۱ ثانیه‌ای پایین، حداکثر پمپ پشت بازو را ایجاد می‌کند.',
        en: 'Controlled return and a 1s bottom squeeze deliver maximal triceps stimulus.',
      },
    },
    postureAlignment: {
      fa: 'قفسه سینه بالا، مچ‌ها صاف در خط ساعد، آرنج‌ها مثل لولا کنار پهلو ثابت بمانند.',
      en: 'Chest proud, straight wrists, elbows acting as fixed hinges beside ribs.',
    },
    bodyStabilization: {
      fa: 'کف پاها محکم روی زمین، شکم کمی منقبض؛ از خم کردن تنه روی میله خودداری کنید.',
      en: 'Feet grounded, abs lightly braced—never heave bodyweight over the bar.',
    },
    whereToFeel: {
      fa: 'انقباض قوی و سوزش واضح در پشت بازو (به‌ویژه بخش بیرونی پشت بازو).',
      en: 'Strong contraction and burn along the back and outer head of the triceps.',
    },
    whatNotToFeel: {
      fa: 'درد تیز نوک آرنج، خم شدن دردناک مچ یا خستگی شانه و سینه.',
      en: 'Sharp elbow tip pain, strained wrists, or chest/shoulder takeover.',
    },
    coachTips: [
      { fa: 'آرنج‌ها را به پهلو بچسبانید—فقط ساعد بالا و پایین برود.', en: 'Glue elbows to your ribs—only your forearms should move.' },
      { fa: 'مچ دست را صاف نگه دارید و با کف دست به پایین فشار دهید.', en: 'Keep wrists straight and press downward through the palms.' },
      { fa: 'در پایین ۱ ثانیه کامل مکث کنید.', en: 'Pause 1 full second at bottom lockout.' },
      { fa: 'نزدیک به قرقره بایستید تا خط کابل تقریباً عمودی بماند.', en: 'Stand close enough that the cable travels nearly straight vertically.' },
    ],
    mistakes: [
      {
        title: { fa: 'باز شدن آرنج‌ها به بیرون و هل‌دادن با وزن بدن', en: 'Flaring Elbows & Leaning Bodyweight Over the Bar' },
        whyItHappens: { fa: 'سنگین بودن بیش از حد وزنه سیم‌کش.', en: 'Loading too heavy on the stack.' },
        whyItMatters: { fa: 'حرکت را از پشت بازو به سینه و شانه منحرف می‌کند.', en: 'Turns triceps isolation into a sloppy shoulder/chest press.' },
        howToFix: { fa: 'وزنه را کم کنید و آرنج‌ها را کنار دنده‌ها قفل نگه دارید.', en: 'Lower the stack and pin elbows snugly to your sides.' },
      },
    ],
    safetyConsiderations: {
      fa: 'مفصل آرنج به گرم‌کردن حساس است؛ قبل از ست اول کاری یک ست سبک ۱۰ تکراری بزنید تا تاندون آرنج کاملاً گرم شود.',
      en: 'Always perform 1 light 10-rep warm-up set before working loads to lubricate elbow joints.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'پشت بازو سیم‌کش با طناب (فشار کمتر روی مچ)', en: 'Cable Rope Pushdown (wrist-friendly)' },
    ],
    harderVariations: [
      { fa: 'پشت بازو سیم‌کش تک‌دست یا مکث ۲ ثانیه‌ای پایین', en: 'Single-Arm Cable Pushdown or 2s Peak Hold' },
    ],
    warmupProtocol: {
      fa: '۱ ست سبک ۱۰ تا ۱۲ تکراری با ۴۰٪ وزنه کاری برای گرم‌کردن کامل تاندون آرنج.',
      en: '1 light 10–12 rep set at ~40% load to prepare elbow tendons.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'overhead_triceps_ext',
    dayId: 'day2',
    order: 7,
    nameFa: 'پشت بازو سوئیسی (بالای سر با یک دمبل)',
    nameEn: 'Seated Overhead Dumbbell Triceps Extension',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'dumbbell',
    equipmentLabel: { fa: 'یک دمبل جفت‌دست روی نیمکت نشسته', en: 'Single Dumbbell (Two-Hand) on Short-Back Bench' },
    exerciseType: 'isolation',
    difficulty: 'intermediate',
    restCategory: 'isolation',
    weightMode: 'total',
    weightIncrementKg: 2,
    motionPattern: 'overhead_triceps_ext',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['abs'],
    whatItImproves: {
      fa: 'هدف‌گیری تخصصی «سر دراز» عضله پشت بازو (بزرگ‌ترین بخش پشت بازو) با کشش عمیق بالای سر توسط یک دمبل جفت‌دست.',
      en: 'Targets the long head of the triceps—its largest portion—through a deep overhead stretch using one shared dumbbell.',
    },
    startingPosition: {
      fa: 'نشسته روی نیمکت با پشتی کوتاه، کمر صاف و شکم منقبض. صفحه بالایی یک دمبل را به شکل الماس بین هر دو کف دست بگیرید، دمبل را بالای سر ببرید و بازوها را عمودی نزدیک گوش‌ها قفل کنید.',
      en: 'Seated upright on a short-back bench with abs braced. Cup the top plate of a single dumbbell with both palms in a diamond grip, hold overhead, and lock upper arms vertically beside ears.',
    },
    stepByStep: [
      {
        fa: 'بازوها را در موقعیت عمودی بالای سر ثابت و قفل کنید.',
        en: 'Lock your upper arms vertically beside your head.',
      },
      {
        fa: 'با دم، فقط از مفصل آرنج خم شوید و وزنه را به آرامی پشت سر پایین ببرید تا کشش عمیقی در پشت بازو حس کنید.',
        en: 'Inhale and hinge strictly at the elbows, lowering the weight slowly behind your head into a deep triceps stretch.',
      },
      {
        fa: 'در پایین نیم ثانیه مکث کنترل‌شده کنید (مراقب برخورد وزنه با پشت گردن باشید).',
        en: 'Pause 0.5 seconds at the bottom stretch (keep clearance from head/neck).',
      },
      {
        fa: 'با بازدم، آرنج‌ها را به سمت سقف صاف کنید و در بالا پشت بازو را منقبض کنید بدون اینکه آرنج‌ها خیلی به طرفین باز شوند.',
        en: 'Exhale and extend elbows toward the ceiling, squeezing triceps at the top without excessive elbow flare.',
      },
    ],
    breathing: {
      fa: 'دم هنگام پایین بردن وزنه پشت سر؛ بازدم هنگام پرس به بالا.',
      en: 'Inhale while lowering behind your head; exhale while extending overhead.',
    },
    rangeOfMotion: {
      fa: 'از کشش عمیق پشت بازو (ساعد پایین‌تر از زاویه ۹۰ درجه) تا نزدیک صاف شدن کامل آرنج‌ها در بالا.',
      en: 'From deep elbow flexion (past 90° stretch) to smooth near-lockout overhead.',
    },
    tempo: {
      eccentric: '3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'حرکات بالای سر پشت بازو کشش بالایی روی تاندون آرنج دارند؛ پایین‌آوردن ۳ ثانیه‌ای ایمنی و رشد را تضمین می‌کند.',
        en: 'Overhead extensions heavily stretch the elbow tendon—a 3s controlled lowering keeps joints happy and maximizes growth.',
      },
    },
    postureAlignment: {
      fa: 'ستون فقرات خنثی، شکم منقبض تا کمر بیش از حد قوس نگیرد، سر صاف (چانه به سینه نچسبد).',
      en: 'Neutral spine with braced abs (avoid excessive back arch), head neutral without dropping chin.',
    },
    bodyStabilization: {
      fa: 'پاها محکم روی زمین و باسن ثابت روی نیمکت.',
      en: 'Feet planted wide and solid; glutes anchored on seat.',
    },
    whereToFeel: {
      fa: 'کشش عمیق و قوی در بخش داخلی و پشتی بازو (سر دراز ترایسپس).',
      en: 'Deep stretch and burn along the back/inner portion of the upper arm (triceps long head).',
    },
    whatNotToFeel: {
      fa: 'درد تیز داخل مفصل آرنج، فشار در مهره‌های کمر یا درد در مفصل شانه.',
      en: 'Sharp inner/back elbow joint pain, lower-back pinching, or shoulder impingement.',
    },
    coachTips: [
      { fa: 'وزنه را آهسته و کنترل‌شده پایین بیاورید—هیچ‌وقت در پایین ضربه نزنید.', en: 'Lower slowly—never bounce out of the stretched bottom.' },
      { fa: 'دنده‌ها را پایین و شکم را سفت نگه دارید تا کمر قوس شدید نگیرد.', en: 'Brace your abs and tuck ribs down to protect your lower back.' },
      { fa: 'اگر آرنج درد گرفت، نسخه سیم‌کش طناب بالای سر را امتحان کنید.', en: 'If elbows feel cranky, switch to the Overhead Cable Rope variation.' },
      { fa: 'وزنه سبک‌تر انتخاب کنید؛ ۸ تکرار با کنترل ۳ ثانیه‌ای بسیار مؤثرتر از وزنه سنگین است.', en: 'Stay conservative—8 strict reps with 3s lowering beats heavy ego weight.' },
    ],
    mistakes: [
      {
        title: { fa: 'باز شدن شدید آرنج‌ها به دو طرف و تبدیل حرکت به پرس شانه', en: 'Wide Elbow Flare & Turning Into a Press' },
        whyItHappens: { fa: 'انتخاب وزنه سنگین‌تر از توان پشت بازو یا خشکی شانه.', en: 'Excessive load or tight lats/shoulders.' },
        whyItMatters: { fa: 'فشار پیچشی نامناسبی به مفصل آرنج وارد کرده و کارایی سر دراز را کم می‌کند.', en: 'Twists the elbow joint and reduces long-head triceps work.' },
        howToFix: { fa: 'وزنه را سبک کنید و آرنج‌ها را تا حد راحت به سمت جلو/داخل هدایت کنید.', en: 'Drop weight and keep elbows pointed mostly forward.' },
      },
      {
        title: { fa: 'قوس بیش از حد کمر و جلو افتادن سر', en: 'Hyperextending Lower Back & Dropping Head Forward' },
        whyItHappens: { fa: 'ضعف انعطاف شانه بالای سر و جبران با کمر و گردن.', en: 'Compensating for limited overhead shoulder mobility.' },
        whyItMatters: { fa: 'ایجاد درد کمر و کشیدگی مهره‌های گردنی.', en: 'Strains lumbar spine and cervical neck.' },
        howToFix: { fa: 'روی نیمکت با پشتی تکیه دهید، شکم را سفت کنید و یا مدل سیم‌کش/خوابیده را انتخاب کنید.', en: 'Use a back support, brace core hard, or switch to cable/lying variation.' },
      },
    ],
    safetyConsiderations: {
      fa: 'برای قرار دادن دمبل بالای سر و پایین آوردن آن در پایان ست، اول دمبل را روی شانه بگذارید سپس روی ران بیاورید—هیچ‌وقت از پشت سر مستقیم رها نکنید.',
      en: 'Always bring the dumbbell to your shoulder then lap when finishing—never drop it from behind your head.',
    },
    spotterGuidance: {
      fa: 'در نسخه هالتر EZ سنگین، یار کمکی برای تحویل دادن و گرفتن میله بسیار مفید است.',
      en: 'A spotter helps hand off and receive an EZ-bar cleanly on heavier sets.',
    },
    easierVariations: [
      { fa: 'پشت بازو سیم‌کش بالای سر با طناب', en: 'Overhead Cable Rope Extension' },
      { fa: 'پشت بازو تک‌دمبل سبک (یک‌دست در یک زمان)', en: 'Single-Arm Light Dumbbell Overhead Extension' },
    ],
    harderVariations: [
      { fa: 'مکث ۱ ثانیه‌ای در پایین‌ترین نقطه کشش با تمپوی ۳ ثانیه', en: 'Paused Stretched-Position Overhead Extension' },
    ],
    warmupProtocol: {
      fa: 'پشت بازو از حرکت قبل گرم است؛ ۵ تکرار بسیار سبک برای تست انعطاف شانه و راحتی آرنج در حالت بالای سر.',
      en: 'Triceps are warm; perform 5 very light reps to verify overhead shoulder and elbow comfort.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'StrengthLog', 'ACE Fitness'],
  },
  {
    id: 'bench_dips',
    dayId: 'day2',
    order: 8,
    nameFa: 'دیپ رو نیمکت',
    nameEn: 'Bench Dips',
    prescribedSets: 3,
    targetReps: 8,
    equipmentCategory: 'bench',
    equipmentLabel: { fa: 'نیمکت تخت پایدار', en: 'Sturdy Flat Bench' },
    exerciseType: 'compound',
    difficulty: 'intermediate',
    restCategory: 'moderate_compound',
    weightMode: 'bodyweight_optional',
    weightIncrementKg: 0,
    motionPattern: 'bench_dips',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['front_delts', 'chest'],
    whatItImproves: {
      fa: 'قدرت هل‌دادن عمودی با وزن بدن برای پشت بازو در تکرارهای کنترل‌شده (به شرط رعایت دقیق عمق ایمن شانه).',
      en: 'Bodyweight triceps pushing strength when performed with strict shoulder posture and safe depth.',
    },
    startingPosition: {
      fa: 'پشت به نیمکت، کف دست‌ها به عرض شانه روی لبه نیمکت (انگشتان رو به جلو یا کمی مایل به بیرون برای راحتی شانه). باسن نزدیک لبه نیمکت، سینه بالا و شانه‌ها به عقب و پایین. زانوها خم (راحت‌تر) یا پاها صاف.',
      en: 'Hands shoulder-width on bench edge behind you (fingers forward or angled slightly out for shoulder comfort). Keep hips close to the bench, chest proud, shoulders pulled back and down. Knees bent (easier) or legs extended.',
    },
    stepByStep: [
      {
        fa: 'قبل از پایین رفتن، شانه‌ها را عمداً به سمت عقب و پایین قفل کنید و سینه را بالا بدهید.',
        en: 'Before descending, consciously pull shoulders back and down with chest proud.',
      },
      {
        fa: 'با دم، آرنج‌ها را مستقیم به عقب خم کنید و باسن را مماس با لبه نیمکت پایین ببرید.',
        en: 'Inhale and bend elbows straight backward, gliding your hips close to the bench edge.',
      },
      {
        fa: 'توقف ایمن: دقیقاً زمانی که بازوها موازی زمین شدند (زاویه آرنج حدود ۹۰ درجه) توقف کنید—پایین‌تر نروید تا به جلوی شانه فشار نیاید.',
        en: 'Safe bottom limit: stop once upper arms reach parallel (~90° elbow bend)—do not drop deeper to protect the anterior shoulder.',
      },
      {
        fa: 'با بازدم، با فشار کف دست‌ها به بالا برگردید و پشت بازو را منقبض کنید.',
        en: 'Exhale and press back up strongly through the triceps.',
      },
    ],
    breathing: {
      fa: 'دم هنگام پایین رفتن کنترل‌شده؛ بازدم هنگام پرس به بالا.',
      en: 'Inhale lowering under control; exhale pressing back up.',
    },
    rangeOfMotion: {
      fa: 'پایین‌رفتن تا زاویه ۹۰ درجه آرنج (بازو موازی زمین) تا صاف شدن کنترل‌شده آرنج در بالا.',
      en: 'Lower to ~90° elbow bend (upper arms parallel to floor) and press to near lockout.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '0.5s',
      concentric: '1s',
      explanation: {
        fa: 'کنترل سرعت در پایین‌رفتن کلید پیشگیری از آسیب مفصل شانه در دیپ نیمکت است.',
        en: 'Controlled descent is vital to prevent anterior shoulder strain in bench dips.',
      },
    },
    postureAlignment: {
      fa: 'قفسه سینه بالا، شانه‌ها دور از گوش و عقب، کمر نزدیک به لبه نیمکت (جلو نرود).',
      en: 'Chest proud, shoulders depressed and retracted, back staying close to the bench.',
    },
    bodyStabilization: {
      fa: 'پاشنه پاها محکم روی زمین و شکم ملایم منقبض.',
      en: 'Heels planted firmly and abs lightly braced.',
    },
    whereToFeel: {
      fa: 'انقباض قوی در کل عضله پشت بازو.',
      en: 'Strong work directly in the triceps.',
    },
    whatNotToFeel: {
      fa: 'درد تیز، سوزش یا احساس کشیدگی ناخوشایند در جلوی مفصل شانه (در صورت بروز، فوری حرکت را متوقف کرده و از جایگزین ایمن‌تر استفاده کنید).',
      en: 'Sharp front-shoulder pinching or anterior joint stretch—stop immediately and use a safer alternative if felt.',
    },
    coachTips: [
      { fa: 'باسن را نزدیک لبه نیمکت نگه دارید—از نیمکت فاصله نگیرید.', en: 'Keep hips hugging close to the bench edge.' },
      { fa: 'پایین‌تر از زاویه ۹۰ درجه آرنج نروید!', en: 'Stop at 90° elbow bend—never sink excessively deep.' },
      { fa: 'شانه‌ها را به سمت گوش رها نکنید و به جلو گرد نشوند.', en: 'Never let shoulders shrug up or roll forward.' },
      { fa: 'انگشتان را کمی به بیرون بچرخانید تا فشار از جلوی شانه کمتر شود.', en: 'Turn fingers slightly outward for more shoulder-friendly tracking.' },
    ],
    mistakes: [
      {
        title: { fa: 'پایین رفتن بیش از حد و چرخیدن شانه‌ها به جلو', en: 'Dropping Too Deep & Rolling Shoulders Forward' },
        whyItHappens: { fa: 'تصور اشتباه اینکه عمق بیشتر همیشه بهتر است.', en: 'Assuming deeper is always better on bench dips.' },
        whyItMatters: { fa: 'دیپ نیمکت دست‌ها را در وضعیت چرخش داخلی پشت بدن قرار می‌دهد؛ عمق زیاد فشار شدیدی به کپسول جلوی شانه وارد می‌کند.', en: 'Bench dips place shoulders in internal rotation + extension; excessive depth heavily stresses the anterior shoulder capsule.' },
        howToFix: { fa: 'عمق را به ۹۰ درجه محدود کنید و سینه را بالا نگه دارید؛ یا در صورت ناراحتی به دیپ موازی/سیم‌کش تغییر دهید.', en: 'Cap depth at 90° with chest proud, or swap to parallel-bar dips / cable pushdowns if uncomfortable.' },
      },
      {
        title: { fa: 'دور شدن باسن از نیمکت', en: 'Drifting Hips Away From the Bench' },
        whyItHappens: { fa: 'جلو گذاشتن بیش از حد پاها و سُر خوردن بدن به جلو.', en: 'Setting feet too far forward.' },
        whyItMatters: { fa: 'اهرم فشار روی شانه را به شدت افزایش می‌دهد.', en: 'Dramatically increases shoulder joint shear.' },
        howToFix: { fa: 'پشت خود را تقریباً مماس با لبه نیمکت بالا و پایین ببرید.', en: 'Keep your back gliding just inches from the bench edge.' },
      },
    ],
    safetyConsiderations: {
      fa: 'هشدار ایمنی مربی: دیپ نیمکت برای برخی افراد با سابقه درد شانه می‌تواند ناراحت‌کننده باشد. اگر با وجود رعایت عمق ۹۰ درجه و عقب نگه‌داشتن شانه‌ها هنوز در جلوی شانه ناراحتی حس می‌کنید، با خیال راحت آن را با «پشت بازو دیپ دستگاه نشسته» یا «پرس دست‌جمع دمبل» جایگزین کنید.',
      en: 'Coach safety note: Bench dips can irritate sensitive anterior shoulders. If you feel front-shoulder discomfort even at 90° with good posture, substitute Seated Dip Machine or Close-Grip Dumbbell Press.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست؛ برای امنیت بیشتر زانوها را خم نگه دارید.',
      en: 'No spotter needed; bend knees to scale load down immediately.',
    },
    easierVariations: [
      { fa: 'دیپ نیمکت با زانوهای خم و کف پا کامل روی زمین', en: 'Bent-Knee Bench Dips (feet flat)' },
      { fa: 'دستگاه دیپ نشسته (Seated Dip Machine) — ایمن‌تر برای شانه', en: 'Seated Dip Machine (more shoulder-friendly)' },
    ],
    harderVariations: [
      { fa: 'دیپ نیمکت با پاهای صاف و تمپوی ۳ ثانیه پایین‌رفتن', en: 'Straight-Leg Slow-Tempo Bench Dips' },
      { fa: 'دیپ روی میله موازی (Parallel Bar Dips) با تنه عمودی', en: 'Parallel Bar Triceps Dips (upright torso)' },
    ],
    warmupProtocol: {
      fa: 'پشت بازو کاملاً گرم است؛ ۳ تکرار آزمایشی با زانوی خم برای چک کردن راحتی شانه قبل از ست اصلی.',
      en: 'Triceps are warm; do 3 bent-knee test reps to confirm comfortable shoulder alignment.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
  {
    id: 'back_extensions',
    dayId: 'day2',
    order: 9,
    nameFa: 'فیله کمر',
    nameEn: 'Back Extensions',
    prescribedSets: 3,
    targetReps: 15,
    equipmentCategory: 'machine',
    equipmentLabel: { fa: 'میز فیله کمر ۴۵ درجه (هایپراکستنشن)', en: '45° Back Extension / Roman Chair' },
    exerciseType: 'compound',
    difficulty: 'beginner',
    restCategory: 'abs',
    weightMode: 'bodyweight_optional',
    weightIncrementKg: 2.5,
    motionPattern: 'back_extension',
    primaryMuscles: ['lower_back', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    whatItImproves: {
      fa: 'تقویت زنجیره خلفی: عضلات راست‌کننده ستون فقرات (فیله کمر)، باسن و همسترینگ برای حفاظت از کمر و بهبود پایداری در اسکوات و حرکات پارویی.',
      en: 'Strengthens the posterior chain—spinal erectors, glutes, and hamstrings—building lower-back resilience.',
    },
    startingPosition: {
      fa: 'پد بالایی را دقیقاً زیر چین لگن (استخوان لگن آزاد برای خم شدن باشد، نه روی شکم!) تنظیم کنید. پاشنه‌ها محکم زیر غلطک، پاها صاف و کمی باز، دست‌ها ضربدری روی سینه.',
      en: 'Set top pad just below your hip crease so your pelvis can hinge freely (never pressing into your belly). Anchor heels firmly, legs straight, hands crossed over chest.',
    },
    stepByStep: [
      {
        fa: 'ستون فقرات را کاملاً صاف و خنثی نگه دارید و شکم را کمی منقبض کنید.',
        en: 'Set a neutral, straight spine and lightly brace your abs.',
      },
      {
        fa: 'با دم، از مفصل لگن به آرامی به سمت پایین خم شوید (مثل یک لولا) تا کشش ملایمی در پشت ران و باسن حس کنید.',
        en: 'Inhale and hinge smoothly downward from your hips until you feel a comfortable stretch in hamstrings and glutes.',
      },
      {
        fa: 'با بازدم، با منقبض کردن باسن و عضلات کمر، بالاتنه را به بالا بیاورید.',
        en: 'Exhale and squeeze glutes and spinal erectors to lift your torso upward.',
      },
      {
        fa: 'مهم: دقیقاً زمانی که بدن از سر تا پاشنه در یک خط صاف قرار گرفت توقف کنید! کمر را به عقب بیش از حد قوس ندهید.',
        en: 'Crucial: stop once your torso forms a straight line with your legs—never hyperextend backward past neutral!',
      },
    ],
    breathing: {
      fa: 'دم هنگام پایین رفتن کنترل‌شده؛ بازدم هنگام بالا آمدن تا خط صاف.',
      en: 'Inhale lowering under control; exhale rising to a straight body line.',
    },
    rangeOfMotion: {
      fa: 'از خم شدن راحت لگن تا زاویه حدود ۷۰ تا ۹۰ درجه، تا رسیدن به یک خط صاف (۱۸۰ درجه) بین پاها و تنه—نه بیشتر.',
      en: 'From comfortable hip hinge (~70–90°) up to a straight 180° line—stopping at neutral without arching back.',
    },
    tempo: {
      eccentric: '2-3s',
      pause: '1s',
      concentric: '1-2s',
      explanation: {
        fa: 'اجرای آرام با ۱ ثانیه مکث در خط صاف، ایمنی مهره‌های کمر را به حداکثر می‌رساند.',
        en: 'Smooth 2–3s lowering and 1s neutral hold maximize safety and muscular endurance.',
      },
    },
    postureAlignment: {
      fa: 'چانه کمی جمع و گردن در راستای ستون فقرات (سر را به عقب پرتاب نکنید)، پشت صاف.',
      en: 'Neutral neck aligned with spine (never whip your head back), flat back.',
    },
    bodyStabilization: {
      fa: 'مچ پاها و ساق‌ها محکم پشت پد پایین قفل باشند.',
      en: 'Keep heels and calves securely pressed against the foot rollers.',
    },
    whereToFeel: {
      fa: 'انقباض متوازن و خستگی عضلانی گرم در دو طرف ستون فقرات کمری، عضلات باسن و پشت ران.',
      en: 'Smooth muscular engagement along the lower-back erectors, glutes, and upper hamstrings.',
    },
    whatNotToFeel: {
      fa: 'فشار تیز نقطه‌ای یا گیر افتادن مهره‌ها در گودی کمر (نشانه بالا رفتن بیش از حد و هایپراکستنشن).',
      en: 'Sharp compressive pinching in the lower spine (sign of over-arching past straight alignment).',
    },
    coachTips: [
      { fa: 'پد باید زیر خط تاشدن لگن باشد، نه زیر شکم.', en: 'Position the pad below your hip crease, never against your stomach.' },
      { fa: 'فقط تا یک خط صاف بالا بیایید—کمر را به عقب نشکنید!', en: 'Stop at a straight body line—never hyperextend backward!' },
      { fa: 'باسن را در بالای حرکت منقبض کنید.', en: 'Squeeze your glutes firmly at the top.' },
      { fa: 'اول ۱۵ تکرار با وزن بدن را کامل و روان بزنید؛ عجله‌ای برای گرفتن صفحه وزنه نیست.', en: 'Master 3×15 clean bodyweight reps before ever holding a weight plate.' },
    ],
    mistakes: [
      {
        title: { fa: 'قوس دادن بیش از حد کمر به عقب (هایپراکستنشن)', en: 'Hyperextending Past Neutral at the Top' },
        whyItHappens: { fa: 'باور قدیمی و اشتباه که هرچه بیشتر عقب بروید فیله قوی‌تر می‌شود.', en: 'Old myth that arching way back works the lower back harder.' },
        whyItMatters: { fa: 'مفاصل فاست مهره‌های کمری را به هم فشرده کرده و باعث کمردرد می‌شود.', en: 'Compresses lumbar facet joints and triggers low-back irritation.' },
        howToFix: { fa: 'در آینه یا با حس بدن، درست در خط صاف متوقف شوید و ۱ ثانیه باسن را منقبض نگه دارید.', en: 'Stop cleanly in a straight line from head to heels and hold 1s.' },
      },
      {
        title: { fa: 'تاب خوردن سریع بالا و پایین', en: 'Bouncing Up and Down Quickly' },
        whyItHappens: { fa: 'عجله در تمام کردن ۱۵ تکرار آخر جلسه.', en: 'Rushing through the final 15-rep exercise of Day 2.' },
        whyItMatters: { fa: 'نیروی برشی ناگهانی به دیسک‌های کمر وارد می‌کند.', en: 'Creates sudden shear forces on lumbar tissues.' },
        howToFix: { fa: 'هر تکرار را با ۲ ثانیه پایین‌رفتن و ۱ ثانیه مکث در خط صاف اجرا کنید.', en: 'Use a strict 2s down, 1s neutral pause rhythm.' },
      },
    ],
    safetyConsiderations: {
      fa: 'اگر سابقه دیسک کمر یا درد حاد کمری دارید، پیش از اجرای حرکت با فیزیوتراپیست مشورت کنید و یا از حرکت Bird-Dog و پل باسن (Glute Bridge) به عنوان شروع ایمن‌تر استفاده کنید.',
      en: 'If you have acute disc or low-back injury history, consult a clinician first and consider starting with Bird-Dogs or Glute Bridges.',
    },
    spotterGuidance: {
      fa: 'نیازی به یار کمکی نیست.',
      en: 'No spotter needed.',
    },
    easierVariations: [
      { fa: 'پل باسن روی زمین (Glute Bridge) یا Bird-Dog', en: 'Floor Glute Bridge or Bird-Dog' },
      { fa: 'فیله کمر با دامنه کوتاه‌تر و دست‌ها روی ران', en: 'Short-range Back Extension with hands on thighs' },
    ],
    harderVariations: [
      { fa: 'فیله کمر با مکث ۲ ثانیه‌ای در خط صاف', en: '2-Second Isometric Top Hold Back Extension' },
      { fa: 'بغل کردن صفحه وزنه سبک روی سینه پس از تسلط کامل بر وزن بدن', en: 'Weighted Back Extension (hugging light plate to chest)' },
    ],
    warmupProtocol: {
      fa: '۵ تکرار نرم با دامنه نصفه برای تنظیم دقیق ارتفاع پد زیر لگن.',
      en: '5 gentle half-range reps to verify pad height sits cleanly beneath your hip crease.',
    },
    referenceSources: ['ExRx.net', 'MuscleWiki', 'ACE Fitness', 'StrengthLog'],
  },
];
