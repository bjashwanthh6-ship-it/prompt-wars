import { ArrowRight, BookOpen, Compass, FlaskConical, Route } from 'lucide-react';
import type { PageId } from '../types.ts';

interface HomePageProps {
  onStartJourney: () => void;
  onSeeDemo: () => void;
  onNavigate: (page: PageId) => void;
  hasStarted: boolean;
}

export function HomePage({
  onStartJourney,
  onSeeDemo,
  onNavigate,
  hasStarted,
}: HomePageProps) {
  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-10">
          <p className="text-sm font-semibold text-[#C93B2B]">
            For Indian students after Class 10
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1E1B4B] leading-[1.12] [text-wrap:balance]">
            Try a career before you choose it
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#433E70] max-w-xl">
            Choosing between Science, Commerce, and Humanities right after Class 10 shouldn&apos;t feel like a blind guess. Talk through your interests, complete short 20-minute career tasks, and let your real enjoyment guide your stream and weekly plan.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <button
              type="button"
              onClick={onStartJourney}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-base px-6 py-3.5 min-h-[48px] transition-colors cursor-pointer whitespace-nowrap"
            >
              {hasStarted ? 'Continue my journey' : 'Start my journey'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onSeeDemo}
              className="inline-flex items-center justify-center rounded-2xl border-2 border-[#1E1B4B]/20 bg-[#FAF7F2] hover:border-[#1E1B4B] hover:bg-[#F4EFE6] text-[#1E1B4B] font-semibold text-base px-6 py-3.5 min-h-[48px] transition-colors cursor-pointer whitespace-nowrap"
            >
              See demo student
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-[#1E1B4B]/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#433E70]">
            <span>3 tailored career matches</span>
            <span aria-hidden="true">·</span>
            <span>20-min beginner tasks</span>
            <span aria-hidden="true">·</span>
            <span>Class 11–12 stream &amp; backup plan</span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#1E1B4B]/10 bg-[#F4EFE6] overflow-hidden flex flex-col">
          <div className="relative flex-1 min-h-[240px] sm:min-h-[300px]">
            <img
              src="/src/assets/images/hero_trypath_desk_1796292741002.jpg"
              alt="Warm sunlit study desk with an open sketchbook, laptop, and colourful tabbed notebook"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-5 sm:p-6 bg-white border-t border-[#1E1B4B]/10">
            <p className="text-sm font-semibold text-[#1E1B4B]">
              Test first. Decide second.
            </p>
            <p className="mt-1 text-sm text-[#433E70]">
              Your ratings change your matches—if a task feels draining, TryPath adapts your options before Class 11 begins.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="why-trypath-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2
              id="why-trypath-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]"
            >
              Built for the moment after Class 10
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#433E70]">
              A calm, step-by-step way to test real work instead of relying on guesswork.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="text-sm font-semibold text-[#C93B2B] hover:text-[#AD2F21] underline underline-offset-4 self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Read how it works
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article className="rounded-2xl border border-[#1E1B4B]/10 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDECE9] text-[#C93B2B]">
              <Compass className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#1E1B4B]">
              Discover 3 real matches
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#433E70]">
              Answer six plain questions about what you enjoyed in Class 10 and how you like solving problems to get three grounded career ideas.
            </p>
          </article>

          <article className="rounded-2xl border border-[#1E1B4B]/10 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5E1F5] text-[#1E1B4B]">
              <FlaskConical className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#1E1B4B]">
              Try before picking a stream
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#433E70]">
              Complete a 15–25 minute beginner task for each career and rate enjoyment and difficulty—your matches automatically shift based on what actually felt good.
            </p>
          </article>

          <article className="rounded-2xl border border-[#1E1B4B]/10 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#1E1B4B]">
              <Route className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#1E1B4B]">
              Stream plan with a Plan B
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#433E70]">
              Get clear Class 11–12 subject combinations, practical milestones, a safe backup path, and a weekly 3-action plan that adapts if you miss a task.
            </p>
          </article>
        </div>
      </section>

      <section
        aria-labelledby="demo-preview-heading"
        className="rounded-3xl border border-[#1E1B4B]/10 bg-[#F4EFE6] p-6 sm:p-8"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#1E1B4B]/10 bg-white">
            <img
              src="/src/assets/images/ananya_demo_portrait_1796292741003.jpg"
              alt="Illustration of Ananya, a fictional Class 10 demo student holding a notebook"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-xs font-semibold text-[#C93B2B]">
              Fictional Demo Student Walkthrough
            </p>
            <h2
              id="demo-preview-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B]"
            >
              Meet Ananya — finished Class 10, unsure between Humanities, Commerce, and Science
            </h2>
            <p className="text-sm leading-relaxed text-[#433E70]">
              Want to explore the full experience right away? Load Ananya&apos;s fictional profile to inspect her Discover matches, rate her beginner tasks to see matches update, review her Class 11–12 stream roadmap, and test how This Week adapts when a task is missed.
            </p>
          </div>
          <div className="shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={onSeeDemo}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1E1B4B] hover:bg-[#2F2A6B] text-white font-semibold text-sm px-5 py-3.5 min-h-[48px] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4" />
              See demo student
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
