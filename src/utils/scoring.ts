import {
  ActiveQuizQuestion,
  ChapterPerformanceBreakdown,
  QuestionAttemptRecord,
  QuizConfig,
  QuizResultSummary,
  TopicPerformanceBreakdown,
} from '../types/science';
import { getChapterById } from './questionBank';

export function calculateQuizResults(params: {
  config: QuizConfig;
  questions: ActiveQuizQuestion[];
  answers: Record<string, number | null>;
  markedForReview: Record<string, boolean>;
  questionTimings: Record<string, number>;
  totalTimeTakenSeconds: number;
}): QuizResultSummary {
  const { config, questions, answers, markedForReview, questionTimings, totalTimeTakenSeconds } =
    params;

  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const chapterMap = new Map<
    number,
    { total: number; correct: number; incorrect: number; unattempted: number }
  >();
  const topicMap = new Map<
    string,
    {
      chapterId: number;
      topic: string;
      total: number;
      correct: number;
      incorrect: number;
      unattempted: number;
    }
  >();

  const records: QuestionAttemptRecord[] = questions.map((q) => {
    const selectedIndex = answers[q.id] ?? null;
    const isAttempted = selectedIndex !== null;
    const isCorrect = isAttempted && selectedIndex === q.shuffledCorrectIndex;

    if (!isAttempted) {
      unattemptedCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    const chStat = chapterMap.get(q.chapterId) ?? {
      total: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
    };
    chStat.total += 1;
    if (!isAttempted) chStat.unattempted += 1;
    else if (isCorrect) chStat.correct += 1;
    else chStat.incorrect += 1;
    chapterMap.set(q.chapterId, chStat);

    const topicKey = `${q.chapterId}::${q.topic}`;
    const topStat = topicMap.get(topicKey) ?? {
      chapterId: q.chapterId,
      topic: q.topic,
      total: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
    };
    topStat.total += 1;
    if (!isAttempted) topStat.unattempted += 1;
    else if (isCorrect) topStat.correct += 1;
    else topStat.incorrect += 1;
    topicMap.set(topicKey, topStat);

    return {
      questionId: q.id,
      chapterId: q.chapterId,
      topic: q.topic,
      type: q.type,
      difficulty: q.difficulty,
      selectedIndex,
      correctIndex: q.shuffledCorrectIndex,
      isCorrect,
      isMarkedForReview: Boolean(markedForReview[q.id]),
      timeSpentSeconds: questionTimings[q.id] ?? 0,
    };
  });

  const marksPerCorrect = config.marksPerCorrect || 1;
  const penalty = config.negativeMarking ? config.negativeMarkValue : 0;
  const rawScore = correctCount * marksPerCorrect - incorrectCount * penalty;
  const totalMarks = Number(Math.max(0, rawScore).toFixed(2));
  const maxMarks = questions.length * marksPerCorrect;
  const percentage = maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 100) : 0;

  const attemptedCount = correctCount + incorrectCount;
  const accuracyPercentage =
    attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

  const chapterBreakdown: ChapterPerformanceBreakdown[] = Array.from(chapterMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([chapterId, stat]) => {
      const ch = getChapterById(chapterId);
      return {
        chapterId,
        chapterTitle: ch ? `Ch ${chapterId}: ${ch.title}` : `Chapter ${chapterId}`,
        total: stat.total,
        correct: stat.correct,
        incorrect: stat.incorrect,
        unattempted: stat.unattempted,
        accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
      };
    });

  const topicBreakdown: TopicPerformanceBreakdown[] = Array.from(topicMap.values())
    .map((stat) => ({
      chapterId: stat.chapterId,
      topic: stat.topic,
      total: stat.total,
      correct: stat.correct,
      incorrect: stat.incorrect,
      unattempted: stat.unattempted,
      accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const weakTopics = topicBreakdown.filter((t) => t.accuracy < 65);

  return {
    attemptId: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    completedAt: new Date().toISOString(),
    config,
    totalQuestions: questions.length,
    correctCount,
    incorrectCount,
    unattemptedCount,
    totalMarks,
    maxMarks,
    percentage,
    accuracyPercentage,
    timeTakenSeconds: totalTimeTakenSeconds,
    chapterBreakdown,
    topicBreakdown,
    weakTopics,
    records,
    questionsSnapshot: questions,
  };
}
