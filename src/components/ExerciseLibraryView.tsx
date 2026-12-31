// Calm, photo-forward, zero-lag exercise library across all 81 coached 3D movements.
// True progressive batching (16 initial cards, +20 per tap) guarantees instant paint and
// silky 60fps scrolling on Android WebView — never mounting 81 heavy cards at once.
import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronDown, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  DifficultyLevel,
  EquipmentCategory,
  Exercise,
  ExerciseType,
  Language,
  WorkoutProgram,
} from '../types/workout';
import { ALL_EXERCISES } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, t } from '../data/i18n';
import {
  EQUIPMENT_KEYS,
  EQUIPMENT_LABELS,
  getShortMuscleLabel,
  matchesExerciseQuery,
} from '../utils/exerciseSearch';
import {
  MUSCLE_CATEGORY_OPTIONS,
  MuscleCategoryId,
  getExerciseThumbImage,
} from '../utils/exerciseMedia';

interface ExerciseLibraryViewProps {
  lang: Language;
  program: WorkoutProgram;
  favoriteIds: string[];
  onToggleFavorite: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
  onAddExerciseToDay: (dayId: string, exercise: Exercise) => void;
}

const INITIAL_BATCH = 16;
const LOAD_STEP = 20;

interface ExerciseRowCardProps {
  exercise: Exercise;
  lang: Language;
  isFav: boolean;
  inPlan: boolean;
  onToggleFavorite: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
  onRequestAdd: (exercise: Exercise) => void;
}

