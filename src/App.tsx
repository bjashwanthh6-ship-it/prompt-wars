import { useEffect, useState } from 'react';
import type {
  CareerMatch,
  InterviewAnswers,
  MyPathPlan,
  PageId,
  TaskAttempt,
  ThisWeekPlan,
  TryPathState,
} from './types.ts';
import { ANANYA_DEMO_STATE } from './data/demoStudent.ts';
import { clearStoredState, createEmptyState, loadState, saveState } from './lib/storage.ts';
import { Navbar } from './components/Navbar.tsx';
import { JourneyProgressBar } from './components/JourneyProgressBar.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { HowItWorksPage } from './pages/HowItWorksPage.tsx';
import { DiscoverPage } from './pages/DiscoverPage.tsx';
import { TryPage } from './pages/TryPage.tsx';
import { MyPathPage } from './pages/MyPathPage.tsx';
import { ThisWeekPage } from './pages/ThisWeekPage.tsx';

const PAGE_STORAGE_KEY = 'trypath_active_page_v1';

function loadInitialPage(): PageId {
  try {
    const saved = window.localStorage.getItem(PAGE_STORAGE_KEY) as PageId | null;
    if (
      saved === 'home' ||
      saved === 'how-it-works' ||
      saved === 'discover' ||
      saved === 'try' ||
      saved === 'my-path' ||
      saved === 'this-week'
    ) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'home';
}

export default function App() {
  const [state, setState] = useState<TryPathState>(() => loadState());
  const [currentPage, setCurrentPage] = useState<PageId>(() => loadInitialPage());
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PAGE_STORAGE_KEY, currentPage);
    } catch {
      // ignore
    }
  }, [currentPage]);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartJourney = () => {
    handleNavigate('discover');
  };

  const handleLoadDemo = () => {
    setState(ANANYA_DEMO_STATE);
    setSelectedMatchId(ANANYA_DEMO_STATE.careerMatches[1]?.id ?? null);
    handleNavigate('discover');
  };

  const handleReset = () => {
    clearStoredState();
    setState(createEmptyState());
    setSelectedMatchId(null);
    handleNavigate('discover');
  };

  const handleUpdateInterview = (interview: InterviewAnswers) => {
    setState((prev) => ({
      ...prev,
      interview,
    }));
  };

  const handleSaveDiscoverResults = (
    intro: string,
    matches: CareerMatch[],
    interview: InterviewAnswers
  ) => {
    setState((prev) => ({
      ...prev,
      studentMode: prev.studentMode === 'demo' ? 'demo' : 'new',
      interview,
      discoverIntro: intro,
      careerMatches: matches,
      matchesShift: null,
      myPath: null,
      thisWeek: null,
    }));
    setSelectedMatchId(matches[0]?.id ?? null);
  };

  const handleSelectMatchForTry = (matchId: string) => {
    setSelectedMatchId(matchId);
    handleNavigate('try');
  };

  const handleSaveAttemptAndRematch = (
    attempt: TaskAttempt,
    updatedMatches: CareerMatch[],
    shiftSummary: string
  ) => {
    setState((prev) => {
      const previousTitles = prev.careerMatches.map((m) => m.title);
      return {
        ...prev,
        taskAttempts: {
          ...prev.taskAttempts,
          [attempt.matchId]: attempt,
        },
        careerMatches: updatedMatches,
        matchesShift: {
          previousTitles,
          shiftSummary,
          updatedAt: new Date().toISOString(),
        },
        myPath: null,
      };
    });
  };

  const handleSaveMyPath = (plan: MyPathPlan) => {
    setState((prev) => ({
      ...prev,
      myPath: plan,
    }));
  };

  const handleSaveThisWeek = (plan: ThisWeekPlan) => {
    setState((prev) => ({
      ...prev,
      thisWeek: plan,
    }));
  };

  const hasStarted = state.careerMatches.length > 0 || state.interview.completed;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1B4B] pb-20 md:pb-8">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        hasStarted={hasStarted}
      />

      {currentPage !== 'home' && (
        <JourneyProgressBar
          state={state}
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onLoadDemo={handleLoadDemo}
          onReset={handleReset}
        />
      )}

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {currentPage === 'home' && (
          <HomePage
            onStartJourney={handleStartJourney}
            onSeeDemo={handleLoadDemo}
            onNavigate={handleNavigate}
            hasStarted={hasStarted}
          />
        )}

        {currentPage === 'how-it-works' && (
          <HowItWorksPage
            onStartJourney={handleStartJourney}
            onSeeDemo={handleLoadDemo}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'discover' && (
          <DiscoverPage
            state={state}
            onUpdateInterview={handleUpdateInterview}
            onSaveDiscoverResults={handleSaveDiscoverResults}
            onSelectMatchForTry={handleSelectMatchForTry}
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {currentPage === 'try' && (
          <TryPage
            state={state}
            selectedMatchId={selectedMatchId}
            onSelectMatchId={setSelectedMatchId}
            onSaveAttemptAndRematch={handleSaveAttemptAndRematch}
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {currentPage === 'my-path' && (
          <MyPathPage
            state={state}
            onSaveMyPath={handleSaveMyPath}
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {currentPage === 'this-week' && (
          <ThisWeekPage
            state={state}
            onSaveThisWeek={handleSaveThisWeek}
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
          />
        )}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 border-t border-[#1E1B4B]/10 text-xs sm:text-sm text-[#433E70] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <p className="font-semibold text-[#1E1B4B]">
          TryPath · Career companion for Indian Class 10 students
        </p>
        <p>
          Ananya is a fictional demo student profile for previewing the TryPath workflow.
        </p>
      </footer>
    </div>
  );
}
