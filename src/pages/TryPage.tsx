import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { CareerMatch, PageId, TaskAttempt, TryPathState } from '../types.ts';
import { fetchRematchedCareers } from '../lib/api.ts';
import { ErrorBanner, LoadingCard } from '../components/StatusFeedback.tsx';

interface TryPageProps {
  state: TryPathState;
  selectedMatchId: string | null;
  onSelectMatchId: (id: string) => void;
  onSaveAttemptAndRematch: (
    attempt: TaskAttempt,
    updatedMatches: CareerMatch[],
    shiftSummary: string
  ) => void;
  onNavigate: (page: PageId) => void;
  onLoadDemo: () => void;
}

const ENJOYMENT_LABELS: Record<number, string> = {
  1: 'Disliked',
  2: 'Meh',
  3: 'Okay',
  4: 'Liked',
  5: 'Loved',
};

const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Very easy',
  2: 'Easy',
  3: 'Balanced',
  4: 'Hard',
  5: 'Very hard',
};

export function TryPage({
  state,
  selectedMatchId,
  onSelectMatchId,
  onSaveAttemptAndRematch,
  onNavigate,
  onLoadDemo,
}: TryPageProps) {
  const matches = state.careerMatches;
  const activeMatch =
    matches.find((m) => m.id === selectedMatchId) || matches[0] || null;

  const existingAttempt = activeMatch ? state.taskAttempts[activeMatch.id] : undefined;

  const [submissionText, setSubmissionText] = useState(existingAttempt?.submissionText ?? '');
  const [enjoymentRating, setEnjoymentRating] = useState<number>(existingAttempt?.enjoymentRating ?? 0);
  const [difficultyRating, setDifficultyRating] = useState<number>(existingAttempt?.difficultyRating ?? 0);
  const [reflectionNote, setReflectionNote] = useState(existingAttempt?.reflectionNote ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justUpdatedBanner, setJustUpdatedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!activeMatch) return;
    const saved = state.taskAttempts[activeMatch.id];
    setSubmissionText(saved?.submissionText ?? '');
    setEnjoymentRating(saved?.enjoymentRating ?? 0);
    setDifficultyRating(saved?.difficultyRating ?? 0);
    setReflectionNote(saved?.reflectionNote ?? '');
    setError(null);
  }, [activeMatch?.id, state.taskAttempts]);

  if (matches.length === 0 || !activeMatch) {
    return (
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-10 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          Get your 3 career matches first
        </h1>
        <p className="text-sm sm:text-base text-[#433E70] max-w-lg mx-auto">
          Complete the quick Class 10 onboarding interview on Discover, or load Ananya (fictional demo student) to try beginner tasks right away.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer"
          >
            Go to Discover interview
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

  const handleSubmitAndRematch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!submissionText.trim()) {
      setError('Please write a short response for the task deliverable before submitting.');
      return;
    }
    if (enjoymentRating < 1 || difficultyRating < 1) {
      setError('Please select both an Enjoyment rating (1–5) and a Difficulty rating (1–5).');
      return;
    }

    const newAttempt: TaskAttempt = {
      matchId: activeMatch.id,
      careerTitle: activeMatch.title,
      submissionText: submissionText.trim(),
      enjoymentRating,
      difficultyRating,
      reflectionNote: reflectionNote.trim(),
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextAttempts: Record<string, TaskAttempt> = {
      ...state.taskAttempts,
      [activeMatch.id]: newAttempt,
    };

    setError(null);
    setLoading(true);
    setJustUpdatedBanner(null);

    try {
      const rematched = await fetchRematchedCareers(
        state.interview,
        matches,
        nextAttempts
      );
      onSaveAttemptAndRematch(newAttempt, rematched.matches, rematched.shiftSummary);
      setJustUpdatedBanner(rematched.shiftSummary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update career matches.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillSample = () => {
    setSubmissionText(
      `Here is my quick take for "${activeMatch.tryTask.title}": I focused on making the main point crystal clear for a Class 10 student, kept the structure simple, and tested how a friend would react in the first 10 seconds.`
    );
    if (!reflectionNote) {
      setReflectionNote('Testing this hands-on gave me a much clearer feel for the daily work.');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-[#C93B2B]">
          Step 2 &amp; 3 · Try &amp; Reflect
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          Try a beginner task for each match
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#433E70]">
          Submit your short attempt and rate enjoyment &amp; difficulty. Your ratings immediately reshape your 3 career matches.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {matches.map((match, idx) => {
            const isSelected = match.id === activeMatch.id;
            const attempt = state.taskAttempts[match.id];
            return (
              <button
                key={match.id}
                type="button"
                onClick={() => onSelectMatchId(match.id)}
                className={`text-left rounded-2xl border p-4 min-h-[48px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#C93B2B] bg-[#FDECE9]'
                    : 'border-[#1E1B4B]/12 bg-[#FAF7F2] hover:border-[#1E1B4B]/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-[#C93B2B]">
                    0{idx + 1} · {match.fitLabel}
                  </span>
                  {attempt && (
                    <span className="inline-flex items-center gap-1 text-[#1E1B4B]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1E1B4B]" />
                      {attempt.enjoymentRating}/5
                    </span>
                  )}
                </div>
                <p className="mt-1 font-display text-base font-bold text-[#1E1B4B] truncate">
                  {match.title}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => handleSubmitAndRematch()}
          onDismiss={() => setError(null)}
        />
      )}

      {loading && (
        <LoadingCard
          title="Updating your career matches from your ratings"
          subtitle="Gemini is comparing your enjoyment and difficulty scores against all 3 career directions..."
        />
      )}

      {justUpdatedBanner && !loading && (
        <div className="rounded-3xl border border-[#1E1B4B]/15 bg-[#E5E1F5]/55 p-5 sm:p-6 space-y-3">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 shrink-0 text-[#1E1B4B] mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
                Your career matches just updated
              </h2>
              <p className="mt-1 text-sm text-[#1E1B4B] leading-relaxed">
                {justUpdatedBanner}
              </p>
              <p className="mt-2 text-xs font-semibold text-[#433E70]">
                Updated top 3: {state.careerMatches.map((m) => m.title).join(' · ')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E1B4B] hover:bg-[#2F2A6B] text-white text-xs font-semibold px-4 py-2.5 min-h-[44px] cursor-pointer"
            >
              View updated matches in Discover
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('my-path')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white text-xs font-semibold px-4 py-2.5 min-h-[44px] cursor-pointer"
            >
              Build My Path
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {!loading && (
        <form
          onSubmit={handleSubmitAndRematch}
          className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#1E1B4B]/10">
            <div>
              <p className="text-xs font-semibold text-[#C93B2B]">
                {activeMatch.title} · Beginner Mission
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#1E1B4B]">
                {activeMatch.tryTask.title}
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#433E70] tabular-nums">
              <Clock className="h-4 w-4" />
              <span>{activeMatch.tryTask.durationMinutes} min</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] border border-[#1E1B4B]/10 p-4 sm:p-5 space-y-3">
            <p className="text-sm font-semibold text-[#1E1B4B]">Scenario</p>
            <p className="text-sm text-[#433E70] leading-relaxed">
              {activeMatch.tryTask.scenario}
            </p>
            <p className="text-sm font-semibold text-[#1E1B4B] pt-1">Steps</p>
            <ol className="space-y-2 list-decimal list-inside text-sm text-[#433E70]">
              {activeMatch.tryTask.instructions.map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="task-submission"
                className="block text-sm font-semibold text-[#1E1B4B]"
              >
                Your submission — {activeMatch.tryTask.deliverablePrompt}
              </label>
              <button
                type="button"
                onClick={handleFillSample}
                className="text-xs font-semibold text-[#C93B2B] hover:text-[#AD2F21] underline underline-offset-4 cursor-pointer"
              >
                Insert sample response
              </button>
            </div>
            <textarea
              id="task-submission"
              rows={4}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Write your ideas, notes, or solution here..."
              className="w-full rounded-2xl border border-[#1E1B4B]/20 bg-[#FAF7F2] p-4 text-sm sm:text-base text-[#1E1B4B] placeholder:text-[#433E70]/60 focus:border-[#C93B2B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#1E1B4B]">
                How much did you enjoy doing this? (1–5)
              </p>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((val) => {
                  const active = enjoymentRating === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setEnjoymentRating(val)}
                      className={`flex flex-col items-center justify-center rounded-xl border py-2.5 px-1 min-h-[54px] transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C93B2B] bg-[#C93B2B] text-white'
                          : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                      }`}
                    >
                      <span className="text-sm font-bold tabular-nums">{val}</span>
                      <span className="text-[10px] leading-tight mt-0.5">
                        {ENJOYMENT_LABELS[val]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#1E1B4B]">
                How difficult did this feel? (1–5)
              </p>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((val) => {
                  const active = difficultyRating === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDifficultyRating(val)}
                      className={`flex flex-col items-center justify-center rounded-xl border py-2.5 px-1 min-h-[54px] transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white'
                          : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                      }`}
                    >
                      <span className="text-sm font-bold tabular-nums">{val}</span>
                      <span className="text-[10px] leading-tight mt-0.5">
                        {DIFFICULTY_LABELS[val]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="reflection-note"
              className="block text-sm font-semibold text-[#1E1B4B]"
            >
              Quick reflection (optional) — {activeMatch.tryTask.reflectionPrompt}
            </label>
            <input
              id="reflection-note"
              type="text"
              value={reflectionNote}
              onChange={(e) => setReflectionNote(e.target.value)}
              placeholder="e.g. I liked organizing ideas, though the math part felt tricky..."
              className="w-full rounded-xl border border-[#1E1B4B]/20 bg-[#FAF7F2] px-4 py-3 text-sm text-[#1E1B4B] placeholder:text-[#433E70]/60 focus:border-[#C93B2B] focus:bg-white focus:outline-none min-h-[44px]"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-[#1E1B4B]/10">
            <p className="text-xs sm:text-sm text-[#433E70]">
              Submitting saves your work and asks Gemini to re-rank or swap matches based on your ratings.
            </p>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm sm:text-base px-6 py-3.5 min-h-[48px] cursor-pointer whitespace-nowrap shrink-0"
            >
              Submit task &amp; update matches
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
