/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Dumbbell,
  Flame,
  Home,
  Play,
  User,
} from 'lucide-react';
import {
  ActiveWorkoutDraft,
  AppState,
  BodyMeasurement,
  CalibrationRecord,
  DayId,
  EffortTrackingMode,
  Language,
  NavTab,
  RestSettings,
  UserProfile,
  WorkoutSession,
} from './types/workout';
import { EXERCISES_BY_ID, WORKOUT_DAYS_BY_ID } from './data/workoutPlan';
import { UI_TEXT, t } from './data/i18n';
import { estimateDayDurationMinutes, evaluateProgression } from './utils/coachingEngine';
import { deleteWorkoutSession, updateWorkoutSession } from './utils/sessionHistory';
import { clearAppState, INITIAL_APP_STATE, loadAppState, saveAppState } from './utils/storage';
import { DashboardView } from './components/DashboardView';
import { WorkoutPlanView } from './components/WorkoutPlanView';
import { WarmupView } from './components/WarmupView';
import { ExerciseLibraryView } from './components/ExerciseLibraryView';
import { ExerciseDetailView } from './components/ExerciseDetailView';
import { LiveWorkoutView } from './components/LiveWorkoutView';
import { ProgressView } from './components/ProgressView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedPlanDay, setSelectedPlanDay] = useState<DayId>('day1');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [inLiveWorkout, setInLiveWorkout] = useState<boolean>(false);
  const [openedExerciseFromLive, setOpenedExerciseFromLive] = useState<boolean>(false);

  const lang = state.language;

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'fa' ? 'rtl' : 'ltr';
    html.classList.add('dark');
  }, [lang]);

  const createWorkoutDraft = (dayId: DayId): ActiveWorkoutDraft => {
    const dayPlan = WORKOUT_DAYS_BY_ID[dayId];
    return {
      dayId,
      startedAt: new Date().toISOString(),
      pausedAt: null,
      accumulatedPausedMs: 0,
      currentExerciseIndex: 0,
      warmupCheckedIds: [],
      exercises: dayPlan.exercises.map((ex) => {
        const prog = evaluateProgression(ex, state.sessions, state.calibrations[ex.id]);
        const initialWeight =
          ex.weightMode === 'bodyweight_only' ? 0 : prog.recommendedWeightKg ?? 0;

        return {
          exerciseId: ex.id,
          selectedVariationId: state.selectedVariations[ex.id],
          sets: Array.from({ length: ex.prescribedSets }, (_, idx) => ({
            id: `${ex.id}-set-${idx + 1}-${Date.now()}`,
            setNumber: idx + 1,
            isWarmup: false,
            weightKg: initialWeight,
            reps: ex.targetReps,
            rir: state.effortTrackingMode === 'off' ? null : 2,
            completed: false,
          })),
        };
      }),
    };
  };

  const handleStartWorkout = (dayId: DayId) => {
    setSelectedPlanDay(dayId);
    if (state.activeDraft && state.activeDraft.dayId === dayId) {
      setSelectedExerciseId(null);
      setOpenedExerciseFromLive(false);
      setInLiveWorkout(true);
      return;
    }
    const draft = createWorkoutDraft(dayId);
    setState((prev) => ({ ...prev, activeDraft: draft }));
    setSelectedExerciseId(null);
    setOpenedExerciseFromLive(false);
    setInLiveWorkout(true);
  };

  const handleResumeDraft = () => {
    if (!state.activeDraft) return;
    setSelectedExerciseId(null);
    setOpenedExerciseFromLive(false);
    setInLiveWorkout(true);
  };

  const handleUpdateDraft = (next: ActiveWorkoutDraft) => {
    setState((prev) => ({ ...prev, activeDraft: next }));
  };

  const handleFinishWorkout = (session: WorkoutSession) => {
    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, session],
      activeDraft: null,
    }));
    setInLiveWorkout(false);
    setOpenedExerciseFromLive(false);
    setActiveTab('dashboard');
  };

  const handleDiscardWorkout = () => {
    setState((prev) => ({ ...prev, activeDraft: null }));
    setInLiveWorkout(false);
    setOpenedExerciseFromLive(false);
  };

  const handleQuickLogCompletedDay = (
    dayId: DayId,
    dateISO: string,
    durationMinutes?: number
  ) => {
    const dayPlan = WORKOUT_DAYS_BY_ID[dayId];
    const timestamp = `${dateISO}T12:00:00.000Z`;
    const resolvedDuration =
      durationMinutes ?? estimateDayDurationMinutes(dayPlan.exercises, state.restSettings);

    const quickSession: WorkoutSession = {
      id: `quick-${Date.now()}`,
      dayId,
      dateISO,
      startedAt: timestamp,
      completedAt: timestamp,
      durationMinutes: resolvedDuration,
      exercises: dayPlan.exercises.map((ex) => ({
        exerciseId: ex.id,
        selectedVariationId: state.selectedVariations[ex.id],
        sets: Array.from({ length: ex.prescribedSets }, (_, idx) => ({
          id: `q-${ex.id}-${idx + 1}`,
          setNumber: idx + 1,
          isWarmup: false,
          weightKg: state.calibrations[ex.id]?.recommendedStartWeightKg ?? 0,
          reps: ex.targetReps,
          rir: null,
          completed: true,
        })),
      })),
    };
    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, quickSession],
    }));
  };

  const handleUpdateSession = (updated: WorkoutSession) => {
    setState((prev) => ({
      ...prev,
      sessions: updateWorkoutSession(prev.sessions, updated),
    }));
  };

  const handleDeleteSession = (sessionId: string) => {
    setState((prev) => ({
      ...prev,
      sessions: deleteWorkoutSession(prev.sessions, sessionId),
    }));
  };

  const handleToggleFavorite = (exerciseId: string) => {
    setState((prev) => {
      const exists = prev.favoriteExerciseIds.includes(exerciseId);
      return {
        ...prev,
        favoriteExerciseIds: exists
          ? prev.favoriteExerciseIds.filter((id) => id !== exerciseId)
          : [...prev.favoriteExerciseIds, exerciseId],
      };
    });
  };

  const handleSelectVariation = (exerciseId: string, variationId: string) => {
    setState((prev) => ({
      ...prev,
      selectedVariations: { ...prev.selectedVariations, [exerciseId]: variationId },
    }));
  };

  const handleSaveCalibration = (record: CalibrationRecord) => {
    setState((prev) => ({
      ...prev,
      calibrations: { ...prev.calibrations, [record.exerciseId]: record },
    }));
  };

  const handleAddBodyMeasurement = (entry: BodyMeasurement) => {
    setState((prev) => ({
      ...prev,
      bodyMeasurements: [...prev.bodyMeasurements, entry],
      profile: { ...prev.profile, bodyWeightKg: entry.bodyWeightKg },
    }));
  };

  const handleChangeLanguage = (nextLang: Language) => {
    setState((prev) => ({ ...prev, language: nextLang }));
  };

  const handleChangeEffortMode = (effortTrackingMode: EffortTrackingMode) => {
    setState((prev) => ({ ...prev, effortTrackingMode }));
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleSaveRestSettings = (restSettings: RestSettings) => {
    setState((prev) => ({ ...prev, restSettings }));
  };

  const handleResetAllData = () => {
    clearAppState();
    setState({ ...INITIAL_APP_STATE, language: state.language });
    setInLiveWorkout(false);
    setOpenedExerciseFromLive(false);
    setSelectedExerciseId(null);
    setActiveTab('dashboard');
  };

  const openExerciseFromBrowse = (exId: string) => {
    setOpenedExerciseFromLive(false);
    setSelectedExerciseId(exId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const desktopNavItems: { id: NavTab; label: { fa: string; en: string }; icon: React.ElementType }[] = [
    { id: 'dashboard', label: UI_TEXT.nav.dashboard, icon: Home },
    { id: 'plan', label: UI_TEXT.nav.plan, icon: ClipboardList },
    { id: 'warmup', label: UI_TEXT.nav.warmup, icon: Flame },
    { id: 'library', label: UI_TEXT.nav.library, icon: BookOpen },
    { id: 'progress', label: UI_TEXT.nav.progress, icon: BarChart3 },
    { id: 'profile', label: UI_TEXT.nav.profile, icon: User },
  ];

  const mobileNavItems: { id: NavTab; label: { fa: string; en: string }; icon: React.ElementType }[] = [
    { id: 'dashboard', label: UI_TEXT.nav.dashboard, icon: Home },
    { id: 'plan', label: UI_TEXT.nav.plan, icon: ClipboardList },
    { id: 'library', label: UI_TEXT.nav.library, icon: BookOpen },
    { id: 'progress', label: UI_TEXT.nav.progress, icon: BarChart3 },
    { id: 'profile', label: UI_TEXT.nav.profile, icon: User },
  ];

  const handleNavClick = (tab: NavTab) => {
    setInLiveWorkout(false);
    setOpenedExerciseFromLive(false);
    setSelectedExerciseId(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeExercise = selectedExerciseId ? EXERCISES_BY_ID[selectedExerciseId] : null;
  const isWarmupActive = !inLiveWorkout && !activeExercise && activeTab === 'warmup';

  // Unique view key for smooth GPU-composited AnimatePresence transitions
  const activeViewKey =
    inLiveWorkout && state.activeDraft
      ? `live-${state.activeDraft.dayId}`
      : activeExercise
        ? `exercise-${activeExercise.id}`
        : `tab-${activeTab}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6]">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0A0B0E]/92 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
            {/* Brand Wordmark + Offline Status */}
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-extrabold tracking-tight text-white active:scale-[0.98] transition-transform"
              >
                <Dumbbell className="h-5 w-5 text-[#C8F135]" />
                <span>{t(UI_TEXT.brand, lang)}</span>
              </button>
              <OfflineIndicator lang={lang} />
            </div>

            {/* Desktop Navigation with Gliding Underline */}
            <nav
              aria-label={lang === 'fa' ? 'منوی اصلی' : 'Primary navigation'}
              className="hidden items-center gap-5 md:flex"
            >
              {desktopNavItems.map((item) => {
                const isActive = !inLiveWorkout && !activeExercise && activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors ${
                      isActive ? 'text-[#C8F135]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {t(item.label, lang)}
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#C8F135]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions (PWA Install Compact + Mobile Warm-Up Chip + Start/Resume CTA) */}
            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden sm:block">
                <PWAInstallButton lang={lang} variant="compact" />
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('warmup')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition md:hidden whitespace-nowrap ${
                  isWarmupActive
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-[#141821] text-zinc-200 hover:bg-[#1B202C]'
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-[#C8F135]" />
                <span>{t(UI_TEXT.nav.warmup, lang)}</span>
              </button>

              {state.activeDraft ? (
                <button
                  type="button"
                  onClick={handleResumeDraft}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#C8F135] px-3.5 py-1.5 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.97] sm:min-h-[40px] sm:px-4"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t(UI_TEXT.common.resumeWorkout, lang)}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStartWorkout(selectedPlanDay)}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#C8F135] px-3.5 py-1.5 text-xs font-bold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.97] sm:min-h-[40px] sm:px-4"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t(UI_TEXT.common.startWorkout, lang)}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content with Crisp GPU-Composited Section Transitions */}
        <main className="mx-auto max-w-7xl px-4 pt-4 pb-24 sm:px-6 sm:pt-5 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeViewKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {inLiveWorkout && state.activeDraft ? (
                <LiveWorkoutView
                  draft={state.activeDraft}
                  lang={lang}
                  effortTrackingMode={state.effortTrackingMode}
                  profile={state.profile}
                  restSettings={state.restSettings}
                  sessions={state.sessions}
                  calibrations={state.calibrations}
                  selectedVariations={state.selectedVariations}
                  onChangeEffortMode={handleChangeEffortMode}
                  onUpdateDraft={handleUpdateDraft}
                  onFinishWorkout={handleFinishWorkout}
                  onDiscardWorkout={handleDiscardWorkout}
                  onOpenExerciseGuide={(exId) => {
                    setOpenedExerciseFromLive(true);
                    setSelectedExerciseId(exId);
                    setInLiveWorkout(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onSaveCalibration={handleSaveCalibration}
                />
              ) : activeExercise ? (
                <ExerciseDetailView
                  exercise={activeExercise}
                  lang={lang}
                  effortTrackingMode={state.effortTrackingMode}
                  profile={state.profile}
                  sessions={state.sessions}
                  calibration={state.calibrations[activeExercise.id]}
                  selectedVariationId={state.selectedVariations[activeExercise.id]}
                  isFavorite={state.favoriteExerciseIds.includes(activeExercise.id)}
                  onBack={() => {
                    setSelectedExerciseId(null);
                    if (openedExerciseFromLive && state.activeDraft) {
                      setInLiveWorkout(true);
                    }
                    setOpenedExerciseFromLive(false);
                  }}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectVariation={handleSelectVariation}
                  onSaveCalibration={handleSaveCalibration}
                  onStartDayWorkout={handleStartWorkout}
                />
              ) : activeTab === 'dashboard' ? (
                <DashboardView
                  lang={lang}
                  profile={state.profile}
                  restSettings={state.restSettings}
                  sessions={state.sessions}
                  activeDraft={state.activeDraft}
                  calibrations={state.calibrations}
                  onStartWorkout={handleStartWorkout}
                  onResumeDraft={handleResumeDraft}
                  onOpenPlanDay={(dayId) => {
                    setSelectedPlanDay(dayId);
                    setActiveTab('plan');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenWarmup={(dayId) => {
                    setSelectedPlanDay(dayId);
                    setActiveTab('warmup');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenExercise={openExerciseFromBrowse}
                  onQuickLogCompletedDay={handleQuickLogCompletedDay}
                />
              ) : activeTab === 'plan' ? (
                <WorkoutPlanView
                  lang={lang}
                  selectedDay={selectedPlanDay}
                  onSelectDay={setSelectedPlanDay}
                  restSettings={state.restSettings}
                  sessions={state.sessions}
                  calibrations={state.calibrations}
                  selectedVariations={state.selectedVariations}
                  onStartWorkout={handleStartWorkout}
                  onOpenWarmup={(dayId) => {
                    setSelectedPlanDay(dayId);
                    setActiveTab('warmup');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onSelectExercise={openExerciseFromBrowse}
                />
              ) : activeTab === 'warmup' ? (
                <WarmupView
                  lang={lang}
                  selectedDay={selectedPlanDay}
                  onSelectDay={setSelectedPlanDay}
                  onStartWorkout={handleStartWorkout}
                />
              ) : activeTab === 'library' ? (
                <ExerciseLibraryView
                  lang={lang}
                  favoriteIds={state.favoriteExerciseIds}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectExercise={openExerciseFromBrowse}
                />
              ) : activeTab === 'progress' ? (
                <ProgressView
                  lang={lang}
                  effortTrackingMode={state.effortTrackingMode}
                  sessions={state.sessions}
                  bodyMeasurements={state.bodyMeasurements}
                  onAddBodyMeasurement={handleAddBodyMeasurement}
                  onUpdateSession={handleUpdateSession}
                  onDeleteSession={handleDeleteSession}
                />
              ) : (
                <ProfileSettingsView
                  state={state}
                  onChangeLanguage={handleChangeLanguage}
                  onChangeEffortMode={handleChangeEffortMode}
                  onSaveProfile={handleSaveProfile}
                  onSaveRestSettings={handleSaveRestSettings}
                  onResetAllData={handleResetAllData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Bottom Tab Bar with Gliding Top Accent */}
        <nav
          aria-label={lang === 'fa' ? 'ناوبری موبایل' : 'Mobile navigation'}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0D0F14]/96 backdrop-blur-md md:hidden"
        >
          <div className="grid h-16 grid-cols-5 items-center">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = !inLiveWorkout && !activeExercise && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                    isActive ? 'text-[#C8F135]' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-indicator"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute top-0 h-0.5 w-8 rounded-full bg-[#C8F135]"
                    />
                  )}
                  <Icon className="h-5 w-5" />
                  <span className="whitespace-nowrap text-[10px] font-medium leading-none">
                    {t(item.label, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
}
