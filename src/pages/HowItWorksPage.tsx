import { useState } from 'react';
import { ArrowRight, MessageSquare, FlaskConical, Sparkles, Map, RefreshCw } from 'lucide-react';
import type { PageId } from '../types.ts';

interface HowItWorksPageProps {
  onStartJourney: () => void;
  onSeeDemo: () => void;
  onNavigate: (page: PageId) => void;
}

const STAGES = [
  {
    number: '01',
    name: 'Talk',
    subtitle: 'Short onboarding interview after Class 10',
    icon: MessageSquare,
    page: 'discover' as PageId,
    summary:
      'Instead of long psychometric tests, you answer six honest questions about the Class 10 subjects you liked, how you spend free time, and how you feel about numbers, writing, and people.',
    studentAction: 'Share your natural preferences in under 3 minutes.',
    aiSupport: 'Gemini maps your answers to 3 distinct career matches with plain-English reasons.',
  },
  {
    number: '02',
    name: 'Try',
    subtitle: 'Hands-on 20-minute beginner tasks',
    icon: FlaskConical,
    page: 'try' as PageId,
    summary:
      'Reading a job title rarely tells you what the work feels like. For each of your 3 career matches, TryPath gives you a bite-sized beginner mission you can do with paper, pen, or your browser.',
    studentAction: 'Complete a beginner task and submit your short response.',
    aiSupport: 'Tasks are sized for a Class 10 passout—zero paid tools or prior coding/design needed.',
  },
  {
    number: '03',
    name: 'Reflect',
    subtitle: 'Rate enjoyment and difficulty to update matches',
    icon: Sparkles,
    page: 'try' as PageId,
    summary:
      'After trying a task, you rate how much you actually enjoyed it (1–5) and how difficult it felt (1–5). If something felt draining or surprisingly fun, your career matches update right away.',
    studentAction: 'Rate enjoyment and difficulty honestly—low ratings are just as helpful as high ones.',
    aiSupport: 'Gemini re-evaluates your 3 matches and explains exactly why rankings or careers shifted.',
  },
  {
    number: '04',
    name: 'Plan',
    subtitle: 'Class 11–12 streams, milestones, and a Backup Path',
    icon: Map,
    page: 'my-path' as PageId,
    summary:
      'Once your top matches feel right, TryPath translates them into practical Indian Class 11–12 stream combinations (CBSE, ICSE, or State Board), steady skill milestones, and a Plan B.',
    studentAction: 'Compare primary and alternative stream subject combinations with your family.',
    aiSupport: 'Every roadmap includes a safe Backup Path so one stream choice never traps you.',
  },
  {
    number: '05',
    name: 'Adapt',
    subtitle: 'Weekly 3-action momentum with guilt-free recovery',
    icon: RefreshCw,
    page: 'this-week' as PageId,
    summary:
      'Big plans break when school or family life gets busy. Each week gives you just 3 small actions. If you miss one, TryPath proposes a lighter revised plan for your approval.',
    studentAction: 'Mark actions done or missed, and approve or adjust your revised plan.',
    aiSupport: 'Gemini scales down missed tasks into small doable steps instead of piling on guilt.',
  },
];

export function HowItWorksPage({
  onStartJourney,
  onSeeDemo,
  onNavigate,
}: HowItWorksPageProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeStage = STAGES[selectedIndex];

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-9">
        <p className="text-sm font-semibold text-[#C93B2B]">How TryPath works</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#1E1B4B] [text-wrap:balance]">
          Five simple steps from Class 10 clarity to weekly action
        </h1>
        <p className="mt-3 text-base text-[#433E70] max-w-2xl">
          Most students pick a Class 11 stream based on marks or hearsay. TryPath lets you test real work in small doses so your own experience leads the decision.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {STAGES.map((stage, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={stage.name}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold min-h-[44px] transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-[#F4EFE6] text-[#1E1B4B] hover:bg-[#E5E1F5]'
                }`}
              >
                {stage.number}. {stage.name}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-[#1E1B4B]/10 bg-[#FAF7F2] p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDECE9] text-[#C93B2B]">
              <activeStage.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-[#C93B2B]">
                Stage {activeStage.number} · {activeStage.subtitle}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#1E1B4B]">
                {activeStage.name}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#433E70]">
                {activeStage.summary}
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#1E1B4B]/10">
                <div>
                  <p className="text-xs font-semibold text-[#1E1B4B]">What you do</p>
                  <p className="mt-1 text-sm text-[#433E70]">{activeStage.studentAction}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1E1B4B]">How TryPath helps</p>
                  <p className="mt-1 text-sm text-[#433E70]">{activeStage.aiSupport}</p>
                </div>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onNavigate(activeStage.page)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C93B2B] hover:text-[#AD2F21] cursor-pointer"
                >
                  Open {activeStage.name} step
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={stage.name}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`text-left rounded-2xl border p-5 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#C93B2B] bg-white'
                  : 'border-[#1E1B4B]/10 bg-white hover:border-[#1E1B4B]/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#C93B2B] tabular-nums">
                  {stage.number}
                </span>
                <Icon className="h-4 w-4 text-[#433E70]" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-[#1E1B4B]">
                {stage.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#433E70]">
                {stage.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-[#F4EFE6] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#1E1B4B]">
            Ready to test your first 3 career matches?
          </h2>
          <p className="mt-1 text-sm text-[#433E70]">
            Start your own Class 10 interview or load Ananya (fictional demo student).
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onStartJourney}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer whitespace-nowrap"
          >
            Start my journey
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSeeDemo}
            className="inline-flex items-center justify-center rounded-2xl border border-[#1E1B4B]/20 bg-white hover:bg-[#FAF7F2] text-[#1E1B4B] font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer whitespace-nowrap"
          >
            See demo student
          </button>
        </div>
      </div>
    </div>
  );
}
