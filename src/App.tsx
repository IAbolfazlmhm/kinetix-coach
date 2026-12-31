/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  BookOpen,
  Home,
  Play,
  User,
} from 'lucide-react';
import {
  KinetixBrandMark,
  MobilityArcIcon,
  SplitPlanIcon,
  TrendPulseIcon,
} from './components/icons/KinetixIcons';
import {
  ActiveWorkoutDraft,
  AppState,
  BodyMeasurement,
  CalibrationRecord,
  DayId,
  EffortTrackingMode,
  Exercise,
  Language,
  NavTab,
  RestSettings,
  UserProfile,
  WeekStartDay,
  WeightUnit,
  WorkoutProgram,
  WorkoutSession,
} from './types/workout';
import { EXERCISES_BY_ID } from './data/workoutPlan';
import { cloneTemplateAsProgram, createBlankProgram } from './data/programTemplates';
import { UI_TEXT, t } from './data/i18n';
import { estimateDayDurationMinutes, evaluateProgression } from './utils/coachingEngine';
import { getActiveProgram, resolveDayExercises } from './utils/programEngine';
import { deleteWorkoutSession, updateWorkoutSession } from './utils/sessionHistory';
import {
  clearAppState,
  createInitialAppState,
  loadAppState,
  saveAppState,
} from './utils/storage';
import { DashboardView } from './components/DashboardView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

