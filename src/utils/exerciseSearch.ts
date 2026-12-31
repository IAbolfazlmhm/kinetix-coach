// Precomputed search & short-label index so filtering 81 exercises is O(1) string work per card.
import { ALL_EXERCISES, MUSCLE_LABELS } from '../data/workoutPlan';
import { EquipmentCategory, Language, MuscleId } from '../types/workout';

export const EQUIPMENT_LABELS: Record<EquipmentCategory, { fa: string; en: string }> = {
  bodyweight: { fa: 'وزن بدن', en: 'Bodyweight' },
  barbell: { fa: 'هالتر', en: 'Barbell' },
  dumbbell: { fa: 'دمبل', en: 'Dumbbell' },
  machine: { fa: 'دستگاه', en: 'Machine' },
  cable: { fa: 'سیم‌کش', en: 'Cable' },
  bench: { fa: 'نیمکت', en: 'Bench' },
};

export const EQUIPMENT_KEYS = Object.keys(EQUIPMENT_LABELS) as EquipmentCategory[];

export const AVAILABLE_PRIMARY_MUSCLES: MuscleId[] = (() => {
  const seen = new Set<MuscleId>();
  for (const ex of ALL_EXERCISES) {
    for (const m of ex.primaryMuscles) seen.add(m);
  }
  return Array.from(seen);
})();

export const MUSCLE_SHORT_LABEL: Record<MuscleId, { fa: string; en: string }> = (() => {
  const out = {} as Record<MuscleId, { fa: string; en: string }>;
  for (const key of Object.keys(MUSCLE_LABELS) as MuscleId[]) {
    out[key] = {
      fa: MUSCLE_LABELS[key].fa.split(' (')[0],
      en: MUSCLE_LABELS[key].en.split(' (')[0],
    };
  }
  return out;
})();

function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\u200b\u200d\s\-_()+/]+/g, ' ')
    .trim();
}

const PERSIAN_GYM_ALIASES: Record<string, string> = {
  incline_dumbbell_press: 'پرس بالا سینه دمبل پرس بالاسینه دمبل',
  incline_machine_chest_press: 'دستگاه بالا سینه پرس بالا سینه دستگاه همگرا هامر',
  incline_neutral_db_press: 'دمبل موازی بالا پرس بالا سینه دمبل موازی چسبیده هگز',
  barbell_bench_press: 'پرس سینه تخت هالتر پرس تخت',
  chest_fly: 'فلای دستگاه فلای سینه پک دک',
  push_ups: 'شنا شنا سوئدی',
  parallel_bar_dips: 'پارالل دیپ پارالل',
  high_cable_crossover: 'کراس اور از بالا کراس‌اوور بالا',
  overhead_cable_triceps_ext: 'پشت بازو اورهد سیم کش طنابی بالای سر',
  close_grip_bench_press: 'پشت بازو پرسی پرس دست جمع',
  close_grip_push_up: 'شنا دست جمع الماسی',
  smith_seated_shoulder_press: 'پرس سرشانه نشسته اسمیت',
  reverse_grip_ohp: 'سرشانه هالتر مچ برعکس',
  arnold_press: 'دمبل چرخشی آرنولدی',
  db_lateral_raise: 'نشر دمبل دراپ ست نشر جانب',
  cable_rear_delt_crossover: 'سیم کش ضربدری روبرو خلفی شانه',
  barbell_upright_row: 'کول هالتر',
  barbell_bicep_curl: 'جلو بازو هالتر',
  barbell_curl_half_full: 'جلو بازو هالتر نیمه پایین کامل ۲۱',
  cable_preacher_curl: 'جلو بازو لاری سیم کش',
  alternating_dumbbell_curl: 'جلو بازو دمبل تناوبی چرخشی',
  wide_grip_lat_pulldown: 'لت از جلو سیم کش زیربغل لت',
  seated_cable_row: 'قایقی دست جمع زیربغل قایقی',
  wide_grip_pull_up: 'بارفیکس دست باز',
  leg_extension: 'جلو پا دستگاه جلوپا',
  smith_machine_squat: 'اسکوات اسمیت اسکوآت اسمیت',
  hack_squat_machine: 'هاگ پا تمرکزی هاک اسکوات هاگ پا',
  seated_calf_raise: 'ساق پا نشسته ساق نشسته',
  dumbbell_sumo_squat: 'داخل پا دمبل سومو اسکوات دمبل اسکات پا باز دمبل',
  standing_calf_raise: 'ساق ایستاده ساق پا ایستاده',
  machine_behind_neck_press: 'سرشانه دستگاه از پشت پرس سرشانه دستگاه از پشت',
  incline_rear_delt_raise: 'نشر خم میز شیب دار دست صاف نشر خم روی میز',
  single_arm_cable_rear_delt: 'نشر خم تک سیم از پایین خلفی تک دست سیم کش',
  neutral_db_shoulder_press: 'دمبل موازی سرشانه دمبل موازی پرس سرشانه دمبل موازی',
  hanging_leg_raise: 'زیرشکم بارفیکس زیر شکم بارفیکس',
  floor_crunch: 'شکم کرانچ کرانچ روی زمین',
  jump_rope: 'طناب طناب زدن کاردیو',
  wide_grip_cable_row: 'زیربغل پارویی دست پهن پارویی دست باز',
  incline_db_row: 'زیربغل جفت دمبل خم میز شیب دار زیربغل سینه تکیه',
  vbar_lat_pulldown: 'زیربغل لت گیره دوبل لت دست جمع گیره وی',
  dumbbell_pullover: 'زیربغل پلارودمبل پلاور دمبل پول اور دمبل',
  lying_barbell_triceps_ext: 'پشت بازو هالتر خوابیده اسکال کراشر پشت بازو خوابیده',
  neck_flexion: 'گردن تمرین گردن عضلات گردن',
  incline_dumbbell_fly: 'قفسه بالا دمبل فلای بالا سینه دمبل',
  decline_barbell_bench: 'زیر سینه هالتر پرس زیرسینه هالتر',
  close_grip_barbell_curl: 'جلو بازو هالتر دست جمع جلوبازو هالتر جمع',
  barbell_wrist_curl: 'ساعد هالتر مچ هالتر ساعد نشسته',
};

const SEARCH_TEXT_BY_ID: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const ex of ALL_EXERCISES) {
    const muscleStr = ex.primaryMuscles
      .concat(ex.secondaryMuscles)
      .map((m) => `${MUSCLE_LABELS[m].fa} ${MUSCLE_LABELS[m].en}`)
      .join(' ');
    const alias = PERSIAN_GYM_ALIASES[ex.id] ?? '';
    const combined = `${ex.nameFa} ${ex.nameEn} ${ex.equipmentLabel.fa} ${ex.equipmentLabel.en} ${muscleStr} ${alias}`;
    const norm = normalizeSearchText(combined);
    // Store both spaced and compact (no spaces) so "سیمکش" matches "سیم‌کش" and "بالاسینه" matches "بالا سینه"
    map[ex.id] = `${norm} ${norm.replace(/ /g, '')}`;
  }
  return map;
})();

export function matchesExerciseQuery(exerciseId: string, rawQuery: string): boolean {
  const q = normalizeSearchText(rawQuery);
  if (!q) return true;
  const hay = SEARCH_TEXT_BY_ID[exerciseId];
  if (!hay) return false;
  return hay.includes(q) || hay.includes(q.replace(/ /g, ''));
}

export function getShortMuscleLabel(muscle: MuscleId, lang: Language): string {
  return MUSCLE_SHORT_LABEL[muscle]?.[lang] ?? muscle;
}
