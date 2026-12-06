import React, { useEffect, useMemo, useState } from 'react';
import { Play, SlidersHorizontal, X } from 'lucide-react';
import {
  DifficultyLevel,
  QuestionFormat,
  QuizConfig,
  QuizMode,
  QuizSource,
} from '../types/science';
import { CHAPTERS, filterQuestions } from '../utils/questionBank';

interface QuizSetupModalProps {
  open: boolean;
  initialSource?: QuizSource;
  initialChapterId?: number;
  initialTopicFilter?: string;
  initialTypeFilter?: QuestionFormat | 'all';
  initialDifficultyFilter?: DifficultyLevel | 'all';
  onClose: () => void;
  onStartQuiz: (config: QuizConfig) => void;
}

const QUESTION_COUNTS = [10, 20, 30, 50, 100];

export function QuizSetupModal({
  open,
  initialSource = 'chapter',
  initialChapterId,
  initialTopicFilter = 'all',
  initialTypeFilter = 'all',
  initialDifficultyFilter = 'all',
  onClose,
  onStartQuiz,
}: QuizSetupModalProps) {
  const [source, setSource] = useState<QuizSource>(initialSource);
  const [chapterId, setChapterId] = useState<number | 'all'>(
    initialChapterId ?? (initialSource === 'full-mock' ? 'all' : 1)
  );
  const [topicFilter, setTopicFilter] = useState<string>(initialTopicFilter);
  const [typeFilter, setTypeFilter] = useState<QuestionFormat | 'all'>(initialTypeFilter);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>(
    initialDifficultyFilter
  );
  const [questionCount, setQuestionCount] = useState<number>(20);
  const [mode, setMode] = useState<QuizMode>('practice');
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [minutesPerTest, setMinutesPerTest] = useState<number>(20);
  const [negativeMarking, setNegativeMarking] = useState<boolean>(false);
  const [negativeMarkValue, setNegativeMarkValue] = useState<number>(0.25);
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(true);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(true);

  useEffect(() => {
    if (!open) return;
    setSource(initialSource);
    setChapterId(initialChapterId ?? (initialSource === 'full-mock' ? 'all' : 1));
    setTopicFilter(initialTopicFilter);
    setTypeFilter(initialTypeFilter);
    setDifficultyFilter(initialDifficultyFilter);
    if (initialSource === 'full-mock') {
      setQuestionCount(50);
      setMinutesPerTest(60);
      setMode('exam');
    } else {
      setQuestionCount(20);
      setMinutesPerTest(20);
    }
  }, [
    open,
    initialSource,
    initialChapterId,
    initialTopicFilter,
    initialTypeFilter,
    initialDifficultyFilter,
  ]);

  const activeChapter = useMemo(
    () => (chapterId === 'all' ? undefined : CHAPTERS.find((c) => c.id === chapterId)),
    [chapterId]
  );

  const availablePoolCount = useMemo(() => {
    return filterQuestions({
      chapterId: source === 'full-mock' ? 'all' : chapterId,
      topic: chapterId === 'all' ? 'all' : topicFilter,
      type: typeFilter,
      difficulty: difficultyFilter,
    }).length;
  }, [source, chapterId, topicFilter, typeFilter, difficultyFilter]);

  if (!open) return null;

  const effectiveCount =
    questionCount === 0
      ? availablePoolCount
      : Math.min(questionCount, Math.max(1, availablePoolCount));

  const handleLaunch = () => {
    if (availablePoolCount === 0) return;

    const title =
      source === 'full-mock'
        ? `Full Syllabus Mock Test (${effectiveCount} Qs)`
        : chapterId === 'all'
        ? `Mixed Syllabus Practice (${effectiveCount} Qs)`
        : `Ch ${chapterId}: ${activeChapter?.title ?? ''} (${effectiveCount} Qs)`;

    onStartQuiz({
      title,
      source: chapterId === 'all' && source !== 'full-mock' ? 'custom' : source,
      mode,
      chapterId: source === 'full-mock' || chapterId === 'all' ? undefined : chapterId,
      topicFilter: topicFilter === 'all' ? undefined : topicFilter,
      typeFilter,
      difficultyFilter,
      questionCount: effectiveCount,
      timerEnabled,
      durationSeconds: Math.max(60, minutesPerTest * 60),
      negativeMarking,
      negativeMarkValue,
      marksPerCorrect: 1,
      shuffleQuestions,
      shuffleOptions,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-setup-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 shadow-2xl my-8 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2
                id="quiz-setup-title"
                className="font-display text-xl font-bold text-stone-900 dark:text-stone-100"
              >
                Configure Quiz Session
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Matching pool:{' '}
                <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-stone-100">
                  {availablePoolCount}
                </span>{' '}
                questions available
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Close quiz setup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scope & Chapter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
              Test Scope
            </label>
            <select
              value={source === 'full-mock' ? 'full-mock' : String(chapterId)}
              onChange={(e) => {
                const v = e.target.value;
                if (v === 'full-mock') {
                  setSource('full-mock');
                  setChapterId('all');
                  setTopicFilter('all');
                } else if (v === 'all') {
                  setSource('custom');
                  setChapterId('all');
                  setTopicFilter('all');
                } else {
                  setSource('chapter');
                  setChapterId(Number(v));
                  setTopicFilter('all');
                }
              }}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="full-mock">Full Syllabus Mock (Balanced 13 Chapters)</option>
              <option value="all">All Chapters (Random Mix)</option>
              {CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.id}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
              Topic Focus
            </label>
            <select
              value={topicFilter}
              disabled={!activeChapter || source === 'full-mock'}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-sm text-stone-900 dark:text-stone-100 disabled:opacity-50"
            >
              <option value="all">All Topics</option>
              {activeChapter?.topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
              Question Format
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as QuestionFormat | 'all')}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">All Question Types</option>
              <option value="mcq">Multiple Choice (MCQ)</option>
              <option value="assertion-reason">Assertion & Reason</option>
              <option value="true-false">True or False</option>
              <option value="application">Application-Based</option>
              <option value="competency">Competency-Based</option>
              <option value="pyq">Previous-Year Style</option>
              <option value="important">Important Exam Questions</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
              Difficulty Level
            </label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">Mixed Difficulty (Easy + Medium + Hard)</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Question Count Modes */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
            Test Length (Questions)
          </label>
          <div className="flex flex-wrap gap-2">
            {QUESTION_COUNTS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => {
                  setQuestionCount(cnt);
                  setMinutesPerTest(Math.max(10, cnt));
                }}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-mono font-semibold border transition-colors ${
                  questionCount === cnt
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {cnt} Qs
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setQuestionCount(0);
                setMinutesPerTest(Math.max(15, availablePoolCount));
              }}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors ${
                questionCount === 0
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              All ({availablePoolCount})
            </button>
          </div>
        </div>

        {/* Practice vs Exam Mode + Timer & Negative Marking */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Feedback Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('practice')}
                className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                  mode === 'practice'
                    ? 'border-emerald-600 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold'
                    : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                <div>Practice Mode</div>
                <div className="text-[11px] font-normal opacity-80">Instant answer & notes</div>
              </button>
              <button
                type="button"
                onClick={() => setMode('exam')}
                className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                  mode === 'exam'
                    ? 'border-emerald-600 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold'
                    : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                <div>Exam Mode</div>
                <div className="text-[11px] font-normal opacity-80">Graded on submission</div>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Countdown Timer
              </label>
              <input
                type="checkbox"
                checked={timerEnabled}
                onChange={(e) => setTimerEnabled(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </div>
            {timerEnabled && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={minutesPerTest}
                  onChange={(e) => setMinutesPerTest(Math.max(1, Number(e.target.value)))}
                  className="w-24 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-2.5 py-1.5 text-sm font-mono tabular-nums text-stone-900 dark:text-stone-100"
                />
                <span className="text-xs text-stone-500 dark:text-stone-400">minutes</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-stone-50 dark:bg-[#1c1a17] p-3.5 border border-stone-200 dark:border-stone-800 text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-200">
            <input
              type="checkbox"
              checked={negativeMarking}
              onChange={(e) => setNegativeMarking(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>Negative Marking</span>
          </label>

          {negativeMarking && (
            <div className="flex items-center gap-2">
              <span className="text-stone-500 dark:text-stone-400">Penalty:</span>
              <select
                value={negativeMarkValue}
                onChange={(e) => setNegativeMarkValue(Number(e.target.value))}
                className="rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-2 py-1 font-mono text-xs text-stone-900 dark:text-stone-100"
              >
                <option value={0.25}>-0.25</option>
                <option value={0.33}>-0.33</option>
                <option value={0.5}>-0.50</option>
              </select>
            </div>
          )}

          <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-200">
            <input
              type="checkbox"
              checked={shuffleQuestions}
              onChange={(e) => setShuffleQuestions(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>Shuffle Questions</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-200">
            <input
              type="checkbox"
              checked={shuffleOptions}
              onChange={(e) => setShuffleOptions(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>Shuffle Options</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={availablePoolCount === 0}
            onClick={handleLaunch}
            className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            <Play className="h-4 w-4" />
            Start {effectiveCount}-Question Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
