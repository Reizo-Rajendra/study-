export type DifficultyLevel = 'dasar' | 'menengah' | 'hots';

export type OptionCount = 4 | 5;

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type GameInterval = 2 | 3 | 0;

export type CountMode = 'auto_1x' | 'auto_2x' | 'manual';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface QuestionOption {
  key: OptionKey;
  text: string;
}

export interface QuizQuestion {
  id: string;
  topicTag: string;
  question: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanation: string;
  memoryTip: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
}

export interface FlashStatement {
  id: string;
  topicTag: string;
  statement: string;
  isTrue: boolean;
  correction: string;
}

export interface MatchPair {
  id: string;
  term: string;
  definition: string;
}

export interface CatchRound {
  id: string;
  prompt: string;
  correctChip: string;
  distractors: string[];
}

export interface QuizBundle {
  title: string;
  source: 'gemini' | 'demo';
  modelUsed?: string;
  note?: string;
  unitId?: string;
  blueprintItems: string[];
  flashcards: FlashcardItem[];
  questions: QuizQuestion[];
  trueFalseBank: FlashStatement[];
  matchPairs: MatchPair[];
  catchRounds: CatchRound[];
}

export interface AnswerRecord {
  questionId: string;
  topicTag: string;
  selectedKey: OptionKey;
  correctKey: OptionKey;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface TopicBreakdown {
  topic: string;
  correct: number;
  total: number;
}

export interface SessionResult {
  id: string;
  title: string;
  completedAt: string;
  source: 'gemini' | 'demo';
  difficulty: DifficultyLevel;
  totalQuestions: number;
  correctAnswers: number;
  quizPoints: number;
  gamePoints: number;
  totalPoints: number;
  xpEarned: number;
  bestStreak: number;
  topicStats: TopicBreakdown[];
  blueprintText: string;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  activeDates: string[];
  todayXp: number;
  todayXpDate: string | null;
  dailyGoalXp: number;
  totalXp: number;
  completedUnitIds: string[];
}

export interface TrackUnit {
  id: string;
  title: string;
  summary: string;
  difficulty: DifficultyLevel;
  optionCount: OptionCount;
  blueprint: string;
  flashcards: FlashcardItem[];
}

export interface LearningTrack {
  id: string;
  subject: string;
  description: string;
  accentKind: 'green' | 'blue' | 'amber';
  units: TrackUnit[];
}

export interface GenerateQuizRequest {
  blueprint: string;
  questionCount?: number;
  countMode?: CountMode;
  difficulty: DifficultyLevel;
  optionCount: OptionCount;
  apiKey?: string;
  model?: string;
  forceDemo?: boolean;
  customTitle?: string;
  unitId?: string;
}
