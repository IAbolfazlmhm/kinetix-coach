import React, { useState } from 'react';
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
import { DayId, Language } from '../types/workout';
import {
  RECOVERY_EDUCATION,
  WALK_WARMUP_NOTE,
  WORKOUT_DAYS,
  WORKOUT_DAYS_BY_ID,
} from '../data/workoutPlan';

interface WarmupViewProps {
  lang: Language;
  selectedDay: DayId;
  onSelectDay: (dayId: DayId) => void;
  onStartWorkout: (dayId: DayId) => void;
}

export const WarmupView: React.FC<WarmupViewProps> = ({
  lang,
  selectedDay,
  onSelectDay,
  onStartWorkout,
}) => {
  const [checkedByDay, setCheckedByDay] = useState<Record<DayId, string[]>>({
    day1: [],
    day2: [],
    day3: [],
  });
  const [showWalkScience, setShowWalkScience] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);

  const dayPlan = WORKOUT_DAYS_BY_ID[selectedDay];
  const checkedIds = checkedByDay[selectedDay] ?? [];
  const completedCount = checkedIds.length;
  const totalCount = dayPlan.warmupRoutine.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  const toggleItem = (id: string) => {
    setCheckedByDay((prev) => {
      const current = prev[selectedDay] ?? [];
      const exists = current.includes(id);
      return {
        ...prev,
        [selectedDay]: exists ? current.filter((x) => x !== id) : [...current, id],
      };
    });
  };

  const resetDayChecks = () => {
    setCheckedByDay((prev) => ({ ...prev, [selectedDay]: [] }));
  };

  const phaseLabel = (phase: 'mobility' | 'activation' | 'specific') => {
    if (phase === 'mobility') return lang === 'fa' ? 'مفاصل' : 'Mobility';
    if (phase === 'activation') return lang === 'fa' ? 'فعال‌سازی' : 'Activation';
    return lang === 'fa' ? 'ست سبک' : 'Light Set';
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-8">
      {/* Compact Header */}
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {lang === 'fa' ? 'گرم‌کردن روزانه' : 'Daily Warm-Up'}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            {lang === 'fa'
              ? 'نرمش ساده و کاربردی ۳ تا ۵ دقیقه‌ای — بدون تردمیل'
              : 'Simple 3–5 min joint prep — no treadmill needed'}
          </p>
        </div>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={resetDayChecks}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'fa' ? 'ریست' : 'Reset'}</span>
          </button>
        )}
      </header>

      {/* 1–2 km Walk to Gym Reassurance Banner */}
      <section className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#0F1B17] via-[#10171B] to-[#12161E] p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Footprints className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-emerald-400">
              {WALK_WARMUP_NOTE.badge[lang]}
            </div>
            <h2 className="mt-0.5 text-sm font-bold text-white">
              {WALK_WARMUP_NOTE.headline[lang]}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
              {WALK_WARMUP_NOTE.takeaway[lang]}
            </p>
            <button
              type="button"
              onClick={() => setShowWalkScience((s) => !s)}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <span>
                {showWalkScience
                  ? lang === 'fa'
                    ? 'بستن توضیح علمی'
                    : 'Hide explanation'
                  : lang === 'fa'
                    ? 'چرا نیازی به تردمیل نیست؟'
                    : 'Why skip the treadmill?'}
              </span>
              {showWalkScience ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            {showWalkScience && (
              <p className="mt-2 rounded-xl bg-black/30 p-3 text-xs leading-relaxed text-zinc-300">
                {WALK_WARMUP_NOTE.explanation[lang]}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Day Segmented Switcher */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/8 bg-[#13161E] p-1.5">
        {WORKOUT_DAYS.map((day) => {
          const isSelected = selectedDay === day.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelectDay(day.id)}
              className={`min-h-[46px] rounded-xl px-2 py-2 text-center transition ${
                isSelected
                  ? 'bg-[#C8F135] text-[#0A0B0E] shadow-sm'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="text-xs font-extrabold">
                {lang === 'fa' ? `روز ${day.dayNumber}` : `Day ${day.dayNumber}`}
              </div>
              <div
                className={`mt-0.5 truncate text-[10px] ${
                  isSelected ? 'font-semibold text-[#0A0B0E]/80' : 'text-zinc-500'
                }`}
              >
                {day.id === 'day1'
                  ? lang === 'fa'
                    ? 'سینه و جلو بازو'
                    : 'Chest & Bi'
                  : day.id === 'day2'
                    ? lang === 'fa'
                      ? 'پشت و پشت بازو'
                      : 'Back & Tri'
                    : lang === 'fa'
                      ? 'پا و سرشانه'
                      : 'Legs & Shld'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Checklist Progress Header */}
      <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#C8F135]" />
            <h2 className="text-sm font-bold text-white">{dayPlan.title[lang]}</h2>
          </div>
          <span className="font-num text-xs font-bold text-[#C8F135]">
            {completedCount}/{totalCount}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-[#C8F135] transition-all duration-300"
            style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>

        {/* Interactive Ordinary Warm-Up Drills */}
        <div className="space-y-2.5 pt-1">
          {dayPlan.warmupRoutine.map((item, idx) => {
            const isChecked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-start transition active:scale-[0.99] ${
                  isChecked
                    ? 'border-[#C8F135]/40 bg-[#C8F135]/8'
                    : 'border-white/8 bg-[#0D1017] hover:border-white/15'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${
                    isChecked
                      ? 'border-[#C8F135] bg-[#C8F135] text-[#0A0B0E]'
                      : 'border-white/15 bg-[#161B26] text-zinc-400'
                  }`}
                >
                  {isChecked ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : <span className="font-num">{idx + 1}</span>}
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span
                      className={`text-sm font-bold ${
                        isChecked ? 'text-zinc-400 line-through' : 'text-white'
                      }`}
                    >
                      {item.title[lang]}
                    </span>
                    <span className="text-[11px] font-semibold text-[#C8F135]">
                      {item.durationOrReps[lang]}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-400">{item.detail[lang]}</p>
                  <span className="inline-block text-[10px] font-medium text-zinc-500">
                    {phaseLabel(item.phase)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Start Workout CTA */}
        <button
          type="button"
          onClick={() => onStartWorkout(selectedDay)}
          className={`mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition active:scale-[0.99] ${
            allDone
              ? 'bg-[#C8F135] text-[#0A0B0E] shadow-[0_0_24px_rgba(200,241,53,0.25)]'
              : 'bg-[#C8F135] text-[#0A0B0E] hover:brightness-105'
          }`}
        >
          <Play className="h-4 w-4 fill-current" />
          <span>
            {allDone
              ? lang === 'fa'
                ? `آماده‌ای! شروع تمرین روز ${dayPlan.dayNumber}`
                : `Ready! Start Day ${dayPlan.dayNumber} Workout`
              : lang === 'fa'
                ? `شروع تمرین روز ${dayPlan.dayNumber}`
                : `Start Day ${dayPlan.dayNumber} Workout`}
          </span>
        </button>
      </section>

      {/* Collapsible Recovery & Joint Health Guide (Zero clutter by default) */}
      <section className="overflow-hidden rounded-2xl border border-white/8 bg-[#13161E]">
        <button
          type="button"
          onClick={() => setShowRecovery((prev) => !prev)}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-white/[0.02]"
        >
          <div className="flex items-center gap-2.5">
            <HeartPulse className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-bold text-zinc-200">
              {lang === 'fa' ? 'نکات ریکاوری، سرد کردن و سلامت مفاصل' : 'Recovery, Cool-Down & Joint Health'}
            </span>
          </div>
          {showRecovery ? (
            <ChevronUp className="h-4 w-4 text-zinc-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-zinc-400" />
          )}
        </button>

        {showRecovery && (
          <div className="space-y-3 border-t border-white/8 p-4">
            {RECOVERY_EDUCATION.map((topic) => (
              <article
                key={topic.id}
                className="space-y-1.5 rounded-xl border border-white/6 bg-[#0D1017] p-3.5"
              >
                <h3 className="text-xs font-bold text-white">{topic.title[lang]}</h3>
                <p className="text-xs leading-relaxed text-zinc-400">{topic.summary[lang]}</p>
                <ul className="space-y-1 pt-1 text-[11px] leading-relaxed text-zinc-400">
                  {topic.bullets.map((b, i) => (
                    <li key={i}>• {b[lang]}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
