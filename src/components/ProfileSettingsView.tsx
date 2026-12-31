// User profile, language toggle, rest timer defaults, and local data backup/reset.
import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Footprints,
  Globe,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { BalanceRadarIcon, SafetyShieldIcon, StopwatchIcon } from './icons/KinetixIcons';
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
import {
  LocalBuildInfo,
  RemoteVersionInfo,
  checkForAppUpdate,
  getLocalBuildInfo,
} from '../utils/appUpdater';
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
  onUpdateFound?: (payload: { local: LocalBuildInfo; remote: RemoteVersionInfo }) => void;
}

type SettingsTab = 'prefs' | 'athlete' | 'data';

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
  onUpdateFound,
}) => {
  const { language: lang, profile, restSettings, effortTrackingMode, weightUnit, weekStartDay } = state;

  const [activeTab, setActiveTab] = useState<SettingsTab>('prefs');
  const [showGuide, setShowGuide] = useState(false);
  const [formProfile, setFormProfile] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [updateCheckStatus, setUpdateCheckStatus] = useState<
    'idle' | 'checking' | 'up_to_date' | 'offline' | 'available'
  >('idle');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const localBuild = getLocalBuildInfo();

  const handleManualUpdateCheck = async () => {
    setUpdateCheckStatus('checking');
    const result = await checkForAppUpdate();
    if (result.status === 'update_available' && result.remote) {
      setUpdateCheckStatus('available');
      onUpdateFound?.({ local: result.local, remote: result.remote });
    } else if (result.status === 'up_to_date') {
      setUpdateCheckStatus('up_to_date');
    } else {
      setUpdateCheckStatus('offline');
    }
  };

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
    <div className="mx-auto max-w-3xl space-y-5 pb-8">
      <header className="space-y-1">
        <p className="kx-eyebrow">{lang === 'fa' ? 'شخصی‌سازی و داده' : 'Preferences & Data'}</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-white">
          {t(UI_TEXT.profile.title, lang)}
        </h1>
      </header>

      {/* 3-Tab Segmented Navigation */}
      <div className="kx-segmented" role="tablist" aria-label={t(UI_TEXT.profile.title, lang)}>
        {(
          [
            { id: 'prefs', fa: 'تنظیمات', en: 'Preferences' },
            { id: 'athlete', fa: 'پروفایل و استراحت', en: 'Profile & Rest' },
            { id: 'data', fa: 'داده و راهنما', en: 'Data & Guide' },
          ] as { id: SettingsTab; fa: string; en: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-[40px] flex-1 rounded-xl px-2 py-2 text-xs font-bold transition-colors ${
                active ? 'text-white' : 'text-[#98A0AE] hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="settings-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-white/[0.08] bg-[#171A22] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                />
              )}
              <span className="relative z-10 flex items-center justify-center gap-1.5">
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#C8F135]" />}
                <span>{tab[lang]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: PREFERENCES ================= */}
      {activeTab === 'prefs' && (
        <div className="space-y-4">
          {/* Language & Units */}
          <section className="kx-surface space-y-5 rounded-3xl p-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Globe className="h-4.5 w-4.5 text-[#C8F135]" />
                <h2 className="text-sm font-bold text-white">
                  {t(UI_TEXT.profile.languageTitle, lang)}
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('fa')}
                  className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition ${
                    lang === 'fa' ? 'kx-chip-active' : 'kx-btn-tonal text-[#98A0AE]'
                  }`}
                >
                  فارسی (RTL)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('en')}
                  className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition ${
                    lang === 'en' ? 'kx-chip-active' : 'kx-btn-tonal text-[#98A0AE]'
                  }`}
                >
                  English (LTR)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-4 sm:grid-cols-2">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#98A0AE]">
                  {lang === 'fa' ? 'واحد نمایش وزن' : 'Weight Unit'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => onChangeWeightUnit(u)}
                      className={`min-h-[40px] rounded-xl text-xs font-bold uppercase transition ${
                        weightUnit === u ? 'kx-badge-volt' : 'kx-btn-tonal text-[#98A0AE]'
                      }`}
                    >
                      {u === 'kg' ? 'KG (کیلو)' : 'LB (پوند)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#98A0AE]">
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
                      className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
                        weekStartDay === d.id ? 'kx-badge-volt' : 'kx-btn-tonal text-[#98A0AE]'
                      }`}
                    >
                      {lang === 'fa' ? d.fa : d.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Effort Tracking Mode */}
            <div className="space-y-2.5 border-t border-white/[0.06] pt-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4.5 w-4.5 text-[#2DD4BF]" />
                <h2 className="text-sm font-bold text-white">
                  {t(UI_TEXT.profile.effortTitle, lang)}
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-[#98A0AE]">
                {lang === 'fa'
                  ? 'در حالت پیش‌فرض فقط وزنه و تکرار ثبت می‌شود تا در باشگاه ساده و سریع بماند.'
                  : 'Log weight & reps only by default for fast gym sessions. Switch modes anytime.'}
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    {
                      id: 'off' as EffortTrackingMode,
                      title: { fa: 'ساده و سریع', en: 'Off (Simple)' },
                      desc: { fa: 'فقط وزنه و تکرار', en: 'Weight & reps only' },
                    },
                    {
                      id: 'simple' as EffortTrackingMode,
                      title: { fa: 'حس سختی', en: 'Simple Feel' },
                      desc: { fa: 'سبک / مناسب / سخت', en: 'Easy / Good / Hard' },
                    },
                    {
                      id: 'rir' as EffortTrackingMode,
                      title: { fa: 'حرفه‌ای (RIR)', en: 'Advanced (RIR)' },
                      desc: { fa: 'تکرار ذخیره ۰ تا ۵', en: '0–5 Reps in Reserve' },
                    },
                  ] as const
                ).map((opt) => {
                  const active = effortTrackingMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeEffortMode(opt.id)}
                      className={`rounded-xl border p-3 text-start transition ${
                        active
                          ? 'border-[#C8F135]/40 bg-[#C8F135]/10 text-white'
                          : 'border-white/[0.065] bg-[#0B0D12] text-[#98A0AE] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className={`text-xs font-bold ${active ? 'text-[#C8F135]' : 'text-white'}`}>
                        {opt.title[lang]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#616878]">{opt.desc[lang]}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Commute Toggle */}
            <label className="kx-well flex cursor-pointer items-center justify-between gap-3 p-3.5">
              <div className="flex items-center gap-2.5">
                <Footprints className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
                <div>
                  <div className="text-xs font-bold text-white">
                    {lang === 'fa' ? 'تا باشگاه پیاده یا با دوچرخه می‌روم' : 'I walk or bike to the gym'}
                  </div>
                  <div className="text-[11px] text-[#98A0AE]">
                    {lang === 'fa'
                      ? 'هوازی تردمیل را از گرم‌کردن حذف می‌کند.'
                      : 'Skips treadmill prep in your warm-up flow.'}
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
          </section>

          {/* Offline Mobile App Install Card */}
          <PWAInstallButton lang={lang} variant="card" />
        </div>
      )}

      {/* ================= TAB 2: PROFILE & REST TIMERS ================= */}
      {activeTab === 'athlete' && (
        <div className="space-y-4">
          {/* Athlete Profile Form */}
          <section className="kx-surface rounded-3xl p-5">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4.5 w-4.5 text-[#C8F135]" />
              <h2 className="text-base font-bold text-white">
                {t(UI_TEXT.profile.assessmentTitle, lang)}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#98A0AE]">
              {t(UI_TEXT.profile.assessmentNote, lang)}
            </p>

            <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-name" className="mb-1 block text-xs font-medium text-[#98A0AE]">
                    {lang === 'fa' ? 'نام شما' : 'Your Name'}
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={formProfile.name}
                    onChange={(e) => setFormProfile({ ...formProfile, name: e.target.value })}
                    placeholder={lang === 'fa' ? 'مثلاً علی' : 'e.g. Ali'}
                    className="kx-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-exp" className="mb-1 block text-xs font-medium text-[#98A0AE]">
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
                    className="kx-input w-full rounded-xl px-3.5 py-2.5 text-sm"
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
                  <label htmlFor="prof-age" className="mb-1 block text-xs font-medium text-[#98A0AE]">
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
                    className="kx-input font-num w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-weight" className="mb-1 block text-xs font-medium text-[#98A0AE]">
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
                    className="kx-input font-num w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-height" className="mb-1 block text-xs font-medium text-[#98A0AE]">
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
                    className="kx-input font-num w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-months" className="mb-1 block text-xs font-medium text-[#98A0AE]">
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
                    className="kx-input font-num w-full rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-injuries" className="mb-1 block text-xs font-medium text-[#98A0AE]">
                  {lang === 'fa'
                    ? 'آسیب‌دیدگی‌های قبلی یا محدودیت‌ها'
                    : 'Injuries or Limitations'}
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
                      ? 'مثلاً حساسیت خفیف شانه راست یا هیچ محدودیتی ندارم'
                      : 'e.g. mild right shoulder tightness overhead, or none'
                  }
                  className="kx-input w-full rounded-xl p-3 text-xs placeholder-[#616878]"
                />
              </div>

              <div>
                <label htmlFor="prof-strength" className="mb-1 block text-xs font-medium text-[#98A0AE]">
                  {lang === 'fa'
                    ? 'سطح قدرت فعلی (اختیاری)'
                    : 'Current Strength Notes (optional)'}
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
                      ? 'مثلاً پرس سینه ۴۰ کیلو ۸ تکرار'
                      : 'e.g. Bench 40kg × 8, 5 pull-ups'
                  }
                  className="kx-input w-full rounded-xl px-3.5 py-2.5 text-xs placeholder-[#616878]"
                />
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="kx-btn-volt min-h-[44px] w-full rounded-xl px-5 py-2.5 text-xs sm:w-auto sm:min-w-[190px]"
                >
                  {lang === 'fa' ? 'ذخیره اطلاعات ورزشکار' : 'Save Athlete Profile'}
                </button>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2DD4BF]">
                    <CheckCircle2 className="h-4 w-4" />
                    {lang === 'fa' ? 'تغییرات ذخیره شد.' : 'Profile saved.'}
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* Rest Timer Configuration */}
          <section className="kx-surface space-y-4 rounded-3xl p-5">
            <div className="flex items-center gap-2">
              <StopwatchIcon className="h-4.5 w-4.5 text-[#2DD4BF]" />
              <h2 className="text-base font-bold text-white">{t(UI_TEXT.profile.restTitle, lang)}</h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(
                [
                  {
                    key: 'heavy_compound',
                    label: {
                      fa: 'ترکیبی سنگین (۱۲۰–۱۸۰ث)',
                      en: 'Heavy Compound (120–180s)',
                    },
                  },
                  {
                    key: 'moderate_compound',
                    label: {
                      fa: 'ترکیبی متوسط (۹۰–۱۵۰ث)',
                      en: 'Moderate Compound (90–150s)',
                    },
                  },
                  {
                    key: 'isolation',
                    label: {
                      fa: 'تک‌مفصلی (۶۰–۱۲۰ث)',
                      en: 'Isolation (60–120s)',
                    },
                  },
                  {
                    key: 'abs',
                    label: {
                      fa: 'شکم و فیله (۴۵–۹۰ث)',
                      en: 'Abs & Core (45–90s)',
                    },
                  },
                ] as const
              ).map((item) => (
                <div key={item.key} className="kx-well p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`rest-${item.key}`} className="text-[#98A0AE]">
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

            <div className="flex flex-wrap gap-4 border-t border-white/[0.06] pt-3 text-xs text-[#98A0AE]">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={restSettings.soundEnabled}
                  onChange={(e) =>
                    onSaveRestSettings({ ...restSettings, soundEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#C8F135]"
                />
                <span>{lang === 'fa' ? 'صدای پایان استراحت' : 'Audio Chime'}</span>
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
                <span>{lang === 'fa' ? 'لرزش موبایل' : 'Vibration Alert'}</span>
              </label>
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 3: DATA & GUIDE ================= */}
      {activeTab === 'data' && (
        <div className="space-y-4">
          {/* Backup & Starter Templates */}
          <section className="kx-surface space-y-3.5 rounded-3xl p-5">
            <div>
              <h2 className="text-base font-bold text-white">{t(UI_TEXT.profile.dataTitle, lang)}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#98A0AE]">
                {lang === 'fa'
                  ? 'همه برنامه‌ها و سوابق به‌صورت آفلاین روی دستگاه ذخیره می‌شوند.'
                  : 'All plans, workout logs, and calibrations stay safely stored offline on this device.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleExportJSON}
                className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Download className="h-4 w-4 shrink-0 text-[#C8F135]" />
                <span>{lang === 'fa' ? 'دانلود پشتیبان' : 'Export JSON'}</span>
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
                className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Upload className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
                <span>{lang === 'fa' ? 'بازیابی پشتیبان' : 'Import JSON'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenOnboarding}
                className="kx-btn-tonal inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold"
              >
                <BalanceRadarIcon className="h-4 w-4 shrink-0 text-[#C8F135]" />
                <span>{lang === 'fa' ? 'قالب‌های شروع' : 'Starter Templates'}</span>
              </button>
            </div>

            {importStatus === 'ok' && (
              <p className="text-xs font-bold text-[#2DD4BF]">
                {lang === 'fa' ? 'بازیابی موفق بود!' : 'Backup restored!'}
              </p>
            )}
            {importStatus === 'err' && (
              <p className="text-xs font-bold text-rose-400">
                {lang === 'fa' ? 'فایل نامعتبر است' : 'Invalid backup file'}
              </p>
            )}
          </section>

          {/* Collapsible Safety & Recovery Hub */}
          <section className="kx-surface rounded-3xl p-5">
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              aria-expanded={showGuide}
              className="flex w-full items-center justify-between gap-2 text-start"
            >
              <div className="flex items-center gap-2">
                <SafetyShieldIcon className="h-4.5 w-4.5 text-[#2DD4BF]" />
                <h2 className="text-sm font-bold text-white">
                  {lang === 'fa' ? 'اصول ایمنی، کیفیت تمرین و ریکاوری' : 'Safety & Recovery Guide'}
                </h2>
              </div>
              {showGuide ? (
                <ChevronUp className="h-4 w-4 text-[#98A0AE]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#98A0AE]" />
              )}
            </button>

            {showGuide && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-white/[0.06] pt-4 md:grid-cols-2">
                {RECOVERY_EDUCATION.map((topic) => (
                  <div key={topic.id} className="kx-well p-3.5">
                    <h3 className="text-xs font-bold text-white">{topic.title[lang]}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#98A0AE]">
                      {topic.summary[lang]}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* App Version & Auto-Update Check */}
          <section className="kx-surface flex flex-col gap-3 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-white">
                  {lang === 'fa' ? 'نسخه و به‌روزرسانی برنامه' : 'App Version & Updates'}
                </h2>
                <span className="font-num rounded-full border border-white/[0.1] bg-white/[0.05] px-2 py-0.5 text-[10px] font-bold text-[#A1A9B8]">
                  v{localBuild.version} · {localBuild.commitSha}
                </span>
              </div>
              <p className="text-xs text-[#A1A9B8]">
                {updateCheckStatus === 'up_to_date'
                  ? lang === 'fa'
                    ? 'شما آخرین نسخه را دارید!'
                    : 'You are on the latest version!'
                  : updateCheckStatus === 'offline'
                    ? lang === 'fa'
                      ? 'اتصال به اینترنت برقرار نشد.'
                      : 'Could not reach update server (offline).'
                    : updateCheckStatus === 'available'
                      ? lang === 'fa'
                        ? 'نسخه جدید پیدا شد!'
                        : 'Update found!'
                      : localBuild.isNativeAndroid
                        ? lang === 'fa'
                          ? 'نسخه اندروید هنگام باز شدن به‌طور خودکار بررسی می‌شود.'
                          : 'Android app checks automatically on launch.'
                        : lang === 'fa'
                          ? 'نسخه وب به‌طور خودکار از Vercel به‌روزرسانی می‌شود.'
                          : 'Web app updates automatically via Vercel.'}
              </p>
            </div>
            <button
              type="button"
              disabled={updateCheckStatus === 'checking'}
              onClick={handleManualUpdateCheck}
              className="kx-btn-tonal inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-4 text-xs font-bold disabled:opacity-60 sm:w-auto"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 shrink-0 text-[#C8F135] ${
                  updateCheckStatus === 'checking' ? 'animate-spin' : ''
                }`}
              />
              <span>
                {updateCheckStatus === 'checking'
                  ? lang === 'fa'
                    ? 'در حال بررسی...'
                    : 'Checking...'
                  : lang === 'fa'
                    ? 'بررسی آپدیت'
                    : 'Check for Updates'}
              </span>
            </button>
          </section>

          {/* Danger Zone */}
          <section className="kx-surface flex flex-col gap-3 rounded-3xl border-rose-500/20 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-rose-300">
                {lang === 'fa' ? 'بازنشانی داده‌ها' : 'Danger Zone'}
              </h2>
              <p className="mt-0.5 text-xs text-[#98A0AE]">
                {lang === 'fa' ? 'حذف تمام تاریخچه و برنامه‌های ذخیره‌شده.' : 'Permanently clear all local logs and plans.'}
              </p>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="kx-btn-danger inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold sm:w-auto"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>{lang === 'fa' ? 'پاک‌سازی همه' : 'Reset All Data'}</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:flex sm:min-w-[220px]">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="min-h-[42px] w-full rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600"
                >
                  {lang === 'fa' ? 'تأیید حذف' : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="kx-btn-tonal min-h-[42px] w-full rounded-xl px-4 py-2 text-xs font-bold"
                >
                  {t(UI_TEXT.common.cancel, lang)}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
