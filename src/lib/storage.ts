import type { TryPathState } from '../types.ts';

const STORAGE_KEY = 'trypath_journey_v1';

export function createEmptyState(): TryPathState {
  return {
    studentMode: 'new',
    studentLabel: 'Your Journey',
    interview: {
      favoriteSubjects: [],
      weekendEnergy: '',
      problemStyle: '',
      workSetting: '',
      curiosityTopics: [],
      comfortWithNumbers: '',
      extraNote: '',
      completed: false,
    },
    discoverIntro: '',
    careerMatches: [],
    matchesShift: null,
    taskAttempts: {},
    myPath: null,
    thisWeek: null,
  };
}

export function loadState(): TryPathState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyState();
    }
    const parsed = JSON.parse(raw) as Partial<TryPathState>;
    const base = createEmptyState();
    return {
      ...base,
      ...parsed,
      interview: {
        ...base.interview,
        ...(parsed.interview ?? {}),
      },
      careerMatches: Array.isArray(parsed.careerMatches) ? parsed.careerMatches : [],
      taskAttempts: parsed.taskAttempts && typeof parsed.taskAttempts === 'object' ? parsed.taskAttempts : {},
    };
  } catch {
    return createEmptyState();
  }
}

export function saveState(state: TryPathState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearStoredState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
