import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Clock,
  RotateCcw,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  ActiveQuizQuestion,
  QuizConfig,
  QuizResultSummary,
} from '../types/science';
import { formatDuration } from '../utils/timer';

interface QuizResultsViewProps {
  result: QuizResultSummary;
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  onRetakeQuiz: (config: QuizConfig) => void;
  onPracticeIncorrect: (
    title: string,
    incorrectQuestions: ActiveQuizQuestion[]
  ) => void;
  onDrillWeakTopics: (
    topics: Array<{ chapterId: number; topic: string }>
  ) => void;
  onBackHome: () => void;
}

export function QuizResultsView({
  result,
  bookmarks,
  onToggleBookmark,
  onRetakeQuiz,
  onPracticeIncorrect,
  onDrillWeakTopics,
  onBackHome,
}: QuizResultsViewProps) {
  const [reviewFilter, setReviewFilter] = useState<
    'all' | 'correct' | 'incorrect' | 'unattempted' | 'marked'
  >('all');

  const incorrectQuestionItems = useMemo(() => {
    const incorrectIds = new Set(
      result.records
        .filter((r) => r.selectedIndex !== null && !r.isCorrect)
        .map((r) => r.questionId)
    );
    return (result.questionsSnapshot ?? []).filter((q) => incorrectIds.has(q.id));
  }, [result]);

  const filteredRecords = useMemo(() => {
    return result.records.filter((rec) => {
      if (reviewFilter === 'correct') return rec.isCorrect;
      if (reviewFilter === 'incorrect')
        return rec.selectedIndex !== null && !rec.isCorrect;
      if (reviewFilter === 'unattempted') return rec.selectedIndex === null;
      if (reviewFilter === 'marked') return rec.isMarkedForReview;
      return true;
    });
  }, [result.records, reviewFilter]);

  const snapshotMap = useMemo(() => {
    const map = new Map<string, ActiveQuizQuestion>();
    for (const q of result.questionsSnapshot ?? []) {
      map.set(q.id, q);
    }
    return map;
  }, [result.questionsSnapshot]);

  // SVG Donut Calculations
  const total = Math.max(1, result.totalQuestions);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const correctLen = (result.correctCount / total) * circumference;
  const incorrectLen = (result.incorrectCount / total) * circumference;
  const unattemptedLen = (result.unattemptedCount / total) * circumference;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Scorecard */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Performance Report · {new Date(result.completedAt).toLocaleString()}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-1">
              {result.config.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onRetakeQuiz(result.config)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </button>
            {incorrectQuestionItems.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onPracticeIncorrect(
                    `Retry Incorrect (${incorrectQuestionItems.length} Qs)`,
                    incorrectQuestionItems
                  )
                }
                className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-amber-600/40 bg-amber-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/20"
              >
                <Target className="h-4 w-4" />
                Practice Incorrect ({incorrectQuestionItems.length})
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* 5-KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Final Score</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
              {result.totalMarks}/{result.maxMarks}
            </div>
            <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
              {result.percentage}% overall
            </div>
          </div>

          <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Accuracy</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {result.accuracyPercentage}%
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">Of attempted</div>
          </div>

          <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Correct</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {result.correctCount}
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">+{result.config.marksPerCorrect}/Q</div>
          </div>

          <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Incorrect</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-rose-600 dark:text-rose-400">
              {result.incorrectCount}
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              {result.config.negativeMarking
                ? `-${result.config.negativeMarkValue}/Q penalty`
                : `${result.unattemptedCount} skipped`}
            </div>
          </div>

          <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-4 col-span-2 sm:col-span-1">
            <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Time Taken
            </div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
              {formatDuration(result.timeTakenSeconds)}
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">
              ~{Math.round(result.timeTakenSeconds / total)}s / Q
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Row: Donut Breakdown + Chapter Accuracy Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Donut Chart */}
        <div className="lg:col-span-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 flex flex-col items-center justify-center space-y-4">
          <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 self-start">
            Response Distribution
          </h2>
          <div className="relative h-40 w-40">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="16"
                className="text-stone-200 dark:text-stone-800"
              />
              {correctLen > 0 && (
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="16"
                  strokeDasharray={`${correctLen} ${circumference}`}
                  strokeDashoffset={0}
                />
              )}
              {incorrectLen > 0 && (
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="16"
                  strokeDasharray={`${incorrectLen} ${circumference}`}
                  strokeDashoffset={-correctLen}
                />
              )}
              {unattemptedLen > 0 && (
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#a8a29e"
                  strokeWidth="16"
                  strokeDasharray={`${unattemptedLen} ${circumference}`}
                  strokeDashoffset={-(correctLen + incorrectLen)}
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
                {result.percentage}%
              </span>
              <span className="text-[11px] text-stone-500 dark:text-stone-400">Score</span>
            </div>
          </div>

          <div className="w-full space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                Correct
              </span>
              <span className="font-mono tabular-nums font-semibold">{result.correctCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                Incorrect
              </span>
              <span className="font-mono tabular-nums font-semibold">{result.incorrectCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                <span className="h-2.5 w-2.5 rounded-full bg-stone-400" />
                Unattempted
              </span>
              <span className="font-mono tabular-nums font-semibold">
                {result.unattemptedCount}
              </span>
            </div>
          </div>
        </div>

        {/* Chapter-Wise Accuracy Bars */}
        <div className="lg:col-span-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              Chapter-Wise Breakdown
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {result.chapterBreakdown.length} chapters covered
            </span>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {result.chapterBreakdown.map((ch) => (
              <div key={ch.chapterId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-800 dark:text-stone-200 truncate pr-4">
                    {ch.chapterTitle}
                  </span>
                  <span className="font-mono tabular-nums text-stone-600 dark:text-stone-300 shrink-0">
                    {ch.correct}/{ch.total} ({ch.accuracy}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      ch.accuracy >= 75
                        ? 'bg-emerald-600'
                        : ch.accuracy >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                    }`}
                    style={{ width: `${ch.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weak Topics Alert */}
      {result.weakTopics.length > 0 && (
        <div className="rounded-2xl border border-amber-600/30 bg-amber-50/75 dark:bg-amber-950/25 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <AlertCircle className="h-4 w-4" />
              Weak Topics Detected (&lt; 65% Accuracy)
            </div>
            <p className="text-sm text-stone-700 dark:text-stone-200">
              Focus revision on:{' '}
              <strong>
                {result.weakTopics
                  .slice(0, 4)
                  .map((t) => `${t.topic} (${t.accuracy}%)`)
                  .join(' · ')}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onDrillWeakTopics(
                result.weakTopics.map((t) => ({
                  chapterId: t.chapterId,
                  topic: t.topic,
                }))
              )
            }
            className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-amber-700 shrink-0"
          >
            <Target className="h-4 w-4" />
            Drill Weak Topics Now
          </button>
        </div>
      )}

      {/* Detailed Question-by-Question Review */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Detailed Solutions & Explanations
          </h2>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${result.records.length})` },
                { id: 'correct', label: `Correct (${result.correctCount})` },
                { id: 'incorrect', label: `Incorrect (${result.incorrectCount})` },
                { id: 'unattempted', label: `Skipped (${result.unattemptedCount})` },
                { id: 'marked', label: 'Marked' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  reviewFilter === f.id
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {result.questionsSnapshot.length === 0 ? (
          <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 text-sm text-stone-600 dark:text-stone-300">
            Detailed question snapshots for older archived attempts were compacted to conserve browser storage.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRecords.map((rec, idx) => {
              const q = snapshotMap.get(rec.questionId);
              if (!q) return null;
              const isBookmarked = bookmarks.includes(q.id);
              const statusIcon = rec.isCorrect ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              ) : rec.selectedIndex === null ? (
                <AlertCircle className="h-4 w-4 text-stone-400" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              );

              return (
                <div
                  key={`${rec.questionId}-${idx}`}
                  className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                      {statusIcon}
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                        Ch {q.chapterId}
                      </span>
                      <span>· {q.topic}</span>
                      <span>·</span>
                      <span className="font-mono">{rec.timeSpentSeconds}s</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q.id)}
                      className={`p-1.5 rounded-lg ${
                        isBookmarked
                          ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                          : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                      }`}
                      aria-label="Bookmark question"
                    >
                      <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line">
                    {q.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.displayOptions.map((opt, optIdx) => {
                      const isCorrectOpt = optIdx === rec.correctIndex;
                      const isUserOpt = optIdx === rec.selectedIndex;
                      return (
                        <div
                          key={`${q.id}-rev-${optIdx}`}
                          className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                            isCorrectOpt
                              ? 'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold'
                              : isUserOpt
                              ? 'border-rose-600 bg-rose-500/10 text-rose-900 dark:text-rose-200'
                              : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400'
                          }`}
                        >
                          <span className="font-mono font-semibold mr-2">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          {opt}
                          {isCorrectOpt && (
                            <span className="ml-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              (Correct)
                            </span>
                          )}
                          {isUserOpt && !isCorrectOpt && (
                            <span className="ml-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                              (Your Choice)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-lg bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-3.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                      Explanation:{' '}
                    </span>
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
