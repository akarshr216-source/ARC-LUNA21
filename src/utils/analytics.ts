import { QuizResultSummary } from '../types/science';
import { CHAPTERS } from './questionBank';

export interface ChapterMasteryMetric {
  chapterId: number;
  title: string;
  shortTitle: string;
  subject: 'chemistry' | 'biology' | 'physics';
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface WeakTopicAggregate {
  chapterId: number;
  chapterTitle: string;
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

export interface LifetimeAnalytics {
  totalQuizzes: number;
  totalQuestionsSolved: number;
  totalCorrect: number;
  overallAccuracy: number;
  bestScorePercentage: number;
  totalStudyMinutes: number;
  chapterMastery: ChapterMasteryMetric[];
  weakTopics: WeakTopicAggregate[];
  recentScoreTrend: Array<{
    label: string;
    percentage: number;
    accuracy: number;
    title: string;
  }>;
}

export function computeLifetimeAnalytics(
  attempts: QuizResultSummary[]
): LifetimeAnalytics {
  const chStats = new Map<number, { attempted: number; correct: number }>();
  const topicStats = new Map<
    string,
    { chapterId: number; topic: string; attempts: number; correct: number }
  >();

  let totalQuestionsSolved = 0;
  let totalCorrect = 0;
  let bestScorePercentage = 0;
  let totalSeconds = 0;

  for (const att of attempts) {
    totalSeconds += att.timeTakenSeconds;
    if (att.percentage > bestScorePercentage) {
      bestScorePercentage = att.percentage;
    }

    for (const rec of att.records) {
      if (rec.selectedIndex !== null) {
        totalQuestionsSolved += 1;
        if (rec.isCorrect) totalCorrect += 1;

        const cs = chStats.get(rec.chapterId) ?? { attempted: 0, correct: 0 };
        cs.attempted += 1;
        if (rec.isCorrect) cs.correct += 1;
        chStats.set(rec.chapterId, cs);

        const tKey = `${rec.chapterId}::${rec.topic}`;
        const ts = topicStats.get(tKey) ?? {
          chapterId: rec.chapterId,
          topic: rec.topic,
          attempts: 0,
          correct: 0,
        };
        ts.attempts += 1;
        if (rec.isCorrect) ts.correct += 1;
        topicStats.set(tKey, ts);
      }
    }
  }

  const chapterMastery: ChapterMasteryMetric[] = CHAPTERS.map((ch) => {
    const stat = chStats.get(ch.id) ?? { attempted: 0, correct: 0 };
    const accuracy =
      stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : 0;
    return {
      chapterId: ch.id,
      title: ch.title,
      shortTitle: `Ch ${ch.id}`,
      subject: ch.subject,
      attempted: stat.attempted,
      correct: stat.correct,
      accuracy,
    };
  });

  const weakTopics: WeakTopicAggregate[] = Array.from(topicStats.values())
    .map((t) => {
      const ch = CHAPTERS.find((c) => c.id === t.chapterId);
      const accuracy = t.attempts > 0 ? Math.round((t.correct / t.attempts) * 100) : 0;
      return {
        chapterId: t.chapterId,
        chapterTitle: ch ? ch.title : `Chapter ${t.chapterId}`,
        topic: t.topic,
        attempts: t.attempts,
        correct: t.correct,
        accuracy,
      };
    })
    .filter((t) => t.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts);

  const recentScoreTrend = attempts.slice(-10).map((att, idx) => ({
    label: `#${Math.max(1, attempts.length - Math.min(10, attempts.length) + idx + 1)}`,
    percentage: att.percentage,
    accuracy: att.accuracyPercentage,
    title: att.config.title,
  }));

  return {
    totalQuizzes: attempts.length,
    totalQuestionsSolved,
    totalCorrect,
    overallAccuracy:
      totalQuestionsSolved > 0
        ? Math.round((totalCorrect / totalQuestionsSolved) * 100)
        : 0,
    bestScorePercentage,
    totalStudyMinutes: Math.round(totalSeconds / 60),
    chapterMastery,
    weakTopics,
    recentScoreTrend,
  };
}
