import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Eraser,
  Flag,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  BoardPaperSectionId,
  BoardQuestionResponse,
  SubjectMiniAttemptResult,
  SubjectMiniExamDraft,
  SubjectMiniPaper,
} from '../types/science';
import { formatBoardTimer, isResponseAttempted } from '../utils/boardPapers';
import {
  clearSubjectMiniDraft,
  loadSubjectMiniDraft,
  saveSubjectMiniDraft,
} from '../utils/storage';
import { evaluateSubjectMiniSubmission } from '../utils/subjectMiniPapers';
import { BoardPaperDiagram } from './BoardPaperDiagram';
import { ConfirmModal } from './SubjectBadge';

interface SubjectMiniExamViewProps {
  paper: SubjectMiniPaper;
  forceFresh?: boolean;
  onCompleteExam: (result: SubjectMiniAttemptResult) => void;
  onExitExam: () => void;
}

const MINI_EXAM_TOTAL_SECONDS = 30 * 60; // 30 Minutes = 1,800s

export function SubjectMiniExamView({
  paper,
  forceFresh = false,
  onCompleteExam,
  onExitExam,
}: SubjectMiniExamViewProps) {
  const initialDraft: SubjectMiniExamDraft = useMemo(() => {
    if (!forceFresh) {
      const existing = loadSubjectMiniDraft(paper.subject, paper.level);
      if (existing && existing.paperId === paper.id) {
        return existing;
      }
    }
    const firstQ = paper.questions[0];
    return {
      paperId: paper.id,
      subject: paper.subject,
      level: paper.level,
      startedAt: new Date().toISOString(),
      remainingSeconds: MINI_EXAM_TOTAL_SECONDS,
      currentIndex: 0,
      responses: {},
      markedForReview: {},
      visitedIds: firstQ ? { [firstQ.id]: true } : {},
    };
  }, [forceFresh, paper]);

  const [currentIdx, setCurrentIdx] = useState<number>(initialDraft.currentIndex);
  const [sectionFilter, setSectionFilter] = useState<'ALL' | BoardPaperSectionId>('ALL');
  const [responses, setResponses] = useState<Record<string, BoardQuestionResponse>>(
    initialDraft.responses
  );
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>(
    initialDraft.markedForReview
  );
  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>(
    initialDraft.visitedIds
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialDraft.remainingSeconds
  );
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const submittedRef = useRef(false);

  const currentQuestion = paper.questions[currentIdx];

  // Mark current question visited
  useEffect(() => {
    if (!currentQuestion) return;
    setVisitedIds((prev) =>
      prev[currentQuestion.id] ? prev : { ...prev, [currentQuestion.id]: true }
    );
  }, [currentQuestion]);

  // Persist draft automatically on every change
  const persistDraftNow = useCallback(
    (remSec: number) => {
      if (submittedRef.current) return;
      saveSubjectMiniDraft({
        paperId: paper.id,
        subject: paper.subject,
        level: paper.level,
        startedAt: initialDraft.startedAt,
        remainingSeconds: remSec,
        currentIndex: currentIdx,
        responses,
        markedForReview,
        visitedIds,
      });
    },
    [
      currentIdx,
      initialDraft.startedAt,
      markedForReview,
      paper.id,
      paper.level,
      paper.subject,
      responses,
      visitedIds,
    ]
  );

  useEffect(() => {
    persistDraftNow(remainingSeconds);
  }, [persistDraftNow, remainingSeconds]);

  const finalizeAndSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const elapsed = Math.max(1, MINI_EXAM_TOTAL_SECONDS - remainingSeconds);
    clearSubjectMiniDraft(paper.subject, paper.level);
    const result = evaluateSubjectMiniSubmission(paper, responses, elapsed);
    onCompleteExam(result);
  }, [onCompleteExam, paper, remainingSeconds, responses]);

  // 1-second countdown timer
  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-submit when countdown hits 0
  useEffect(() => {
    if (remainingSeconds === 0 && !submittedRef.current) {
      finalizeAndSubmit();
    }
  }, [finalizeAndSubmit, remainingSeconds]);

  const updateQuestionResponse = (
    questionId: string,
    updater: (prev: BoardQuestionResponse) => BoardQuestionResponse
  ) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: updater(prev[questionId] ?? {}),
    }));
  };

  const handleClearCurrentResponse = () => {
    if (!currentQuestion) return;
    setResponses((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleToggleMark = () => {
    if (!currentQuestion) return;
    setMarkedForReview((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const answeredCount = useMemo(
    () =>
      paper.questions.filter((q) => isResponseAttempted(q, responses[q.id])).length,
    [paper.questions, responses]
  );
  const markedCount = useMemo(
    () => paper.questions.filter((q) => Boolean(markedForReview[q.id])).length,
    [markedForReview, paper.questions]
  );
  const unattemptedCount = paper.questions.length - answeredCount;

  const paletteQuestions = useMemo(() => {
    if (sectionFilter === 'ALL') return paper.questions;
    return paper.questions.filter((q) => q.section === sectionFilter);
  }, [paper.questions, sectionFilter]);

  if (!currentQuestion) return null;

  const currentResp = responses[currentQuestion.id] ?? {};
  const isMarked = Boolean(markedForReview[currentQuestion.id]);
  const isAnswered = isResponseAttempted(currentQuestion, currentResp);
  const isLowTime = remainingSeconds <= 300; // <= 5 mins remaining
  const progressPct = Math.round(((currentIdx + 1) / paper.questions.length) * 100);

  const renderAssertionReasonBody = (rawPrompt: string) => {
    const aIdx = rawPrompt.indexOf('Assertion (A):');
    const rIdx = rawPrompt.indexOf('Reason (R):');
    if (aIdx !== -1 && rIdx !== -1) {
      const lead = rawPrompt.slice(0, aIdx).trim();
      const assertionTxt = rawPrompt
        .slice(aIdx + 'Assertion (A):'.length, rIdx)
        .trim();
      const reasonTxt = rawPrompt.slice(rIdx + 'Reason (R):'.length).trim();
      return (
        <div className="space-y-3">
          {lead && (
            <div className="text-xs text-stone-500 dark:text-stone-400">{lead}</div>
          )}
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4 space-y-2.5 text-sm sm:text-base text-stone-900 dark:text-stone-100">
            <div>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                Assertion (A):{' '}
              </span>
              {assertionTxt}
            </div>
            <div>
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                Reason (R):{' '}
              </span>
              {reasonTxt}
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line leading-relaxed">
        {rawPrompt}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Bar */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">
                {paper.paperCode} · {paper.questionCount} Questions · {paper.maxMarks} Marks · 30 Min Countdown
              </span>
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-50 truncate">
              {paper.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono tabular-nums text-sm font-semibold ${
                isLowTime
                  ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] text-stone-800 dark:text-stone-100'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatBoardTimer(remainingSeconds)}
            </div>

            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Save className="h-3.5 w-3.5" />
              Save &amp; Exit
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

        {/* Section Tabs + Progress */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {paper.sections.map((sec) => {
              const firstIdx = paper.questions.findIndex((q) => q.section === sec.id);
              const active = currentQuestion.section === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    if (firstIdx >= 0) setCurrentIdx(firstIdx);
                    setSectionFilter(sec.id);
                  }}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  Sec {sec.id} · {sec.subjectLabel} ({sec.totalMarks}M)
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 min-w-[180px]">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono tabular-nums text-xs font-semibold text-stone-600 dark:text-stone-300 whitespace-nowrap">
              Q.{currentQuestion.questionNumber}/{paper.questions.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Question Area + Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 sm:p-7 space-y-5">
          {/* Question Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                Q.{currentQuestion.questionNumber}
              </span>{' '}
              · Section {currentQuestion.section} · Ch {currentQuestion.chapterId} ·{' '}
              {currentQuestion.competencyTag} ·{' '}
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                {currentQuestion.marks} Mark{currentQuestion.marks > 1 ? 's' : ''}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleMark}
              className={`whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isMarked
                  ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              {isMarked ? 'Marked for Review' : 'Mark for Review'}
            </button>
          </div>

          {/* Question Body */}
          {currentQuestion.kind === 'assertion-reason' ? (
            renderAssertionReasonBody(currentQuestion.prompt)
          ) : (
            <div className="text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line leading-relaxed">
              {currentQuestion.prompt}
            </div>
          )}

          {currentQuestion.casePassage && (
            <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
              {currentQuestion.casePassage}
            </div>
          )}

          {currentQuestion.diagramId && (
            <BoardPaperDiagram
              diagramId={currentQuestion.diagramId}
              caption={currentQuestion.diagramCaption}
            />
          )}

          {/* Objective 1M Options OR Subjective Answer Sheet */}
          {(currentQuestion.kind === 'mcq' ||
            currentQuestion.kind === 'assertion-reason') &&
          currentQuestion.options ? (
            <div className="space-y-2.5 pt-1">
              {currentQuestion.options.map((opt, idx) => {
                const selected = currentResp.selectedOptionIndex === idx;
                const optLabel = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      updateQuestionResponse(currentQuestion.id, (prev) => ({
                        ...prev,
                        selectedOptionIndex: idx,
                      }))
                    }
                    className={`w-full text-left flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 transition-all ${
                      selected
                        ? 'border-emerald-600 bg-emerald-500/10 ring-1 ring-emerald-500 text-stone-900 dark:text-stone-50'
                        : 'border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-[#1c1a17]/70 text-stone-800 dark:text-stone-200 hover:border-stone-400 dark:hover:border-stone-500'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                        selected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-stone-300 dark:border-stone-600 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      {optLabel}
                    </span>
                    <span className="text-sm sm:text-base leading-snug pt-0.5">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <span>
                  Your CBSE Answer Sheet ({currentQuestion.marks} Marks — include steps, units &amp; balanced equations)
                </span>
                <span className="font-mono tabular-nums">
                  {(currentResp.subjectiveText ?? '').length} chars
                </span>
              </div>
              <textarea
                rows={currentQuestion.marks >= 5 ? 8 : currentQuestion.marks === 3 ? 6 : 4}
                value={currentResp.subjectiveText ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  updateQuestionResponse(currentQuestion.id, (prev) => ({
                    ...prev,
                    subjectiveText: val,
                  }));
                }}
                placeholder="Write your pointwise CBSE answer clearly..."
                className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50/60 dark:bg-[#1c1a17] px-4 py-3 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none leading-relaxed"
              />
            </div>
          )}

          {/* Footer Action Row */}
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
              <button
                type="button"
                disabled={!isAnswered}
                onClick={handleClearCurrentResponse}
                className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Response
              </button>
            </div>

            {currentIdx < paper.questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1))
                }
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
                Submit Test
              </button>
            )}
          </div>
        </div>

        {/* Right Panel: 15-Question Navigator Palette */}
        <aside className="lg:col-span-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              15-Question Palette
            </h2>
            <span className="font-mono tabular-nums text-xs text-stone-500 dark:text-stone-400">
              {answeredCount}/{paper.questions.length} answered
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {(['ALL', 'A', 'B', 'C', 'D'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`rounded-md py-1 text-xs font-semibold border transition-colors ${
                  sectionFilter === sec
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {sec === 'ALL' ? 'All' : `Sec ${sec}`}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-2">
            {paletteQuestions.map((q) => {
              const idx = q.questionNumber - 1;
              const isCur = idx === currentIdx;
              const ans = isResponseAttempted(q, responses[q.id]);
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
                    isCur
                      ? 'ring-2 ring-offset-2 ring-stone-900 dark:ring-stone-100 dark:ring-offset-[#25221e]'
                      : ''
                  }`}
                >
                  {q.questionNumber}
                  {rev ? '*' : ''}
                </button>
              );
            })}
          </div>

          {/* Legend */}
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
              * = Flagged
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
            Answers, detailed explanations, equations, and marking schemes remain hidden during the test and unlock after submission.
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      <ConfirmModal
        open={submitModalOpen}
        title="Submit Subject Mini-Test?"
        message={`You have answered ${answeredCount} of ${paper.questions.length} questions (${unattemptedCount} unattempted, ${markedCount} marked for review). Submitting will calculate your score out of ${paper.maxMarks}, accuracy %, weak topics, and unlock full solutions.`}
        confirmLabel="Submit Test"
        cancelLabel="Continue Test"
        onConfirm={() => {
          setSubmitModalOpen(false);
          finalizeAndSubmit();
        }}
        onCancel={() => setSubmitModalOpen(false)}
      />

      {/* Save & Exit Modal */}
      <ConfirmModal
        open={exitModalOpen}
        title="Save Progress & Exit Test?"
        message="Your responses and remaining 30-minute timer have been saved locally so you can resume and submit anytime."
        confirmLabel="Save & Exit"
        cancelLabel="Stay in Test"
        onConfirm={() => {
          persistDraftNow(remainingSeconds);
          setExitModalOpen(false);
          onExitExam();
        }}
        onCancel={() => setExitModalOpen(false)}
      />
    </div>
  );
}
