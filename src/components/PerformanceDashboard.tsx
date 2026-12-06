import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Clock,
  Flame,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { QuizResultSummary, UserProgressState } from '../types/science';
import { computeLifetimeAnalytics } from '../utils/analytics';
import { formatDuration } from '../utils/timer';
import { ConfirmModal } from './SubjectBadge';

interface PerformanceDashboardProps {
  progress: UserProgressState;
  onInspectAttempt: (attempt: QuizResultSummary) => void;
  onDrillWeakTopics: (
    topics: Array<{ chapterId: number; topic: string }>
  ) => void;
  onResetProgress: () => void;
  onStartMock: () => void;
}

export function PerformanceDashboard({
  progress,
  onInspectAttempt,
  onDrillWeakTopics,
  onResetProgress,
  onStartMock,
}: PerformanceDashboardProps) {
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const analytics = useMemo(
    () => computeLifetimeAnalytics(progress.completedAttempts),
    [progress.completedAttempts]
  );

  // Build SVG line chart coordinates for Recent Score Trend
  const trendChart = useMemo(() => {
    const pts = analytics.recentScoreTrend;
    if (pts.length === 0) return null;
    const width = 460;
    const height = 160;
    const padX = 28;
    const padY = 20;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;

    const coords = pts.map((p, idx) => {
      const x =
        pts.length === 1
          ? padX + plotW / 2
          : padX + (idx / (pts.length - 1)) * plotW;
      const y = padY + plotH - (Math.min(100, Math.max(0, p.percentage)) / 100) * plotH;
      return { ...p, x, y };
    });

    const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
    return { width, height, padX, padY, plotH, coords, polyline };
  }, [analytics.recentScoreTrend]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Student Analytics & Weak Topics Diagnosis
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-1">
            Performance Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onStartMock}
            className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Target className="h-4 w-4" />
            Take New Test
          </button>
          {progress.completedAttempts.length > 0 && (
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset Data
            </button>
          )}
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4">
          <div className="text-xs text-stone-500 dark:text-stone-400">Tests Completed</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
            {analytics.totalQuizzes}
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4">
          <div className="text-xs text-stone-500 dark:text-stone-400">Questions Solved</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
            {analytics.totalQuestionsSolved}
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4">
          <div className="text-xs text-stone-500 dark:text-stone-400">Overall Accuracy</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {analytics.overallAccuracy}%
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4">
          <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
            <Award className="h-3.5 w-3.5 text-amber-500" />
            Best Score
          </div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
            {analytics.bestScorePercentage}%
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            Streak & Time
          </div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
            {progress.dailyStreak.streakCount}d · {analytics.totalStudyMinutes}m
          </div>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 13-Chapter Mastery Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              13-Chapter Mastery Tracker
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              Accuracy across attempted questions
            </span>
          </div>

          <div className="space-y-2.5">
            {analytics.chapterMastery.map((ch) => (
              <div key={ch.chapterId} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-4 sm:col-span-5 font-medium text-stone-700 dark:text-stone-300 truncate">
                  Ch {ch.chapterId}: {ch.title}
                </span>
                <div className="col-span-6 sm:col-span-5 h-2.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      ch.attempted === 0
                        ? 'bg-stone-300 dark:bg-stone-700'
                        : ch.accuracy >= 75
                        ? 'bg-emerald-600'
                        : ch.accuracy >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                    }`}
                    style={{ width: `${ch.attempted === 0 ? 0 : ch.accuracy}%` }}
                  />
                </div>
                <span className="col-span-2 text-right font-mono tabular-nums text-stone-600 dark:text-stone-400">
                  {ch.attempted > 0 ? `${ch.accuracy}%` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Score Trend SVG Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              Recent Score Trend
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400">Last 10 tests</span>
          </div>

          {!trendChart ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center space-y-3">
              <p className="text-sm text-stone-500 dark:text-stone-400">
                Complete your first quiz or mock test to plot your score trajectory here.
              </p>
              <button
                type="button"
                onClick={onStartMock}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Start First Quiz
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <svg
                viewBox={`0 0 ${trendChart.width} ${trendChart.height}`}
                className="w-full h-44 overflow-visible"
              >
                {[0, 50, 100].map((tick) => {
                  const y =
                    trendChart.padY +
                    trendChart.plotH -
                    (tick / 100) * trendChart.plotH;
                  return (
                    <g key={tick}>
                      <line
                        x1={trendChart.padX}
                        x2={trendChart.width - trendChart.padX}
                        y1={y}
                        y2={y}
                        stroke="currentColor"
                        strokeDasharray="3 3"
                        className="text-stone-200 dark:text-stone-800"
                      />
                      <text
                        x={4}
                        y={y + 3}
                        className="fill-stone-400 text-[10px] font-mono"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}
                {trendChart.coords.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2.5"
                    points={trendChart.polyline}
                  />
                )}
                {trendChart.coords.map((pt) => (
                  <g key={pt.label}>
                    <circle cx={pt.x} cy={pt.y} r="4.5" fill="#059669" />
                    <text
                      x={pt.x}
                      y={trendChart.height - 2}
                      textAnchor="middle"
                      className="fill-stone-500 text-[10px] font-mono"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* Weak Topics Analysis */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Weak Topics Analysis (&lt; 75% Accuracy)
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Prioritized list of topics needing targeted revision based on your completed tests.
            </p>
          </div>
          {analytics.weakTopics.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onDrillWeakTopics(
                  analytics.weakTopics.slice(0, 5).map((w) => ({
                    chapterId: w.chapterId,
                    topic: w.topic,
                  }))
                )
              }
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Target className="h-3.5 w-3.5" />
              Practice All Weak Topics
            </button>
          )}
        </div>

        {analytics.weakTopics.length === 0 ? (
          <div className="text-sm text-stone-600 dark:text-stone-300 py-4">
            {analytics.totalQuizzes === 0
              ? 'Take a quiz to identify weak topics automatically.'
              : 'Great job! None of your attempted topics are currently below 75% accuracy.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400">
                  <th className="py-2 pr-4 font-semibold">Topic</th>
                  <th className="py-2 pr-4 font-semibold">Chapter</th>
                  <th className="py-2 pr-4 font-semibold">Solved</th>
                  <th className="py-2 pr-4 font-semibold">Accuracy</th>
                  <th className="py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {analytics.weakTopics.map((wt) => (
                  <tr key={`${wt.chapterId}-${wt.topic}`}>
                    <td className="py-3 pr-4 font-medium text-stone-900 dark:text-stone-100">
                      {wt.topic}
                    </td>
                    <td className="py-3 pr-4 text-stone-600 dark:text-stone-300">
                      Ch {wt.chapterId}: {wt.chapterTitle}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-stone-700 dark:text-stone-300">
                      {wt.correct}/{wt.attempts}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums font-bold text-rose-600 dark:text-rose-400">
                      {wt.accuracy}%
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onDrillWeakTopics([
                            { chapterId: wt.chapterId, topic: wt.topic },
                          ])
                        }
                        className="whitespace-nowrap rounded-lg border border-emerald-600/40 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                      >
                        Drill Topic
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attempt History */}
      {progress.completedAttempts.length > 0 && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 space-y-4">
          <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Clock className="h-4 w-4 text-stone-500" />
            Recent Test History
          </h2>
          <div className="space-y-2.5">
            {[...progress.completedAttempts].reverse().map((att) => (
              <div
                key={att.attemptId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-[#1c1a17] px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {att.config.title}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 font-mono">
                    {new Date(att.completedAt).toLocaleString()} · {att.correctCount}/
                    {att.totalQuestions} correct · {formatDuration(att.timeTakenSeconds)}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono tabular-nums text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {att.percentage}%
                  </span>
                  <button
                    type="button"
                    onClick={() => onInspectAttempt(att)}
                    className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-3 py-1.5 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    Inspect Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={resetModalOpen}
        title="Reset All Performance History?"
        message="This will clear your completed test scores, daily streak, mastered flashcards, and bookmarks in this browser. Your theme preference will be kept."
        confirmLabel="Reset Progress"
        destructive
        onConfirm={() => {
          setResetModalOpen(false);
          onResetProgress();
        }}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}
