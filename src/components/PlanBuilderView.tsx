import React, { useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  Exercise,
  Language,
  PlanExerciseEntry,
  RestSettings,
  WorkoutDayConfig,
  WorkoutProgram,
} from '../types/workout';
import { EXERCISES_BY_ID, MUSCLE_LABELS } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';
import { cloneTemplateAsProgram, createBlankProgram, PROGRAM_TEMPLATES } from '../data/programTemplates';
import {
  analyzeProgramBalance,
  createUniqueId,
  resolveDayExercises,
} from '../utils/programEngine';
import { estimateDayDurationMinutes } from '../utils/coachingEngine';
import { ExercisePickerModal } from './ExercisePickerModal';
import { ProgramBalancePanel } from './ProgramBalancePanel';

interface PlanBuilderViewProps {
  lang: Language;
  programs: WorkoutProgram[];
  activeProgramId: string;
  selectedDayId: string;
  restSettings: RestSettings;
  favoriteIds: string[];
  onSelectDayId: (dayId: string) => void;
  onSetActiveProgram: (programId: string) => void;
  onUpdateProgram: (updated: WorkoutProgram) => void;
  onAddProgram: (program: WorkoutProgram, makeActive?: boolean) => void;
  onDeleteProgram: (programId: string) => void;
  onDone: () => void;
}

