// Searchable and filterable universal exercise library across all 45 coached movements.
import React, { useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Plus, Search, Wrench, X } from 'lucide-react';
import {
  DifficultyLevel,
  EquipmentCategory,
  Exercise,
  ExerciseType,
  Language,
  MuscleId,
  WorkoutProgram,
} from '../types/workout';
import { ALL_EXERCISES, MUSCLE_LABELS } from '../data/workoutPlan';
import { UI_TEXT, fmtNum, t } from '../data/i18n';

interface ExerciseLibraryViewProps {
  lang: Language;
  program: WorkoutProgram;
  favoriteIds: string[];
  onToggleFavorite: (exerciseId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
  onAddExerciseToDay: (dayId: string, exercise: Exercise) => void;
}

export const ExerciseLibraryView: React.FC<ExerciseLibraryViewProps> = ({
  lang,
  program,
  favoriteIds,
  onToggleFavorite,
  onSelectExercise,
  onAddExerciseToDay,
}) => {
  const [query, setQuery] = useState('');
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentCategory | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ExerciseType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [addingExercise, setAddingExercise] = useState<Exercise | null>(null);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const ChevronIcon = lang === 'fa' ? ChevronLeft : ChevronRight;

  const availableMuscles = useMemo(() => {
    const set = new Set<MuscleId>();
    ALL_EXERCISES.forEach((ex) => ex.primaryMuscles.forEach((m) => set.add(m)));
    return Array.from(set);
  }, []);

  const dayExerciseSets = useMemo(() => {
    const map = new Map<string, Set<string>>();
    program.days.forEach((day) => {
      map.set(day.id, new Set(day.exercises.map((e) => e.exerciseId)));
    });
    return map;
  }, [program.days]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_EXERCISES.filter((ex) => {
      if (dayFilter !== 'all') {
        const set = dayExerciseSets.get(dayFilter);
        if (!set?.has(ex.id)) return false;
      }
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
    dayExerciseSets,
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

  const handleConfirmAdd = (dayId: string, dayName: string) => {
    if (!addingExercise) return;
    onAddExerciseToDay(dayId, addingExercise);
    setAddedToast(
      lang === 'fa'
        ? `به «${dayName}» اضافه شد`
        : `Added to ${dayName}`
    );
    setAddingExercise(null);
    window.setTimeout(() => setAddedToast(null), 2400);
  };

  return (
    <div className="space-y-5 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-white">
            {lang === 'fa' ? 'بانک آموزشی حرکات (۳D)' : 'Exercise Library (3D)'}
          </h1>
          <p className="text-xs text-zinc-400 sm:text-sm">
            {lang === 'fa'
              ? `${fmtNum(ALL_EXERCISES.length, lang)} حرکت استاندارد با مدل سه‌بعدی تعاملی، راهنمای ۲۰ بخشی، نقشه عضلات و کالیبراسیون وزنه.`
              : `${ALL_EXERCISES.length} coached movements with interactive Three.js 3D demos, full form guides, muscle maps, and weight calibration.`}
          </p>
        </div>

        {addedToast && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
            {addedToast}
          </div>
        )}
      </header>

      {/* Search & Filters */}
      <div className="space-y-3 rounded-2xl border border-white/8 bg-[#12161F] p-4">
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

        {/* Active Plan Day Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDayFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              dayFilter === 'all'
                ? 'bg-[#C8F135] text-[#090B0E]'
                : 'border border-white/8 bg-[#0C0F16] text-zinc-300 hover:bg-white/5'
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
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                dayFilter === day.id
                  ? 'bg-[#C8F135] text-[#090B0E]'
                  : 'border border-white/8 bg-[#0C0F16] text-zinc-300 hover:bg-white/5'
              }`}
            >
              {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}` : `D${idx + 1}`}: {day.name[lang]}
            </button>
          ))}
        </div>

        {/* Select Filters */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <select
            value={muscleFilter}
            onChange={(e) => setMuscleFilter(e.target.value as MuscleId | 'all')}
            className="min-h-[38px] rounded-xl border border-white/10 bg-[#0A0B0E] px-2.5 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">{t(UI_TEXT.library.filterMuscle, lang)}</option>
            {availableMuscles.map((m) => (
              <option key={m} value={m}>
                {MUSCLE_LABELS[m][lang]}
              </option>
            ))}
          </select>

          <select
            value={equipmentFilter}
            onChange={(e) => setEquipmentFilter(e.target.value as EquipmentCategory | 'all')}
            className="min-h-[38px] rounded-xl border border-white/10 bg-[#0A0B0E] px-2.5 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">{t(UI_TEXT.library.filterEquipment, lang)}</option>
            {(Object.keys(equipmentLabels) as EquipmentCategory[]).map((eq) => (
              <option key={eq} value={eq}>
                {equipmentLabels[eq][lang]}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ExerciseType | 'all')}
            className="min-h-[38px] rounded-xl border border-white/10 bg-[#0A0B0E] px-2.5 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">{t(UI_TEXT.library.filterType, lang)}</option>
            <option value="compound">{t(UI_TEXT.common.compound, lang)}</option>
            <option value="isolation">{t(UI_TEXT.common.isolation, lang)}</option>
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
            className="min-h-[38px] rounded-xl border border-white/10 bg-[#0A0B0E] px-2.5 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
          >
            <option value="all">{t(UI_TEXT.library.filterDifficulty, lang)}</option>
            <option value="beginner">{t(UI_TEXT.common.beginner, lang)}</option>
            <option value="intermediate">{t(UI_TEXT.common.intermediate, lang)}</option>
            <option value="advanced">{t(UI_TEXT.common.advanced, lang)}</option>
          </select>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`col-span-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition sm:col-span-1 ${
              onlyFavorites
                ? 'border-[#C8F135]/50 bg-[#C8F135]/15 text-[#C8F135]'
                : 'border-white/10 bg-[#0A0B0E] text-zinc-300 hover:bg-white/5'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>{t(UI_TEXT.common.favorites, lang)}</span>
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#12161F] p-10 text-center text-sm text-zinc-400">
          {t(UI_TEXT.library.noResults, lang)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ex) => {
            const isFav = favoriteIds.includes(ex.id);
            const inPlan = program.days.some((d) => d.exercises.some((e) => e.exerciseId === ex.id));
            return (
              <article
                key={ex.id}
                className="flex flex-col justify-between rounded-2xl border border-white/8 bg-[#12161F] p-4 transition hover:border-white/22"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-[#C8F135]">
                        3D
                      </span>
                      <span className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-zinc-300">
                        {equipmentLabels[ex.equipmentCategory][lang]}
                      </span>
                      {inPlan && (
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {lang === 'fa' ? 'در برنامه' : 'In Plan'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(ex.id)}
                      aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                        isFav ? 'text-[#C8F135]' : 'text-zinc-500 hover:text-zinc-200'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectExercise(ex.id)}
                    className="block w-full text-start group"
                  >
                    <h2 className="text-sm font-extrabold text-white group-hover:text-[#C8F135] transition-colors">
                      {lang === 'fa' ? ex.nameFa : ex.nameEn}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      <span className="ltr-inline">{lang === 'fa' ? ex.nameEn : ex.nameFa}</span>
                    </p>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
                    {ex.primaryMuscles.map((m) => (
                      <span
                        key={m}
                        className="rounded-md bg-[#0C0F16] border border-white/6 px-2 py-0.5 text-[10px]"
                      >
                        {MUSCLE_LABELS[m][lang].split(' (')[0]}
                      </span>
                    ))}
                    {ex.isAmbiguousName && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                        <Wrench className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-white/6 pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectExercise(ex.id)}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl bg-white/[0.05] px-3 text-xs font-bold text-white hover:bg-white/[0.1] transition"
                  >
                    <span>{lang === 'fa' ? 'آموزش ۳D' : 'Open Guide'}</span>
                    <ChevronIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingExercise(ex)}
                    title={lang === 'fa' ? 'افزودن به برنامه' : 'Add to active plan'}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#C8F135]/35 bg-[#C8F135]/10 px-3 text-xs font-bold text-[#C8F135] hover:bg-[#C8F135]/20 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{lang === 'fa' ? 'برنامه' : 'Plan'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Add-to-Day Modal */}
      {addingExercise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm space-y-3 rounded-2xl border border-white/10 bg-[#12161F] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  {lang === 'fa' ? 'افزودن به روز تمرینی' : 'Add to Workout Day'}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {lang === 'fa' ? addingExercise.nameFa : addingExercise.nameEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddingExercise(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-white"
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
                  className="flex w-full items-center justify-between rounded-xl border border-white/8 bg-[#0C0F16] px-3.5 py-2.5 text-start text-xs font-bold text-white hover:border-[#C8F135]/40 hover:text-[#C8F135] transition"
                >
                  <span>
                    {lang === 'fa' ? `روز ${idx + 1}: ` : `Day ${idx + 1}: `}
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
