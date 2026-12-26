// User profile, language toggle, rest timer defaults, and local data backup/reset.
import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Footprints,
  Globe,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import {
  AppState,
  EffortTrackingMode,
  Language,
  RestSettings,
  UserProfile,
  WeekStartDay,
  WeightUnit,
} from '../types/workout';
import { RECOVERY_EDUCATION } from '../data/workoutPlan';
import { UI_TEXT, t } from '../data/i18n';
import { getLocalDateISO } from '../utils/coachingEngine';
import { exportAppStateJSON, importAppStateJSON } from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileSettingsViewProps {
  state: AppState;
  onChangeLanguage: (lang: Language) => void;
  onChangeWeightUnit: (unit: WeightUnit) => void;
  onChangeWeekStartDay: (day: WeekStartDay) => void;
  onChangeEffortMode: (mode: EffortTrackingMode) => void;
  onSaveProfile: (profile: UserProfile) => void;
  onSaveRestSettings: (settings: RestSettings) => void;
  onImportState: (next: AppState) => void;
  onOpenOnboarding: () => void;
  onResetAllData: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  state,
  onChangeLanguage,
  onChangeWeightUnit,
  onChangeWeekStartDay,
  onChangeEffortMode,
  onSaveProfile,
  onSaveRestSettings,
  onImportState,
  onOpenOnboarding,
  onResetAllData,
}) => {
  const { language: lang, profile, restSettings, effortTrackingMode, weightUnit, weekStartDay } = state;

  const [formProfile, setFormProfile] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ ...formProfile, assessmentCompleted: true });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleExportJSON = () => {
    const json = exportAppStateJSON(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinetix-coach-backup-${getLocalDateISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = importAppStateJSON(text);
      if (parsed) {
        onImportState(parsed);
        setImportStatus('ok');
      } else {
        setImportStatus('err');
      }
    } catch {
      setImportStatus('err');
    }
    e.target.value = '';
    window.setTimeout(() => setImportStatus('idle'), 3000);
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-white">{t(UI_TEXT.profile.title, lang)}</h1>
      </header>

      {/* Language & Direction Switcher */}
      <section className="rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-[#C8F135]" />
          <h2 className="text-base font-bold text-white">
            {t(UI_TEXT.profile.languageTitle, lang)}
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeLanguage('fa')}
            className={`min-h-[48px] rounded-xl border px-4 py-3 text-sm font-bold transition ${
              lang === 'fa'
                ? 'border-[#C8F135] bg-[#C8F135] text-[#0A0B0E]'
                : 'border-white/10 bg-[#0D1016] text-zinc-300 hover:border-white/25'
            }`}
          >
            فارسی (RTL پیش‌فرض)
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`min-h-[48px] rounded-xl border px-4 py-3 text-sm font-bold transition ${
              lang === 'en'
                ? 'border-[#C8F135] bg-[#C8F135] text-[#0A0B0E]'
                : 'border-white/10 bg-[#0D1016] text-zinc-300 hover:border-white/25'
            }`}
          >
            English (LTR)
          </button>
        </div>
      </section>

      {/* Simplified Set Effort Tracking Preference (Off by default — eliminates RIR confusion!) */}
      <section className="rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-[#C8F135]" />
          <h2 className="text-base font-bold text-white">
            {t(UI_TEXT.profile.effortTitle, lang)}
          </h2>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
          {lang === 'fa'
            ? 'در حالت پیش‌فرض فقط وزنه و تکرار ثبت می‌شود تا وسط باشگاه درگیر اعداد پیچیده نشوید. هر زمان خواستید می‌توانید آن را تغییر دهید.'
            : 'By default, you only log weight & reps for fast, distraction-free gym sessions. Switch modes anytime.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {(
            [
              {
                id: 'off' as EffortTrackingMode,
                title: { fa: 'خاموش (ساده و سریع)', en: 'Off (Clean & Simple)' },
                desc: { fa: 'فقط وزنه، تکرار و تیک ست', en: 'Weight, reps & done only' },
              },
              {
                id: 'simple' as EffortTrackingMode,
                title: { fa: 'حس سختی ساده', en: 'Simple Feel' },
                desc: { fa: 'یک لمس: سبک / مناسب / سخت', en: '1-tap: Easy / Good / Hard' },
              },
              {
                id: 'rir' as EffortTrackingMode,
                title: { fa: 'حرفه‌ای (RIR)', en: 'Advanced (RIR)' },
                desc: { fa: 'ثبت دقیق تکرار ذخیره ۰ تا ۵', en: 'Numeric 0–5 Reps in Reserve' },
              },
            ] as const
          ).map((opt) => {
            const active = effortTrackingMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeEffortMode(opt.id)}
                className={`rounded-xl border p-3.5 text-start transition ${
                  active
                    ? 'border-[#C8F135] bg-[#C8F135]/12 text-white'
                    : 'border-white/10 bg-[#0D1016] text-zinc-300 hover:border-white/25'
                }`}
              >
                <div className={`text-xs font-bold ${active ? 'text-[#C8F135]' : 'text-white'}`}>
                  {opt.title[lang]}
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">{opt.desc[lang]}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Offline Mobile App Install Card */}
      <PWAInstallButton lang={lang} variant="card" />

      {/* Initial Athlete Assessment Form */}
      <section className="rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-[#C8F135]" />
          <h2 className="text-base font-bold text-white">
            {t(UI_TEXT.profile.assessmentTitle, lang)}
          </h2>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
          {t(UI_TEXT.profile.assessmentNote, lang)}
        </p>

        <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-xs font-medium text-zinc-300">
                {lang === 'fa' ? 'نام شما' : 'Your Name'}
              </label>
              <input
                id="prof-name"
                type="text"
                value={formProfile.name}
                onChange={(e) => setFormProfile({ ...formProfile, name: e.target.value })}
                placeholder={lang === 'fa' ? 'مثلاً علی' : 'e.g. Ali'}
                className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white focus:border-[#C8F135] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-exp" className="mb-1.5 block text-xs font-medium text-zinc-300">
                {lang === 'fa' ? 'سطح تجربه تمرینی' : 'Training Experience'}
              </label>
              <select
                id="prof-exp"
                value={formProfile.experienceLevel}
                onChange={(e) =>
                  setFormProfile({
                    ...formProfile,
                    experienceLevel: e.target.value as UserProfile['experienceLevel'],
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white focus:border-[#C8F135] focus:outline-none"
              >
                <option value="beginner">
                  {lang === 'fa' ? 'مبتدی (کمتر از ۳ ماه)' : 'Beginner (< 3 months)'}
                </option>
                <option value="novice">
                  {lang === 'fa' ? 'تازه‌کار منظم (۳ تا ۱۲ ماه)' : 'Novice (3–12 months)'}
                </option>
                <option value="intermediate">
                  {lang === 'fa' ? 'متوسط (۱ تا ۳ سال)' : 'Intermediate (1–3 years)'}
                </option>
                <option value="advanced">
                  {lang === 'fa' ? 'پیشرفته (بیش از ۳ سال)' : 'Advanced (3+ years)'}
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label htmlFor="prof-age" className="mb-1.5 block text-xs font-medium text-zinc-300">
                {lang === 'fa' ? 'سن' : 'Age'}
              </label>
              <input
                id="prof-age"
                type="number"
                min="14"
                max="90"
                value={formProfile.age ?? ''}
                onChange={(e) =>
                  setFormProfile({
                    ...formProfile,
                    age: e.target.value ? parseInt(e.target.value, 10) : undefined,
                  })
                }
                placeholder="26"
                className="font-num w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="prof-weight" className="mb-1.5 block text-xs font-medium text-zinc-300">
                {lang === 'fa' ? 'وزن (کیلو)' : 'Weight (kg)'}
              </label>
              <input
                id="prof-weight"
                type="number"
                step="0.5"
                min="30"
                max="220"
                value={formProfile.bodyWeightKg ?? ''}
                onChange={(e) =>
                  setFormProfile({
                    ...formProfile,
                    bodyWeightKg: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
                placeholder="75"
                className="font-num w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="prof-height" className="mb-1.5 block text-xs font-medium text-zinc-300">
                {lang === 'fa' ? 'قد (سانتی‌متر)' : 'Height (cm)'}
              </label>
              <input
                id="prof-height"
                type="number"
                min="120"
                max="230"
                value={formProfile.heightCm ?? ''}
                onChange={(e) =>
                  setFormProfile({
                    ...formProfile,
                    heightCm: e.target.value ? parseInt(e.target.value, 10) : undefined,
                  })
                }
                placeholder="178"
                className="font-num w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="prof-months" className="mb-1.5 block text-xs font-medium text-zinc-300">
                {lang === 'fa' ? 'سابقه (ماه)' : 'Months Trained'}
              </label>
              <input
                id="prof-months"
                type="number"
                min="0"
                max="600"
                value={formProfile.monthsTraining ?? ''}
                onChange={(e) =>
                  setFormProfile({
                    ...formProfile,
                    monthsTraining: e.target.value ? parseInt(e.target.value, 10) : undefined,
                  })
                }
                placeholder="6"
                className="font-num w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-injuries" className="mb-1.5 block text-xs font-medium text-zinc-300">
              {lang === 'fa'
                ? 'آسیب‌دیدگی‌های قبلی یا محدودیت‌های جسمی (شانه، کمر، زانو، مچ...)'
                : 'Previous Injuries or Physical Limitations (shoulder, back, knees, wrists...)'}
            </label>
            <textarea
              id="prof-injuries"
              rows={2}
              value={formProfile.injuriesOrLimitations}
              onChange={(e) =>
                setFormProfile({ ...formProfile, injuriesOrLimitations: e.target.value })
              }
              placeholder={
                lang === 'fa'
                  ? 'مثلاً حساسیت خفیف شانه راست در حرکات بالای سر یا هیچ محدودیتی ندارم'
                  : 'e.g. mild right shoulder tightness overhead, or none'
              }
              className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] p-3 text-xs text-white placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-strength" className="mb-1.5 block text-xs font-medium text-zinc-300">
              {lang === 'fa'
                ? 'سطح قدرت فعلی (در صورت اطلاع — اختیاری)'
                : 'Current Strength Levels if Known (optional)'}
            </label>
            <input
              id="prof-strength"
              type="text"
              value={formProfile.knownStrengthNotes}
              onChange={(e) =>
                setFormProfile({ ...formProfile, knownStrengthNotes: e.target.value })
              }
              placeholder={
                lang === 'fa'
                  ? 'مثلاً پرس سینه ۴۰ کیلو ۸ تکرار، بارفیکس ۵ تکرار'
                  : 'e.g. Bench 40kg × 8, 5 bodyweight pull-ups'
              }
              className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#C8F135] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#C8F135] px-5 py-2.5 text-sm font-bold text-[#0A0B0E] transition hover:brightness-105"
            >
              {lang === 'fa' ? 'ذخیره ارزیابی ورزشکار' : 'Save Athlete Assessment'}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                {lang === 'fa' ? 'تغییرات با موفقیت ذخیره شد.' : 'Assessment saved cleanly.'}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Rest Timer Configuration */}
      <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <Timer className="h-5 w-5 text-[#C8F135]" />
          <h2 className="text-base font-bold text-white">{t(UI_TEXT.profile.restTitle, lang)}</h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {(
            [
              {
                key: 'heavy_compound',
                label: {
                  fa: 'ترکیبی سنگین (پیشنهاد: ۱۲۰ تا ۱۸۰ ثانیه)',
                  en: 'Heavy Compound (suggested 120–180s)',
                },
              },
              {
                key: 'moderate_compound',
                label: {
                  fa: 'ترکیبی متوسط (پیشنهاد: ۹۰ تا ۱۵۰ ثانیه)',
                  en: 'Moderate Compound (suggested 90–150s)',
                },
              },
              {
                key: 'isolation',
                label: {
                  fa: 'تک‌مفصلی ایزوله (پیشنهاد: ۶۰ تا ۱۲۰ ثانیه)',
                  en: 'Isolation Moves (suggested 60–120s)',
                },
              },
              {
                key: 'abs',
                label: {
                  fa: 'شکم و فیله (پیشنهاد: ۴۵ تا ۹۰ ثانیه)',
                  en: 'Abs & Core (suggested 45–90s)',
                },
              },
            ] as const
          ).map((item) => (
            <div key={item.key} className="rounded-xl border border-white/6 bg-[#0D1016] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`rest-${item.key}`} className="text-zinc-300">
                  {item.label[lang]}
                </label>
                <span className="font-num font-bold text-[#C8F135]">
                  {restSettings[item.key]}s
                </span>
              </div>
              <input
                id={`rest-${item.key}`}
                type="range"
                min="30"
                max="240"
                step="15"
                value={restSettings[item.key]}
                onChange={(e) =>
                  onSaveRestSettings({
                    ...restSettings,
                    [item.key]: parseInt(e.target.value, 10),
                  })
                }
                className="mt-2.5 w-full accent-[#C8F135]"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-xs text-zinc-300">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={restSettings.soundEnabled}
              onChange={(e) =>
                onSaveRestSettings({ ...restSettings, soundEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#C8F135]"
            />
            <span>{lang === 'fa' ? 'صدای هشدار پایان استراحت' : 'Audio Chime When Rest Ends'}</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={restSettings.vibrationEnabled}
              onChange={(e) =>
                onSaveRestSettings({ ...restSettings, vibrationEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#C8F135]"
            />
            <span>{lang === 'fa' ? 'لرزش موبایل (Vibration)' : 'Mobile Vibration Alert'}</span>
          </label>
        </div>
      </section>

      {/* Safety & Recovery Hub */}
      <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-bold text-white">
            {lang === 'fa' ? 'اصول ایمنی، کیفیت تمرین و ریکاوری' : 'Safety, Training Quality & Recovery'}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {RECOVERY_EDUCATION.map((topic) => (
            <div key={topic.id} className="rounded-xl border border-white/6 bg-[#0D1016] p-3.5">
              <h3 className="text-xs font-bold text-white">{topic.title[lang]}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{topic.summary[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Universal Preferences (Units, Week Start, Commute Warm-Up) */}
      <section className="space-y-4 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-[#C8F135]" />
          <h2 className="text-base font-bold text-white">
            {lang === 'fa' ? 'تنظیمات عمومی' : 'Training Preferences'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-zinc-300">
              {lang === 'fa' ? 'واحد نمایش وزن' : 'Weight Unit'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChangeWeightUnit(u)}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold uppercase transition ${
                    weightUnit === u
                      ? 'border-[#C8F135] bg-[#C8F135] text-[#090B0E]'
                      : 'border-white/10 bg-[#0D1016] text-zinc-300 hover:border-white/25'
                  }`}
                >
                  {u === 'kg' ? 'KG (کیلو)' : 'LB (پوند)'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-zinc-300">
              {lang === 'fa' ? 'شروع هفته تمرینی' : 'Week Starts On'}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'saturday', fa: 'شنبه', en: 'Sat' },
                  { id: 'monday', fa: 'دوشنبه', en: 'Mon' },
                  { id: 'sunday', fa: 'یکشنبه', en: 'Sun' },
                ] as Array<{ id: WeekStartDay; fa: string; en: string }>
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeWeekStartDay(d.id)}
                  className={`min-h-[42px] rounded-xl border text-xs font-bold transition ${
                    weekStartDay === d.id
                      ? 'border-[#C8F135] bg-[#C8F135]/15 text-[#C8F135]'
                      : 'border-white/10 bg-[#0D1016] text-zinc-300 hover:border-white/25'
                  }`}
                >
                  {lang === 'fa' ? d.fa : d.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0D1016] p-3.5">
          <div className="flex items-center gap-2.5">
            <Footprints className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">
                {lang === 'fa' ? 'تا باشگاه پیاده یا با دوچرخه می‌روم' : 'I walk or bike to the gym'}
              </div>
              <div className="text-[11px] text-zinc-400">
                {lang === 'fa'
                  ? 'در بخش گرم‌کردن، هوازی تردمیل را حذف می‌کند.'
                  : 'Skips treadmill prep in your dynamic warm-up checklist.'}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(profile.walksToGym)}
            onChange={(e) => {
              const nextWalk = e.target.checked;
              setFormProfile((prev) => ({ ...prev, walksToGym: nextWalk }));
              onSaveProfile({ ...profile, walksToGym: nextWalk });
            }}
            className="h-4 w-4 accent-[#C8F135]"
          />
        </label>

        <button
          type="button"
          onClick={onOpenOnboarding}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/[0.08]"
        >
          <Sparkles className="h-4 w-4 text-[#C8F135]" />
          <span>{lang === 'fa' ? 'مشاهده مجدد قالب‌های شروع' : 'Browse Starter Program Templates'}</span>
        </button>
      </section>

      {/* Offline Backup & Data Reset */}
      <section className="space-y-3 rounded-2xl border border-white/8 bg-[#13161E] p-5">
        <h2 className="text-base font-bold text-white">{t(UI_TEXT.profile.dataTitle, lang)}</h2>
        <p className="text-xs leading-relaxed text-zinc-400">
          {lang === 'fa'
            ? 'تمامی برنامه‌ها، سوابق تمرینی، کالیبراسیون وزنه‌ها و تنظیمات شما به صورت محلی و آفلاین روی مرورگر ذخیره می‌شوند.'
            : 'All custom programs, workout logs, weight calibrations, and settings are persisted locally for reliable offline gym use.'}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-[#1A1F2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#242B3B]"
          >
            <Download className="h-4 w-4 text-[#C8F135]" />
            <span>{lang === 'fa' ? 'دانلود پشتیبان (JSON)' : 'Export Backup (JSON)'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 bg-[#1A1F2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#242B3B]"
          >
            <Upload className="h-4 w-4 text-sky-400" />
            <span>{lang === 'fa' ? 'بازیابی پشتیبان (JSON)' : 'Import Backup (JSON)'}</span>
          </button>

          {importStatus === 'ok' && (
            <span className="text-xs font-bold text-emerald-400">
              {lang === 'fa' ? 'بازیابی موفق بود!' : 'Backup restored!'}
            </span>
          )}
          {importStatus === 'err' && (
            <span className="text-xs font-bold text-red-400">
              {lang === 'fa' ? 'فایل نامعتبر است' : 'Invalid backup file'}
            </span>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              <span>{lang === 'fa' ? 'پاک‌سازی همه داده‌ها' : 'Reset All Data'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[42px] rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white"
              >
                {lang === 'fa' ? 'تأیید حذف کامل' : 'Confirm Full Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] rounded-xl border border-white/10 px-3 py-2 text-xs text-zinc-300"
              >
                {t(UI_TEXT.common.cancel, lang)}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
