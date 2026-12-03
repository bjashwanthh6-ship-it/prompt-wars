import { Check } from 'lucide-react';
import type { PageId, TryPathState } from '../types.ts';

interface JourneyProgressBarProps {
  state: TryPathState;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onLoadDemo: () => void;
  onReset: () => void;
}

interface StepInfo {
  stepNumber: number;
  label: string;
  page: PageId;
  isComplete: boolean;
}

export function JourneyProgressBar({
  state,
  currentPage,
  onNavigate,
  onLoadDemo,
  onReset,
}: JourneyProgressBarProps) {
  const hasMatches = state.careerMatches.length > 0;
  const attemptsCount = Object.keys(state.taskAttempts).length;
  const hasRatedTask = Object.values(state.taskAttempts).some(
    (a) => a.enjoymentRating > 0 && a.difficultyRating > 0
  );
  const hasReflect = Boolean(state.matchesShift) || attemptsCount >= 2;
  const hasPath = Boolean(state.myPath);
  const hasWeekCompleted = Boolean(
    state.thisWeek && state.thisWeek.actions.some((a) => a.status === 'completed')
  );

  const steps: StepInfo[] = [
    { stepNumber: 1, label: 'Discover', page: 'discover', isComplete: hasMatches },
    { stepNumber: 2, label: 'Try', page: 'try', isComplete: hasRatedTask },
    { stepNumber: 3, label: 'Reflect', page: 'discover', isComplete: hasReflect },
    { stepNumber: 4, label: 'My Path', page: 'my-path', isComplete: hasPath },
    { stepNumber: 5, label: 'This Week', page: 'this-week', isComplete: hasWeekCompleted },
  ];

  const completedCount = steps.filter((s) => s.isComplete).length;
  const activeStepNumber = (() => {
    if (currentPage === 'discover') return state.matchesShift ? 3 : 1;
    if (currentPage === 'try') return 2;
    if (currentPage === 'my-path') return 4;
    if (currentPage === 'this-week') return 5;
    if (!hasMatches) return 1;
    if (!hasRatedTask) return 2;
    if (!hasPath) return 4;
    return 5;
  })();

  const progressPercent = Math.max(
    12,
    Math.round(((Math.max(completedCount, activeStepNumber - 0.5)) / steps.length) * 100)
  );

  return (
    <section
      aria-label="Student journey progress"
      className="mx-auto max-w-6xl px-4 pt-4 sm:px-6"
    >
      <div className="rounded-2xl border border-[#1E1B4B]/10 bg-white px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#433E70]">
            <span className="font-semibold text-[#1E1B4B]">
              {state.studentMode === 'demo'
                ? 'Ananya (Fictional Demo Student)'
                : 'Class 10 Career Journey'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Step {activeStepNumber} of {steps.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {state.studentMode !== 'demo' && (
              <button
                type="button"
                onClick={onLoadDemo}
                className="text-xs font-semibold text-[#C93B2B] hover:text-[#AD2F21] underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Load demo student
              </button>
            )}
            {(hasMatches || state.studentMode === 'demo') && (
              <button
                type="button"
                onClick={onReset}
                className="text-xs font-medium text-[#433E70] hover:text-[#1E1B4B] underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Start fresh
              </button>
            )}
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Journey progress ${progressPercent}%`}
          className="h-2 w-full overflow-hidden rounded-full bg-[#F4EFE6]"
        >
          <div
            className="h-full rounded-full bg-[#C93B2B] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-3">
          {steps.map((step) => {
            const isCurrent = step.stepNumber === activeStepNumber;
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => onNavigate(step.page)}
                className={`flex items-center justify-center sm:justify-start gap-1.5 rounded-xl px-1.5 py-2 text-left transition-colors min-h-[40px] cursor-pointer ${
                  isCurrent
                    ? 'bg-[#FDECE9] text-[#1E1B4B]'
                    : step.isComplete
                    ? 'bg-[#F4EFE6]/70 text-[#1E1B4B] hover:bg-[#F4EFE6]'
                    : 'text-[#433E70] hover:bg-[#F4EFE6]/50'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                    step.isComplete
                      ? 'bg-[#1E1B4B] text-white'
                      : isCurrent
                      ? 'bg-[#C93B2B] text-white'
                      : 'border border-[#1E1B4B]/25 text-[#433E70]'
                  }`}
                >
                  {step.isComplete ? <Check className="h-3 w-3" /> : step.stepNumber}
                </span>
                <span className="hidden sm:inline text-xs font-semibold truncate">
                  {step.label}
                </span>
                <span className="sm:hidden text-[11px] font-semibold truncate">
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
