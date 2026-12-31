import React, { useDeferredValue, useMemo, useState } from 'react';
import { Bookmark, Check, Plus, Search, X } from 'lucide-react';
import { EquipmentCategory, Exercise, Language, MuscleId } from '../types/workout';
import { ALL_EXERCISES } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';
import {
  AVAILABLE_PRIMARY_MUSCLES,
  EQUIPMENT_KEYS,
  EQUIPMENT_LABELS,
  getShortMuscleLabel,
  matchesExerciseQuery,
} from '../utils/exerciseSearch';

interface ExercisePickerModalProps {
  lang: Language;
  title?: string;
  alreadyAddedIds?: string[];
  favoriteIds: string[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
}

const PickerRow = React.memo<{
  ex: Exercise;
  lang: Language;
  isAdded: boolean;
  onPick: (exercise: Exercise) => void;
}>(({ ex, lang, isAdded, onPick }) => (
  <div className="kx-virtual-row flex items-center justify-between gap-3 py-3">
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <span className="truncate text-sm font-bold text-white">
          {lang === 'fa' ? ex.nameFa : ex.nameEn}
        </span>
        <span className="shrink-0 rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-[#98A0AE]">
          {EQUIPMENT_LABELS[ex.equipmentCategory][lang]}
        </span>
      </div>
      <div className="mt-1 truncate text-[11px] text-[#98A0AE]">
        {ex.primaryMuscles.map((m) => getShortMuscleLabel(m, lang)).join(' · ')}
        {' · '}
        <span className="font-num" dir="ltr">
          {fmtNum(ex.prescribedSets, lang)}×{fmtNum(ex.targetReps, lang)}
        </span>
      </div>
    </div>
    <button
      type="button"
      onClick={() => onPick(ex)}
      className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
        isAdded
          ? 'bg-[#2DD4BF]/12 text-[#2DD4BF]'
          : 'kx-btn-volt'
      }`}
    >
      {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      <span>{isAdded ? (lang === 'fa' ? 'دوباره' : 'Added') : lang === 'fa' ? 'افزودن' : 'Add'}</span>
    </button>
  </div>
));

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  lang,
  title,
  alreadyAddedIds = [],
  favoriteIds,
  onPick,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');
  const [equipFilter, setEquipFilter] = useState<EquipmentCategory | 'all'>('all');
  const [onlyFavs, setOnlyFavs] = useState(false);

  const addedSet = useMemo(() => new Set(alreadyAddedIds), [alreadyAddedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return ALL_EXERCISES.filter((ex) => {
      if (
        muscleFilter !== 'all' &&
        !ex.primaryMuscles.includes(muscleFilter) &&
        !ex.secondaryMuscles.includes(muscleFilter)
      ) {
        return false;
      }
      if (equipFilter !== 'all' && ex.equipmentCategory !== equipFilter) return false;
      if (onlyFavs && !favoriteSet.has(ex.id)) return false;
      if (q && !matchesExerciseQuery(ex.id, q)) return false;
      return true;
    });
  }, [deferredQuery, muscleFilter, equipFilter, onlyFavs, favoriteSet]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4 sm:backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="kx-view-enter kx-surface flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div>
            <h3 className="text-base font-extrabold text-white">
              {title ?? (lang === 'fa' ? `افزودن حرکت از بانک ${fmtNum(ALL_EXERCISES.length, lang)} حرکتی` : `Add Exercise (${ALL_EXERCISES.length} Moves)`)}
            </h3>
            <p className="text-[11px] text-[#98A0AE]">
              {lang === 'fa'
                ? `${fmtNum(filtered.length, lang)} حرکت منطبق با فیلتر`
                : `${filtered.length} matching exercise${filtered.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'بستن' : 'Close'}
            className="kx-btn-tonal flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3 border-b border-white/[0.06] p-4">
          <div className="relative">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 ${
                lang === 'fa' ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'fa' ? 'جستجوی حرکت (مثلاً اسکوات، پرس، سیم‌کش)...' : 'Search squat, bench, cable, curl...'
              }
              className={`kx-input min-h-[42px] w-full rounded-xl py-2 text-sm placeholder-zinc-500 ${
                lang === 'fa' ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <select
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.target.value as MuscleId | 'all')}
              className="kx-input min-h-[38px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{lang === 'fa' ? 'همه عضلات' : 'All Muscles'}</option>
              {AVAILABLE_PRIMARY_MUSCLES.map((m) => (
                <option key={m} value={m}>
                  {getShortMuscleLabel(m, lang)}
                </option>
              ))}
            </select>

            <select
              value={equipFilter}
              onChange={(e) => setEquipFilter(e.target.value as EquipmentCategory | 'all')}
              className="kx-input min-h-[38px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{lang === 'fa' ? 'همه تجهیزات' : 'All Equipment'}</option>
              {EQUIPMENT_KEYS.map((eq) => (
                <option key={eq} value={eq}>
                  {EQUIPMENT_LABELS[eq][lang]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyFavs((v) => !v)}
              className={`col-span-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors sm:col-span-1 ${
                onlyFavs
                  ? 'border border-[#C8F135]/40 bg-[#C8F135]/15 text-[#C8F135]'
                  : 'kx-btn-tonal text-[#98A0AE] hover:text-white'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{lang === 'fa' ? 'علاقه‌مندی' : 'Favorites'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Exercise List */}
        <div className="flex-1 divide-y divide-white/[0.055] overflow-y-auto px-4 py-2 overscroll-contain">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#98A0AE]">
              {lang === 'fa' ? 'حرکتی پیدا نشد.' : 'No exercises match those filters.'}
            </div>
          ) : (
            filtered.map((ex) => (
              <PickerRow
                key={ex.id}
                ex={ex}
                lang={lang}
                isAdded={addedSet.has(ex.id)}
                onPick={onPick}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
