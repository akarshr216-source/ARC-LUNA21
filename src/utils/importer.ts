import {
  DifficultyLevel,
  MarksValue,
  OswaalCategory,
  QuestionFormat,
  QuizQuestion,
} from '../types/science';
import { CHAPTERS } from './questionBank';

export interface ImportParseResult {
  questions: QuizQuestion[];
  errors: string[];
}

function normalizeChapterId(raw: unknown, fallbackChapterId: number): number {
  const num = Number(raw);
  if (Number.isInteger(num) && num >= 1 && num <= 13) return num;
  return fallbackChapterId;
}

function normalizeMarks(raw: unknown): MarksValue {
  const num = Number(raw);
  if (num === 2 || num === 3 || num === 4 || num === 5) return num;
  return 1;
}

function normalizeDifficulty(raw: unknown): DifficultyLevel {
  const s = String(raw ?? '').toLowerCase().trim();
  if (s === 'easy' || s === 'medium' || s === 'hard') return s;
  return 'medium';
}

function normalizeType(raw: unknown): QuestionFormat {
  const s = String(raw ?? '').toLowerCase().trim();
  const valid: QuestionFormat[] = [
    'mcq',
    'assertion-reason',
    'true-false',
    'application',
    'competency',
    'pyq',
    'important',
  ];
  return (valid.includes(s as QuestionFormat) ? s : 'mcq') as QuestionFormat;
}

