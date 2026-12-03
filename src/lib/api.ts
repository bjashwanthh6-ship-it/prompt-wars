import type {
  CareerMatch,
  InterviewAnswers,
  MyPathPlan,
  RevisedPlanProposal,
  TaskAttempt,
  WeeklyAction,
} from '../types.ts';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    // non-json error
  }

  if (!res.ok) {
    const errorMessage =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed (${res.status}). Please try again.`;
    throw new Error(errorMessage);
  }

  return payload as T;
}

export function fetchDiscoverMatches(interview: InterviewAnswers) {
  return postJson<{ introMessage: string; matches: CareerMatch[] }>('/api/discover', { interview });
}

export function fetchRematchedCareers(
  interview: InterviewAnswers,
  previousMatches: CareerMatch[],
  taskAttempts: Record<string, TaskAttempt>
) {
  return postJson<{ shiftSummary: string; matches: CareerMatch[] }>('/api/rematch', {
    interview,
    previousMatches,
    taskAttempts,
  });
}

export function fetchMyPath(
  interview: InterviewAnswers,
  matches: CareerMatch[],
  taskAttempts: Record<string, TaskAttempt>
) {
  return postJson<MyPathPlan>('/api/path', { interview, matches, taskAttempts });
}

export function fetchWeeklyActions(matches: CareerMatch[], myPath: MyPathPlan | null) {
  return postJson<{ weekTheme: string; actions: WeeklyAction[] }>('/api/week', { matches, myPath });
}

export function fetchRevisedWeekPlan(
  currentWeekTheme: string,
  actions: WeeklyAction[],
  missedReason: string
) {
  return postJson<RevisedPlanProposal>('/api/revise-week', {
    currentWeekTheme,
    actions,
    missedReason,
  });
}
