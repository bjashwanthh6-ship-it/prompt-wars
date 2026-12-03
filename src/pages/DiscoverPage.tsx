import { useState } from 'react';
import { ArrowRight, Check, Edit3, Sparkles } from 'lucide-react';
import type { CareerMatch, InterviewAnswers, PageId, TryPathState } from '../types.ts';
import { fetchDiscoverMatches } from '../lib/api.ts';
import { ErrorBanner, LoadingCard } from '../components/StatusFeedback.tsx';

interface DiscoverPageProps {
  state: TryPathState;
  onUpdateInterview: (interview: InterviewAnswers) => void;
  onSaveDiscoverResults: (intro: string, matches: CareerMatch[], interview: InterviewAnswers) => void;
  onSelectMatchForTry: (matchId: string) => void;
  onNavigate: (page: PageId) => void;
  onLoadDemo: () => void;
}

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Science (Physics / Chem / Bio)',
  'English & Writing',
  'Social Science',
  'Computer Applications',
  'Art & Design',
  'Commerce / Business Basics',
];

const WEEKEND_OPTIONS = [
  'Building, fixing, or tinkering with how things work',
  'Sketching ideas, organizing things, or explaining concepts to friends',
  'Solving puzzles, coding, or analyzing patterns and scores',
  'Helping people, debating topics, or organizing school events',
];

const PROBLEM_STYLE_OPTIONS = [
  'Breaking a big problem into logical step-by-step rules',
  'Spotting why people find something confusing and making it simpler',
  'Experimenting hands-on until something works',
  'Researching stories, evidence, and different viewpoints',
];

const WORK_SETTING_OPTIONS = [
  'Quiet deep focus on technical or analytical tasks',
  'A mix of quiet focus time and small group discussions',
  'Active teamwork, fieldwork, or talking with people often',
];

const CURIOSITY_OPTIONS = [
  'How apps & products work',
  'Human behaviour & choices',
  'Money, markets & startups',
  'Health, biology & environment',
  'Storytelling & media',
  'Engineering & machines',
];

const MATH_COMFORT_OPTIONS = [
  'Love algebra, equations, and quantitative puzzles',
  'Okay with everyday data and percentages, not keen on heavy calculus',
  'Prefer words, visuals, or people over heavy numbers',
];

