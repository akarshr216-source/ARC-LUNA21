export type SubjectId = 'chemistry' | 'biology' | 'physics';

export type QuestionFormat =
  | 'mcq'
  | 'assertion-reason'
  | 'true-false'
  | 'application'
  | 'competency'
  | 'pyq'
  | 'important';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type OswaalCategory =
  | 'NCERT Textbook'
  | 'Oswaal-Style MCQ'
  | 'Competency-Based'
  | 'Case-Based'
  | 'Assertion & Reason'
  | 'Source-Based'
  | 'Previous-Year CBSE'
  | 'Important 2-Mark'
  | 'Important 3-Mark'
  | 'Important 5-Mark'
  | 'HOTS'
  | 'Sample Paper';

export type PracticeSourceOrigin =
  | 'NCERT'
  | 'Oswaal-Style Original'
  | 'User Imported';

export type MarksValue = 1 | 2 | 3 | 4 | 5;

export interface QuizQuestion {
  id: string;
  chapterId: number;
  topic: string;
  type: QuestionFormat;
  difficulty: DifficultyLevel;
  question: string;
  assertion?: string;
  reason?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  isPYQ?: boolean;
  yearTag?: string;
  isImportant?: boolean;
  // Section 11 Oswaal / CBSE Board & Import metadata
  oswaalCategory?: OswaalCategory;
  marks?: MarksValue;
  sourceOrigin?: PracticeSourceOrigin;
  sourceAttribution?: string;
  casePassage?: string;
  markingSchemePoints?: string[];
}

export interface EnrichedQuestion extends QuizQuestion {
  oswaalCategory: OswaalCategory;
  allCategories: OswaalCategory[];
  marks: MarksValue;
  sourceOrigin: PracticeSourceOrigin;
  sourceAttribution: string;
  normalizedYear: string;
}

export interface ChapterConcept {
  topic: string;
  summary: string;
  keyEquationsOrTerms: string[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  topic: string;
}

export interface ChapterMeta {
  id: number;
  slug: string;
  title: string;
  subject: SubjectId;
  ncertUnit: string;
  overview: string;
  topics: string[];
  concepts: ChapterConcept[];
  flashcards: FlashcardItem[];
}

export type QuizMode = 'practice' | 'exam';

export type QuizSource =
  | 'chapter'
  | 'full-mock'
  | 'daily'
  | 'important'
  | 'pyq'
  | 'weak-topics'
  | 'bookmarks'
  | 'oswaal'
  | 'custom';

export interface QuizConfig {
  title: string;
  source: QuizSource;
  mode: QuizMode;
  chapterId?: number;
  topicFilter?: string;
  typeFilter?: QuestionFormat | 'all';
  difficultyFilter?: DifficultyLevel | 'all';
  questionCount: number;
  timerEnabled: boolean;
  durationSeconds: number;
  negativeMarking: boolean;
  negativeMarkValue: number;
  marksPerCorrect: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface ActiveQuizQuestion extends EnrichedQuestion {
  shuffledCorrectIndex: number;
  displayOptions: string[];
}

export interface QuestionAttemptRecord {
  questionId: string;
  chapterId: number;
  topic: string;
  type: QuestionFormat;
  difficulty: DifficultyLevel;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  isMarkedForReview: boolean;
  timeSpentSeconds: number;
}

export interface ChapterPerformanceBreakdown {
  chapterId: number;
  chapterTitle: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracy: number;
}

export interface TopicPerformanceBreakdown {
  chapterId: number;
  topic: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracy: number;
}

export interface QuizResultSummary {
  attemptId: string;
  completedAt: string;
  config: QuizConfig;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  accuracyPercentage: number;
  timeTakenSeconds: number;
  chapterBreakdown: ChapterPerformanceBreakdown[];
  topicBreakdown: TopicPerformanceBreakdown[];
  weakTopics: TopicPerformanceBreakdown[];
  records: QuestionAttemptRecord[];
  questionsSnapshot: ActiveQuizQuestion[];
}

export interface ImportedPdfRecord {
  id: string;
  fileName: string;
  chapterId: number;
  topic: string;
  category: OswaalCategory;
  sourceAttribution: string;
  sizeBytes: number;
  addedAt: string;
  notes: string;
}

export interface UserProgressState {
  bookmarks: string[];
  completedAttempts: QuizResultSummary[];
  dailyStreak: {
    lastCompletedDate: string | null;
    streakCount: number;
    completedDates: string[];
  };
  masteredFlashcards: string[];
  theme: 'light' | 'dark';
}

export type AppRoute =
  | 'home'
  | 'chapters'
  | 'oswaal'
  | 'mock-tests'
  | 'daily-quiz'
  | 'revision'
  | 'analytics'
  | 'active-quiz'
  | 'quiz-results';
