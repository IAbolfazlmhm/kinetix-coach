import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  Minus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  DayId,
  EffortTrackingMode,
  Language,
  SetLog,
  WorkoutSession,
} from '../types/workout';
import { ALL_EXERCISES, EXERCISES_BY_ID, WORKOUT_DAYS, WORKOUT_DAYS_BY_ID } from '../data/workoutPlan';
import {
  calculateSessionVolumeKg,
  getCompletedWorkingSets,
} from '../utils/coachingEngine';
import {
  cloneSessionForEdit,
  createDefaultExerciseLogForHistory,
} from '../utils/sessionHistory';

interface SessionEditModalProps {
  session: WorkoutSession;
  lang: Language;
  effortTrackingMode: EffortTrackingMode;
  onSave: (updated: WorkoutSession) => void;
  onDelete: (sessionId: string) => void;
  onClose: () => void;
}

const nextSimpleFeelRir = (current: number | null): number | null => {
  if (current === null) return 3; // Easy
  if (current >= 3) return 2; // Good
  if (current >= 1) return 0; // Hard
  return null; // Clear
};

export const SessionEditModal: React.FC<SessionEditModalProps> = ({
  session,
  lang,
  effortTrackingMode,
  onSave,
  onDelete,
  onClose,
}) => {
  const [draft, setDraft] = useState<WorkoutSession>(() => cloneSessionForEdit(session));
  const [addExerciseId, setAddExerciseId] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const liveMetrics = useMemo(() => {
    const vol = calculateSessionVolumeKg(draft, EXERCISES_BY_ID);
    const workingSets = draft.exercises.reduce(
      (sum, ex) => sum + getCompletedWorkingSets(ex).length,
      0
    );
    return { vol, workingSets };
  }, [draft]);

  const missingDayExercises = useMemo(() => {
    const existingIds = new Set(draft.exercises.map((e) => e.exerciseId));
    const pool = WORKOUT_DAYS_BY_ID[draft.dayId]?.exercises ?? ALL_EXERCISES;
    return pool.filter((e) => !existingIds.has(e.id));
  }, [draft.dayId, draft.exercises]);

  const handleDayChange = (nextDayId: DayId) => {
    if (nextDayId === draft.dayId) return;
    setDraft((prev) => ({
      ...prev,
      dayId: nextDayId,
    }));
    setAddExerciseId('');
  };

  const updateSet = (
    exIdx: number,
    setId: string,
    patch: Partial<SetLog>
  ) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, idx) =>
        idx !== exIdx
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
            }
      ),
    }));
  };

  const addSetToExercise = (exIdx: number) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, idx) => {
        if (idx !== exIdx) return ex;
        const lastWorking = [...ex.sets].reverse().find((s) => !s.isWarmup) ?? ex.sets[ex.sets.length - 1];
        const nextWorkingCount = ex.sets.filter((s) => !s.isWarmup).length + 1;
        const newSet: SetLog = {
          id: `edit-set-${ex.exerciseId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          setNumber: nextWorkingCount,
          isWarmup: false,
          weightKg: lastWorking?.weightKg ?? 0,
          reps: lastWorking?.reps ?? (EXERCISES_BY_ID[ex.exerciseId]?.targetReps ?? 8),
          rir: effortTrackingMode === 'off' ? null : (lastWorking?.rir ?? 2),
          completed: true,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      }),
    }));
  };

  const removeSetFromExercise = (exIdx: number, setId: string) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, idx) =>
        idx !== exIdx
          ? ex
          : { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
      ),
    }));
  };

  const removeExercise = (exIdx: number) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, idx) => idx !== exIdx),
    }));
  };

  const updateExerciseNote = (exIdx: number, exerciseNotes: string) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, idx) =>
        idx !== exIdx ? ex : { ...ex, exerciseNotes }
      ),
    }));
  };

  const handleAddMissingExercise = () => {
    if (!addExerciseId) return;
    const newLog = createDefaultExerciseLogForHistory(draft.dayId, addExerciseId);
    if (!newLog) return;
    setDraft((prev) => ({
      ...prev,
      exercises: [...prev.exercises, newLog],
    }));
    setAddExerciseId('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-session-title"
    >
      <motion.form
        onSubmit={handleSave}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#13161E] shadow-2xl sm:rounded-3xl"
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 id="edit-session-title" className="truncate text-base font-bold text-white sm:text-lg">
              {lang === 'fa' ? 'ویرایش جزئیات جلسه تمرینی' : 'Edit Saved Workout Session'}
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
              <span>
                <span className="font-num font-semibold text-zinc-200">{liveMetrics.workingSets}</span>{' '}
                {lang === 'fa' ? 'ست کاری' : 'working sets'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-num" dir="ltr">
                {liveMetrics.vol.toLocaleString()} kg
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'بستن' : 'Close'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0D1016] text-zinc-400 transition hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6">
          {/* Session Meta Grid: Day, Date, Duration */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/8 bg-[#0D1016] p-4 sm:grid-cols-3">
            {/* Day Selector */}
            <div>
              <label
                htmlFor="edit-sess-day"
                className="mb-1.5 block text-[11px] font-semibold text-zinc-400"
              >
                {lang === 'fa' ? 'روز برنامه' : 'Workout Day'}
              </label>
              <select
                id="edit-sess-day"
                value={draft.dayId}
                onChange={(e) => handleDayChange(e.target.value as DayId)}
                className="min-h-[42px] w-full rounded-xl border border-white/12 bg-[#141720] px-3 py-2 text-xs font-semibold text-white focus:border-[#C8F135] focus:outline-none"
              >
                {!WORKOUT_DAYS.some((d) => d.id === draft.dayId) && (
                  <option value={draft.dayId}>
                    {draft.dayNameSnapshot?.[lang] ?? (lang === 'fa' ? 'روز سفارشی' : 'Custom Day')}
                  </option>
                )}
                {WORKOUT_DAYS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title[lang]}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label
                htmlFor="edit-sess-date"
                className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-400"
              >
                <Calendar className="h-3.5 w-3.5 text-[#C8F135]" />
                <span>{lang === 'fa' ? 'تاریخ تمرین' : 'Workout Date'}</span>
              </label>
              <input
                id="edit-sess-date"
                type="date"
                required
                value={draft.dateISO}
                onChange={(e) => setDraft((prev) => ({ ...prev, dateISO: e.target.value }))}
                className="font-num min-h-[42px] w-full rounded-xl border border-white/12 bg-[#141720] px-3 py-2 text-xs font-semibold text-white focus:border-[#C8F135] focus:outline-none"
              />
            </div>

            {/* Duration */}
            <div>
              <label
                htmlFor="edit-sess-duration"
                className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-400"
              >
                <Clock className="h-3.5 w-3.5 text-[#C8F135]" />
                <span>{lang === 'fa' ? 'مدت زمان (دقیقه)' : 'Duration (min)'}</span>
              </label>
              <div className="flex items-center gap-1.5" dir="ltr">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      durationMinutes: Math.max(1, prev.durationMinutes - 5),
                    }))
                  }
                  aria-label="-5 minutes"
                  className="flex h-[42px] w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141720] text-zinc-300 hover:text-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  id="edit-sess-duration"
                  type="number"
                  min={1}
                  max={360}
                  value={draft.durationMinutes}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      durationMinutes: Math.max(1, Math.min(360, Number(e.target.value) || 1)),
                    }))
                  }
                  className="font-num min-h-[42px] w-full rounded-xl border border-white/12 bg-[#141720] px-2 py-2 text-center text-sm font-bold text-white focus:border-[#C8F135] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      durationMinutes: Math.min(360, prev.durationMinutes + 5),
                    }))
                  }
                  aria-label="+5 minutes"
                  className="flex h-[42px] w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141720] text-zinc-300 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Session Note */}
            <div className="sm:col-span-3">
              <label
                htmlFor="edit-sess-note"
                className="mb-1.5 block text-[11px] font-semibold text-zinc-400"
              >
                {lang === 'fa' ? 'یادداشت کلی جلسه (اختیاری)' : 'Session Note (optional)'}
              </label>
              <input
                id="edit-sess-note"
                type="text"
                value={draft.sessionNotes ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, sessionNotes: e.target.value }))}
                placeholder={
                  lang === 'fa'
                    ? 'مثلاً سطح انرژی خوب بود، تمرین با کنترل عالی...'
                    : 'e.g. Strong energy, clean control on all sets...'
                }
                className="min-h-[40px] w-full rounded-xl border border-white/10 bg-[#141720] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none"
              />
            </div>
          </div>

          {/* Exercises & Sets Editor */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">
                {lang === 'fa'
                  ? `حرکات و ست‌های ثبت‌شده (${draft.exercises.length})`
                  : `Logged Exercises & Sets (${draft.exercises.length})`}
              </h3>
            </div>

            {draft.exercises.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/12 bg-[#0D1016] p-5 text-center text-xs text-zinc-400">
                {lang === 'fa'
                  ? 'هیچ حرکتی در این جلسه باقی نمانده است. از پایین حرکت اضافه کنید یا جلسه را حذف کنید.'
                  : 'No exercises left in this session. Add an exercise below or delete the session.'}
              </div>
            ) : (
              draft.exercises.map((exLog, exIdx) => {
                const exDef = EXERCISES_BY_ID[exLog.exerciseId];
                const isBodyweight = exDef?.weightMode === 'bodyweight_only';
                const weightHeader =
                  exDef?.weightMode === 'per_dumbbell'
                    ? lang === 'fa'
                      ? 'هر دمبل (kg)'
                      : 'Each DB (kg)'
                    : exDef?.weightMode === 'assisted_counterweight'
                      ? lang === 'fa'
                        ? 'کمکی (kg)'
                        : 'Assist (kg)'
                      : lang === 'fa'
                        ? 'وزنه (kg)'
                        : 'Weight (kg)';

                return (
                  <div
                    key={`${exLog.exerciseId}-${exIdx}`}
                    className="space-y-3 rounded-2xl border border-white/8 bg-[#0D1016] p-3.5 sm:p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white">
                          {exDef
                            ? lang === 'fa'
                              ? exDef.nameFa
                              : exDef.nameEn
                            : exLog.exerciseId}
                        </div>
                        {exDef && (
                          <div className="mt-0.5 text-[11px] text-zinc-400">
                            {lang === 'fa' ? exDef.nameEn : exDef.nameFa}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExercise(exIdx)}
                        aria-label={
                          lang === 'fa'
                            ? `حذف حرکت ${exDef?.nameFa ?? exLog.exerciseId}`
                            : `Remove ${exDef?.nameEn ?? exLog.exerciseId}`
                        }
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/8 bg-[#141720] text-zinc-400 transition hover:border-red-500/40 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Sets Table */}
                    <div className="space-y-2">
                      <div
                        className={`grid items-center gap-1.5 px-2 text-[10px] font-semibold text-zinc-400 sm:gap-2 ${
                          effortTrackingMode !== 'off'
                            ? 'grid-cols-[28px_1fr_1fr_64px_72px]'
                            : 'grid-cols-[28px_1fr_1fr_72px]'
                        }`}
                      >
                        <span className="text-center">#</span>
                        {!isBodyweight ? (
                          <span className="text-center">{weightHeader}</span>
                        ) : (
                          <span className="text-center">
                            {lang === 'fa' ? 'وزن بدن' : 'Bodyweight'}
                          </span>
                        )}
                        <span className="text-center">{lang === 'fa' ? 'تکرار' : 'Reps'}</span>
                        {effortTrackingMode !== 'off' && (
                          <span className="w-16 text-center">
                            {effortTrackingMode === 'rir'
                              ? 'RIR'
                              : lang === 'fa'
                                ? 'سختی'
                                : 'Feel'}
                          </span>
                        )}
                        <span className="text-center">{lang === 'fa' ? 'وضعیت' : 'Done'}</span>
                      </div>

                      {exLog.sets.map((s, sIdx) => {
                        const simpleLabel =
                          s.rir === null
                            ? '—'
                            : s.rir >= 3
                              ? lang === 'fa'
                                ? 'سبک'
                                : 'Easy'
                              : s.rir >= 1
                                ? lang === 'fa'
                                  ? 'مناسب'
                                  : 'Good'
                                : lang === 'fa'
                                  ? 'سخت'
                                  : 'Hard';

                        return (
                          <div
                            key={s.id}
                            className={`grid items-center gap-1.5 rounded-xl border px-2 py-2 sm:gap-2 ${
                              s.completed
                                ? 'border-[#C8F135]/20 bg-[#141923]'
                                : 'border-white/6 bg-[#11141C] opacity-70'
                            } ${
                              effortTrackingMode !== 'off'
                                ? 'grid-cols-[28px_1fr_1fr_64px_72px]'
                                : 'grid-cols-[28px_1fr_1fr_72px]'
                            }`}
                          >
                            {/* Set number / Warmup badge */}
                            <button
                              type="button"
                              onClick={() => updateSet(exIdx, s.id, { isWarmup: !s.isWarmup })}
                              title={
                                lang === 'fa'
                                  ? 'تغییر بین ست کاری و گرم‌کردن'
                                  : 'Toggle warm-up / working set'
                              }
                              className={`font-num flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold ${
                                s.isWarmup
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-white/6 text-zinc-200'
                              }`}
                            >
                              {s.isWarmup ? 'W' : sIdx + 1}
                            </button>

                            {/* Weight Input */}
                            {isBodyweight ? (
                              <div className="flex h-9 items-center justify-center rounded-lg bg-white/[0.03] text-[11px] text-zinc-500">
                                {lang === 'fa' ? 'وزن بدن' : 'BW'}
                              </div>
                            ) : (
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                aria-label={`${exLog.exerciseId} set ${sIdx + 1} weight`}
                                value={s.weightKg}
                                onChange={(e) =>
                                  updateSet(exIdx, s.id, {
                                    weightKg: Math.max(0, parseFloat(e.target.value) || 0),
                                  })
                                }
                                className="font-num h-9 w-full min-w-0 rounded-lg border border-white/10 bg-[#0A0B0E] px-2 text-center text-xs font-bold text-white focus:border-[#C8F135] focus:outline-none"
                              />
                            )}

                            {/* Reps Input */}
                            <input
                              type="number"
                              min={0}
                              max={200}
                              aria-label={`${exLog.exerciseId} set ${sIdx + 1} reps`}
                              value={s.reps}
                              onChange={(e) =>
                                updateSet(exIdx, s.id, {
                                  reps: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                              className="font-num h-9 w-full min-w-0 rounded-lg border border-white/10 bg-[#0A0B0E] px-2 text-center text-xs font-bold text-white focus:border-[#C8F135] focus:outline-none"
                            />

                            {/* Optional Effort Column */}
                            {effortTrackingMode === 'simple' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSet(exIdx, s.id, { rir: nextSimpleFeelRir(s.rir) })
                                }
                                className="h-9 w-16 rounded-lg border border-white/10 bg-[#0A0B0E] px-1.5 text-[11px] font-semibold text-zinc-200 hover:border-[#C8F135]/50"
                              >
                                {simpleLabel}
                              </button>
                            )}
                            {effortTrackingMode === 'rir' && (
                              <select
                                value={s.rir === null ? '' : String(s.rir)}
                                onChange={(e) =>
                                  updateSet(exIdx, s.id, {
                                    rir: e.target.value === '' ? null : Number(e.target.value),
                                  })
                                }
                                className="font-num h-9 w-16 rounded-lg border border-white/10 bg-[#0A0B0E] px-1 text-center text-[11px] text-white"
                              >
                                <option value="">—</option>
                                {[0, 1, 2, 3, 4, 5].map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                            )}

                            {/* Completed Toggle + Remove Set */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateSet(exIdx, s.id, { completed: !s.completed })}
                                aria-label={
                                  s.completed
                                    ? lang === 'fa'
                                      ? 'علامت‌گذاری انجام‌نشده'
                                      : 'Mark incomplete'
                                    : lang === 'fa'
                                      ? 'علامت‌گذاری انجام‌شده'
                                      : 'Mark completed'
                                }
                                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                                  s.completed
                                    ? 'border-[#C8F135] bg-[#C8F135] text-[#0A0B0E]'
                                    : 'border-white/12 bg-[#0A0B0E] text-zinc-500'
                                }`}
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSetFromExercise(exIdx, s.id)}
                                aria-label={lang === 'fa' ? 'حذف ست' : 'Remove set'}
                                className="flex h-9 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Set + Exercise Note */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => addSetToExercise(exIdx)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/10 bg-[#141720] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-[#C8F135]/50 hover:text-[#C8F135]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{lang === 'fa' ? 'افزودن ست' : 'Add Set'}</span>
                      </button>
                      <input
                        type="text"
                        value={exLog.exerciseNotes ?? ''}
                        onChange={(e) => updateExerciseNote(exIdx, e.target.value)}
                        placeholder={lang === 'fa' ? 'یادداشت حرکت...' : 'Exercise note...'}
                        className="min-h-[34px] flex-1 min-w-[140px] rounded-lg border border-white/8 bg-[#141720] px-2.5 py-1 text-[11px] text-zinc-200 placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })
            )}

            {/* Add Missing Exercise Picker */}
            {missingDayExercises.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-white/12 bg-[#0D1016] p-3">
                <select
                  aria-label={lang === 'fa' ? 'افزودن حرکت از برنامه این روز' : 'Add exercise from day plan'}
                  value={addExerciseId}
                  onChange={(e) => setAddExerciseId(e.target.value)}
                  className="min-h-[38px] flex-1 rounded-lg border border-white/10 bg-[#141720] px-2.5 py-1.5 text-xs text-white focus:border-[#C8F135] focus:outline-none"
                >
                  <option value="">
                    {lang === 'fa'
                      ? '+ افزودن حرکت دیگر از این روز...'
                      : '+ Add another exercise from this day...'}
                  </option>
                  {missingDayExercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {lang === 'fa' ? ex.nameFa : ex.nameEn}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!addExerciseId}
                  onClick={handleAddMissingExercise}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#1C202B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C8F135] hover:text-[#0A0B0E] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === 'fa' ? 'افزودن' : 'Add'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/8 bg-[#0D1016] px-4 py-3.5 sm:px-6">
          {/* Delete Session with Inline Confirmation */}
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              <span>{lang === 'fa' ? 'حذف این روز' : 'Delete Session'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onDelete(session.id)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-red-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-red-600"
              >
                <Trash2 className="h-4 w-4" />
                <span>{lang === 'fa' ? 'بله، حذف شود' : 'Confirm Delete'}</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[42px] rounded-xl border border-white/10 px-3 py-2 text-xs text-zinc-400 hover:text-white"
              >
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
            </div>
          )}

          {/* Cancel & Save Changes */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-white/10 bg-[#141720] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:text-white"
            >
              {lang === 'fa' ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#C8F135] px-5 py-2 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.98]"
            >
              <Save className="h-4 w-4" />
              <span>{lang === 'fa' ? 'ذخیره تغییرات' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
};