export function DiscoverPage({
  state,
  onUpdateInterview,
  onSaveDiscoverResults,
  onSelectMatchForTry,
  onNavigate,
  onLoadDemo,
}: DiscoverPageProps) {
  const [form, setForm] = useState<InterviewAnswers>(state.interview);
  const [isEditing, setIsEditing] = useState<boolean>(state.careerMatches.length === 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMulti = (field: 'favoriteSubjects' | 'curiosityTopics', value: string) => {
    setForm((prev) => {
      const current = prev[field];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      const updated = { ...prev, [field]: next };
      onUpdateInterview(updated);
      return updated;
    });
  };

  const setSingle = (
    field: 'weekendEnergy' | 'problemStyle' | 'workSetting' | 'comfortWithNumbers' | 'extraNote',
    value: string
  ) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      onUpdateInterview(updated);
      return updated;
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (form.favoriteSubjects.length === 0 || !form.weekendEnergy || !form.problemStyle) {
      setError('Please pick at least one Class 10 subject, your weekend energy, and your problem-solving style.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const completedInterview: InterviewAnswers = { ...form, completed: true };
      const result = await fetchDiscoverMatches(completedInterview);
      onSaveDiscoverResults(result.introMessage, result.matches, completedInterview);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch career matches.');
    } finally {
      setLoading(false);
    }
  };

  const hasMatches = state.careerMatches.length > 0;

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#C93B2B]">
            Step 1 · Discover
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            {hasMatches && !isEditing
              ? 'Your 3 career matches'
              : 'Class 10 onboarding interview'}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#433E70]">
            {hasMatches && !isEditing
              ? state.discoverIntro || 'Three real career directions matched to your answers.'
              : 'Answer six quick questions so TryPath can suggest 3 careers worth testing before Class 11.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {state.studentMode !== 'demo' && (
            <button
              type="button"
              onClick={() => {
                onLoadDemo();
                setIsEditing(false);
              }}
              className="rounded-xl border border-[#1E1B4B]/20 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1E1B4B] text-sm font-semibold px-4 py-2.5 min-h-[44px] cursor-pointer whitespace-nowrap"
            >
              Load demo student
            </button>
          )}
          {hasMatches && (
            <button
              type="button"
              onClick={() => {
                setForm(state.interview);
                setIsEditing((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E1B4B]/20 bg-white hover:bg-[#F4EFE6] text-[#1E1B4B] text-sm font-semibold px-4 py-2.5 min-h-[44px] cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="h-4 w-4" />
              {isEditing ? 'View my matches' : 'Edit interview'}
            </button>
          )}
        </div>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={isEditing ? () => handleSubmit() : undefined}
          onDismiss={() => setError(null)}
        />
      )}

      {loading && (
        <LoadingCard
          title="Analyzing your Class 10 profile"
          subtitle="Gemini is matching your interests to 3 realistic careers and beginner tasks..."
        />
      )}

      {!loading && isEditing && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8 space-y-8"
        >
          <div className="space-y-3">
            <label className="block font-display text-lg font-bold text-[#1E1B4B]">
              1. Which Class 10 subjects did you enjoy most?
            </label>
            <p className="text-xs sm:text-sm text-[#433E70]">Select all that apply.</p>
            <div className="flex flex-wrap gap-2.5">
              {SUBJECT_OPTIONS.map((subj) => {
                const selected = form.favoriteSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleMulti('favoriteSubjects', subj)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium min-h-[44px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white'
                        : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                    }`}
                  >
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                    <span>{subj}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1E1B4B]/10">
            <label className="block font-display text-lg font-bold text-[#1E1B4B]">
              2. On a free Sunday afternoon, what gives you energy?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WEEKEND_OPTIONS.map((opt) => {
                const selected = form.weekendEnergy === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSingle('weekendEnergy', opt)}
                    className={`text-left rounded-xl p-4 text-sm font-medium min-h-[48px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C93B2B] bg-[#FDECE9] text-[#1E1B4B]'
                        : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1E1B4B]/10">
            <label className="block font-display text-lg font-bold text-[#1E1B4B]">
              3. When something goes wrong in a project, how do you naturally tackle it?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PROBLEM_STYLE_OPTIONS.map((opt) => {
                const selected = form.problemStyle === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSingle('problemStyle', opt)}
                    className={`text-left rounded-xl p-4 text-sm font-medium min-h-[48px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C93B2B] bg-[#FDECE9] text-[#1E1B4B]'
                        : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1E1B4B]/10">
            <label className="block font-display text-lg font-bold text-[#1E1B4B]">
              4. What kind of work setting suits you best?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {WORK_SETTING_OPTIONS.map((opt) => {
                const selected = form.workSetting === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSingle('workSetting', opt)}
                    className={`text-left rounded-xl p-4 text-sm font-medium min-h-[48px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C93B2B] bg-[#FDECE9] text-[#1E1B4B]'
                        : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1E1B4B]/10">
            <label className="block font-display text-lg font-bold text-[#1E1B4B]">
              5. Which topics make you curious?
            </label>
            <p className="text-xs sm:text-sm text-[#433E70]">Select all that apply.</p>
            <div className="flex flex-wrap gap-2.5">
              {CURIOSITY_OPTIONS.map((topic) => {
                const selected = form.curiosityTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleMulti('curiosityTopics', topic)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium min-h-[44px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#1E1B4B] bg-[#1E1B4B] text-white'
                        : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                    }`}
                  >
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                    <span>{topic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#1E1B4B]/10">
            <label className="block font-display text-lg font-bold text-[#1E1B4B]">
              6. How comfortable are you with numbers and math?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MATH_COMFORT_OPTIONS.map((opt) => {
                const selected = form.comfortWithNumbers === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSingle('comfortWithNumbers', opt)}
                    className={`text-left rounded-xl p-4 text-sm font-medium min-h-[48px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C93B2B] bg-[#FDECE9] text-[#1E1B4B]'
                        : 'border-[#1E1B4B]/15 bg-[#FAF7F2] text-[#1E1B4B] hover:border-[#1E1B4B]/40'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-[#1E1B4B]/10">
            <label
              htmlFor="extra-note"
              className="block font-display text-lg font-bold text-[#1E1B4B]"
            >
              7. Anything else on your mind after Class 10? (optional)
            </label>
            <textarea
              id="extra-note"
              rows={3}
              value={form.extraNote}
              onChange={(e) => setSingle('extraNote', e.target.value)}
              placeholder="For example: My parents are unsure about Humanities, or I liked Biology labs but hated memorizing formulas..."
              className="w-full rounded-2xl border border-[#1E1B4B]/20 bg-[#FAF7F2] p-4 text-sm sm:text-base text-[#1E1B4B] placeholder:text-[#433E70]/60 focus:border-[#C93B2B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#433E70]">
              Your answers stay saved in your browser and generate 3 beginner tasks you can try right away.
            </p>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-base px-6 py-3.5 min-h-[48px] cursor-pointer whitespace-nowrap shrink-0"
            >
              Find my 3 career matches
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {!loading && !isEditing && hasMatches && (
        <div className="space-y-6">
          {state.matchesShift && (
            <div className="rounded-2xl border border-[#C93B2B]/30 bg-[#FDECE9] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 shrink-0 text-[#C93B2B] mt-0.5" />
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-[#1E1B4B]">
                    Matches updated from your Try ratings
                  </p>
                  <p className="text-sm text-[#1E1B4B]">
                    {state.matchesShift.shiftSummary}
                  </p>
                  <p className="text-xs text-[#433E70]">
                    Previous list: {state.matchesShift.previousTitles.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {state.careerMatches.map((match, idx) => {
              const attempt = state.taskAttempts[match.id];
              return (
                <article
                  key={match.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#1E1B4B]/12 bg-white p-6"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#C93B2B]">
                      <span className="tabular-nums">0{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{match.fitLabel}</span>
                      {attempt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#1E1B4B]">
                            Rated {attempt.enjoymentRating}/5
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="mt-2 font-display text-xl font-bold text-[#1E1B4B]">
                      {match.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#433E70] leading-relaxed">
                      {match.tagline}
                    </p>

                    <div className="mt-4 pt-4 border-t border-[#1E1B4B]/10 space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-[#1E1B4B]">Why this fits you</p>
                        <p className="mt-1 text-sm text-[#433E70] leading-relaxed">
                          {match.whyItFits}
                        </p>
                      </div>

                      {match.whatChangedNote && (
                        <div>
                          <p className="text-xs font-semibold text-[#C93B2B]">
                            Updated after task rating
                          </p>
                          <p className="mt-1 text-sm text-[#433E70] leading-relaxed">
                            {match.whatChangedNote}
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold text-[#1E1B4B]">
                          Typical Class 11–12 stream
                        </p>
                        <p className="mt-1 text-sm text-[#433E70]">
                          {match.recommendedStream}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#1E1B4B]/10">
                    <button
                      type="button"
                      onClick={() => onSelectMatchForTry(match.id)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E1B4B] hover:bg-[#2F2A6B] text-white text-sm font-semibold px-4 py-3 min-h-[44px] transition-colors cursor-pointer"
                    >
                      {attempt ? 'Review or re-rate task' : 'Try beginner task'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#1E1B4B]/10 bg-[#F4EFE6] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold text-[#1E1B4B]">
                Next: Try a 20-minute task and rate how it felt
              </p>
              <p className="mt-0.5 text-sm text-[#433E70]">
                Submitting enjoyment and difficulty ratings automatically refines these 3 matches.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('try')}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white font-semibold text-sm px-5 py-3 min-h-[44px] cursor-pointer whitespace-nowrap"
            >
              Go to Try tasks
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
