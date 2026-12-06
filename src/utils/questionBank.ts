import chaptersData from '../data/chapters.json';
import ch01 from '../data/questions/ch01.json';
import ch02 from '../data/questions/ch02.json';
import ch03 from '../data/questions/ch03.json';
import ch04 from '../data/questions/ch04.json';
import ch05 from '../data/questions/ch05.json';
import ch06 from '../data/questions/ch06.json';
import ch07 from '../data/questions/ch07.json';
import ch08 from '../data/questions/ch08.json';
import ch09 from '../data/questions/ch09.json';
import ch10 from '../data/questions/ch10.json';
import ch11 from '../data/questions/ch11.json';
import ch12 from '../data/questions/ch12.json';
import ch13 from '../data/questions/ch13.json';
import oswaalBoardData from '../data/questions/oswaalBoardBank.json';

import {
  ChapterMeta,
  DifficultyLevel,
  EnrichedQuestion,
  MarksValue,
  OswaalCategory,
  PracticeSourceOrigin,
  QuestionFormat,
  QuizQuestion,
} from '../types/science';
import { loadImportedQuestions } from './storage';

export const CHAPTERS: ChapterMeta[] = chaptersData as ChapterMeta[];

export const OSWAAL_CATEGORIES: OswaalCategory[] = [
  'NCERT Textbook',
  'Oswaal-Style MCQ',
  'Competency-Based',
  'Case-Based',
  'Assertion & Reason',
  'Source-Based',
  'Previous-Year CBSE',
  'Important 2-Mark',
  'Important 3-Mark',
  'Important 5-Mark',
  'HOTS',
  'Sample Paper',
];

const RAW_CHAPTER_ARRAYS: QuizQuestion[][] = [
  ch01 as QuizQuestion[],
  ch02 as QuizQuestion[],
  ch03 as QuizQuestion[],
  ch04 as QuizQuestion[],
  ch05 as QuizQuestion[],
  ch06 as QuizQuestion[],
  ch07 as QuizQuestion[],
  ch08 as QuizQuestion[],
  ch09 as QuizQuestion[],
  ch10 as QuizQuestion[],
  ch11 as QuizQuestion[],
  ch12 as QuizQuestion[],
  ch13 as QuizQuestion[],
];

interface RawBoardQuestion extends Omit<QuizQuestion, 'type'> {
  type?: QuestionFormat;
  category?: string;
}

const RAW_OSWAAL_BOARD: RawBoardQuestion[] = oswaalBoardData as unknown as RawBoardQuestion[];

function mapRawCategory(raw: string | undefined, q: RawBoardQuestion): OswaalCategory {
  if (
    raw === 'NCERT Textbook' ||
    raw === 'Oswaal-Style MCQ' ||
    raw === 'Competency-Based' ||
    raw === 'Case-Based' ||
    raw === 'Assertion & Reason' ||
    raw === 'Source-Based' ||
    raw === 'Previous-Year CBSE' ||
    raw === 'Important 2-Mark' ||
    raw === 'Important 3-Mark' ||
    raw === 'Important 5-Mark' ||
    raw === 'HOTS' ||
    raw === 'Sample Paper'
  ) {
    return raw;
  }
  if (q.type === 'assertion-reason') return 'Assertion & Reason';
  if (q.type === 'competency') return 'Competency-Based';
  if (q.isPYQ || q.type === 'pyq') return 'Previous-Year CBSE';
  if (q.question.includes('(NCERT')) return 'NCERT Textbook';
  if (q.difficulty === 'hard' && q.type === 'application') return 'HOTS';
  return 'Oswaal-Style MCQ';
}

function inferQuestionFormat(q: RawBoardQuestion, primary: OswaalCategory): QuestionFormat {
  if (q.type) return q.type;
  if (primary === 'Case-Based' || primary === 'Source-Based' || primary === 'Competency-Based') {
    return 'competency';
  }
  if (primary === 'HOTS') return 'application';
  if (primary === 'Sample Paper' || primary === 'Previous-Year CBSE') return 'pyq';
  if (primary === 'Assertion & Reason') return 'assertion-reason';
  if (
    primary === 'Important 2-Mark' ||
    primary === 'Important 3-Mark' ||
    primary === 'Important 5-Mark'
  ) {
    return 'important';
  }
  return 'mcq';
}

function inferCategories(
  q: RawBoardQuestion,
  format: QuestionFormat,
  primary: OswaalCategory
): OswaalCategory[] {
  const cats = new Set<OswaalCategory>([primary]);
  if (q.question.includes('(NCERT') || q.sourceOrigin === 'NCERT') cats.add('NCERT Textbook');
  if (format === 'assertion-reason') cats.add('Assertion & Reason');
  if (format === 'competency' || format === 'application') cats.add('Competency-Based');
  if (q.isPYQ || format === 'pyq') cats.add('Previous-Year CBSE');
  if (q.difficulty === 'hard') cats.add('HOTS');
  if (q.marks === 2) cats.add('Important 2-Mark');
  if (q.marks === 3) cats.add('Important 3-Mark');
  if (q.marks === 5) cats.add('Important 5-Mark');
  if (q.yearTag?.includes('SQP')) cats.add('Sample Paper');
  return Array.from(cats);
}

