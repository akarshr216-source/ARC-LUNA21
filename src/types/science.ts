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
  boardPaperAttempts?: BoardPaperAttemptResult[];
  subjectMiniAttempts?: Record<SubjectId, SubjectMiniAttemptResult[]>;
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
  | 'board-papers'
  | 'board-exam'
  | 'board-results'
  | 'board-solutions'
  | 'subject-tests'
  | 'subject-exam'
  | 'subject-results'
  | 'subject-solutions'
  | 'daily-quiz'
  | 'revision'
  | 'analytics'
  | 'active-quiz'
  | 'quiz-results';

// === Section 9–11: CBSE Three-Level 80-Mark Board Question Papers ===

export type BoardPaperLevel = 'easy' | 'medium' | 'hard';
export type BoardPaperSectionId = 'A' | 'B' | 'C' | 'D';
export type BoardQuestionKind =
  | 'mcq'
  | 'assertion-reason'
  | 'vsa'
  | 'sa'
  | 'case-based'
  | 'la';

export type BoardDiagramId =
  | 'leaf-stomata'
  | 'human-heart'
  | 'reflex-arc'
  | 'nephron'
  | 'flower-ls'
  | 'chloralkali-cell'
  | 'electrolysis-water'
  | 'metal-steam-apparatus'
  | 'concave-mirror-ray'
  | 'convex-lens-ray'
  | 'prism-dispersion'
  | 'myopia-ray'
  | 'hypermetropia-ray'
  | 'resistor-network-easy'
  | 'resistor-network-med'
  | 'resistor-network-hard'
  | 'solenoid-field'
  | 'domestic-circuit';

export interface MarkingPoint {
  id: string;
  step: string;
  marks: number;
  acceptableAlternatives?: string;
  /** Each inner array is an OR-group of substrings/terms; all groups in a point should match for auto-credit */
  matchGroups?: string[][];
}

export interface BoardSolutionDetails {
  correctAnswer: string;
  detailedExplanation: string;
  ncertConcept: string;
  formulaAndCalculation?: string;
  chemicalEquations?: string[];
  diagramId?: BoardDiagramId;
  diagramCaption?: string;
  markingScheme: MarkingPoint[];
}

export interface CaseSubPartVariant {
  prompt: string;
  marks: number;
  solution: BoardSolutionDetails;
}

export interface CaseSubPart {
  label: 'a' | 'b' | 'c';
  prompt: string;
  marks: number;
  solution: BoardSolutionDetails;
  /** Optional internal OR choice inside 2-mark sub-part (c) */
  orAlternative?: CaseSubPartVariant;
}

export interface BoardSubjectiveVariant {
  prompt: string;
  diagramId?: BoardDiagramId;
  diagramCaption?: string;
  solution: BoardSolutionDetails;
}

export interface BoardPaperQuestion {
  id: string;
  questionNumber: number;
  section: BoardPaperSectionId;
  subject: SubjectId;
  chapterId: number;
  topic: string;
  kind: BoardQuestionKind;
  marks: 1 | 2 | 3 | 4 | 5;
  competencyTag: string;
  prompt: string;
  diagramId?: BoardDiagramId;
  diagramCaption?: string;
  /** Present for 1-mark MCQs & Assertion-Reason */
  options?: string[];
  correctIndex?: number;
  /** Present for 1M / 2M / 3M / 5M */
  solution?: BoardSolutionDetails;
  /** Optional internal choice ('OR') for 2M, 3M, 5M questions */
  orAlternative?: BoardSubjectiveVariant;
  /** Present for 4M Case-Based Questions */
  casePassage?: string;
  subParts?: CaseSubPart[];
}

export interface BoardPaperSectionMeta {
  id: BoardPaperSectionId;
  title: string;
  subjectLabel: string;
  questionRange: string;
  totalMarks: number;
}

