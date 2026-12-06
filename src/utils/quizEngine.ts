import {
  ActiveQuizQuestion,
  EnrichedQuestion,
  QuizConfig,
} from '../types/science';
import {
  CHAPTERS,
  filterQuestions,
  getAllQuestions,
} from './questionBank';
import { getTodayIsoDate } from './storage';

function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStringToSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function prepareActiveQuestions(
  questions: EnrichedQuestion[],
  shuffleOptions: boolean,
  rng: () => number = Math.random
): ActiveQuizQuestion[] {
  return questions.map((q) => {
    // Keep True/False, Assertion-Reason, and positional phrasing in fixed order
    const hasPositionalOption = q.options.some((opt) =>
      /\b(all|none|both)\s+of\s+the\s+above\b|\ball\s+of\s+these\b|\bnone\s+of\s+these\b/i.test(opt)
    );
    if (
      !shuffleOptions ||
      q.type === 'true-false' ||
      q.type === 'assertion-reason' ||
      hasPositionalOption ||
      q.options.length <= 2
    ) {
      return {
        ...q,
        displayOptions: [...q.options],
        shuffledCorrectIndex: q.correctIndex,
      };
    }

    const indexed = q.options.map((opt, idx) => ({
      opt,
      isCorrect: idx === q.correctIndex,
    }));
    const mixed = shuffleArray(indexed, rng);
    const shuffledCorrectIndex = mixed.findIndex((m) => m.isCorrect);

    return {
      ...q,
      displayOptions: mixed.map((m) => m.opt),
      shuffledCorrectIndex: shuffledCorrectIndex >= 0 ? shuffledCorrectIndex : q.correctIndex,
    };
  });
}

export function generateQuizFromPool(
  pool: EnrichedQuestion[],
  config: QuizConfig,
  customRng?: () => number
): ActiveQuizQuestion[] {
  const rng = customRng ?? Math.random;
  const ordered = config.shuffleQuestions ? shuffleArray(pool, rng) : [...pool];
  const sliced =
    config.questionCount > 0 && config.questionCount < ordered.length
      ? ordered.slice(0, config.questionCount)
      : ordered;
  return prepareActiveQuestions(sliced, config.shuffleOptions, rng);
}

export function generateStratifiedFullMock(
  config: QuizConfig
): ActiveQuizQuestion[] {
  const all = getAllQuestions().filter((q) => {
    if (config.difficultyFilter && config.difficultyFilter !== 'all' && q.difficulty !== config.difficultyFilter) {
      return false;
    }
    if (config.typeFilter && config.typeFilter !== 'all' && q.type !== config.typeFilter) {
      return false;
    }
    return true;
  });

  const targetCount = config.questionCount;
  const perChapterQuota = Math.max(1, Math.floor(targetCount / CHAPTERS.length));
  const selected: EnrichedQuestion[] = [];
  const usedIds = new Set<string>();

  for (const ch of CHAPTERS) {
    const chPool = shuffleArray(all.filter((q) => q.chapterId === ch.id));
    for (const q of chPool.slice(0, perChapterQuota)) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  if (selected.length < targetCount) {
    const remaining = shuffleArray(all.filter((q) => !usedIds.has(q.id)));
    selected.push(...remaining.slice(0, targetCount - selected.length));
  }

  const finalQuestions = config.shuffleQuestions
    ? shuffleArray(selected).slice(0, targetCount)
    : selected.slice(0, targetCount);

  return prepareActiveQuestions(finalQuestions, config.shuffleOptions);
}

export function buildDailyQuizConfig(): {
  config: QuizConfig;
  questions: ActiveQuizQuestion[];
  dateKey: string;
} {
  const dateKey = getTodayIsoDate();
  const rng = mulberry32(hashStringToSeed(`ncert-c10-daily-${dateKey}`));
  const all = getAllQuestions();

  // Pick at least 1 question from each chapter + 2 bonus items = 15 curated questions
  const picked: EnrichedQuestion[] = [];
  const used = new Set<string>();
  for (const ch of CHAPTERS) {
    const chPool = shuffleArray(
      all.filter((q) => q.chapterId === ch.id),
      rng
    );
    if (chPool[0]) {
      picked.push(chPool[0]);
      used.add(chPool[0].id);
    }
  }
  const rest = shuffleArray(
    all.filter((q) => !used.has(q.id) && (q.isImportant || q.isPYQ || q.type === 'competency')),
    rng
  );
  picked.push(...rest.slice(0, Math.max(0, 15 - picked.length)));

  const config: QuizConfig = {
    title: `Daily Science Quiz (${dateKey})`,
    source: 'daily',
    mode: 'practice',
    questionCount: picked.length,
    timerEnabled: true,
    durationSeconds: 15 * 60,
    negativeMarking: false,
    negativeMarkValue: 0.25,
    marksPerCorrect: 1,
    shuffleQuestions: false,
    shuffleOptions: true,
  };

  return {
    config,
    questions: prepareActiveQuestions(picked, true, rng),
    dateKey,
  };
}

export function buildConfiguredQuiz(
  config: QuizConfig,
  bookmarkedIds: string[] = [],
  weakTopicKeys: Array<{ chapterId: number; topic: string }> = []
): ActiveQuizQuestion[] {
  if (config.source === 'full-mock') {
    return generateStratifiedFullMock(config);
  }

  if (config.source === 'daily') {
    return buildDailyQuizConfig().questions;
  }

  if (config.source === 'bookmarks') {
    const set = new Set(bookmarkedIds);
    const pool = getAllQuestions().filter((q) => set.has(q.id));
    return generateQuizFromPool(pool, config);
  }

  if (config.source === 'weak-topics') {
    const topicSet = new Set(weakTopicKeys.map((w) => `${w.chapterId}::${w.topic}`));
    const pool = getAllQuestions().filter((q) => topicSet.has(`${q.chapterId}::${q.topic}`));
    return generateQuizFromPool(pool.length > 0 ? pool : getAllQuestions(), config);
  }

  if (config.source === 'pyq') {
    const pool = filterQuestions({
      chapterId: config.chapterId ?? 'all',
      difficulty: config.difficultyFilter ?? 'all',
    }).filter((q) => q.isPYQ || q.type === 'pyq');
    return generateQuizFromPool(pool, config);
  }

  if (config.source === 'important') {
    const pool = filterQuestions({
      chapterId: config.chapterId ?? 'all',
      difficulty: config.difficultyFilter ?? 'all',
    }).filter((q) => q.isImportant || q.type === 'important' || (q.marks ?? 1) >= 2);
    return generateQuizFromPool(pool, config);
  }

  const pool = filterQuestions({
    chapterId: config.chapterId ?? 'all',
    topic: config.topicFilter ?? 'all',
    type: config.typeFilter ?? 'all',
    difficulty: config.difficultyFilter ?? 'all',
  });
  return generateQuizFromPool(pool, config);
}
