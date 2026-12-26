import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Footprints,
  HeartPulse,
  Play,
  RotateCcw,
} from 'lucide-react';
import { DayId, Language, WorkoutProgram } from '../types/workout';
import { EXERCISES_BY_ID, RECOVERY_EDUCATION } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';
import { generateDynamicWarmup } from '../utils/programEngine';

interface WarmupViewProps {
  lang: Language;
  program: WorkoutProgram;
  walksToGym: boolean;
  selectedDay: DayId;
  onSelectDay: (dayId: DayId) => void;
  onStartWorkout: (dayId: DayId) => void;
}

export const WarmupView: React.FC<WarmupViewProps> = ({
  lang,
  program,
  walksToGym,
  selectedDay,
  onSelectDay,
  onStartWorkout,
}) => {
  const [checkedByDay, setCheckedByDay] = useState<Record<string, string[]>>({});
  const [showRecovery, setShowRecovery] = useState(false);

  const dayPlan = program.days.find((d) => d.id === selectedDay) ?? program.days[0];
  const warmupItems = useMemo(
    () => generateDynamicWarmup(dayPlan, EXERCISES_BY_ID, walksToGym),
    [dayPlan, walksToGym]
  );

  const dayKey = dayPlan?.id ?? 'default';
  const checkedIds = checkedByDay[dayKey] ?? [];
  const completedCount = warmupItems.filter((item) => checkedIds.includes(item.id)).length;
  const totalCount = warmupItems.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  const toggleItem = (id: string) => {
    setCheckedByDay((prev) => {
      const current = prev[dayKey] ?? [];
      const exists = current.includes(id);
      return {
        ...prev,
        [dayKey]: exists ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  const resetDayChecks = () => {
    setCheckedByDay((prev) => ({ ...prev, [dayKey]: [] }));
  };

  const phaseLabel = (phase: string) => {
    if (phase === 'general') return lang === 'fa' ? 'آماده‌سازی عمومی' : 'General';
    if (phase === 'mobility') return lang === 'fa' ? 'تحرک مفصلی' : 'Mobility';
    if (phase === 'activation') return lang === 'fa' ? 'فعال‌سازی' : 'Activation';
    return lang === 'fa' ? 'ست آماده‌سازی' : 'Ramp-Up';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-8">
      <header className="space-y-1">
        <h1 className="text-xl font-extrabold text-white sm:text-2xl flex items-center gap-2">
          <Flame className="h-5 w-5 text-[#C8F135]" />
          <span>{lang === 'fa' ? 'گرم‌کردن هوشمند اختصاصی' : 'Dynamic Warm-Up'}</span>
        </h1>
        <p className="text-xs text-zinc-400">
          {lang === 'fa'
            ? 'به‌صورت خودکار بر اساس عضلات و حرکت اول روز انتخابی شما ساخته می‌شود.'
            : 'Automatically tailored to the exact muscles and opening compound lift in your custom workout day.'}
        </p>
      </header>

      {/* Commute preference status card */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4">
        <Footprints className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
        <div className="text-xs leading-relaxed text-zinc-200">
          {walksToGym
            ? lang === 'fa'
              ? 'حالت پیاده‌روی تا باشگاه فعال است: نیازی به تردمیل ندارید — مستقیم سراغ نرمش‌های مفصلی بروید.'
              : 'Commute Walk mode is ON: your walk already raised core temp, so skip the treadmill and jump right into joint prep.'
            : lang === 'fa'
              ? 'قبل از وزنه‌زدن ۳ تا ۵ دقیقه فعالیت هوازی سبک انجام دهید (می‌توانید حالت پیاده‌روی تا باشگاه را در پروفایل فعال کنید).'
              : 'Start with 3–5 minutes of light cardio to elevate heart rate (toggle "I walk/bike to the gym" in Profile to customize).'}
        </div>
      </div>

      {/* Dynamic Day Selector */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/8 bg-[#12161F] p-1.5">
        {program.days.map((day, idx) => {
          const active = day.id === dayPlan?.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`min-h-[44px] min-w-[96px] flex-1 shrink-0 rounded-xl px-3 text-xs font-bold transition ${
                active ? 'bg-[#C8F135] text-[#090B0E]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {lang === 'fa' ? `روز ${fmtNum(idx + 1, lang)}: ` : `D${idx + 1}: `}
              {day.name[lang]}
            </button>
          );
        })}
      </div>

      {/* Checklist Progress */}
      <div className="rounded-2xl border border-white/10 bg-[#12161F] p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-white">{dayPlan?.name[lang]}</div>
            <div className="text-[11px] text-zinc-400">
              <span className="font-num font-bold text-[#C8F135]" dir="ltr">
                {fmtNum(completedCount, lang)}/{fmtNum(totalCount, lang)}
              </span>{' '}
              {lang === 'fa' ? 'مرحله تکمیل شد' : 'steps completed'}
            </div>
          </div>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetDayChecks}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:bg-white/5"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{lang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
            </button>
          )}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-[#C8F135] transition-all"
            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>

        <div className="space-y-2.5">
          {warmupItems.map((item) => {
            const checked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-start transition ${
                  checked
                    ? 'border-emerald-500/35 bg-emerald-500/10'
                    : 'border-white/8 bg-[#0C0F16] hover:border-white/18'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    checked
                      ? 'border-emerald-400 bg-emerald-400 text-[#090B0E]'
                      : 'border-white/20 bg-transparent'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        checked ? 'text-emerald-200 line-through' : 'text-white'
                      }`}
                    >
                      {item.title[lang]}
                    </span>
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-[#C8F135]">
                      {phaseLabel(item.phase)} · {item.durationOrReps[lang]}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-zinc-400">{item.detail[lang]}</p>
                </div>
              </button>
            );
          })}
        </div>

        {dayPlan && dayPlan.exercises.length > 0 && (
          <button
            type="button"
            onClick={() => onStartWorkout(dayPlan.id)}
            className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition ${
              allDone
                ? 'bg-[#C8F135] text-[#090B0E] hover:brightness-105'
                : 'bg-[#1D2330] text-white hover:bg-[#C8F135] hover:text-[#090B0E]'
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>
              {allDone
                ? lang === 'fa'
                  ? 'آماده! شروع تمرین اصلی'
                  : 'Ready! Start Workout'
                : lang === 'fa'
                  ? 'شروع تمرین اصلی'
                  : 'Skip to Main Workout'}
            </span>
          </button>
        )}
      </div>

      {/* Recovery Reference Accordion */}
      <section className="rounded-2xl border border-white/8 bg-[#12161F]">
        <button
          type="button"
          onClick={() => setShowRecovery((v) => !v)}
          className="flex w-full items-center justify-between gap-3 p-4 text-start"
        >
          <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
            <HeartPulse className="h-4 w-4 text-emerald-400" />
            <span>{lang === 'fa' ? 'اصول ریکاوری و ایمنی' : 'Recovery & Safety Guide'}</span>
          </span>
          {showRecovery ? <ChevronUp className="h-4 w-4 text-zinc-400" /> : <ChevronDown className="h-4 w-4 text-zinc-400" />}
        </button>

        {showRecovery && (
          <div className="space-y-3 border-t border-white/6 p-4">
            {RECOVERY_EDUCATION.map((topic) => (
              <div key={topic.id} className="rounded-xl bg-[#0C0F16] border border-white/6 p-3.5 space-y-1.5">
                <h3 className="text-xs font-bold text-white">{topic.title[lang]}</h3>
                <p className="text-[11px] leading-relaxed text-zinc-400">{topic.summary[lang]}</p>
                <ul className="space-y-1 ps-4 list-disc text-[11px] text-zinc-300">
                  {topic.bullets.map((b, i) => (
                    <li key={i}>{b[lang]}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