export interface BoardPaper {
  id: string;
  level: BoardPaperLevel;
  title: string;
  subtitle: string;
  paperCode: string;
  subjectName: string;
  className: string;
  examType: string;
  maxMarks: 80;
  durationMinutes: 180;
  generalInstructions: string[];
  sections: BoardPaperSectionMeta[];
  questions: BoardPaperQuestion[];
}

export interface BoardQuestionResponse {
  /** Selected option index for 1-mark objective questions */
  selectedOptionIndex?: number | null;
  /** Which variant ('main' or 'or') is chosen when internal choice exists */
  chosenVariant?: 'main' | 'or';
  /** Free-text answer for 2M / 3M / 5M questions */
  subjectiveText?: string;
  /** Sub-part answers for 4M Case-Based questions */
  caseAnswers?: {
    a?: string;
    b?: string;
    c?: string;
    cVariant?: 'main' | 'or';
  };
}

export interface BoardExamDraft {
  paperId: string;
  level: BoardPaperLevel;
  startedAt: string;
  remainingSeconds: number;
  currentIndex: number;
  responses: Record<string, BoardQuestionResponse>;
  markedForReview: Record<string, boolean>;
  visitedIds: Record<string, boolean>;
}

export interface BoardQuestionEvaluation {
  questionId: string;
  questionNumber: number;
  section: BoardPaperSectionId;
  marksMax: number;
  marksAwarded: number;
  status: 'correct' | 'partial' | 'incorrect' | 'unattempted';
  chosenVariant: 'main' | 'or';
  cVariant?: 'main' | 'or';
  /** Map of markingPointId -> credited */
  creditedPointIds: Record<string, boolean>;
}

export interface BoardSectionPerformance {
  section: BoardPaperSectionId;
  title: string;
  maxMarks: number;
  marksAwarded: number;
  questionCount: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  percentage: number;
}

export interface BoardPaperAttemptResult {
  attemptId: string;
  paperId: string;
  level: BoardPaperLevel;
  paperTitle: string;
  completedAt: string;
  timeTakenSeconds: number;
  maxMarks: number;
  totalMarksAwarded: number;
  percentage: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  sectionBreakdown: BoardSectionPerformance[];
  evaluations: Record<string, BoardQuestionEvaluation>;
  responses: Record<string, BoardQuestionResponse>;
}

// === Subject-Wise Mini Question Papers (Biology, Physics, Chemistry × Easy/Medium/Hard) ===

export interface SubjectMiniPaper {
  id: string;
  subject: SubjectId;
  level: BoardPaperLevel;
  title: string;
  subtitle: string;
  paperCode: string;
  className: string;
  maxMarks: 30;
  durationMinutes: 30;
  questionCount: 15;
  patternNote: string;
  generalInstructions: string[];
  sections: BoardPaperSectionMeta[];
  questions: BoardPaperQuestion[];
}

export interface SubjectMiniExamDraft {
  paperId: string;
  subject: SubjectId;
  level: BoardPaperLevel;
  startedAt: string;
  remainingSeconds: number;
  currentIndex: number;
  responses: Record<string, BoardQuestionResponse>;
  markedForReview: Record<string, boolean>;
  visitedIds: Record<string, boolean>;
}

export interface SubjectMiniWeakTopic {
  chapterId: number;
  topic: string;
  marksAwarded: number;
  marksMax: number;
  accuracy: number;
}

export interface SubjectMiniAttemptResult {
  attemptId: string;
  paperId: string;
  subject: SubjectId;
  level: BoardPaperLevel;
  paperTitle: string;
  completedAt: string;
  timeTakenSeconds: number;
  maxMarks: 30;
  totalMarksAwarded: number;
  percentage: number;
  accuracyPercentage: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  weakTopics: SubjectMiniWeakTopic[];
  sectionBreakdown: BoardSectionPerformance[];
  evaluations: Record<string, BoardQuestionEvaluation>;
  responses: Record<string, BoardQuestionResponse>;
}

