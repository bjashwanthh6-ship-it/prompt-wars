import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, RefreshCw, RotateCcw } from 'lucide-react';
import type {
  PageId,
  RevisedPlanProposal,
  ThisWeekPlan,
  TryPathState,
  WeeklyAction,
} from '../types.ts';
import { fetchRevisedWeekPlan, fetchWeeklyActions } from '../lib/api.ts';
import { ErrorBanner, LoadingCard } from '../components/StatusFeedback.tsx';

interface ThisWeekPageProps {
  state: TryPathState;
  onSaveThisWeek: (plan: ThisWeekPlan) => void;
  onNavigate: (page: PageId) => void;
  onLoadDemo: () => void;
}

export function ThisWeekPage({
  state,
  onSaveThisWeek,
  onNavigate,
  onLoadDemo,
}: ThisWeekPageProps) {
  const [loadingWeek, setLoadingWeek] = useState(false);
  const [loadingRevision, setLoadingRevision] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missedReason, setMissedReason] = useState('');

  const generateWeek = async () => {
    if (state.careerMatches.length === 0) return;
    setError(null);
    setLoadingWeek(true);
    try {
      const result = await fetchWeeklyActions(state.careerMatches, state.myPath);
      onSaveThisWeek({
        weekTheme: result.weekTheme,
        actions: result.actions,
        pendingRevision: null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate weekly actions.');
    } finally {
      setLoadingWeek(false);
    }
  };

  useEffect(() => {
    if (state.careerMatches.length > 0 && !state.thisWeek && !loadingWeek && !error) {
      void generateWeek();
    }
  }, [state.careerMatches.length, state.thisWeek]);

  if (state.careerMatches.length === 0) {
    return (
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-10 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          Discover your matches first
        </h1>
        <p className="text-sm sm:text-base text-[#433E70] max-w-lg mx-auto">
          Start with your Class 10 interview or load Ananya (fictional demo student) to unlock your 3 weekly career actions.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer"
          >
            Go to Discover
          </button>
          <button
            type="button"
            onClick={onLoadDemo}
            className="rounded-2xl border border-[#1E1B4B]/20 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1E1B4B] font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer"
          >
            Load demo student
          </button>
        </div>
      </div>
    );
  }

  const week = state.thisWeek;

  const requestRevision = async (actionsToRevise: WeeklyAction[], theme: string, reasonText: string) => {
    setError(null);
    setLoadingRevision(true);
    try {
      const proposal: RevisedPlanProposal = await fetchRevisedWeekPlan(
        theme,
        actionsToRevise,
        reasonText
      );
      onSaveThisWeek({
        weekTheme: theme,
        actions: actionsToRevise,
        pendingRevision: proposal,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create a revised weekly plan.');
    } finally {
      setLoadingRevision(false);
    }
  };

  const handleStatusChange = async (actionId: string, nextStatus: 'pending' | 'completed' | 'missed') => {
    if (!week) return;
    const updatedActions = week.actions.map((a) =>
      a.id === actionId ? { ...a, status: nextStatus } : a
    );
    onSaveThisWeek({
      ...week,
      actions: updatedActions,
    });

    if (nextStatus === 'missed') {
      await requestRevision(updatedActions, week.weekTheme, missedReason);
    }
  };

  const handleApproveRevision = () => {
    if (!week || !week.pendingRevision) return;
    onSaveThisWeek({
      weekTheme: week.pendingRevision.proposedTheme,
      actions: week.pendingRevision.proposedActions,
      pendingRevision: null,
    });
    setMissedReason('');
  };

  const handleRejectRevision = () => {
    if (!week) return;
    onSaveThisWeek({
      ...week,
      pendingRevision: null,
    });
  };

  const completedCount = week ? week.actions.filter((a) => a.status === 'completed').length : 0;
  const totalCount = week ? week.actions.length : 3;
  const hasMissed = week ? week.actions.some((a) => a.status === 'missed') : false;
  const progressPercent = Math.round((completedCount / Math.max(1, totalCount)) * 100);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#C93B2B]">Step 5 · This Week</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            {week ? week.weekTheme : 'Your 3 actions for this week'}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#433E70]">
            Three small, realistic steps. If you miss one, mark it missed and review a lighter revised plan.
          </p>
        </div>

        <button
          type="button"
          onClick={generateWeek}
          disabled={loadingWeek}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1E1B4B]/20 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1E1B4B] text-sm font-semibold px-4 py-2.5 min-h-[44px] cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loadingWeek ? 'animate-spin' : ''}`} />
          New 3 actions
        </button>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={
            hasMissed && week
              ? () => requestRevision(week.actions, week.weekTheme, missedReason)
              : generateWeek
          }
          onDismiss={() => setError(null)}
        />
      )}

      {loadingWeek && (
        <LoadingCard
          title="Planning your 3 actions for this week"
          subtitle="Gemini is picking three small steps from your matches and stream plan..."
        />
      )}

      {!loadingWeek && week && (
        <>
          <section
            aria-label="Weekly progress"
            className="rounded-2xl border border-[#1E1B4B]/10 bg-white p-5 sm:p-6 space-y-3"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-[#1E1B4B]">Weekly progress</p>
              <p className="text-sm font-bold text-[#1E1B4B] tabular-nums">
                {completedCount} of {totalCount} completed ({progressPercent}%)
              </p>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4EFE6]">
              <div
                className="h-full rounded-full bg-[#1E1B4B] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {week.actions.map((action, idx) => {
              const isDone = action.status === 'completed';
              const isMissed = action.status === 'missed';

              return (
                <article
                  key={action.id}
                  className={`rounded-3xl border p-6 flex flex-col justify-between space-y-5 transition-colors ${
                    isDone
                      ? 'border-[#1E1B4B]/20 bg-[#F4EFE6]/70'
                      : isMissed
                      ? 'border-[#C93B2B]/40 bg-[#FDECE9]/55'
                      : 'border-[#1E1B4B]/12 bg-white'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="text-[#C93B2B] tabular-nums">
                        Action 0{idx + 1} · {action.linkedCareer}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#433E70] tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {action.estimatedMinutes} min
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
                      {action.title}
                    </h2>
                    <p className="text-sm text-[#433E70] leading-relaxed">
                      {action.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1E1B4B]/10 space-y-3">
                    <p className="text-xs font-semibold text-[#1E1B4B]">
                      Status:{' '}
                      <span className={isMissed ? 'text-[#C93B2B]' : 'text-[#433E70]'}>
                        {isDone ? 'Completed' : isMissed ? 'Missed' : 'To do'}
                      </span>
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(action.id, isDone ? 'pending' : 'completed')
                        }
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[44px] transition-colors cursor-pointer whitespace-nowrap ${
                          isDone
                            ? 'bg-[#1E1B4B] text-white'
                            : 'border border-[#1E1B4B]/20 bg-[#FAF7F2] text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {isDone ? 'Completed' : 'Mark done'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(action.id, isMissed ? 'pending' : 'missed')
                        }
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[44px] transition-colors cursor-pointer whitespace-nowrap ${
                          isMissed
                            ? 'bg-[#C93B2B] text-white'
                            : 'border border-[#C93B2B]/30 bg-white text-[#C93B2B] hover:bg-[#FDECE9]'
                        }`}
                      >
                        {isMissed ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            Undo missed
                          </>
                        ) : (
                          'Mark missed'
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMissed && !loadingRevision && !week.pendingRevision && (
            <div className="rounded-3xl border border-[#1E1B4B]/15 bg-[#F4EFE6] p-6 space-y-4">
              <div className="space-y-1">
                <p className="font-display text-lg font-bold text-[#1E1B4B]">
                  Need a lighter revised plan?
                </p>
                <p className="text-sm text-[#433E70]">
                  Add an optional note about what got busy and ask Gemini for a revised 3-action plan to approve.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={missedReason}
                  onChange={(e) => setMissedReason(e.target.value)}
                  placeholder="Optional: e.g. Had family guests or coaching test..."
                  className="flex-1 rounded-xl border border-[#1E1B4B]/20 bg-white px-4 py-3 text-sm text-[#1E1B4B] placeholder:text-[#433E70]/60 min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={() => requestRevision(week.actions, week.weekTheme, missedReason)}
                  className="rounded-xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white text-sm font-semibold px-5 py-3 min-h-[44px] cursor-pointer whitespace-nowrap"
                >
                  Create revised plan
                </button>
              </div>
            </div>
          )}

          {loadingRevision && (
            <LoadingCard
              title="Preparing a revised plan for your approval"
              subtitle="Gemini is adjusting the missed task into smaller, doable steps for the rest of the week..."
            />
          )}

          {!loadingRevision && week.pendingRevision && (
            <section
              aria-labelledby="revised-plan-heading"
              className="rounded-3xl border-2 border-[#C93B2B]/40 bg-white p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDECE9] text-[#C93B2B]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#C93B2B]">
                    Revised Plan for Approval
                  </p>
                  <h2
                    id="revised-plan-heading"
                    className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#1E1B4B]"
                  >
                    {week.pendingRevision.proposedTheme}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#1E1B4B]">
                    {week.pendingRevision.encouragement}
                  </p>
                  <p className="mt-1 text-sm text-[#433E70]">
                    {week.pendingRevision.reason}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {week.pendingRevision.proposedActions.map((pa, idx) => (
                  <div
                    key={pa.id}
                    className="rounded-2xl border border-[#1E1B4B]/12 bg-[#FAF7F2] p-4 space-y-2"
                  >
                    <p className="text-xs font-semibold text-[#C93B2B] tabular-nums">
                      Revised 0{idx + 1} · {pa.estimatedMinutes} min
                    </p>
                    <p className="font-display text-base font-bold text-[#1E1B4B]">
                      {pa.title}
                    </p>
                    <p className="text-xs sm:text-sm text-[#433E70] leading-relaxed">
                      {pa.description}
                    </p>
                    <p className="text-xs font-medium text-[#1E1B4B]">
                      Status: {pa.status === 'completed' ? 'Already completed' : 'Ready to do'}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-[#1E1B4B]/10">
                <button
                  type="button"
                  onClick={handleApproveRevision}
                  className="rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm px-6 py-3.5 min-h-[48px] cursor-pointer whitespace-nowrap"
                >
                  Approve revised plan
                </button>
                <button
                  type="button"
                  onClick={handleRejectRevision}
                  className="rounded-2xl border border-[#1E1B4B]/20 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1E1B4B] font-semibold text-sm px-6 py-3.5 min-h-[48px] cursor-pointer whitespace-nowrap"
                >
                  Keep current plan
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