function normalizeCategory(raw: unknown): OswaalCategory {
  const s = String(raw ?? '').trim();
  const valid: OswaalCategory[] = [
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
  return (valid.includes(s as OswaalCategory)
    ? s
    : 'Oswaal-Style MCQ') as OswaalCategory;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseImportedQuestionText(
  rawText: string,
  fileExt: string,
  options: {
    defaultChapterId: number;
    defaultCategory: OswaalCategory;
    sourceAttribution: string;
  }
): ImportParseResult {
  const errors: string[] = [];
  const questions: QuizQuestion[] = [];
  const trimmed = rawText.trim();

  if (!trimmed) {
    return { questions: [], errors: ['Uploaded file is empty.'] };
  }

  const stamp = Date.now();

  if (fileExt === 'json' || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.questions)
        ? parsed.questions
        : [parsed];

      list.forEach((row: Record<string, unknown>, idx: number) => {
        const qText = String(row.question ?? '').trim();
        const opts = Array.isArray(row.options)
          ? row.options.map((o) => String(o).trim()).filter(Boolean)
          : [];

        if (!qText || opts.length < 2) {
          errors.push(`Row ${idx + 1}: Missing question text or at least 2 options.`);
          return;
        }

        const chapterId = normalizeChapterId(row.chapterId, options.defaultChapterId);
        const chapter = CHAPTERS.find((c) => c.id === chapterId);
        const correctIdxRaw = Number(row.correctIndex ?? 0);
        const correctIndex =
          Number.isInteger(correctIdxRaw) && correctIdxRaw >= 0 && correctIdxRaw < opts.length
            ? correctIdxRaw
            : 0;

        questions.push({
          id: `usr-${stamp}-${idx + 1}`,
          chapterId,
          topic: String(row.topic ?? chapter?.topics[0] ?? 'General Practice'),
          type: normalizeType(row.type),
          difficulty: normalizeDifficulty(row.difficulty),
          question: qText,
          options: opts,
          correctIndex,
          explanation: String(
            row.explanation ?? 'Answer provided in user-imported study material.'
          ),
          yearTag: row.yearTag ? String(row.yearTag) : 'User Material',
          oswaalCategory: normalizeCategory(row.oswaalCategory ?? row.category ?? options.defaultCategory),
          marks: normalizeMarks(row.marks),
          sourceOrigin: 'User Imported',
          sourceAttribution: String(row.sourceAttribution ?? options.sourceAttribution),
          casePassage: row.casePassage ? String(row.casePassage) : undefined,
          markingSchemePoints: Array.isArray(row.markingSchemePoints)
            ? row.markingSchemePoints.map((p) => String(p))
            : undefined,
        });
      });
      return { questions, errors };
    } catch {
      return { questions: [], errors: ['Invalid JSON syntax. Please check commas and quotes.'] };
    }
  }

  if (fileExt === 'csv') {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return {
        questions: [],
        errors: ['CSV needs a header row and at least one question row.'],
      };
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const getCol = (name: string, fallbackIdx?: number): string => {
        const idx = headers.indexOf(name);
        if (idx >= 0) return cols[idx] ?? '';
        return fallbackIdx !== undefined ? cols[fallbackIdx] ?? '' : '';
      };

      const qText = getCol('question', 0);
      const optA = getCol('optiona', 1) || getCol('option1', 1);
      const optB = getCol('optionb', 2) || getCol('option2', 2);
      const optC = getCol('optionc', 3) || getCol('option3', 3);
      const optD = getCol('optiond', 4) || getCol('option4', 4);
      const opts = [optA, optB, optC, optD].filter(Boolean);

      if (!qText || opts.length < 2) {
        errors.push(`Line ${i + 1}: Needs question and at least 2 options.`);
        continue;
      }

      const rawCorrect = getCol('correctindex', 5) || getCol('answer', 5);
      let correctIndex = 0;
      const letterMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3 };
      if (rawCorrect.toLowerCase() in letterMap) {
        correctIndex = letterMap[rawCorrect.toLowerCase()];
      } else {
        const n = Number(rawCorrect);
        if (Number.isInteger(n) && n >= 0 && n < opts.length) correctIndex = n;
      }

      const chapterId = normalizeChapterId(getCol('chapterid'), options.defaultChapterId);
      const chapter = CHAPTERS.find((c) => c.id === chapterId);

      questions.push({
        id: `usr-${stamp}-${i}`,
        chapterId,
        topic: getCol('topic') || chapter?.topics[0] || 'General Practice',
        type: normalizeType(getCol('type')),
        difficulty: normalizeDifficulty(getCol('difficulty')),
        question: qText,
        options: opts,
        correctIndex,
        explanation:
          getCol('explanation', 6) ||
          'Answer verified from user-supplied question sheet.',
        yearTag: getCol('yeartag') || 'User Material',
        oswaalCategory: normalizeCategory(getCol('category') || options.defaultCategory),
        marks: normalizeMarks(getCol('marks')),
        sourceOrigin: 'User Imported',
        sourceAttribution: getCol('sourceattribution') || options.sourceAttribution,
      });
    }
    return { questions, errors };
  }

  // Structured TXT format: blocks separated by blank lines
  // Q: ... | A: ... | B: ... | C: ... | D: ... | ANS: A | EXP: ...
  const blocks = trimmed.split(/\r?\n\s*\r?\n/);
  blocks.forEach((block, idx) => {
    const lines = block.split(/\r?\n/).map((l) => l.trim());
    let qText = '';
    const opts: string[] = [];
    let ansLetter = 'a';
    let exp = '';

    for (const line of lines) {
      if (/^q[:.)]/i.test(line)) qText = line.replace(/^q[:.)]\s*/i, '');
      else if (/^[abcd][:.)]/i.test(line)) opts.push(line.replace(/^[abcd][:.)]\s*/i, ''));
      else if (/^(ans|answer)[:.)]/i.test(line))
        ansLetter = line.replace(/^(ans|answer)[:.)]\s*/i, '').trim().toLowerCase();
      else if (/^(exp|explanation)[:.)]/i.test(line))
        exp = line.replace(/^(exp|explanation)[:.)]\s*/i, '');
      else if (!qText) qText = line;
    }

    if (!qText || opts.length < 2) {
      errors.push(`Block ${idx + 1}: Could not detect question and options (use Q:, A:, B:, C:, D:, ANS:, EXP:).`);
      return;
    }

    const letterMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
    const correctIndex = letterMap[ansLetter[0]] ?? 0;
    const chapter = CHAPTERS.find((c) => c.id === options.defaultChapterId);

    questions.push({
      id: `usr-${stamp}-${idx + 1}`,
      chapterId: options.defaultChapterId,
      topic: chapter?.topics[0] ?? 'General Practice',
      type: 'mcq',
      difficulty: 'medium',
      question: qText,
      options: opts,
      correctIndex: Math.min(correctIndex, opts.length - 1),
      explanation: exp || 'Imported from user study notes.',
      yearTag: 'User Material',
      oswaalCategory: options.defaultCategory,
      marks: 1,
      sourceOrigin: 'User Imported',
      sourceAttribution: options.sourceAttribution,
    });
  });

  return { questions, errors };
}
