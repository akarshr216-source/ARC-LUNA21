import React from 'react';
import {
  BookCheck,
  Clock,
  Download,
  Eye,
  FileText,
  History,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { BoardPaperAttemptResult, BoardPaperLevel } from '../types/science';
import { BOARD_LEVEL_META, BOARD_PAPERS, formatBoardTimer } from '../utils/boardPapers';
import { loadBoardExamDraft } from '../utils/storage';

interface ThreeLevelPaperCardsProps {
  boardPaperAttempts?: BoardPaperAttemptResult[];
  onStartBoardExam: (level: BoardPaperLevel, forceFresh?: boolean) => void;
  onDownloadBoardPdf: (level: BoardPaperLevel) => void;
  onViewBoardSolutions: (level: BoardPaperLevel) => void;
  headingTitle?: string;
  headingSubtitle?: string;
}

export function ThreeLevelPaperCards({
  boardPaperAttempts = [],
  onStartBoardExam,
  onDownloadBoardPdf,
  onViewBoardSolutions,
  headingTitle = 'CBSE THREE-LEVEL QUESTION PAPERS',
  headingSubtitle = 'Three completely independent 80-mark, 3-hour board question papers strictly aligned with CBSE Class 10 Science (Code 086) 2026–27 Syllabus.',
}: ThreeLevelPaperCardsProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Official 2026–27 Pattern · Section A (30M) · Section B (25M) · Section C (25M)
          </div>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
            {headingTitle}
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-300 max-w-3xl">
            {headingSubtitle}
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400 whitespace-nowrap">
          117 Unique Board Qs · 240 Total Marks
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {BOARD_PAPERS.map((paper) => {
          const meta = BOARD_LEVEL_META[paper.level];
          const draft = loadBoardExamDraft(paper.level);
          const draftAnsweredCount = draft
            ? Object.values(draft.responses).filter(
                (r) =>
                  (r.selectedOptionIndex !== undefined && r.selectedOptionIndex !== null) ||
                  Boolean(r.subjectiveText?.trim()) ||
                  Boolean(r.caseAnswers?.a?.trim()) ||
                  Boolean(r.caseAnswers?.b?.trim()) ||
                  Boolean(r.caseAnswers?.c?.trim())
              ).length
            : 0;

          const latestAttempt = [...boardPaperAttempts]
            .reverse()
            .find((a) => a.level === paper.level);

          return (
            <article
              key={paper.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-[#25221e] p-5 sm:p-6 transition-colors ${meta.accentBorder}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold ${meta.accentText}`}>
                    {meta.levelBadge}
                  </span>
                  <span className="font-mono text-stone-500 dark:text-stone-400 whitespace-nowrap">
                    {paper.paperCode}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
                  {meta.cardHeading}
                </h3>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums font-semibold text-stone-700 dark:text-stone-200 border-y border-stone-100 dark:border-stone-800 py-2">
                  <span>{paper.maxMarks} Marks</span>
                  <span className="text-stone-400">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-stone-400" />3 Hours
                  </span>
                  <span className="text-stone-400">·</span>
                  <span>{paper.questions.length} Qs</span>
                </div>

                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  {meta.subtitle}
                </p>

                <div className="text-xs text-stone-500 dark:text-stone-400">
                  Bio: 30M (Q1–16) · Chem: 25M (Q17–29) · Phy: 25M (Q30–39)
                </div>

                {draft && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 font-medium">
                    Saved draft in progress · {draftAnsweredCount}/39 answered ·{' '}
                    <span className="font-mono tabular-nums">
                      {formatBoardTimer(draft.remainingSeconds)} left
                    </span>
                  </div>
                )}

                {latestAttempt && (
                  <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-3 py-2 flex items-center justify-between text-xs">
                    <span className="text-stone-600 dark:text-stone-300 font-medium">
                      Latest attempt score
                    </span>
                    <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                      {latestAttempt.totalMarksAwarded}/{latestAttempt.maxMarks} ({latestAttempt.percentage}%)
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartBoardExam(paper.level, false)}
                    className={`flex-1 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${meta.buttonBg}`}
                  >
                    <Play className="h-4 w-4" />
                    {draft ? 'Resume Exam' : 'Start Exam'}
                  </button>
                  {draft && (
                    <button
                      type="button"
                      onClick={() => onStartBoardExam(paper.level, true)}
                      title="Discard draft and start fresh 3-hour attempt"
                      className="whitespace-nowrap inline-flex items-center justify-center gap-1 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Fresh
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onDownloadBoardPdf(paper.level)}
                    className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewBoardSolutions(paper.level)}
                    className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Answer Key
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface BoardPapersViewProps {
  boardPaperAttempts: BoardPaperAttemptResult[];
  onStartBoardExam: (level: BoardPaperLevel, forceFresh?: boolean) => void;
  onDownloadBoardPdf: (level: BoardPaperLevel) => void;
  onViewBoardSolutions: (level: BoardPaperLevel) => void;
  onInspectAttempt: (attempt: BoardPaperAttemptResult) => void;
}

export function BoardPapersView({
  boardPaperAttempts,
  onStartBoardExam,
  onDownloadBoardPdf,
  onViewBoardSolutions,
  onInspectAttempt,
}: BoardPapersViewProps) {
  const recentAttempts = [...boardPaperAttempts].reverse();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Header Banner */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              CBSE Class 10 Science (086) · Official 2026–27 Sample Paper Blueprint
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
              Board Examination Practice Papers & Stepwise Marking Schemes
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 max-w-3xl">
              Practise full 3-hour board simulations across Easy, Medium, and Hard sets with automatic answer saving, CBSE stepwise self-and-keyword evaluation, separate Answer Keys, and A4 PDF printing.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0 text-center">
            <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5">
              <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-50">
                30M
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">Sec A · Bio</div>
            </div>
            <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5">
              <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-50">
                25M
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">Sec B · Chem</div>
            </div>
            <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5">
              <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-50">
                25M
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">Sec C · Phy</div>
            </div>
          </div>
        </div>

        {/* Exact Marks Distribution Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300">
          <div>
            <strong className="font-mono text-stone-900 dark:text-stone-100">20 × 1M</strong> MCQs &amp; A&amp;R
          </div>
          <div>
            <strong className="font-mono text-stone-900 dark:text-stone-100">6 × 2M</strong> Very Short Answer
          </div>
          <div>
            <strong className="font-mono text-stone-900 dark:text-stone-100">7 × 3M</strong> Short Answer
          </div>
          <div>
            <strong className="font-mono text-stone-900 dark:text-stone-100">3 × 4M</strong> Case-Based
          </div>
          <div>
            <strong className="font-mono text-stone-900 dark:text-stone-100">3 × 5M</strong> Long Answer
          </div>
        </div>
      </div>

      {/* Three Separate Paper Cards */}
      <ThreeLevelPaperCards
        boardPaperAttempts={boardPaperAttempts}
        onStartBoardExam={onStartBoardExam}
        onDownloadBoardPdf={onDownloadBoardPdf}
        onViewBoardSolutions={onViewBoardSolutions}
      />

      {/* Past Board Exam Attempts */}
      <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              Completed Board Paper Attempts
            </h2>
          </div>
          <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
            {recentAttempts.length} attempt{recentAttempts.length === 1 ? '' : 's'}
          </span>
        </div>

        {recentAttempts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 dark:border-stone-700 p-6 text-center text-sm text-stone-500 dark:text-stone-400">
            No completed 80-mark board exam attempts yet. Choose Easy, Medium, or Hard paper above to start your 3-hour timed examination.
          </div>
        ) : (
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {recentAttempts.map((attempt) => (
              <div
                key={attempt.attemptId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
                    <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    {attempt.paperTitle}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {new Date(attempt.completedAt).toLocaleString()} · Time:{' '}
                    <span className="font-mono tabular-nums">
                      {formatBoardTimer(attempt.timeTakenSeconds)}
                    </span>{' '}
                    · Correct: {attempt.correctCount} · Partial: {attempt.partialCount} · Incorrect:{' '}
                    {attempt.incorrectCount}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {attempt.totalMarksAwarded}/{attempt.maxMarks} ({attempt.percentage}%)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectAttempt(attempt)}
                    className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    <BookCheck className="h-3.5 w-3.5" />
                    Review Result
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