function enrichQuestion(q: RawBoardQuestion, fallbackOrigin: PracticeSourceOrigin): EnrichedQuestion {
  const primaryCat = mapRawCategory(q.oswaalCategory ?? q.category, q);
  const resolvedType = inferQuestionFormat(q, primaryCat);
  const allCategories = inferCategories(q, resolvedType, primaryCat);

  const isExplicitNcert =
    q.sourceOrigin === 'NCERT' ||
    q.question.includes('(NCERT') ||
    q.explanation.includes('NCERT');

  const sourceOrigin: PracticeSourceOrigin =
    q.sourceOrigin ?? (isExplicitNcert ? 'NCERT' : fallbackOrigin);

  const sourceAttribution =
    q.sourceAttribution ??
    (sourceOrigin === 'NCERT'
      ? 'NCERT Class 10 Science Syllabus'
      : sourceOrigin === 'User Imported'
      ? 'Authorized User-Supplied Material'
      : 'Original Oswaal-Style Practice (Independently Authored)');

  const marks: MarksValue = q.marks ?? 1;

  const normalizedYear = q.yearTag
    ? q.yearTag.trim()
    : q.isPYQ || resolvedType === 'pyq'
    ? 'CBSE Board Pattern'
    : '2026-27 CBSE';

  return {
    ...q,
    type: resolvedType,
    oswaalCategory: primaryCat,
    allCategories,
    marks,
    sourceOrigin,
    sourceAttribution,
    normalizedYear,
  };
}

let cachedAllQuestions: EnrichedQuestion[] | null = null;

export function invalidateQuestionBankCache(): void {
  cachedAllQuestions = null;
}

export function getAllQuestions(): EnrichedQuestion[] {
  if (cachedAllQuestions) return cachedAllQuestions;

  const baseChapterQuestions = RAW_CHAPTER_ARRAYS.flatMap((arr) =>
    arr.map((q) => enrichQuestion(q, 'Oswaal-Style Original'))
  );
  const boardQuestions = RAW_OSWAAL_BOARD.map((q) =>
    enrichQuestion(q, 'Oswaal-Style Original')
  );
  const userQuestions = loadImportedQuestions().map((q) =>
    enrichQuestion(
      { ...q, sourceOrigin: 'User Imported' },
      'User Imported'
    )
  );

  cachedAllQuestions = [
    ...baseChapterQuestions,
    ...boardQuestions,
    ...userQuestions,
  ];
  return cachedAllQuestions;
}

export function getChapterById(chapterId: number): ChapterMeta | undefined {
  return CHAPTERS.find((c) => c.id === chapterId);
}

export function getQuestionsByChapter(chapterId: number): EnrichedQuestion[] {
  return getAllQuestions().filter((q) => q.chapterId === chapterId);
}

export interface QuestionFilterParams {
  chapterId?: number | 'all';
  topic?: string | 'all';
  type?: QuestionFormat | 'all';
  oswaalCategory?: OswaalCategory | 'all';
  difficulty?: DifficultyLevel | 'all';
  marks?: MarksValue | 'all';
  year?: string | 'all';
  sourceOrigin?: PracticeSourceOrigin | 'all';
  searchQuery?: string;
}

export function filterQuestions(params: QuestionFilterParams): EnrichedQuestion[] {
  const all = getAllQuestions();
  const qLower = params.searchQuery?.trim().toLowerCase() ?? '';

  return all.filter((item) => {
    if (params.chapterId && params.chapterId !== 'all' && item.chapterId !== params.chapterId) {
      return false;
    }
    if (params.topic && params.topic !== 'all' && item.topic !== params.topic) {
      return false;
    }
    if (params.type && params.type !== 'all' && item.type !== params.type) {
      return false;
    }
    if (
      params.oswaalCategory &&
      params.oswaalCategory !== 'all' &&
      !item.allCategories.includes(params.oswaalCategory)
    ) {
      return false;
    }
    if (params.difficulty && params.difficulty !== 'all' && item.difficulty !== params.difficulty) {
      return false;
    }
    if (params.marks && params.marks !== 'all' && item.marks !== params.marks) {
      return false;
    }
    if (params.year && params.year !== 'all' && item.normalizedYear !== params.year) {
      return false;
    }
    if (
      params.sourceOrigin &&
      params.sourceOrigin !== 'all' &&
      item.sourceOrigin !== params.sourceOrigin
    ) {
      return false;
    }
    if (qLower) {
      const hay = `${item.question} ${item.topic} ${item.explanation} ${item.casePassage ?? ''} ${item.sourceAttribution}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });
}

export function getAvailableYearTags(): string[] {
  const set = new Set<string>();
  for (const q of getAllQuestions()) {
    set.add(q.normalizedYear);
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}
