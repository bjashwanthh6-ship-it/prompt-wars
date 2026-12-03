import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react';
import type { MyPathPlan, PageId, TryPathState } from '../types.ts';
import { fetchMyPath } from '../lib/api.ts';
import { ErrorBanner, LoadingCard } from '../components/StatusFeedback.tsx';

interface MyPathPageProps {
  state: TryPathState;
  onSaveMyPath: (plan: MyPathPlan) => void;
  onNavigate: (page: PageId) => void;
  onLoadDemo: () => void;
}

export function MyPathPage({
  state,
  onSaveMyPath,
  onNavigate,
  onLoadDemo,
}: MyPathPageProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePath = async () => {
    if (state.careerMatches.length === 0) return;
    setError(null);
    setLoading(true);
    try {
      const plan = await fetchMyPath(
        state.interview,
        state.careerMatches,
        state.taskAttempts
      );
      onSaveMyPath(plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not build your stream path.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.careerMatches.length > 0 && !state.myPath && !loading && !error) {
      void generatePath();
    }
  }, [state.careerMatches.length, state.myPath]);

  if (state.careerMatches.length === 0) {
    return (
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-10 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          Discover your career matches first
        </h1>
        <p className="text-sm sm:text-base text-[#433E70] max-w-lg mx-auto">
          Once you complete the Discover interview (or load the fictional demo student Ananya), TryPath builds your Class 11–12 stream options, roadmap milestones, and backup path.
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

  const plan = state.myPath;

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#C93B2B]">Step 4 · My Path</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            Stream options, roadmap &amp; backup path
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#433E70]">
            Based on your current matches: {state.careerMatches.map((m) => m.title).join(' · ')}
          </p>
        </div>

        <button
          type="button"
          onClick={generatePath}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1E1B4B]/20 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1E1B4B] text-sm font-semibold px-4 py-2.5 min-h-[44px] cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh path
        </button>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={generatePath}
          onDismiss={() => setError(null)}
        />
      )}

      {loading && (
        <LoadingCard
          title="Building your Class 11–12 stream roadmap"
          subtitle="Gemini is organizing stream subject combinations, milestones, and a backup plan..."
        />
      )}

      {!loading && plan && (
        <div className="space-y-8">
          <section aria-labelledby="stream-options-heading" className="space-y-4">
            <h2
              id="stream-options-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B]"
            >
              Class 11–12 stream options
            </h2>

            <article className="rounded-3xl border border-[#C93B2B]/35 bg-white p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#C93B2B]">
                <span>Primary Stream Recommendation</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#433E70]">Keeps {plan.primaryStream.keepsOpen.length} pathways open</span>
              </div>

              <h3 className="font-display text-2xl font-bold text-[#1E1B4B]">
                {plan.primaryStream.streamName}
              </h3>

              <div className="text-sm text-[#1E1B4B]">
                <span className="font-semibold">Suggested subjects: </span>
                <span className="text-[#433E70]">
                  {plan.primaryStream.subjects.join(' · ')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#1E1B4B]/10">
                <div>
                  <p className="text-xs font-semibold text-[#1E1B4B]">Why it works</p>
                  <p className="mt-1 text-sm text-[#433E70] leading-relaxed">
                    {plan.primaryStream.whyItWorks}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1E1B4B]">What to keep in mind</p>
                  <p className="mt-1 text-sm text-[#433E70] leading-relaxed">
                    {plan.primaryStream.watchOutFor}
                  </p>
                </div>
              </div>

              <div className="pt-2 text-xs sm:text-sm text-[#433E70]">
                <span className="font-semibold text-[#1E1B4B]">Doors this keeps open: </span>
                {plan.primaryStream.keepsOpen.join(' · ')}
              </div>
            </article>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {plan.alternativeStreams.map((alt) => (
                <article
                  key={alt.streamName}
                  className="rounded-2xl border border-[#1E1B4B]/12 bg-white p-6 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#433E70]">Alternative Stream Option</p>
                  <h3 className="font-display text-lg font-bold text-[#1E1B4B]">
                    {alt.streamName}
                  </h3>
                  <p className="text-xs text-[#433E70]">
                    <span className="font-semibold text-[#1E1B4B]">Subjects: </span>
                    {alt.subjects.join(' · ')}
                  </p>
                  <p className="text-sm text-[#433E70] leading-relaxed">{alt.whyItWorks}</p>
                  <p className="text-xs text-[#433E70] pt-2 border-t border-[#1E1B4B]/10">
                    <span className="font-semibold text-[#1E1B4B]">Watch out for: </span>
                    {alt.watchOutFor}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="roadmap-heading" className="space-y-4">
            <h2
              id="roadmap-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B]"
            >
              Roadmap milestones
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {plan.roadmapMilestones.map((m, i) => (
                <article
                  key={m.phase}
                  className="rounded-2xl border border-[#1E1B4B]/12 bg-white p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#C93B2B] tabular-nums">
                      0{i + 1} · {m.phase}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#1E1B4B]">
                      {m.focusTitle}
                    </h3>
                    <ul className="space-y-2 text-sm text-[#433E70] list-disc list-inside">
                      {m.keyActions.map((act, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {act}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-[#1E1B4B]/10 text-xs text-[#433E70]">
                    <span className="font-semibold text-[#1E1B4B]">Skill focus: </span>
                    {m.skillToBuild}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="backup-path-heading"
            className="rounded-3xl border border-[#1E1B4B]/12 bg-[#F4EFE6] p-6 sm:p-8 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1B4B]">
              <ShieldCheck className="h-4 w-4 text-[#C93B2B]" />
              <span>Safety Net · Backup Path</span>
            </div>
            <h2
              id="backup-path-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B]"
            >
              {plan.backupPath.title}
            </h2>
            <p className="text-sm font-semibold text-[#433E70]">
              Backup stream choice: {plan.backupPath.streamChoice}
            </p>
            <p className="text-sm sm:text-base text-[#433E70] leading-relaxed">
              {plan.backupPath.whySafe}
            </p>
            <p className="text-sm text-[#1E1B4B] pt-2 border-t border-[#1E1B4B]/10">
              <span className="font-semibold">How to keep this option ready: </span>
              {plan.backupPath.transitionTip}
            </p>
          </section>

          <div className="rounded-2xl border border-[#1E1B4B]/10 bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold text-[#1E1B4B]">
                Turn your path into 3 small actions this week
              </p>
              <p className="mt-0.5 text-sm text-[#433E70]">
                Try one mini step at a time—and adjust without guilt if school gets busy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('this-week')}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer whitespace-nowrap"
            >
              Go to This Week
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