export const PlanBuilderView: React.FC<PlanBuilderViewProps> = ({
  lang,
  programs,
  activeProgramId,
  selectedDayId,
  restSettings,
  favoriteIds,
  onSelectDayId,
  onSetActiveProgram,
  onUpdateProgram,
  onAddProgram,
  onDeleteProgram,
  onDone,
}) => {
  const activeProgram = programs.find((p) => p.id === activeProgramId) ?? programs[0];
  const selectedDay =
    activeProgram.days.find((d) => d.id === selectedDayId) ?? activeProgram.days[0];

  const [showPicker, setShowPicker] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [confirmDeleteProg, setConfirmDeleteProg] = useState(false);
  const [mobileTab, setMobileTab] = useState<'edit' | 'audit'>('edit');

  const balance = useMemo(
    () => analyzeProgramBalance(activeProgram, EXERCISES_BY_ID),
    [activeProgram]
  );

  const dayDuration = useMemo(() => {
    if (!selectedDay) return 0;
    const resolved = resolveDayExercises(selectedDay, EXERCISES_BY_ID);
    return estimateDayDurationMinutes(resolved, restSettings);
  }, [selectedDay, restSettings]);

  const mutateProgram = (updater: (prog: WorkoutProgram) => WorkoutProgram) => {
    const next = updater({
      ...activeProgram,
      updatedAt: new Date().toISOString(),
    });
    onUpdateProgram(next);
  };

  const handleRenameProgram = (value: string) => {
    mutateProgram((p) => ({
      ...p,
      name: { ...p.name, [lang]: value, ...(p.category === 'custom' ? { en: value, fa: value } : {}) },
    }));
  };

  const handleAddDay = () => {
    const num = activeProgram.days.length + 1;
    const newDay: WorkoutDayConfig = {
      id: createUniqueId('day'),
      name: {
        fa: `روز ${num} — تمرینی`,
        en: `Day ${num} — Workout`,
      },
      focusTag: { fa: 'سفارشی', en: 'Custom' },
      exercises: [],
    };
    mutateProgram((p) => ({
      ...p,
      days: [...p.days, newDay],
      daysPerWeekGoal: Math.min(7, Math.max(p.daysPerWeekGoal, p.days.length + 1)),
    }));
    onSelectDayId(newDay.id);
  };

  const handleDeleteDay = (dayId: string) => {
    if (activeProgram.days.length <= 1) return;
    const nextDays = activeProgram.days.filter((d) => d.id !== dayId);
    mutateProgram((p) => ({
      ...p,
      days: nextDays,
      daysPerWeekGoal: Math.min(p.daysPerWeekGoal, nextDays.length),
    }));
    onSelectDayId(nextDays[0].id);
  };

  const handleRenameDay = (dayId: string, name: string) => {
    mutateProgram((p) => ({
      ...p,
      days: p.days.map((d) =>
        d.id === dayId
          ? {
              ...d,
              name: { ...d.name, [lang]: name },
            }
          : d
      ),
    }));
  };

  const handleMoveDay = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activeProgram.days.length) return;
    const nextDays = [...activeProgram.days];
    [nextDays[idx], nextDays[target]] = [nextDays[target], nextDays[idx]];
    mutateProgram((p) => ({ ...p, days: nextDays }));
  };

  const handleAddExercise = (ex: Exercise) => {
    if (!selectedDay) return;
    const entry: PlanExerciseEntry = {
      exerciseId: ex.id,
      prescribedSets: ex.prescribedSets,
      targetReps: ex.targetReps,
    };
    mutateProgram((p) => ({
      ...p,
      days: p.days.map((d) =>
        d.id === selectedDay.id ? { ...d, exercises: [...d.exercises, entry] } : d
      ),
    }));
  };

  const handleUpdateEntry = (exIndex: number, patch: Partial<PlanExerciseEntry>) => {
    if (!selectedDay) return;
    mutateProgram((p) => ({
      ...p,
      days: p.days.map((d) =>
        d.id === selectedDay.id
          ? {
              ...d,
              exercises: d.exercises.map((item, i) => (i === exIndex ? { ...item, ...patch } : item)),
            }
          : d
      ),
    }));
  };

  const handleMoveEntry = (exIndex: number, dir: -1 | 1) => {
    if (!selectedDay) return;
    const target = exIndex + dir;
    if (target < 0 || target >= selectedDay.exercises.length) return;
    const list = [...selectedDay.exercises];
    [list[exIndex], list[target]] = [list[target], list[exIndex]];
    mutateProgram((p) => ({
      ...p,
      days: p.days.map((d) => (d.id === selectedDay.id ? { ...d, exercises: list } : d)),
    }));
  };

  const handleRemoveEntry = (exIndex: number) => {
    if (!selectedDay) return;
    mutateProgram((p) => ({
      ...p,
      days: p.days.map((d) =>
        d.id === selectedDay.id
          ? { ...d, exercises: d.exercises.filter((_, i) => i !== exIndex) }
          : d
      ),
    }));
  };

  const handleDuplicateProgram = () => {
    const copy: WorkoutProgram = {
      ...activeProgram,
      id: createUniqueId('prog'),
      name: {
        fa: `${activeProgram.name.fa} (کپی)`,
        en: `${activeProgram.name.en} (Copy)`,
      },
      category: 'custom',
      updatedAt: new Date().toISOString(),
      days: activeProgram.days.map((d) => ({
        ...d,
        id: createUniqueId('day'),
        name: { ...d.name },
        exercises: d.exercises.map((e) => ({ ...e })),
      })),
    };
    onAddProgram(copy, true);
    onSelectDayId(copy.days[0].id);
  };

  const handleCreateBlank = () => {
    const blank = createBlankProgram(lang);
    onAddProgram(blank, true);
    onSelectDayId(blank.days[0].id);
    setEditingMeta(true);
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Top Builder Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-white sm:text-2xl">
            {lang === 'fa' ? 'مدیریت و ساخت برنامه تمرینی' : 'Plan Builder & Routines'}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            {lang === 'fa'
              ? 'تغییرات به‌صورت خودکار و آفلاین ذخیره می‌شوند.'
              : 'All changes auto-save offline immediately.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-extrabold text-[#090B0E] transition hover:brightness-105"
        >
          <Check className="h-4 w-4" />
          <span>{lang === 'fa' ? 'اتمام ویرایش' : 'Done Editing'}</span>
        </button>
      </div>

      {/* Saved Program Switcher */}
      <section className="space-y-3 rounded-2xl border border-white/10 bg-[#12161F] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
            <Layers className="h-4 w-4 text-[#C8F135]" />
            <span>{lang === 'fa' ? 'برنامه‌های ذخیره‌شده' : 'Your Saved Programs'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTemplates(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-[11px] font-semibold text-zinc-200 hover:bg-white/[0.08]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C8F135]" />
              <span>{lang === 'fa' ? 'از قالب' : 'Templates'}</span>
            </button>
            <button
              type="button"
              onClick={handleCreateBlank}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#C8F135]/40 bg-[#C8F135]/12 px-2.5 text-[11px] font-bold text-[#C8F135] hover:bg-[#C8F135]/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'fa' ? 'برنامه جدید' : 'New Blank'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {programs.map((prog) => {
            const isActive = prog.id === activeProgram.id;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => {
                  onSetActiveProgram(prog.id);
                  if (prog.days[0]) onSelectDayId(prog.days[0].id);
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  isActive
                    ? 'border-[#C8F135]/50 bg-[#C8F135]/15 text-[#C8F135]'
                    : 'border-white/8 bg-[#0C0F16] text-zinc-300 hover:border-white/20'
                }`}
              >
                <span>{prog.name[lang]}</span>
                <span className="font-num text-[10px] opacity-75">
                  {lang === 'fa' ? `${fmtNum(prog.days.length, lang)} روز` : `${prog.days.length}d`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Program Inline Settings */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/6 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditingMeta((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 hover:bg-white/[0.08]"
            >
              <Edit3 className="h-3 w-3" />
              <span>{lang === 'fa' ? 'ویرایش نام و هدف هفتگی' : 'Rename / Weekly Goal'}</span>
            </button>
            <button
              type="button"
              onClick={handleDuplicateProgram}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:bg-white/[0.08]"
            >
              <Copy className="h-3 w-3" />
              <span>{lang === 'fa' ? 'کپی' : 'Duplicate'}</span>
            </button>
          </div>
          {programs.length > 1 && (
            <button
              type="button"
              onClick={() => setConfirmDeleteProg(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-400 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{lang === 'fa' ? 'حذف برنامه' : 'Delete Plan'}</span>
            </button>
          )}
        </div>

        {editingMeta && (
          <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#0C0F16] p-3.5 border border-white/8 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-zinc-400">
                {lang === 'fa' ? 'نام برنامه' : 'Program Name'}
              </label>
              <input
                type="text"
                value={activeProgram.name[lang]}
                onChange={(e) => handleRenameProgram(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-white/12 bg-[#12161F] px-3 text-sm text-white focus:border-[#C8F135] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-zinc-400">
                {lang === 'fa' ? 'هدف هفتگی (روز)' : 'Target Days / Week'}
              </label>
              <select
                value={activeProgram.daysPerWeekGoal}
                onChange={(e) =>
                  mutateProgram((p) => ({
                    ...p,
                    daysPerWeekGoal: Number(e.target.value),
                  }))
                }
                className="min-h-[40px] w-full rounded-xl border border-white/12 bg-[#12161F] px-3 text-sm text-white focus:border-[#C8F135] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>
                    {n} {lang === 'fa' ? 'روز' : n === 1 ? 'day' : 'days'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Mobile Edit / Audit Toggle */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/8 bg-[#12161F] p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            mobileTab === 'edit' ? 'bg-[#C8F135] text-[#090B0E]' : 'text-zinc-400'
          }`}
        >
          {lang === 'fa' ? 'روزها و حرکات' : 'Days & Moves'}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('audit')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
            mobileTab === 'audit' ? 'bg-[#C8F135] text-[#090B0E]' : 'text-zinc-400'
          }`}
        >
          <span>{lang === 'fa' ? 'تحلیل تعادل' : 'Balance'}</span>
          <span className="font-num rounded px-1.5 py-0.5 text-[10px] bg-black/20">
            {fmtNum(balance.balanceScore, lang)}
          </span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Day Editor + Exercises */}
        <div className={`space-y-4 lg:col-span-7 ${mobileTab === 'audit' ? 'hidden lg:block' : ''}`}>
          {/* Day Chips + Add Day */}
          <div className="flex flex-wrap items-center gap-2">
            {activeProgram.days.map((day, idx) => {
              const isSelected = selectedDay?.id === day.id;
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => onSelectDayId(day.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    isSelected
                      ? 'border-[#C8F135] bg-[#C8F135] text-[#090B0E]'
                      : 'border-white/10 bg-[#12161F] text-zinc-300 hover:border-white/25'
                  }`}
                >
                  <span className="font-num opacity-70">{fmtNum(idx + 1, lang)}</span>
                  <span>{day.name[lang]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleAddDay}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-dashed border-white/20 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-[#C8F135]/50 hover:text-[#C8F135]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'fa' ? 'افزودن روز' : 'Add Day'}</span>
            </button>
          </div>

          {selectedDay && (
            <section className="kx-surface space-y-4 rounded-3xl p-4 sm:p-5">
              {/* Day Name & Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={selectedDay.name[lang]}
                  onChange={(e) => handleRenameDay(selectedDay.id, e.target.value)}
                  aria-label={lang === 'fa' ? 'نام روز تمرینی' : 'Workout day name'}
                  className="kx-input min-h-[40px] flex-1 min-w-[180px] rounded-xl px-3.5 text-sm font-bold"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveDay(activeProgram.days.indexOf(selectedDay), -1)}
                    disabled={activeProgram.days.indexOf(selectedDay) === 0}
                    className="kx-btn-tonal flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-30"
                    aria-label="Move day earlier"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveDay(activeProgram.days.indexOf(selectedDay), 1)}
                    disabled={activeProgram.days.indexOf(selectedDay) === activeProgram.days.length - 1}
                    className="kx-btn-tonal flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-30"
                    aria-label="Move day later"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  {activeProgram.days.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDay(selectedDay.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/10 text-red-400 transition hover:bg-red-500/20"
                      aria-label={lang === 'fa' ? 'حذف روز' : 'Delete day'}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#98A0AE]">
                <span>
                  {lang === 'fa'
                    ? `${fmtNum(selectedDay.exercises.length, lang)} حرکت · حدود ${fmtNum(dayDuration, lang)} دقیقه`
                    : `${selectedDay.exercises.length} moves · ~${dayDuration} min`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="kx-btn-volt inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === 'fa' ? 'افزودن حرکت' : 'Add Exercise'}</span>
                </button>
              </div>

              {/* Exercise Rows — Clean Hairline-Separated List with Compact Inputs */}
              {selectedDay.exercises.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="kx-well flex w-full flex-col items-center justify-center gap-2 border border-dashed border-white/15 py-10 text-zinc-400 transition hover:border-[#C8F135]/40 hover:text-[#C8F135]"
                >
                  <Plus className="h-6 w-6" />
                  <span className="text-xs font-semibold">
                    {lang === 'fa'
                      ? 'اولین حرکت را از بانک ۶۱ حرکتی اضافه کنید'
                      : 'Add your first exercise from the 61-move library'}
                  </span>
                </button>
              ) : (
                <div className="divide-y divide-white/[0.055] border-t border-white/[0.06]">
                  {selectedDay.exercises.map((entry, exIdx) => {
                    const ex = EXERCISES_BY_ID[entry.exerciseId];
                    if (!ex) return null;
                    return (
                      <div
                        key={`${entry.exerciseId}-${exIdx}`}
                        className="kx-virtual-row flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2.5">
                            <span className="font-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-[10px] font-extrabold text-[#98A0AE]">
                              {fmtNum(exIdx + 1, lang)}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-sm font-bold text-white">
                                {lang === 'fa' ? ex.nameFa : ex.nameEn}
                              </div>
                              <div className="truncate text-[11px] text-[#616878]">
                                {ex.primaryMuscles
                                  .map((m) => MUSCLE_LABELS[m][lang].split(' (')[0])
                                  .join(' · ')}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Compact Inline Sets / Reps / Rest Controls + Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 ps-8 sm:ps-0 sm:flex-nowrap sm:justify-end">
                          <div className="flex items-end gap-1.5">
                            <label className="space-y-0.5 text-center">
                              <span className="block text-[9px] font-semibold text-[#616878]">
                                {lang === 'fa' ? 'ست' : 'Sets'}
                              </span>
                              <input
                                type="number"
                                min={1}
                                max={12}
                                value={entry.prescribedSets}
                                onChange={(e) =>
                                  handleUpdateEntry(exIdx, {
                                    prescribedSets: Math.max(1, Math.min(12, parseInt(e.target.value, 10) || 1)),
                                  })
                                }
                                className="kx-input font-num h-8 w-12 rounded-lg px-1 text-center text-xs font-bold"
                              />
                            </label>
                            <label className="space-y-0.5 text-center">
                              <span className="block text-[9px] font-semibold text-[#616878]">
                                {ex.motionPattern === 'plank'
                                  ? lang === 'fa'
                                    ? 'ثانیه'
                                    : 'Sec'
                                  : lang === 'fa'
                                    ? 'تکرار'
                                    : 'Reps'}
                              </span>
                              <input
                                type="number"
                                min={1}
                                max={180}
                                value={entry.targetReps}
                                onChange={(e) =>
                                  handleUpdateEntry(exIdx, {
                                    targetReps: Math.max(1, Math.min(180, parseInt(e.target.value, 10) || 1)),
                                  })
                                }
                                className="kx-input font-num h-8 w-14 rounded-lg px-1 text-center text-xs font-bold"
                              />
                            </label>
                            <label className="space-y-0.5 text-center">
                              <span className="block text-[9px] font-semibold text-[#616878]">
                                {lang === 'fa' ? 'استراحت' : 'Rest'}
                              </span>
                              <input
                                type="number"
                                min={15}
                                max={360}
                                step={15}
                                placeholder={String(restSettings[ex.restCategory])}
                                value={entry.restSecondsOverride ?? ''}
                                onChange={(e) => {
                                  const raw = e.target.value.trim();
                                  handleUpdateEntry(exIdx, {
                                    restSecondsOverride: raw
                                      ? Math.max(15, Math.min(360, parseInt(raw, 10) || 90))
                                      : undefined,
                                  });
                                }}
                                className="kx-input font-num h-8 w-14 rounded-lg px-1 text-center text-xs font-bold placeholder-zinc-500"
                              />
                            </label>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0 border-s border-white/[0.06] ps-1.5">
                            <button
                              type="button"
                              onClick={() => handleMoveEntry(exIdx, -1)}
                              disabled={exIdx === 0}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] disabled:opacity-25"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveEntry(exIdx, 1)}
                              disabled={exIdx === selectedDay.exercises.length - 1}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] disabled:opacity-25"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveEntry(exIdx)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-red-400/80 hover:bg-red-500/10 hover:text-red-400"
                              aria-label="Remove exercise"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right: Live Muscle Balance Heatmap */}
        <div className={`lg:col-span-5 ${mobileTab === 'edit' ? 'hidden lg:block' : ''}`}>
          <div className="lg:sticky lg:top-20">
            <ProgramBalancePanel
              program={activeProgram}
              exercisesById={EXERCISES_BY_ID}
              lang={lang}
              compact
            />
          </div>
        </div>
      </div>

      {/* Exercise Picker Modal */}
      <AnimatePresence>
        {showPicker && selectedDay && (
          <ExercisePickerModal
            lang={lang}
            alreadyAddedIds={selectedDay.exercises.map((e) => e.exerciseId)}
            favoriteIds={favoriteIds}
            onPick={handleAddExercise}
            onClose={() => setShowPicker(false)}
          />
        )}
      </AnimatePresence>

      {/* Template Picker Modal */}
      {showTemplates && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[85vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border border-white/10 bg-[#12161F] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {lang === 'fa' ? 'افزودن از قالب‌های آماده' : 'Add From Starter Templates'}
              </h3>
              <button
                type="button"
                onClick={() => setShowTemplates(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              {PROGRAM_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#0C0F16] p-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white">{tpl.name[lang]}</div>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {tpl.daysPerWeekGoal} {lang === 'fa' ? 'روز/هفته' : 'days/wk'} · {tpl.description[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cloned = cloneTemplateAsProgram(tpl);
                      onAddProgram(cloned, true);
                      if (cloned.days[0]) onSelectDayId(cloned.days[0].id);
                      setShowTemplates(false);
                    }}
                    className="shrink-0 rounded-xl bg-[#C8F135] px-3.5 py-2 text-xs font-bold text-[#090B0E]"
                  >
                    {lang === 'fa' ? 'استفاده' : 'Use'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Program Confirmation */}
      {confirmDeleteProg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-[#12161F] p-5">
            <h3 className="text-base font-bold text-white">
              {lang === 'fa' ? 'حذف این برنامه؟' : 'Delete this program?'}
            </h3>
            <p className="text-xs leading-relaxed text-zinc-400">
              {lang === 'fa'
                ? 'تاریخچه تمرین‌های ثبت‌شده شما حفظ خواهد شد و فقط این قالب برنامه حذف می‌شود.'
                : 'Your logged workout history stays safe — only this saved plan template will be removed.'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteProg(false)}
                className="min-h-[40px] rounded-xl border border-white/10 px-4 text-xs font-semibold text-zinc-300"
              >
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProgram(activeProgram.id);
                  setConfirmDeleteProg(false);
                }}
                className="min-h-[40px] rounded-xl bg-red-500 px-4 text-xs font-bold text-white"
              >
                {lang === 'fa' ? 'حذف' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
