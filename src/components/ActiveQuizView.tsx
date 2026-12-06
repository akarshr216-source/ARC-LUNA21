import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  Send,
  XCircle,
} from 'lucide-react';
import {
  ActiveQuizQuestion,
  QuizConfig,
  QuizResultSummary,
} from '../types/science';
import { calculateQuizResults } from '../utils/scoring';
import { formatDuration, useQuizTimer } from '../utils/timer';
import { ConfirmModal } from './SubjectBadge';

interface ActiveQuizViewProps {
  config: QuizConfig;
  questions: ActiveQuizQuestion[];
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  onCompleteQuiz: (result: QuizResultSummary) => void;
  onCancelQuiz: () => void;
}

export function ActiveQuizView({
  config,
  questions,
  bookmarks,
  onToggleBookmark,
  onCompleteQuiz,
  onCancelQuiz,
}: ActiveQuizViewProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>(() =>
    questions[0] ? { [questions[0].id]: true } : {}
  );
  const [questionTimings, setQuestionTimings] = useState<Record<string, number>>({});
  const [submitModalOpen, setSubmitModalOpen] = useState<boolean>(false);
  const [exitModalOpen, setExitModalOpen] = useState<boolean>(false);

  const submittedRef = useRef<boolean>(false);
  const lastTickQuestionRef = useRef<string | undefined>(questions[0]?.id);
  const elapsedRef = useRef<number>(0);

  const currentQuestion = questions[currentIdx];

  useEffect(() => {
    if (currentQuestion) {
      lastTickQuestionRef.current = currentQuestion.id;
      setVisitedIds((prev) =>
        prev[currentQuestion.id] ? prev : { ...prev, [currentQuestion.id]: true }
      );
    }
  }, [currentQuestion]);

  // Track per-question active seconds
  useEffect(() => {
    const id = window.setInterval(() => {
      const qid = lastTickQuestionRef.current;
      if (!qid) return;
      setQuestionTimings((prev) => ({
        ...prev,
        [qid]: (prev[qid] ?? 0) + 1,
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const finalizeAndSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const summary = calculateQuizResults({
      config,
      questions,
      answers,
      markedForReview,
      questionTimings,
      totalTimeTakenSeconds: elapsedRef.current,
    });
    onCompleteQuiz(summary);
  }, [answers, config, markedForReview, onCompleteQuiz, questionTimings, questions]);

  const { remainingSeconds, elapsedSeconds, isLowTime } = useQuizTimer({
    enabled: config.timerEnabled,
    durationSeconds: config.durationSeconds,
    isRunning: !submittedRef.current,
    onExpire: finalizeAndSubmit,
  });

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  if (!currentQuestion || questions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <p className="text-lg font-semibold text-stone-800 dark:text-stone-100">
          No questions available for this selection.
        </p>
        <button
          type="button"
          onClick={onCancelQuiz}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Return Back
        </button>
      </div>
    );
  }

  const selectedOption = answers[currentQuestion.id] ?? null;
  const isAnswered = selectedOption !== null;
  const isMarked = Boolean(markedForReview[currentQuestion.id]);
  const isBookmarked = bookmarks.includes(currentQuestion.id);

  // In Practice Mode, lock option after selection to show instant answer & explanation
  const showInstantFeedback = config.mode === 'practice' && isAnswered;

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== null).length;
  const markedCount = questions.filter((q) => markedForReview[q.id]).length;
  const unattemptedCount = questions.length - answeredCount;
  const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);

  const handleSelectOption = (optIdx: number) => {
    if (config.mode === 'practice' && isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }));
  };

  const handleClearResponse = () => {
    if (config.mode === 'practice' && isAnswered) return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleToggleMark = () => {
    setMarkedForReview((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Quiz Top Bar */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
              {config.mode === 'practice' ? 'Practice Mode (Instant Feedback)' : 'Exam Mode'}
              {config.negativeMarking ? ` · -${config.negativeMarkValue} Negative Marking` : ''}
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-50 truncate">
              {config.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono tabular-nums text-sm font-semibold ${
                isLowTime
                  ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] text-stone-800 dark:text-stone-100'
              }`}
            >
              <Clock className="h-4 w-4" />
              {config.timerEnabled
                ? formatDuration(remainingSeconds)
                : formatDuration(elapsedSeconds)}
            </div>

            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              Exit
            </button>

            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Test
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono tabular-nums text-xs font-semibold text-stone-600 dark:text-stone-300">
            {currentIdx + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Main Split: Question Area + Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                Question {currentIdx + 1}
              </span>{' '}
              · Ch {currentQuestion.chapterId} · {currentQuestion.topic} ·{' '}
              <span className="capitalize">{currentQuestion.difficulty}</span> ·{' '}
              <span className="font-mono">{currentQuestion.marks}M</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMark}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isMarked
                    ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {isMarked ? 'Marked' : 'Mark for Review'}
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(currentQuestion.id)}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isBookmarked
                    ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'border-stone-200 dark:border-stone-700 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
                aria-label="Bookmark question"
              >
                <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {currentQuestion.casePassage && (
            <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">
                Case / Source Passage
              </div>
              {currentQuestion.casePassage}
            </div>
          )}

          <div className="text-base sm:text-lg font-medium text-stone-900 dark:text-stone-50 whitespace-pre-line leading-relaxed">
            {currentQuestion.question}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQuestion.displayOptions.map((opt, optIdx) => {
              const isSelected = selectedOption === optIdx;
              const isTrueOption = optIdx === currentQuestion.shuffledCorrectIndex;

              let optionStyle =
                'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1c1a17] text-stone-800 dark:text-stone-100 hover:border-emerald-600/60';
              if (showInstantFeedback) {
                if (isTrueOption) {
                  optionStyle =
                    'border-emerald-600 bg-emerald-500/12 text-emerald-950 dark:text-emerald-100 font-semibold';
                } else if (isSelected && !isTrueOption) {
                  optionStyle =
                    'border-rose-600 bg-rose-500/12 text-rose-950 dark:text-rose-100';
                } else {
                  optionStyle =
                    'border-stone-200 dark:border-stone-800 opacity-65 text-stone-600 dark:text-stone-400';
                }
              } else if (isSelected) {
                optionStyle =
                  'border-emerald-600 bg-emerald-500/10 text-stone-950 dark:text-white ring-1 ring-emerald-600/40 font-semibold';
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${optIdx}`}
                  type="button"
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm sm:text-base transition-all flex items-start justify-between gap-3 ${optionStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono font-bold text-xs sm:text-sm mt-0.5 shrink-0">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </div>
                  {showInstantFeedback && isTrueOption && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {showInstantFeedback && isSelected && !isTrueOption && (
                    <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation in Practice Mode */}
          {showInstantFeedback && (
            <div
              className={`rounded-xl border p-4 space-y-2 text-xs sm:text-sm ${
                selectedOption === currentQuestion.shuffledCorrectIndex
                  ? 'border-emerald-600/30 bg-emerald-50/75 dark:bg-emerald-950/30 text-stone-800 dark:text-stone-100'
                  : 'border-amber-600/30 bg-amber-50/75 dark:bg-amber-950/30 text-stone-800 dark:text-stone-100'
              }`}
            >
              <div className="font-bold">
                {selectedOption === currentQuestion.shuffledCorrectIndex
                  ? 'Correct! Well done.'
                  : `Incorrect — Correct Option is ${String.fromCharCode(
                      65 + currentQuestion.shuffledCorrectIndex
                    )}`}
              </div>
              <p className="leading-relaxed">{currentQuestion.explanation}</p>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
              {config.mode === 'exam' && (
                <button
                  type="button"
                  disabled={!isAnswered}
                  onClick={handleClearResponse}
                  className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-stone-900 dark:bg-stone-100 px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-stone-900 hover:bg-emerald-600 dark:hover:bg-emerald-500 dark:hover:text-white transition-colors"
              >
                Next Question
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Send className="h-4 w-4" />
                Review & Submit
              </button>
            )}
          </div>
        </div>

        {/* Right Panel: Question Navigator Palette */}
        <aside className="lg:col-span-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              Question Palette
            </h2>
            <span className="font-mono tabular-nums text-xs text-stone-500 dark:text-stone-400">
              {answeredCount}/{questions.length} answered
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2 max-h-80 overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const isCur = idx === currentIdx;
              const ans = answers[q.id] !== undefined && answers[q.id] !== null;
              const rev = Boolean(markedForReview[q.id]);
              const vis = Boolean(visitedIds[q.id]);

              let btnClass =
                'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] text-stone-600 dark:text-stone-400';
              if (ans && rev) {
                btnClass =
                  'border-amber-600 bg-emerald-600 text-white ring-2 ring-amber-400';
              } else if (ans) {
                btnClass = 'border-emerald-600 bg-emerald-600 text-white';
              } else if (rev) {
                btnClass =
                  'border-amber-500 bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold';
              } else if (vis) {
                btnClass =
                  'border-stone-400 dark:border-stone-500 bg-stone-200/70 dark:bg-stone-800 text-stone-900 dark:text-stone-100';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg border font-mono tabular-nums text-xs font-semibold transition-all ${btnClass} ${
                    isCur ? 'ring-2 ring-offset-2 ring-stone-900 dark:ring-stone-100 dark:ring-offset-[#25221e]' : ''
                  }`}
                >
                  {idx + 1}
                  {rev ? '*' : ''}
                </button>
              );
            })}
          </div>

          {/* Explicit Status Legend */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-300">
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded bg-emerald-600 inline-block" />
              Answered ({answeredCount})
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded border border-amber-500 bg-amber-500/20 inline-block" />
              Marked* ({markedCount})
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded border border-stone-400 bg-stone-200 dark:bg-stone-800 inline-block" />
              Unanswered ({unattemptedCount})
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              * = Review Flagged
            </div>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      <ConfirmModal
        open={submitModalOpen}
        title="Submit Test & Grade Answers?"
        message={`You have answered ${answeredCount} of ${questions.length} questions (${unattemptedCount} unattempted, ${markedCount} marked for review). Once submitted, your full scorecard and detailed explanations will open.`}
        confirmLabel="Submit Test"
        cancelLabel="Resume Quiz"
        onConfirm={() => {
          setSubmitModalOpen(false);
          finalizeAndSubmit();
        }}
        onCancel={() => setSubmitModalOpen(false)}
      />

      {/* Exit Confirmation Modal */}
      <ConfirmModal
        open={exitModalOpen}
        title="Leave Current Quiz?"
        message="Your current unsubmitted responses in this session will be discarded if you exit now."
        confirmLabel="Exit Quiz"
        cancelLabel="Stay in Quiz"
        destructive
        onConfirm={() => {
          setExitModalOpen(false);
          onCancelQuiz();
        }}
        onCancel={() => setExitModalOpen(false)}
      />
    </div>
  );
}
