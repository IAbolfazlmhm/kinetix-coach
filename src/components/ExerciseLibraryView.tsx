// Searchable and filterable exercise library for all 30 program movements.
import React, { useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Search, Wrench } from 'lucide-react';
import {
  DayId,
  DifficultyLevel,
  EquipmentCategory,
  Exercise,
  ExerciseType,
  Language,
  MuscleId,
} from '../types/workout';
import { ALL_EXERCISES, MUSCLE_LABELS, WORKOUT_DAYS } from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';

interface ExerciseLibraryViewProps {
  lang: Language;
  favoriteIds: string[];
  onToggleFavorite: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
}

export const ExerciseLibraryView: React.FC<ExerciseLibraryViewProps> = ({
  lang,
  favoriteIds,
  onToggleFavorite,
  onSelectExercise,
}) => {
  const [query, setQuery] = useState('');
  const [dayFilter, setDayFilter] = useState<DayId | 'all'>('all');
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentCategory | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ExerciseType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  const availableMuscles = useMemo(() => {
    const set = new Set<MuscleId>();
    ALL_EXERCISES.forEach((ex) => ex.primaryMuscles.forEach((m) => set.add(m)));
    return Array.from(set);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_EXERCISES.filter((ex) => {
      if (dayFilter !== 'all' && ex.dayId !== dayFilter) return false;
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
      if (onlyFavorites && !favoriteIds.includes(ex.id)) return false;

      if (q) {
        const hay = `${ex.nameFa} ${ex.nameEn} ${ex.equipmentLabel.fa} ${ex.equipmentLabel.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    query,
    dayFilter,
    muscleFilter,
    equipmentFilter,
    typeFilter,
    difficultyFilter,
    onlyFavorites,
    favoriteIds,
  ]);

  const equipmentLabels: Record<EquipmentCategory, { fa: string; en: string }> = {
    bodyweight: { fa: 'وزن بدن', en: 'Bodyweight' },
    barbell: { fa: 'هالتر', en: 'Barbell' },
    dumbbell: { fa: 'دمبل', en: 'Dumbbell' },
    machine: { fa: 'دستگاه', en: 'Machine' },
    cable: { fa: 'سیم‌کش', en: 'Cable' },
    bench: { fa: 'نیمکت', en: 'Bench' },
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-white">{t(UI_TEXT.library.title, lang)}</h1>
        <p className="text-sm text-zinc-400">
          {lang === 'fa'
            ? `همه ۳۰ حرکت برنامه شخصی شما با آموزش بیومکانیکی ۲۰ بخشی، نقشه عضلات و کالیبراسیون وزنه.`
            : `All 30 exercises in your personal plan with 20-point coaching guides, muscle maps, and weight calibration.`}
        </p>
      </header>

      {/* Search & Day Segmented Bar */}
      <div className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-4">
        <div className="relative">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 ${
              lang === 'fa' ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(UI_TEXT.library.searchPlaceholder, lang)}
            aria-label={t(UI_TEXT.library.searchPlaceholder, lang)}
            className={`min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0A0B0E] py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none ${
              lang === 'fa' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        {/* Interactive Day Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDayFilter('all')}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
              dayFilter === 'all'
                ? 'bg-[#C8F135] text-[#0A0B0E]'
                : 'bg-[#0D1016] text-zinc-400 hover:text-white'
            }`}
          >
            {t(UI_TEXT.common.all, lang)} (30)
          </button>
          {WORKOUT_DAYS.map((day) => (
            <button
              key={day.id}
              type="button"
              onClick={() => setDayFilter(day.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                dayFilter === day.id
                  ? 'bg-[#C8F135] text-[#0A0B0E]'
                  : 'bg-[#0D1016] text-zinc-400 hover:text-white'
              }`}
            >
              {lang === 'fa' ? `روز ${day.dayNumber}` : `Day ${day.dayNumber}`} ({day.exercises.length})
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
              onlyFavorites
                ? 'border-[#C8F135]/40 bg-[#C8F135]/15 text-[#C8F135]'
                : 'border-white/10 bg-[#0D1016] text-zinc-400 hover:text-white'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span>
              {t(UI_TEXT.common.favorites, lang)} ({favoriteIds.length})
            </span>
          </button>
        </div>

        {/* Secondary Dropdown Filters (Muscle, Equipment, Type, Difficulty) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <select
            aria-label={t(UI_TEXT.library.filterMuscle, lang)}
            value={muscleFilter}
            onChange={(e) => setMuscleFilter(e.target.value as MuscleId | 'all')}
            className="min-h-[40px] rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">
              {t(UI_TEXT.library.filterMuscle, lang)}: {t(UI_TEXT.common.all, lang)}
            </option>
            {availableMuscles.map((m) => (
              <option key={m} value={m}>
                {MUSCLE_LABELS[m][lang]}
              </option>
            ))}
          </select>

          <select
            aria-label={t(UI_TEXT.library.filterEquipment, lang)}
            value={equipmentFilter}
            onChange={(e) => setEquipmentFilter(e.target.value as EquipmentCategory | 'all')}
            className="min-h-[40px] rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">
              {t(UI_TEXT.library.filterEquipment, lang)}: {t(UI_TEXT.common.all, lang)}
            </option>
            {(Object.keys(equipmentLabels) as EquipmentCategory[]).map((eq) => (
              <option key={eq} value={eq}>
                {equipmentLabels[eq][lang]}
              </option>
            ))}
          </select>

          <select
            aria-label={t(UI_TEXT.library.filterType, lang)}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ExerciseType | 'all')}
            className="min-h-[40px] rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">
              {t(UI_TEXT.library.filterType, lang)}: {t(UI_TEXT.common.all, lang)}
            </option>
            <option value="compound">{t(UI_TEXT.common.compound, lang)}</option>
            <option value="isolation">{t(UI_TEXT.common.isolation, lang)}</option>
          </select>

          <select
            aria-label={t(UI_TEXT.library.filterDifficulty, lang)}
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
            className="min-h-[40px] rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">
              {t(UI_TEXT.library.filterDifficulty, lang)}: {t(UI_TEXT.common.all, lang)}
            </option>
            <option value="beginner">{t(UI_TEXT.common.beginner, lang)}</option>
            <option value="intermediate">{t(UI_TEXT.common.intermediate, lang)}</option>
            <option value="advanced">{t(UI_TEXT.common.advanced, lang)}</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          {lang === 'fa'
            ? `نمایش ${filtered.length} حرکت از ${ALL_EXERCISES.length}`
            : `Showing ${filtered.length} of ${ALL_EXERCISES.length} exercises`}
        </span>
        {(query ||
          dayFilter !== 'all' ||
          muscleFilter !== 'all' ||
          equipmentFilter !== 'all' ||
          typeFilter !== 'all' ||
          difficultyFilter !== 'all' ||
          onlyFavorites) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDayFilter('all');
              setMuscleFilter('all');
              setEquipmentFilter('all');
              setTypeFilter('all');
              setDifficultyFilter('all');
              setOnlyFavorites(false);
            }}
            className="text-xs font-medium text-[#C8F135] hover:underline"
          >
            {lang === 'fa' ? 'پاک کردن فیلترها' : 'Reset filters'}
          </button>
        )}
      </div>

      {/* Exercise Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/8 bg-[#13161E] p-8 text-center text-sm text-zinc-400">
          {t(UI_TEXT.library.noResults, lang)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ex: Exercise) => {
            const isFav = favoriteIds.includes(ex.id);
            const dayNum = ex.dayId === 'day1' ? 1 : ex.dayId === 'day2' ? 2 : 3;
            return (
              <article
                key={ex.id}
                className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#13161E] p-4 transition hover:border-white/20"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-zinc-500">
                        {lang === 'fa' ? `روز ${dayNum}` : `Day ${dayNum}`} ·{' '}
                        <span className="font-num text-[#C8F135]">
                          {ex.prescribedSets}×{ex.targetReps}
                        </span>{' '}
                        · {ex.exerciseType === 'compound' ? t(UI_TEXT.common.compound, lang) : t(UI_TEXT.common.isolation, lang)}
                      </div>
                      <h2 className="mt-0.5 text-base font-bold text-white">
                        {lang === 'fa' ? ex.nameFa : ex.nameEn}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        <span className="ltr-inline">{lang === 'fa' ? ex.nameEn : ex.nameFa}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(ex.id)}
                      aria-label={
                        isFav
                          ? `Remove ${ex.nameEn} from favorites`
                          : `Save ${ex.nameEn} to favorites`
                      }
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                        isFav
                          ? 'bg-[#C8F135]/15 text-[#C8F135]'
                          : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-200'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="text-xs text-zinc-400">
                    {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m][lang]).join(' · ')}
                  </p>

                  {ex.isAmbiguousName && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-300">
                      <Wrench className="h-3.5 w-3.5 shrink-0" />
                      <span>{t(UI_TEXT.common.ambiguousTag, lang)}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/6 pt-3">
                  <span className="truncate text-[11px] text-zinc-500">{ex.equipmentLabel[lang]}</span>
                  <button
                    type="button"
                    onClick={() => onSelectExercise(ex.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#1C202B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C8F135] hover:text-[#0A0B0E] whitespace-nowrap"
                  >
                    <span>{t(UI_TEXT.common.viewCoachGuide, lang)}</span>
                    <ChevronIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
