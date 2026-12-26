// Local browser persistence for Kinetix Coach with seamless v1 -> v2 universal migration.
import { AppState, Language, RestSettings, UserProfile, WorkoutProgram } from '../types/workout';
import { createClassicProgram, PROGRAM_TEMPLATES, cloneTemplateAsProgram } from '../data/programTemplates';

const STORAGE_KEY = 'kinetix_coach_state_v1';

export const DEFAULT_REST_SETTINGS: RestSettings = {
  heavy_compound: 150, // 2.5 minutes
  moderate_compound: 120, // 2 minutes
  isolation: 90, // 90 seconds
  abs: 60, // 60 seconds
  soundEnabled: true,
  vibrationEnabled: true,
};

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  experienceLevel: 'beginner',
  injuriesOrLimitations: '',
  knownStrengthNotes: '',
  assessmentCompleted: false,
  walksToGym: false,
};

export function detectDefaultLanguage(): Language {
  if (typeof navigator !== 'undefined' && navigator.language) {
    if (navigator.language.toLowerCase().startsWith('fa')) return 'fa';
  }
  return 'en';
}

function buildDefaultProgram(): WorkoutProgram {
  return cloneTemplateAsProgram(PROGRAM_TEMPLATES[0]); // PPL starter default
}

export function createInitialAppState(lang: Language = detectDefaultLanguage()): AppState {
  const defaultProg = buildDefaultProgram();
  return {
    schemaVersion: 2,
    onboardingCompleted: false,
    weightUnit: 'kg',
    weekStartDay: lang === 'fa' ? 'saturday' : 'monday',
    language: lang,
    effortTrackingMode: 'off',
    profile: DEFAULT_PROFILE,
    restSettings: DEFAULT_REST_SETTINGS,
    programs: [defaultProg],
    activeProgramId: defaultProg.id,
    sessions: [],
    activeDraft: null,
    calibrations: {},
    selectedVariations: {
      seated_row_hrow: 'h_row_neutral',
      overhead_triceps_ext: 'db_overhead_two_hand',
      chest_fly: 'pec_deck_machine',
      preacher_curl: 'preacher_machine',
      crunches: 'floor_crunch',
    },
    favoriteExerciseIds: [],
    bodyMeasurements: [],
  };
}

export const INITIAL_APP_STATE: AppState = createInitialAppState('en');

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return INITIAL_APP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;

    const hasLegacyActivity =
      (Array.isArray(parsed.sessions) && parsed.sessions.length > 0) ||
      (parsed.calibrations && Object.keys(parsed.calibrations).length > 0) ||
      Boolean(parsed.profile?.assessmentCompleted) ||
      (Array.isArray(parsed.bodyMeasurements) && parsed.bodyMeasurements.length > 0) ||
      Boolean(parsed.activeDraft);

    const isV2 = parsed.schemaVersion === 2;
    const detectedLang: Language =
      parsed.language === 'fa' || parsed.language === 'en'
        ? parsed.language
        : detectDefaultLanguage();

    let programs: WorkoutProgram[];
    if (Array.isArray(parsed.programs) && parsed.programs.length > 0) {
      programs = parsed.programs;
    } else if (hasLegacyActivity) {
      // Preserve existing user's exact 3-day classic split seamlessly!
      programs = [createClassicProgram()];
    } else {
      programs = [buildDefaultProgram()];
    }

    const activeProgramId =
      parsed.activeProgramId && programs.some((p) => p.id === parsed.activeProgramId)
        ? parsed.activeProgramId
        : programs[0].id;

    return {
      schemaVersion: 2,
      onboardingCompleted: isV2
        ? Boolean(parsed.onboardingCompleted)
        : hasLegacyActivity,
      weightUnit: parsed.weightUnit === 'lb' ? 'lb' : 'kg',
      weekStartDay:
        parsed.weekStartDay === 'monday' || parsed.weekStartDay === 'sunday' || parsed.weekStartDay === 'saturday'
          ? parsed.weekStartDay
          : detectedLang === 'fa'
            ? 'saturday'
            : 'monday',
      language: detectedLang,
      effortTrackingMode:
        parsed.effortTrackingMode === 'simple' || parsed.effortTrackingMode === 'rir'
          ? parsed.effortTrackingMode
          : 'off',
      profile: {
        ...DEFAULT_PROFILE,
        ...(parsed.profile ?? {}),
        walksToGym: isV2
          ? Boolean(parsed.profile?.walksToGym)
          : hasLegacyActivity, // legacy personal users had walk-to-gym note
      },
      restSettings: {
        ...DEFAULT_REST_SETTINGS,
        ...(parsed.restSettings ?? {}),
      },
      programs,
      activeProgramId,
      selectedVariations: {
        ...INITIAL_APP_STATE.selectedVariations,
        ...(parsed.selectedVariations ?? {}),
      },
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      favoriteExerciseIds: Array.isArray(parsed.favoriteExerciseIds)
        ? parsed.favoriteExerciseIds
        : [],
      bodyMeasurements: Array.isArray(parsed.bodyMeasurements)
        ? parsed.bodyMeasurements
        : [],
      calibrations: parsed.calibrations ?? {},
      activeDraft: parsed.activeDraft ?? null,
      completedWarmupsCount:
        typeof parsed.completedWarmupsCount === 'number' && parsed.completedWarmupsCount >= 0
          ? Math.floor(parsed.completedWarmupsCount)
          : 0,
      warmupHistoryDates: Array.isArray(parsed.warmupHistoryDates)
        ? parsed.warmupHistoryDates.filter((d): d is string => typeof d === 'string')
        : [],
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, schemaVersion: 2 }));
  } catch {
    // Handle storage quota silently without crashing the workout
  }
}

export function exportAppStateJSON(state: AppState): string {
  return JSON.stringify({ ...state, schemaVersion: 2 }, null, 2);
}

export function importAppStateJSON(raw: string): AppState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = createInitialAppState(
      parsed.language === 'fa' || parsed.language === 'en' ? parsed.language : detectDefaultLanguage()
    );
    const programs =
      Array.isArray(parsed.programs) && parsed.programs.length > 0
        ? parsed.programs
        : [createClassicProgram()];
    const activeProgramId =
      parsed.activeProgramId && programs.some((p) => p.id === parsed.activeProgramId)
        ? parsed.activeProgramId
        : programs[0].id;
    return {
      ...base,
      ...parsed,
      schemaVersion: 2,
      onboardingCompleted: true,
      programs,
      activeProgramId,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
      restSettings: { ...DEFAULT_REST_SETTINGS, ...(parsed.restSettings ?? {}) },
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      bodyMeasurements: Array.isArray(parsed.bodyMeasurements) ? parsed.bodyMeasurements : [],
      favoriteExerciseIds: Array.isArray(parsed.favoriteExerciseIds) ? parsed.favoriteExerciseIds : [],
      calibrations: parsed.calibrations ?? {},
    };
  } catch {
    return null;
  }
}

export function clearAppState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
