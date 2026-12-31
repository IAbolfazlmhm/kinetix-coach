// Searchable and filterable universal exercise library across all 81 coached movements.
// Optimized for buttery mobile scrolling & typing: compact flat cards (no per-card shadow overdraw),
// content-visibility with `auto` cached height, precomputed search index, useDeferredValue,
// O(1) Set lookups, and React.memo cards.
import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  DifficultyLevel,
  EquipmentCategory,
  Exercise,
  ExerciseType,
  Language,
  MuscleId,
  WorkoutProgram,
} from '../types/workout';
import { ALL_EXERCISES } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, t } from '../data/i18n';
import {
  AVAILABLE_PRIMARY_MUSCLES,
  EQUIPMENT_KEYS,
  EQUIPMENT_LABELS,
  getShortMuscleLabel,
  matchesExerciseQuery,
} from '../utils/exerciseSearch';
import { EquipmentIcon } from './icons/KinetixIcons';

interface ExerciseLibraryViewProps {
  lang: Language;
  program: WorkoutProgram;
  favoriteIds: string[];
  onToggleFavorite: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
  onAddExerciseToDay: (dayId: string, exercise: Exercise) => void;
}

interface ExerciseCardProps {
  exercise: Exercise;
  lang: Language;
  isFav: boolean;
  inPlan: boolean;
  onToggleFavorite: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
  onRequestAdd: (exercise: Exercise) => void;
}

