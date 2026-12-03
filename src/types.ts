export type PageId = 'home' | 'how-it-works' | 'discover' | 'try' | 'my-path' | 'this-week';

export interface InterviewAnswers {
  favoriteSubjects: string[];
  weekendEnergy: string;
  problemStyle: string;
  workSetting: string;
  curiosityTopics: string[];
  comfortWithNumbers: string;
  extraNote: string;
  completed: boolean;
}

export interface TryTask {
  title: string;
  durationMinutes: number;
  scenario: string;
  instructions: string[];
  deliverablePrompt: string;
  reflectionPrompt: string;
}

export interface CareerMatch {
  id: string;
  title: string;
  tagline: string;
  fitLabel: string;
  whyItFits: string;
  whatChangedNote?: string;
  recommendedStream: string;
  tryTask: TryTask;
}

export interface TaskAttempt {
  matchId: string;
  careerTitle: string;
  submissionText: string;
  enjoymentRating: number;
  difficultyRating: number;
  reflectionNote: string;
  submittedAt: string;
}

export interface StreamOption {
  streamName: string;
  subjects: string[];
  whyItWorks: string;
  watchOutFor: string;
  keepsOpen: string[];
}

export interface RoadmapMilestone {
  phase: string;
  focusTitle: string;
  keyActions: string[];
  skillToBuild: string;
}

export interface BackupPath {
  title: string;
  streamChoice: string;
  whySafe: string;
  transitionTip: string;
}

export interface MyPathPlan {
  primaryStream: StreamOption;
  alternativeStreams: StreamOption[];
  roadmapMilestones: RoadmapMilestone[];
  backupPath: BackupPath;
}

export type WeeklyActionStatus = 'pending' | 'completed' | 'missed';

export interface WeeklyAction {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  linkedCareer: string;
  status: WeeklyActionStatus;
}

export interface RevisedPlanProposal {
  reason: string;
  encouragement: string;
  proposedTheme: string;
  proposedActions: WeeklyAction[];
}

export interface ThisWeekPlan {
  weekTheme: string;
  actions: WeeklyAction[];
  pendingRevision: RevisedPlanProposal | null;
}

export interface MatchesShiftSnapshot {
  previousTitles: string[];
  shiftSummary: string;
  updatedAt: string;
}

export interface TryPathState {
  studentMode: 'new' | 'demo';
  studentLabel: string;
  interview: InterviewAnswers;
  discoverIntro: string;
  careerMatches: CareerMatch[];
  matchesShift: MatchesShiftSnapshot | null;
  taskAttempts: Record<string, TaskAttempt>;
  myPath: MyPathPlan | null;
  thisWeek: ThisWeekPlan | null;
}
