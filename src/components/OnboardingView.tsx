import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Dumbbell,
  Footprints,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Language, WeightUnit, WorkoutProgram } from '../types/workout';
import { PROGRAM_TEMPLATES } from '../data/programTemplates';
import { EXERCISES_BY_ID } from '../data/workoutPlan';
import { fmtNum } from '../data/i18n';
import { analyzeProgramBalance } from '../utils/programEngine';

interface OnboardingViewProps {
  lang: Language;
  weightUnit: WeightUnit;
  onChangeLanguage: (lang: Language) => void;
  onChangeUnit: (unit: WeightUnit) => void;
  onSelectTemplate: (template: WorkoutProgram, walksToGym: boolean) => void;
  onBuildCustom: (walksToGym: boolean) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  lang,
  weightUnit,
  onChangeLanguage,
  onChangeUnit,
  onSelectTemplate,
  onBuildCustom,
}) => {
  const [daysFilter, setDaysFilter] = useState<'all' | 3 | 4 | 5>('all');
  const [walksToGym, setWalksToGym] = useState(false);

  const filteredTemplates = useMemo(() => {
    if (daysFilter === 'all') return PROGRAM_TEMPLATES;
    return PROGRAM_TEMPLATES.filter((tpl) => tpl.daysPerWeekGoal === daysFilter);
  }, [daysFilter]);

  const templateMeta = useMemo(() => {
    const map = new Map<string, { totalSets: number; score: number }>();
    for (const tpl of PROGRAM_TEMPLATES) {
      const analysis = analyzeProgramBalance(tpl, EXERCISES_BY_ID);
      map.set(tpl.id, { totalSets: analysis.totalWeeklySets, score: analysis.balanceScore });
    }
    return map;
  }, []);

  return (
    <div className="min-h-screen bg-[#090B0E] text-[#F3F4F6]">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 space-y-8">
        {/* Clean Header Controls */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8F135] text-[#090B0E]">
              <Dumbbell className="h-5 w-5" />
            </span>
            <span>{lang === 'fa' ? 'مربی کینتیکس' : 'Kinetix Coach'}</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Weight Unit Toggle */}
            <div className="inline-flex rounded-xl border border-white/10 bg-[#12161F] p-1 text-xs font-bold">
              {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChangeUnit(u)}
                  className={`rounded-lg px-2.5 py-1 uppercase transition ${
                    weightUnit === u ? 'bg-[#C8F135] text-[#090B0E]' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>

            {/* Language Toggle */}
            <div className="inline-flex rounded-xl border border-white/10 bg-[#12161F] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  lang === 'en' ? 'bg-white/14 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('fa')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  lang === 'fa' ? 'bg-white/14 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                فا
              </button>
            </div>
          </div>
        </header>

        {/* Minimal High-Craft Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="kx-surface-hero relative rounded-3xl p-6 sm:p-10"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
            <div
              className="absolute -top-28 -end-24 h-72 w-72 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(200,241,53,0.14) 0%, transparent 70%)' }}
            />
          </div>

          <div className="relative max-w-2xl space-y-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl leading-[1.15]">
              {lang === 'fa'
                ? 'برنامه تمرینی خودتان را بسازید. هر حرکت را اصولی اجرا کنید.'
                : 'Build your own split. Master every rep in 3D.'}
            </h1>
            <p className="text-sm leading-relaxed text-[#98A0AE] sm:text-base">
              {lang === 'fa'
                ? 'با ۶۲ حرکت استاندارد و مدل سه‌بعدی تعاملی، استودیو گرم‌کردن سه‌بعدی، قالب‌های علمی آماده، تحلیل تعادل عضلات و محاسبه هوشمند وزنه شروع — کاملاً آفلاین و بدون نیاز به ثبت‌نام.'
                : '62 coached exercises with interactive Three.js biomechanics, a Guided 3D Warm-Up Studio, customizable weekly splits, live muscle-balance heatmaps, and smart weight calibration — offline-ready from day one.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onBuildCustom(walksToGym)}
                className="kx-btn-volt inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-5 py-3 text-sm"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {lang === 'fa' ? 'ساخت برنامه اختصاصی از صفر' : 'Build Custom Plan'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setWalksToGym((v) => !v)}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                  walksToGym
                    ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-300'
                    : 'border-white/12 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]'
                }`}
              >
                <Footprints className="h-4 w-4" />
                <span>
                  {lang === 'fa' ? 'تا باشگاه پیاده می‌روم' : 'I walk/bike to the gym'}
                </span>
                {walksToGym && <Check className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </motion.section>

        {/* Starter Template Picker */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C8F135]" />
                <span>
                  {lang === 'fa' ? 'یا با یک برنامه استاندارد شروع کنید' : 'Or start with a proven template'}
                </span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {lang === 'fa'
                  ? 'بعداً می‌توانید تمام روزها، حرکات، ست‌ها و تکرارها را کاملاً ویرایش کنید.'
                  : 'Every day, exercise, set, and rep target is 100% editable afterwards.'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-white/10 bg-[#12161F] p-1 text-xs font-bold">
              {(['all', 3, 4, 5] as const).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setDaysFilter(val)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    daysFilter === val
                      ? 'bg-[#C8F135] text-[#090B0E]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {val === 'all'
                    ? lang === 'fa'
                      ? 'همه'
                      : 'All'
                    : lang === 'fa'
                      ? `${fmtNum(val, lang)} روزه`
                      : `${val}d`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTemplates.map((tpl) => {
              const meta = templateMeta.get(tpl.id);
              const diffLabel =
                tpl.difficulty === 'beginner'
                  ? lang === 'fa'
                    ? 'مبتدی'
                    : 'Beginner'
                  : tpl.difficulty === 'advanced'
                    ? lang === 'fa'
                      ? 'پیشرفته'
                      : 'Advanced'
                    : lang === 'fa'
                      ? 'متوسط'
                      : 'Intermediate';

              return (
                <article
                  key={tpl.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#12161F] p-5 transition hover:border-white/25"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-extrabold text-white">{tpl.name[lang]}</h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                          <span className="font-num font-bold text-[#C8F135]">
                            {fmtNum(tpl.daysPerWeekGoal, lang)} {lang === 'fa' ? 'روز/هفته' : 'days/wk'}
                          </span>
                          <span>·</span>
                          <span>{diffLabel}</span>
                          <span>·</span>
                          <span className="font-num">
                            {fmtNum(meta?.totalSets ?? 0, lang)} {lang === 'fa' ? 'ست' : 'sets'}
                          </span>
                        </div>
                      </div>

                      <div className="rounded-lg bg-white/[0.04] border border-white/8 px-2.5 py-1 text-center shrink-0">
                        <div className="font-num text-sm font-black text-white">
                          {fmtNum(meta?.score ?? 0, lang)}
                        </div>
                        <div className="text-[9px] text-zinc-500">
                          {lang === 'fa' ? 'تعادل' : 'score'}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-zinc-400">{tpl.description[lang]}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {tpl.days.map((d) => (
                        <span
                          key={d.id}
                          className="rounded-lg bg-[#0B0E14] border border-white/6 px-2.5 py-1 text-[10px] font-medium text-zinc-300"
                        >
                          {d.name[lang]}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTemplate(tpl, walksToGym)}
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D2330] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#C8F135] hover:text-[#090B0E]"
                  >
                    <span>{lang === 'fa' ? 'انتخاب این برنامه' : 'Start With This Plan'}</span>
                    <ArrowRight className={`h-3.5 w-3.5 ${lang === 'fa' ? 'rotate-180' : ''}`} />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