const ExerciseCard = React.memo<ExerciseCardProps>(({
  exercise: ex,
  lang,
  isFav,
  inPlan,
  onToggleFavorite,
  onSelectExercise,
  onRequestAdd,
}) => {
  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;
  const isSmith = ex.id.includes('smith');

  return (
    <article className="kx-virtual-card kx-card flex flex-col justify-between rounded-2xl p-3 sm:p-4 md:hover:border-white/20">
      <div className="space-y-1.5 sm:space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
            <span className="shrink-0 rounded-md bg-[#C8F135]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#C8F135]">
              3D
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-[#98A0AE]">
              <EquipmentIcon category={ex.equipmentCategory} isSmith={isSmith} className="h-3 w-3 shrink-0" />
              <span>{EQUIPMENT_LABELS[ex.equipmentCategory][lang]}</span>
            </span>
            {inPlan && (
              <span className="shrink-0 rounded-md bg-[#2DD4BF]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#2DD4BF]">
                {lang === 'fa' ? 'در برنامه' : 'In Plan'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(ex.id)}
            aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              isFav ? 'text-[#C8F135]' : 'text-zinc-500'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectExercise(ex.id)}
          className="group block w-full text-start"
        >
          <h2 className="truncate text-sm font-extrabold text-white md:group-hover:text-[#C8F135]">
            {lang === 'fa' ? ex.nameFa : ex.nameEn}
          </h2>
          <p className="mt-0.5 truncate text-[11px] text-[#616878]">
            <span className="ltr-inline">{lang === 'fa' ? ex.nameEn : ex.nameFa}</span>
          </p>
        </button>

        <div className="flex items-center gap-1.5 overflow-hidden text-[10px] text-[#98A0AE]">
          {ex.primaryMuscles.slice(0, 3).map((m) => (
            <span key={m} className="shrink-0 rounded-md bg-white/[0.04] px-2 py-0.5">
              {getShortMuscleLabel(m, lang)}
            </span>
          ))}
          {ex.isAmbiguousName && (
            <span
              title={lang === 'fa' ? 'دارای چند نوع دستگاه' : 'Multiple machine variants'}
              className="inline-flex shrink-0 items-center text-[#F59E0B]"
            >
              <SlidersHorizontal className="h-3 w-3" />
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/[0.055] pt-2.5 sm:mt-3.5 sm:pt-3">
        <button
          type="button"
          onClick={() => onSelectExercise(ex.id)}
          className="kx-btn-tonal inline-flex min-h-[38px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl px-2.5 text-xs font-bold"
        >
          <span>{lang === 'fa' ? 'آموزش ۳D' : 'Open Guide'}</span>
          <ChevronIcon className="h-3.5 w-3.5 shrink-0" />
        </button>
        <button
          type="button"
          onClick={() => onRequestAdd(ex)}
          title={lang === 'fa' ? 'افزودن به برنامه' : 'Add to active plan'}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-[#C8F135]/12 px-2.5 text-xs font-bold text-[#C8F135] active:bg-[#C8F135]/20"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" />
          <span>{lang === 'fa' ? 'افزودن' : 'Add'}</span>
        </button>
      </div>
    </article>
  );
});

export const ExerciseLibraryView: React.FC<ExerciseLibraryViewProps> = ({
  lang,
  program,
  favoriteIds,
  onToggleFavorite,
  onSelectExercise,
  onAddExerciseToDay,
}) => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentCategory | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ExerciseType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [addingExercise, setAddingExercise] = useState<Exercise | null>(null);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const { dayExerciseSets, inPlanSet } = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const all = new Set<string>();
    for (const day of program.days) {
      const s = new Set<string>();
      for (const e of day.exercises) {
        s.add(e.exerciseId);
        all.add(e.exerciseId);
      }
      map.set(day.id, s);
    }
    return { dayExerciseSets: map, inPlanSet: all };
  }, [program.days]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const activeDaySet = dayFilter !== 'all' ? dayExerciseSets.get(dayFilter) : null;
    return ALL_EXERCISES.filter((ex) => {
      if (activeDaySet && !activeDaySet.has(ex.id)) return false;
      if (
        muscleFilter !== 'all' &&
        !ex.primaryMuscles.includes(muscleFilter) &&
        !ex.secondaryMuscles.includes(muscleFilter)
      ) {
        return false;
      }
      if (equipmentFilter !== 'all' && ex.equipmentCategory !== equipmentFilter) return false;
      if (typeFilter !== 'all' && ex.exerciseType !== typeFilter) return false;
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      if (onlyFavorites && !favoriteSet.has(ex.id)) return false;
      if (q && !matchesExerciseQuery(ex.id, q)) return false;
      return true;
    });
  }, [
    deferredQuery,
    dayFilter,
    dayExerciseSets,
    muscleFilter,
    equipmentFilter,
    typeFilter,
    difficultyFilter,
    onlyFavorites,
    favoriteSet,
  ]);

  const secondaryFilterCount =
    (muscleFilter !== 'all' ? 1 : 0) +
    (equipmentFilter !== 'all' ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0);

  const hasActiveFilters =
    query.trim() !== '' ||
    dayFilter !== 'all' ||
    secondaryFilterCount > 0 ||
    onlyFavorites;

  const handleClearFilters = useCallback(() => {
    setQuery('');
    setDayFilter('all');
    setMuscleFilter('all');
    setEquipmentFilter('all');
    setTypeFilter('all');
    setDifficultyFilter('all');
    setOnlyFavorites(false);
  }, []);

  const handleRequestAdd = useCallback((ex: Exercise) => {
    setAddingExercise(ex);
  }, []);

  useEffect(() => {
    if (!addingExercise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAddingExercise(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [addingExercise]);

  const handleConfirmAdd = (dayId: string, dayName: string) => {
    if (!addingExercise) return;
    onAddExerciseToDay(dayId, addingExercise);
    setAddedToast(lang === 'fa' ? `به «${dayName}» اضافه شد` : `Added to ${dayName}`);
    setAddingExercise(null);
    window.setTimeout(() => setAddedToast(null), 2400);
  };

  return (
    <div className="space-y-4 pb-8 sm:space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="kx-eyebrow">
            {lang === 'fa' ? 'مرجع کامل بیومکانیک' : 'Biomechanics Reference'}
          </p>
          <h1 className="text-2xl font-extrabold text-white">
            {lang === 'fa' ? 'بانک آموزشی حرکات (۳D)' : 'Exercise Library (3D)'}
          </h1>
          <p className="text-xs text-[#98A0AE] sm:text-sm">
            {lang === 'fa'
              ? `${fmtNum(ALL_EXERCISES.length, lang)} حرکت استاندارد با مدل سه‌بعدی تعاملی، راهنمای ۲۰ بخشی و کالیبراسیون وزنه.`
              : `${ALL_EXERCISES.length} coached movements with interactive 3D demos, form guides, and weight calibration.`}
          </p>
        </div>

        {addedToast && (
          <div className="rounded-xl bg-[#2DD4BF]/15 px-3 py-1.5 text-xs font-bold text-[#2DD4BF]">
            {addedToast}
          </div>
        )}
      </header>

      {/* Progressive-Disclosure Search & Filters */}
      <div className="kx-surface space-y-2.5 rounded-3xl p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#616878] ${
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
              placeholder={t(UI_TEXT.library.searchPlaceholder, lang)}
              aria-label={t(UI_TEXT.library.searchPlaceholder, lang)}
              className={`kx-input min-h-[42px] w-full rounded-xl py-2 text-sm placeholder-[#616878] ${
                lang === 'fa' ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
              }`}
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            aria-label={t(UI_TEXT.common.favorites, lang)}
            aria-pressed={onlyFavorites}
            className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl transition ${
              onlyFavorites ? 'kx-badge-volt' : 'kx-btn-tonal text-[#98A0AE] hover:text-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${onlyFavorites ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className={`inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
              filtersOpen || secondaryFilterCount > 0
                ? 'kx-badge-teal'
                : 'kx-btn-tonal text-[#98A0AE] hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{lang === 'fa' ? 'فیلتر' : 'Filters'}</span>
            {secondaryFilterCount > 0 && (
              <span className="font-num flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2DD4BF] px-1 text-[10px] font-extrabold text-[#08090C]">
                {fmtNum(secondaryFilterCount, lang)}
              </span>
            )}
          </button>
        </div>

        {/* Active Plan Day Filter Chips */}
        <div className="kx-no-scrollbar kx-fade-chips flex items-center gap-1.5 overflow-x-auto pe-8 pb-0.5">
          <button
            type="button"
            onClick={() => setDayFilter('all')}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
              dayFilter === 'all' ? 'kx-chip-active' : 'kx-chip'
            }`}
          >
            {lang === 'fa'
              ? `همه (${fmtNum(ALL_EXERCISES.length, lang)})`
              : `All (${ALL_EXERCISES.length})`}
          </button>
          {program.days.map((day, idx) => (
            <button
              key={day.id}
              type="button"
              onClick={() => setDayFilter(day.id)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
                dayFilter === day.id ? 'kx-chip-active' : 'kx-chip'
              }`}
            >
              {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `D${idx + 1}`}: {day.name[lang]}
            </button>
          ))}
        </div>

        {/* Collapsible Secondary Filters */}
        {filtersOpen && (
          <div className="grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-2.5 sm:grid-cols-4">
            <select
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.target.value as MuscleId | 'all')}
              className="kx-input min-h-[38px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{t(UI_TEXT.library.filterMuscle, lang)}</option>
              {AVAILABLE_PRIMARY_MUSCLES.map((m) => (
                <option key={m} value={m}>
                  {getShortMuscleLabel(m, lang)}
                </option>
              ))}
            </select>

            <select
              value={equipmentFilter}
              onChange={(e) => setEquipmentFilter(e.target.value as EquipmentCategory | 'all')}
              className="kx-input min-h-[38px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{t(UI_TEXT.library.filterEquipment, lang)}</option>
              {EQUIPMENT_KEYS.map((eq) => (
                <option key={eq} value={eq}>
                  {EQUIPMENT_LABELS[eq][lang]}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ExerciseType | 'all')}
              className="kx-input min-h-[38px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{t(UI_TEXT.library.filterType, lang)}</option>
              <option value="compound">{t(UI_TEXT.common.compound, lang)}</option>
              <option value="isolation">{t(UI_TEXT.common.isolation, lang)}</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
              className="kx-input min-h-[38px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{t(UI_TEXT.library.filterDifficulty, lang)}</option>
              <option value="beginner">{t(UI_TEXT.common.beginner, lang)}</option>
              <option value="intermediate">{t(UI_TEXT.common.intermediate, lang)}</option>
              <option value="advanced">{t(UI_TEXT.common.advanced, lang)}</option>
            </select>
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-[#616878]">
          <span>
            {lang === 'fa'
              ? `${fmtNum(filtered.length, lang)} حرکت نمایش داده می‌شود`
              : `Showing ${filtered.length} of ${ALL_EXERCISES.length} moves`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="font-semibold text-[#C8F135] hover:underline"
            >
              {lang === 'fa' ? 'پاک کردن فیلترها' : 'Reset filters'}
            </button>
          )}
        </div>
      </div>

      {/* Compact Flat Results Grid */}
      {filtered.length === 0 ? (
        <div className="kx-surface rounded-3xl border-dashed p-10 text-center text-sm text-[#98A0AE]">
          {t(UI_TEXT.library.noResults, lang)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3 sm:gap-3">
          {filtered.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              lang={lang}
              isFav={favoriteSet.has(ex.id)}
              inPlan={inPlanSet.has(ex.id)}
              onToggleFavorite={onToggleFavorite}
              onSelectExercise={onSelectExercise}
              onRequestAdd={handleRequestAdd}
            />
          ))}
        </div>
      )}

      {/* Quick Add-to-Day Modal */}
      {addingExercise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddingExercise(null);
          }}
        >
          <div className="kx-modal-panel w-full max-w-sm space-y-3 rounded-3xl p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  {lang === 'fa' ? 'افزودن به روز تمرینی' : 'Add to Workout Day'}
                </h3>
                <p className="mt-0.5 text-xs text-[#98A0AE]">
                  {lang === 'fa' ? addingExercise.nameFa : addingExercise.nameEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddingExercise(null)}
                className="kx-btn-tonal flex h-8 w-8 items-center justify-center rounded-lg text-[#98A0AE] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              {program.days.map((day, idx) => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => handleConfirmAdd(day.id, day.name[lang])}
                  className="kx-well flex w-full items-center justify-between px-3.5 py-2.5 text-start text-xs font-bold text-white active:bg-[#C8F135]/15 md:hover:bg-[#C8F135]/12 md:hover:text-[#C8F135]"
                >
                  <span>
                    {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}: ` : `Day ${idx + 1}: `}
                    {day.name[lang]}
                  </span>
                  <Plus className="h-4 w-4 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