const ExerciseRowCard = React.memo<ExerciseRowCardProps>(
  ({ exercise: ex, lang, isFav, inPlan, onToggleFavorite, onSelectExercise, onRequestAdd }) => {
    const thumb = getExerciseThumbImage(ex.primaryMuscles);
    const primaryLabel = ex.primaryMuscles[0] ? getShortMuscleLabel(ex.primaryMuscles[0], lang) : '';

    return (
      <article className="kx-virtual-card kx-card flex items-center gap-3 rounded-2xl p-2.5 sm:p-3 md:hover:border-white/18">
        <button
          type="button"
          onClick={() => onSelectExercise(ex.id)}
          className="group flex min-w-0 flex-1 items-center gap-3 text-start active:opacity-80"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#0B0D12]">
            <img
              src={thumb}
              alt=""
              width={56}
              height={56}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            {inPlan && (
              <span
                title={lang === 'fa' ? 'در برنامه فعلی' : 'In current plan'}
                className="absolute top-1 end-1 h-2 w-2 rounded-full bg-[#2DD4BF] ring-2 ring-[#0B0D12]"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[13.5px] font-bold leading-snug text-white md:group-hover:text-[#C8F135]">
              {lang === 'fa' ? ex.nameFa : ex.nameEn}
            </h2>
            <p
              dir={lang === 'fa' ? 'ltr' : 'rtl'}
              className={`mt-0.5 truncate text-[11px] text-[#7D8698] ${
                lang === 'fa' ? 'text-right' : 'text-left'
              }`}
            >
              {lang === 'fa' ? ex.nameEn : ex.nameFa}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-[10.5px] font-medium text-[#98A0AE]">
              <span className="truncate">{primaryLabel}</span>
              <span className="text-white/20">·</span>
              <span className="truncate">{EQUIPMENT_LABELS[ex.equipmentCategory][lang]}</span>
            </div>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleFavorite(ex.id)}
            aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
              isFav ? 'bg-[#C8F135]/14 text-[#C8F135]' : 'text-[#6F7788] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onRequestAdd(ex)}
            aria-label={lang === 'fa' ? 'افزودن به برنامه' : 'Add to plan'}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8F135]/12 text-[#C8F135] active:bg-[#C8F135]/24 md:hover:bg-[#C8F135]/20"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </article>
    );
  }
);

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
  const [category, setCategory] = useState<MuscleCategoryId>('all');
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentCategory | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ExerciseType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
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

  const activeCategoryMuscles = useMemo(() => {
    if (category === 'all') return null;
    const found = MUSCLE_CATEGORY_OPTIONS.find((c) => c.id === category);
    return found ? new Set(found.muscles) : null;
  }, [category]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const activeDaySet = dayFilter !== 'all' ? dayExerciseSets.get(dayFilter) : null;
    return ALL_EXERCISES.filter((ex) => {
      if (activeDaySet && !activeDaySet.has(ex.id)) return false;
      if (activeCategoryMuscles) {
        const hit =
          ex.primaryMuscles.some((m) => activeCategoryMuscles.has(m)) ||
          ex.secondaryMuscles.some((m) => activeCategoryMuscles.has(m));
        if (!hit) return false;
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
    activeCategoryMuscles,
    equipmentFilter,
    typeFilter,
    difficultyFilter,
    onlyFavorites,
    favoriteSet,
  ]);

  // Reset pagination batch cleanly whenever search or filters change
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
  }, [deferredQuery, category, dayFilter, equipmentFilter, typeFilter, difficultyFilter, onlyFavorites]);

  const visibleExercises = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );
  const remainingCount = Math.max(0, filtered.length - visibleExercises.length);

  const secondaryFilterCount =
    (dayFilter !== 'all' ? 1 : 0) +
    (equipmentFilter !== 'all' ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0);

  const hasActiveFilters =
    query.trim() !== '' || category !== 'all' || secondaryFilterCount > 0 || onlyFavorites;

  const handleClearFilters = useCallback(() => {
    setQuery('');
    setCategory('all');
    setDayFilter('all');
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
    <div className="mx-auto max-w-5xl space-y-4 pb-8">
      {/* Compact Editorial Photo Banner */}
      <section className="relative h-[132px] overflow-hidden rounded-3xl border border-white/[0.09] sm:h-[156px]">
        <img
          src="/images/hero-library.webp"
          alt=""
          className="kx-hero-photo absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="kx-hero-scrim absolute inset-0" />
        <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-6">
          <p className="text-[11px] font-bold text-[#C8F135]">
            {lang === 'fa' ? 'مرجع سه‌بعدی' : '3D Reference'}
          </p>
          <div className="mt-0.5 flex items-end justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                {lang === 'fa' ? 'بانک حرکات' : 'Moves Library'}
              </h1>
              <p className="mt-0.5 text-xs text-[#B5BCC9]">
                {lang === 'fa'
                  ? `${fmtNum(ALL_EXERCISES.length, lang)} حرکت با آموزش سه‌بعدی تعاملی`
                  : `${ALL_EXERCISES.length} moves with interactive 3D guides`}
              </p>
            </div>
            {addedToast && (
              <div className="shrink-0 rounded-xl bg-[#2DD4BF]/20 px-3 py-1.5 text-xs font-bold text-[#2DD4BF]">
                {addedToast}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Clean Search + Single-Row Category Pills */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F7788] ${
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
              className={`kx-input min-h-[44px] w-full rounded-2xl py-2 text-sm placeholder-[#6F7788] ${
                lang === 'fa' ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
              }`}
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            aria-label={t(UI_TEXT.common.favorites, lang)}
            aria-pressed={onlyFavorites}
            className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-2xl transition-colors ${
              onlyFavorites ? 'kx-badge-volt' : 'kx-btn-tonal text-[#98A0AE] hover:text-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${onlyFavorites ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-label={lang === 'fa' ? 'فیلترها' : 'Filters'}
            className={`inline-flex h-[44px] shrink-0 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold transition-colors ${
              filtersOpen || secondaryFilterCount > 0
                ? 'kx-badge-teal'
                : 'kx-btn-tonal text-[#98A0AE] hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'fa' ? 'فیلتر' : 'Filters'}</span>
            {secondaryFilterCount > 0 && (
              <span className="font-num flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2DD4BF] px-1 text-[10px] font-extrabold text-[#08090C]">
                {fmtNum(secondaryFilterCount, lang)}
              </span>
            )}
          </button>
        </div>

        {/* Visual Muscle Group Filter Strip */}
        <div className="kx-no-scrollbar kx-fade-chips flex items-center gap-2 overflow-x-auto pe-8 pb-0.5">
          {MUSCLE_CATEGORY_OPTIONS.map((opt) => {
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategory(opt.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-1.5 text-xs font-bold ${
                  opt.image ? 'ps-1.5 pe-3.5' : 'px-3.5'
                } ${active ? 'kx-chip-active' : 'kx-chip'}`}
              >
                {opt.image && (
                  <img
                    src={opt.image}
                    alt=""
                    width={22}
                    height={22}
                    className="h-[22px] w-[22px] shrink-0 rounded-full object-cover"
                  />
                )}
                <span>{opt.label[lang]}</span>
              </button>
            );
          })}
        </div>

        {/* Collapsible Secondary Filters */}
        {filtersOpen && (
          <div className="kx-surface grid grid-cols-2 gap-2 rounded-2xl p-3 sm:grid-cols-4">
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="kx-input min-h-[40px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{lang === 'fa' ? 'همه روزها' : 'All days'}</option>
              {program.days.map((day, idx) => (
                <option key={day.id} value={day.id}>
                  {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}: ` : `Day ${idx + 1}: `}
                  {day.name[lang]}
                </option>
              ))}
            </select>

            <select
              value={equipmentFilter}
              onChange={(e) => setEquipmentFilter(e.target.value as EquipmentCategory | 'all')}
              className="kx-input min-h-[40px] rounded-xl px-2.5 text-xs"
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
              className="kx-input min-h-[40px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{t(UI_TEXT.library.filterType, lang)}</option>
              <option value="compound">{t(UI_TEXT.common.compound, lang)}</option>
              <option value="isolation">{t(UI_TEXT.common.isolation, lang)}</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
              className="kx-input min-h-[40px] rounded-xl px-2.5 text-xs"
            >
              <option value="all">{t(UI_TEXT.library.filterDifficulty, lang)}</option>
              <option value="beginner">{t(UI_TEXT.common.beginner, lang)}</option>
              <option value="intermediate">{t(UI_TEXT.common.intermediate, lang)}</option>
              <option value="advanced">{t(UI_TEXT.common.advanced, lang)}</option>
            </select>
          </div>
        )}

        {/* Quiet Count / Reset Line */}
        <div className="flex items-center justify-between px-1 text-[11px] text-[#7D8698]">
          <span>
            {lang === 'fa'
              ? `${fmtNum(visibleExercises.length, lang)} از ${fmtNum(filtered.length, lang)} حرکت`
              : `Showing ${visibleExercises.length} of ${filtered.length} moves`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="font-bold text-[#C8F135] hover:underline"
            >
              {lang === 'fa' ? 'پاک کردن' : 'Reset'}
            </button>
          )}
        </div>
      </div>

      {/* Zero-Lag Scannable Card List */}
      {filtered.length === 0 ? (
        <div className="kx-surface rounded-3xl border-dashed p-10 text-center text-sm text-[#98A0AE]">
          {t(UI_TEXT.library.noResults, lang)}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
            {visibleExercises.map((ex) => (
              <ExerciseRowCard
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

          {remainingCount > 0 && (
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + LOAD_STEP)}
                className="kx-btn-tonal inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-6 text-xs font-bold"
              >
                <span>
                  {lang === 'fa'
                    ? `نمایش بیشتر (${fmtNum(remainingCount, lang)} باقی‌مانده)`
                    : `Show more (${remainingCount} left)`}
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quick Add-to-Day Modal */}
      {addingExercise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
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
