// Precomputed search & short-label index so filtering 55 exercises is O(1) string work per card.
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

const SEARCH_TEXT_BY_ID: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const ex of ALL_EXERCISES) {
    const muscleStr = ex.primaryMuscles
      .concat(ex.secondaryMuscles)
      .map((m) => `${MUSCLE_LABELS[m].fa} ${MUSCLE_LABELS[m].en}`)
      .join(' ');
    map[ex.id] =
      `${ex.nameFa} ${ex.nameEn} ${ex.equipmentLabel.fa} ${ex.equipmentLabel.en} ${muscleStr}`.toLowerCase();
  }
  return map;
})();

export function matchesExerciseQuery(exerciseId: string, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const hay = SEARCH_TEXT_BY_ID[exerciseId];
  return hay ? hay.includes(normalizedQuery) : false;
}

export function getShortMuscleLabel(muscle: MuscleId, lang: Language): string {
  return MUSCLE_SHORT_LABEL[muscle]?.[lang] ?? muscle;
}
