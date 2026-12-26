import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Bookmark, Check, Plus, Search, X } from 'lucide-react';
import { EquipmentCategory, Exercise, Language, MuscleId } from '../types/workout';
import { ALL_EXERCISES, MUSCLE_LABELS } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';

interface ExercisePickerModalProps {
  lang: Language;
  title?: string;
  alreadyAddedIds?: string[];
  favoriteIds: string[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
}

const EQUIPMENT_LABELS: Record<EquipmentCategory, { fa: string; en: string }> = {
  bodyweight: { fa: 'وزن بدن', en: 'Bodyweight' },
  barbell: { fa: 'هالتر', en: 'Barbell' },
  dumbbell: { fa: 'دمبل', en: 'Dumbbell' },
  machine: { fa: 'دستگاه', en: 'Machine' },
  cable: { fa: 'سیم‌کش', en: 'Cable' },
  bench: { fa: 'نیمکت', en: 'Bench' },
};

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  lang,
  title,
  alreadyAddedIds = [],
  favoriteIds,
  onPick,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');
  const [equipFilter, setEquipFilter] = useState<EquipmentCategory | 'all'>('all');
  const [onlyFavs, setOnlyFavs] = useState(false);

  const addedSet = useMemo(() => new Set(alreadyAddedIds), [alreadyAddedIds]);

  const muscles = useMemo(() => {
    const s = new Set<MuscleId>();
    ALL_EXERCISES.forEach((ex) => ex.primaryMuscles.forEach((m) => s.add(m)));
    return Array.from(s);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_EXERCISES.filter((ex) => {
      if (muscleFilter !== 'all' && !ex.primaryMuscles.includes(muscleFilter) && !ex.secondaryMuscles.includes(muscleFilter)) {
        return false;
      }
      if (equipFilter !== 'all' && ex.equipmentCategory !== equipFilter) return false;
      if (onlyFavs && !favoriteIds.includes(ex.id)) return false;
      if (q) {
        const hay = `${ex.nameFa} ${ex.nameEn} ${ex.equipmentLabel.fa} ${ex.equipmentLabel.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, muscleFilter, equipFilter, onlyFavs, favoriteIds]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.2 }}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#12161F] sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
          <div>
            <h3 className="text-base font-extrabold text-white">
              {title ?? (lang === 'fa' ? 'افزودن حرکت از بانک ۴۵ حرکتی' : 'Add Exercise (45 Moves)')}
            </h3>
            <p className="text-[11px] text-zinc-400">
              {lang === 'fa'
                ? `${fmtNum(filtered.length, lang)} حرکت منطبق با فیلتر`
                : `${filtered.length} matching exercise${filtered.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'بستن' : 'Close'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3 border-b border-white/8 p-4">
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
              placeholder={
                lang === 'fa' ? 'جستجوی حرکت (مثلاً اسکوات، پرس، سیم‌کش)...' : 'Search squat, bench, cable, curl...'
              }
              className={`min-h-[42px] w-full rounded-xl border border-white/10 bg-[#0A0C12] py-2 text-sm text-white placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none ${
                lang === 'fa' ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <select
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.target.value as MuscleId | 'all')}
              className="min-h-[38px] rounded-xl border border-white/10 bg-[#0A0C12] px-2.5 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
            >
              <option value="all">{lang === 'fa' ? 'همه عضلات' : 'All Muscles'}</option>
              {muscles.map((m) => (
                <option key={m} value={m}>
                  {MUSCLE_LABELS[m][lang]}
                </option>
              ))}
            </select>

            <select
              value={equipFilter}
              onChange={(e) => setEquipFilter(e.target.value as EquipmentCategory | 'all')}
              className="min-h-[38px] rounded-xl border border-white/10 bg-[#0A0C12] px-2.5 text-xs text-zinc-200 focus:border-[#C8F135] focus:outline-none"
            >
              <option value="all">{lang === 'fa' ? 'همه تجهیزات' : 'All Equipment'}</option>
              {(Object.keys(EQUIPMENT_LABELS) as EquipmentCategory[]).map((eq) => (
                <option key={eq} value={eq}>
                  {EQUIPMENT_LABELS[eq][lang]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyFavs((v) => !v)}
              className={`col-span-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition sm:col-span-1 ${
                onlyFavs
                  ? 'border-[#C8F135]/50 bg-[#C8F135]/15 text-[#C8F135]'
                  : 'border-white/10 bg-[#0A0C12] text-zinc-300 hover:bg-white/5'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{lang === 'fa' ? 'علاقه‌مندی' : 'Favorites'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Exercise List */}
        <div className="flex-1 divide-y divide-white/6 overflow-y-auto px-4 py-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              {lang === 'fa' ? 'حرکتی پیدا نشد.' : 'No exercises match those filters.'}
            </div>
          ) : (
            filtered.map((ex) => {
              const isAdded = addedSet.has(ex.id);
              return (
                <div key={ex.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-white">
                        {lang === 'fa' ? ex.nameFa : ex.nameEn}
                      </span>
                      <span className="shrink-0 rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
                        {EQUIPMENT_LABELS[ex.equipmentCategory][lang]}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-zinc-400">
                      {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m][lang].split(' (')[0]).join(' · ')}
                      {' · '}
                      <span className="font-num" dir="ltr">
                        {fmtNum(ex.prescribedSets, lang)}×{fmtNum(ex.targetReps, lang)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPick(ex)}
                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      isAdded
                        ? 'border border-emerald-400/35 bg-emerald-500/12 text-emerald-300'
                        : 'bg-[#C8F135] text-[#090B0E] hover:brightness-105'
                    }`}
                  >
                    {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>{isAdded ? (lang === 'fa' ? 'دوباره' : 'Added') : lang === 'fa' ? 'افزودن' : 'Add'}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};
