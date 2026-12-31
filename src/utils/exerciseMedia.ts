import { Language, MuscleId } from '../types/workout';

export type MuscleCategoryId = 'all' | 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core';

export const MUSCLE_CATEGORY_OPTIONS: {
  id: MuscleCategoryId;
  label: Record<Language, string>;
  image?: string;
  muscles: MuscleId[];
}[] = [
  { id: 'all', label: { fa: 'همه', en: 'All' }, muscles: [] },
  {
    id: 'chest',
    label: { fa: 'سینه', en: 'Chest' },
    image: '/images/cat-chest.webp',
    muscles: ['chest', 'upper_chest'],
  },
  {
    id: 'back',
    label: { fa: 'پشت', en: 'Back' },
    image: '/images/cat-back.webp',
    muscles: ['lats', 'mid_back', 'lower_back', 'traps'],
  },
  {
    id: 'legs',
    label: { fa: 'پا', en: 'Legs' },
    image: '/images/cat-legs.webp',
    muscles: ['quads', 'hamstrings', 'glutes', 'calves', 'hip_flexors'],
  },
  {
    id: 'shoulders',
    label: { fa: 'سرشانه', en: 'Shoulders' },
    image: '/images/cat-shoulders.webp',
    muscles: ['front_delts', 'side_delts', 'rear_delts'],
  },
  {
    id: 'arms',
    label: { fa: 'بازو', en: 'Arms' },
    image: '/images/cat-arms.webp',
    muscles: ['biceps', 'brachialis', 'triceps', 'forearms'],
  },
  {
    id: 'core',
    label: { fa: 'شکم', en: 'Core' },
    image: '/images/cat-core.webp',
    muscles: ['abs'],
  },
];

const MUSCLE_TO_IMAGE: Record<MuscleId, string> = {
  chest: '/images/cat-chest.webp',
  upper_chest: '/images/cat-chest.webp',
  lats: '/images/cat-back.webp',
  mid_back: '/images/cat-back.webp',
  lower_back: '/images/cat-back.webp',
  traps: '/images/cat-back.webp',
  quads: '/images/cat-legs.webp',
  hamstrings: '/images/cat-legs.webp',
  glutes: '/images/cat-legs.webp',
  calves: '/images/cat-legs.webp',
  hip_flexors: '/images/cat-legs.webp',
  front_delts: '/images/cat-shoulders.webp',
  side_delts: '/images/cat-shoulders.webp',
  rear_delts: '/images/cat-shoulders.webp',
  biceps: '/images/cat-arms.webp',
  brachialis: '/images/cat-arms.webp',
  triceps: '/images/cat-arms.webp',
  forearms: '/images/cat-arms.webp',
  abs: '/images/cat-core.webp',
};

export function getExerciseThumbImage(primaryMuscles: MuscleId[]): string {
  const first = primaryMuscles[0];
  return (first && MUSCLE_TO_IMAGE[first]) || '/images/cat-chest.webp';
}

export function getMuscleCategoryImage(category: Exclude<MuscleCategoryId, 'all'>): string {
  const found = MUSCLE_CATEGORY_OPTIONS.find((c) => c.id === category);
  return found?.image ?? '/images/cat-chest.webp';
}
