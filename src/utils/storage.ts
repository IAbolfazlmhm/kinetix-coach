// Local browser persistence for Kinetix Coach workouts, calibrations, and profile settings.
import { AppState, RestSettings, UserProfile } from '../types/workout';

const STORAGE_KEY = 'kinetix_coach_state_v1';

export const DEFAULT_REST_SETTINGS: RestSettings = {
  heavy_compound: 150, // 2.5 minutes (recommended 2-3 min)
  moderate_compound: 120, // 2 minutes (recommended 90-150s)
  isolation: 90, // 90 seconds (recommended 60-120s)
  abs: 60, // 60 seconds (recommended 45-90s)
  soundEnabled: true,
  vibrationEnabled: true,
};

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  experienceLevel: 'beginner',
  injuriesOrLimitations: '',
  knownStrengthNotes: '',
  assessmentCompleted: false,
};

export const INITIAL_APP_STATE: AppState = {
  language: 'fa', // Persian default as requested
  effortTrackingMode: 'off', // Clean, simple tracking without confusing RIR by default
  profile: DEFAULT_PROFILE,
  restSettings: DEFAULT_REST_SETTINGS,
  sessions: [], // Never fabricate historical records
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

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return INITIAL_APP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_APP_STATE,
      ...parsed,
      effortTrackingMode:
        parsed.effortTrackingMode === 'simple' || parsed.effortTrackingMode === 'rir'
          ? parsed.effortTrackingMode
          : 'off',
      profile: {
        ...DEFAULT_PROFILE,
        ...(parsed.profile ?? {}),
      },
      restSettings: {
        ...DEFAULT_REST_SETTINGS,
        ...(parsed.restSettings ?? {}),
      },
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
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota silently without crashing the workout
  }
}

export function exportAppStateJSON(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function clearAppState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