// Code-split secondary routes so initial mobile JS parse stays fast & lean
const OnboardingView = lazy(() =>
  import('./components/OnboardingView').then((m) => ({ default: m.OnboardingView }))
);
const WorkoutPlanView = lazy(() =>
  import('./components/WorkoutPlanView').then((m) => ({ default: m.WorkoutPlanView }))
);
const PlanBuilderView = lazy(() =>
  import('./components/PlanBuilderView').then((m) => ({ default: m.PlanBuilderView }))
);
const WarmupView = lazy(() =>
  import('./components/WarmupView').then((m) => ({ default: m.WarmupView }))
);
const ExerciseLibraryView = lazy(() =>
  import('./components/ExerciseLibraryView').then((m) => ({ default: m.ExerciseLibraryView }))
);
const ExerciseDetailView = lazy(() =>
  import('./components/ExerciseDetailView').then((m) => ({ default: m.ExerciseDetailView }))
);
const LiveWorkoutView = lazy(() =>
  import('./components/LiveWorkoutView').then((m) => ({ default: m.LiveWorkoutView }))
);
const ProgressView = lazy(() =>
  import('./components/ProgressView').then((m) => ({ default: m.ProgressView }))
);
const ProfileSettingsView = lazy(() =>
  import('./components/ProfileSettingsView').then((m) => ({ default: m.ProfileSettingsView }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="flex min-h-[240px] items-center justify-center">
    <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-[#C8F135]" />
  </div>
);

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedPlanDay, setSelectedPlanDay] = useState<DayId>(() => {
    const prog = getActiveProgram(state.programs, state.activeProgramId);
    return prog?.days[0]?.id ?? 'day1';
  });
  const [isEditingPlan, setIsEditingPlan] = useState<boolean>(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [inLiveWorkout, setInLiveWorkout] = useState<boolean>(false);
  const [openedExerciseFromLive, setOpenedExerciseFromLive] = useState<boolean>(false);
  const latestStateRef = useRef<AppState>(state);
  latestStateRef.current = state;

  const lang = state.language;
  const activeProgram = useMemo(
    () => getActiveProgram(state.programs, state.activeProgramId) ?? state.programs[0],
    [state.programs, state.activeProgramId]
  );

  // Keep selectedPlanDay valid when user switches or edits programs
  useEffect(() => {
    if (activeProgram && !activeProgram.days.some((d) => d.id === selectedPlanDay)) {
      if (activeProgram.days[0]) {
        setSelectedPlanDay(activeProgram.days[0].id);
      }
    }
  }, [activeProgram, selectedPlanDay]);

  // Debounced persistence avoids synchronous JSON.stringify blocking taps/typing on mobile;
  // flush immediately when the user hides or closes the app so no logged set is ever lost.
  useEffect(() => {
    const timer = window.setTimeout(() => saveAppState(state), 180);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const flushNow = () => saveAppState(latestStateRef.current);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
      flushNow();
    };
  }, []);

  // Warm lazy chunks quietly during idle time (skipped on Data Saver) so first tab/3D tap is instant
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const warm = () => {
      void import('./components/ExerciseLibraryView');
      void import('./components/WorkoutPlanView');
      void import('./components/WarmupView');
      void import('./components/ExerciseMotionDemo');
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    if (ric) {
      const id = ric(warm, { timeout: 2500 });
      return () => cic?.(id);
    }
    const timer = window.setTimeout(warm, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'fa' ? 'rtl' : 'ltr';
    html.classList.add('dark');
  }, [lang]);

  const createWorkoutDraft = (dayId: DayId): ActiveWorkoutDraft | null => {
    const dayPlan = activeProgram?.days.find((d) => d.id === dayId);
    if (!dayPlan) return null;
    const resolvedExercises = resolveDayExercises(dayPlan, EXERCISES_BY_ID);
    if (resolvedExercises.length === 0) return null;

    return {
      programId: activeProgram.id,
      dayId: dayPlan.id,
      dayNameSnapshot: { ...dayPlan.name },
      startedAt: new Date().toISOString(),
      pausedAt: null,
      accumulatedPausedMs: 0,
      currentExerciseIndex: 0,
      warmupCheckedIds: [],
      exercises: resolvedExercises.map((ex) => {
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
      setIsEditingPlan(false);
      setOpenedExerciseFromLive(false);
      setInLiveWorkout(true);
      return;
    }
    const draft = createWorkoutDraft(dayId);
    if (!draft) {
      setIsEditingPlan(true);
      setActiveTab('plan');
      return;
    }
    setState((prev) => ({ ...prev, activeDraft: draft }));
    setSelectedExerciseId(null);
    setIsEditingPlan(false);
    setOpenedExerciseFromLive(false);
    setInLiveWorkout(true);
  };

  const handleResumeDraft = () => {
    if (!state.activeDraft) return;
    setSelectedExerciseId(null);
    setIsEditingPlan(false);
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
    const dayPlan = activeProgram?.days.find((d) => d.id === dayId);
    if (!dayPlan) return;
    const resolvedExercises = resolveDayExercises(dayPlan, EXERCISES_BY_ID);
    const timestamp = `${dateISO}T12:00:00.000Z`;
    const resolvedDuration =
      durationMinutes ?? estimateDayDurationMinutes(resolvedExercises, state.restSettings);

    const quickSession: WorkoutSession = {
      id: `quick-${Date.now()}`,
      programId: activeProgram.id,
      dayId: dayPlan.id,
      dayNameSnapshot: { ...dayPlan.name },
      dateISO,
      startedAt: timestamp,
      completedAt: timestamp,
      durationMinutes: resolvedDuration,
      exercises: resolvedExercises.map((ex) => ({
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

  const handleSelectOnboardingTemplate = (template: WorkoutProgram, walksToGym: boolean) => {
    const cloned = cloneTemplateAsProgram(template);
    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      programs: [cloned, ...prev.programs.filter((p) => prev.sessions.some((s) => s.programId === p.id))],
      activeProgramId: cloned.id,
      profile: { ...prev.profile, walksToGym },
    }));
    if (cloned.days[0]) setSelectedPlanDay(cloned.days[0].id);
    setActiveTab('dashboard');
    setIsEditingPlan(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuildCustomFromOnboarding = (walksToGym: boolean) => {
    const blank = createBlankProgram(lang);
    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      programs: [blank, ...prev.programs],
      activeProgramId: blank.id,
      profile: { ...prev.profile, walksToGym },
    }));
    if (blank.days[0]) setSelectedPlanDay(blank.days[0].id);
    setActiveTab('plan');
    setIsEditingPlan(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProgram = (updated: WorkoutProgram) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === updated.id ? updated : p)),
    }));
  };

  const handleAddProgram = (program: WorkoutProgram, makeActive = true) => {
    setState((prev) => ({
      ...prev,
      programs: [program, ...prev.programs],
      activeProgramId: makeActive ? program.id : prev.activeProgramId,
    }));
    if (makeActive && program.days[0]) {
      setSelectedPlanDay(program.days[0].id);
    }
  };

  const handleDeleteProgram = (programId: string) => {
    setState((prev) => {
      if (prev.programs.length <= 1) return prev;
      const remaining = prev.programs.filter((p) => p.id !== programId);
      const nextActiveId =
        prev.activeProgramId === programId ? remaining[0].id : prev.activeProgramId;
      return {
        ...prev,
        programs: remaining,
        activeProgramId: nextActiveId,
      };
    });
  };

  const handleAddExerciseToDay = (dayId: string, exercise: Exercise) => {
    setState((prev) => {
      const nextPrograms = prev.programs.map((p) => {
        if (p.id !== prev.activeProgramId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          days: p.days.map((d) =>
            d.id !== dayId
              ? d
              : {
                  ...d,
                  exercises: [
                    ...d.exercises,
                    {
                      exerciseId: exercise.id,
                      prescribedSets: exercise.prescribedSets,
                      targetReps: exercise.targetReps,
                    },
                  ],
                }
          ),
        };
      });
      return { ...prev, programs: nextPrograms };
    });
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

  const handleToggleFavorite = useCallback((exerciseId: string) => {
    setState((prev) => {
      const exists = prev.favoriteExerciseIds.includes(exerciseId);
      return {
        ...prev,
        favoriteExerciseIds: exists
          ? prev.favoriteExerciseIds.filter((id) => id !== exerciseId)
          : [...prev.favoriteExerciseIds, exerciseId],
      };
    });
  }, []);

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

  const handleChangeWeightUnit = (weightUnit: WeightUnit) => {
    setState((prev) => ({ ...prev, weightUnit }));
  };

  const handleChangeWeekStartDay = (weekStartDay: WeekStartDay) => {
    setState((prev) => ({ ...prev, weekStartDay }));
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

  const handleWarmupCompleted = () => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const existingDates = prev.warmupHistoryDates ?? [];
      const nextDates = existingDates.includes(today) ? existingDates : [...existingDates, today];
      return {
        ...prev,
        completedWarmupsCount: (prev.completedWarmupsCount ?? 0) + 1,
        warmupHistoryDates: nextDates,
      };
    });
  };

  const handleResetAllData = () => {
    clearAppState();
    const fresh = createInitialAppState(state.language);
    setState(fresh);
    setInLiveWorkout(false);
    setOpenedExerciseFromLive(false);
    setIsEditingPlan(false);
    setSelectedExerciseId(null);
    setActiveTab('dashboard');
  };

  const openExerciseFromBrowse = useCallback((exId: string) => {
    setOpenedExerciseFromLive(false);
    setSelectedExerciseId(exId);
    window.scrollTo(0, 0);
  }, []);

  const openPlanBuilder = useCallback(() => {
    setInLiveWorkout(false);
    setSelectedExerciseId(null);
    setActiveTab('plan');
    setIsEditingPlan(true);
    window.scrollTo(0, 0);
  }, []);

  const desktopNavItems: { id: NavTab; label: { fa: string; en: string }; icon: React.ElementType }[] = [
    { id: 'dashboard', label: UI_TEXT.nav.dashboard, icon: Home },
    { id: 'plan', label: UI_TEXT.nav.plan, icon: SplitPlanIcon },
    { id: 'warmup', label: UI_TEXT.nav.warmup, icon: MobilityArcIcon },
    { id: 'library', label: UI_TEXT.nav.library, icon: BookOpen },
    { id: 'progress', label: UI_TEXT.nav.progress, icon: TrendPulseIcon },
    { id: 'profile', label: UI_TEXT.nav.profile, icon: User },
  ];

  const mobileNavItems: { id: NavTab; label: { fa: string; en: string }; icon: React.ElementType }[] = [
    { id: 'dashboard', label: UI_TEXT.nav.dashboard, icon: Home },
    { id: 'plan', label: UI_TEXT.nav.plan, icon: SplitPlanIcon },
    { id: 'library', label: UI_TEXT.nav.library, icon: BookOpen },
    { id: 'progress', label: UI_TEXT.nav.progress, icon: TrendPulseIcon },
    { id: 'profile', label: UI_TEXT.nav.profile, icon: User },
  ];

  const handleNavClick = useCallback((tab: NavTab) => {
    setInLiveWorkout(false);
    setOpenedExerciseFromLive(false);
    setSelectedExerciseId(null);
    if (tab !== 'plan') setIsEditingPlan(false);
    setActiveTab(tab);
    window.scrollTo(0, 0);
  }, []);

  // First-run universal onboarding experience
  if (!state.onboardingCompleted) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<ViewLoadingFallback />}>
          <OnboardingView
            lang={lang}
            weightUnit={state.weightUnit}
            onChangeLanguage={handleChangeLanguage}
            onChangeUnit={handleChangeWeightUnit}
            onSelectTemplate={handleSelectOnboardingTemplate}
            onBuildCustom={handleBuildCustomFromOnboarding}
          />
        </Suspense>
      </MotionConfig>
    );
  }

  const activeExercise = selectedExerciseId ? EXERCISES_BY_ID[selectedExerciseId] : null;
  const isWarmupActive = !inLiveWorkout && !activeExercise && activeTab === 'warmup';

  const activeViewKey =
    inLiveWorkout && state.activeDraft
      ? `live-${state.activeDraft.dayId}`
      : activeExercise
        ? `exercise-${activeExercise.id}`
        : activeTab === 'plan' && isEditingPlan
          ? 'plan-builder'
          : `tab-${activeTab}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen text-[#F4F5F7]">
        {/* Top Navigation Bar — 100% opaque on mobile eliminates alpha-blend overdraw during fast scroll */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#08090C] pt-[env(safe-area-inset-top)] md:bg-[#08090C]/90 md:backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
            {/* Brand Wordmark + Offline Status */}
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap text-sm font-extrabold tracking-tight text-white transition-transform active:scale-[0.98] sm:shrink-0 sm:text-base"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#C8F135]/12 text-[#C8F135]">
                  <KinetixBrandMark className="h-4.5 w-4.5" />
                </span>
                {lang === 'en' ? (
                  <span className="truncate">
                    Kinetix<span className="hidden sm:inline"> Coach</span>
                  </span>
                ) : (
                  <span className="truncate">{t(UI_TEXT.brand, lang)}</span>
                )}
              </button>
              <OfflineIndicator lang={lang} />
            </div>

            {/* Desktop Navigation */}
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

            {/* Right Actions */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleChangeLanguage(lang === 'fa' ? 'en' : 'fa')}
                aria-label={lang === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
                className="kx-btn-tonal inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl px-2.5 text-[11px] font-bold"
              >
                {lang === 'fa' ? 'EN' : 'فا'}
              </button>

              <div className="hidden sm:block">
                <PWAInstallButton lang={lang} variant="compact" />
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('warmup')}
                aria-label={lang === 'fa' ? 'گرم‌کردن سه‌بعدی' : '3D Warm-Up'}
                className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl transition md:hidden ${
                  isWarmupActive ? 'kx-badge-teal' : 'kx-btn-tonal text-[#2DD4BF]'
                }`}
              >
                <MobilityArcIcon className="h-4 w-4" />
              </button>

              {inLiveWorkout ? (
                <span className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C8F135]/40 bg-[#C8F135]/12 px-3 py-1.5 text-xs font-bold text-[#C8F135]">
                  <span className="h-2 w-2 rounded-full bg-[#C8F135]" />
                  <span>{lang === 'fa' ? 'در حال تمرین' : 'In Session'}</span>
                </span>
              ) : state.activeDraft ? (
                <button
                  type="button"
                  onClick={handleResumeDraft}
                  className="kx-btn-volt inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs sm:min-h-[40px] sm:px-4"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t(UI_TEXT.common.resumeWorkout, lang)}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStartWorkout(selectedPlanDay)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.97] sm:min-h-[40px] sm:px-4 ${
                    activeTab === 'dashboard' && !activeExercise && !inLiveWorkout
                      ? 'kx-btn-tonal text-zinc-200 hover:text-white'
                      : 'kx-btn-volt'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t(UI_TEXT.common.startWorkout, lang)}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content — instant GPU-composited mount (no blocking 360ms exit/enter wait) */}
        <main className="mx-auto max-w-7xl px-4 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 md:pb-10">
          <div key={activeViewKey} className="kx-view-enter">
            <Suspense fallback={<ViewLoadingFallback />}>
              {inLiveWorkout && state.activeDraft ? (
                <LiveWorkoutView
                  draft={state.activeDraft}
                  lang={lang}
                  weightUnit={state.weightUnit}
                  programs={state.programs}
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
                    window.scrollTo(0, 0);
                  }}
                  onSaveCalibration={handleSaveCalibration}
                  weekStartDay={state.weekStartDay}
                  completedWarmupsCount={state.completedWarmupsCount ?? 0}
                  warmupHistoryDates={state.warmupHistoryDates ?? []}
                />
              ) : activeExercise ? (
                <ExerciseDetailView
                  exercise={activeExercise}
                  lang={lang}
                  weightUnit={state.weightUnit}
                  program={activeProgram}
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
                  onAddExerciseToDay={handleAddExerciseToDay}
                />
              ) : activeTab === 'dashboard' ? (
                <DashboardView
                  lang={lang}
                  weightUnit={state.weightUnit}
                  weekStartDay={state.weekStartDay}
                  program={activeProgram}
                  profile={state.profile}
                  restSettings={state.restSettings}
                  sessions={state.sessions}
                  activeDraft={state.activeDraft}
                  calibrations={state.calibrations}
                  completedWarmupsCount={state.completedWarmupsCount ?? 0}
                  warmupHistoryDates={state.warmupHistoryDates ?? []}
                  onStartWorkout={handleStartWorkout}
                  onResumeDraft={handleResumeDraft}
                  onOpenPlanDay={(dayId) => {
                    setSelectedPlanDay(dayId);
                    setIsEditingPlan(false);
                    setActiveTab('plan');
                    window.scrollTo(0, 0);
                  }}
                  onOpenBuilder={openPlanBuilder}
                  onOpenWarmup={(dayId) => {
                    setSelectedPlanDay(dayId);
                    setActiveTab('warmup');
                    window.scrollTo(0, 0);
                  }}
                  onOpenExercise={openExerciseFromBrowse}
                  onOpenProgress={() => handleNavClick('progress')}
                  onQuickLogCompletedDay={handleQuickLogCompletedDay}
                />
              ) : activeTab === 'plan' ? (
                isEditingPlan ? (
                  <PlanBuilderView
                    lang={lang}
                    programs={state.programs}
                    activeProgramId={activeProgram.id}
                    selectedDayId={selectedPlanDay}
                    restSettings={state.restSettings}
                    favoriteIds={state.favoriteExerciseIds}
                    onSelectDayId={setSelectedPlanDay}
                    onSetActiveProgram={(progId) =>
                      setState((prev) => ({ ...prev, activeProgramId: progId }))
                    }
                    onUpdateProgram={handleUpdateProgram}
                    onAddProgram={handleAddProgram}
                    onDeleteProgram={handleDeleteProgram}
                    onDone={() => setIsEditingPlan(false)}
                  />
                ) : (
                  <WorkoutPlanView
                    lang={lang}
                    weightUnit={state.weightUnit}
                    program={activeProgram}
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
                      window.scrollTo(0, 0);
                    }}
                    onSelectExercise={openExerciseFromBrowse}
                    onOpenBuilder={() => setIsEditingPlan(true)}
                  />
                )
              ) : activeTab === 'warmup' ? (
                <WarmupView
                  lang={lang}
                  weightUnit={state.weightUnit}
                  program={activeProgram}
                  walksToGym={Boolean(state.profile.walksToGym)}
                  selectedDay={selectedPlanDay}
                  sessions={state.sessions}
                  calibrations={state.calibrations}
                  onSelectDay={setSelectedPlanDay}
                  onStartWorkout={handleStartWorkout}
                  onWarmupCompleted={handleWarmupCompleted}
                />
              ) : activeTab === 'library' ? (
                <ExerciseLibraryView
                  lang={lang}
                  program={activeProgram}
                  favoriteIds={state.favoriteExerciseIds}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectExercise={openExerciseFromBrowse}
                  onAddExerciseToDay={handleAddExerciseToDay}
                />
              ) : activeTab === 'progress' ? (
                <ProgressView
                  lang={lang}
                  weightUnit={state.weightUnit}
                  weekStartDay={state.weekStartDay}
                  programs={state.programs}
                  activeProgram={activeProgram}
                  effortTrackingMode={state.effortTrackingMode}
                  sessions={state.sessions}
                  bodyMeasurements={state.bodyMeasurements}
                  completedWarmupsCount={state.completedWarmupsCount ?? 0}
                  warmupHistoryDates={state.warmupHistoryDates ?? []}
                  onAddBodyMeasurement={handleAddBodyMeasurement}
                  onUpdateSession={handleUpdateSession}
                  onDeleteSession={handleDeleteSession}
                />
              ) : (
                <ProfileSettingsView
                  state={state}
                  onChangeLanguage={handleChangeLanguage}
                  onChangeWeightUnit={handleChangeWeightUnit}
                  onChangeWeekStartDay={handleChangeWeekStartDay}
                  onChangeEffortMode={handleChangeEffortMode}
                  onSaveProfile={handleSaveProfile}
                  onSaveRestSettings={handleSaveRestSettings}
                  onImportState={(next) => setState(next)}
                  onOpenOnboarding={() =>
                    setState((prev) => ({ ...prev, onboardingCompleted: false }))
                  }
                  onResetAllData={handleResetAllData}
                />
              )}
            </Suspense>
          </div>
        </main>

        {/* Mobile Bottom Tab Bar — opaque surface avoids scroll blur lag on phones */}
        <nav
          aria-label={lang === 'fa' ? 'ناوبری موبایل' : 'Mobile navigation'}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#0B0D12] pb-[env(safe-area-inset-bottom)] md:hidden"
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
