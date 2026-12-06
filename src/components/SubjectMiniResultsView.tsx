import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  FlaskConical,
  MinusCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  BoardPaperLevel,
  BoardPaperSectionId,
  BoardSolutionDetails,
  MarkingPoint,
  SubjectId,
  SubjectMiniAttemptResult,
  SubjectMiniPaper,
} from '../types/science';
import { formatBoardTimer } from '../utils/boardPapers';
import { SUBJECT_MINI_META } from '../utils/subjectMiniPapers';
import { BoardPaperDiagram } from './BoardPaperDiagram';
import { SolutionDocMode } from './BoardPaperSolutionView';

interface SubjectMiniResultsViewProps {
  paper: SubjectMiniPaper;
  result: SubjectMiniAttemptResult;
  onUpdateMarkingPoints: (
    questionId: string,
    nextCreditedMap: Record<string, boolean>
  ) => void;
  onRetakeTest: (subject: SubjectId, level: BoardPaperLevel) => void;
  onReviewAnswers: (
    subject: SubjectId,
    level: BoardPaperLevel,
    mode?: SolutionDocMode
  ) => void;
  onDownloadPdf: (subject: SubjectId, level: BoardPaperLevel) => void;
  onBackToTests: (subject: SubjectId) => void;
}

type StatusFilter = 'all' | 'correct' | 'partial' | 'incorrect' | 'unattempted';

export function SubjectMiniResultsView({
  paper,
  result,
  onUpdateMarkingPoints,
  onRetakeTest,
  onReviewAnswers,
  onDownloadPdf,
  onBackToTests,
}: SubjectMiniResultsViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<'ALL' | BoardPaperSectionId>('ALL');

  const subMeta = SUBJECT_MINI_META[paper.subject];

  const filteredQuestions = useMemo(() => {
    return paper.questions.filter((q) => {
      if (sectionFilter !== 'ALL' && q.section !== sectionFilter) return false;
      const ev = result.evaluations[q.id];
      const st = ev?.status ?? 'unattempted';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [paper.questions, result.evaluations, sectionFilter, statusFilter]);

  const togglePoint = (
    questionId: string,
    pointId: string,
    currentMap: Record<string, boolean>
  ) => {
    onUpdateMarkingPoints(questionId, {
      ...currentMap,
      [pointId]: !currentMap[pointId],
    });
  };

  const renderSolutionDetailsBlock = (
    sol: BoardSolutionDetails,
    studentCreditMap?: Record<string, boolean>,
    questionId?: string,
    allowToggle = false
  ) => (
    <div className="space-y-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-[#1c1a17]/70 p-4">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Official Answer
        </div>
        <p className="mt-1 text-sm font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line">
          {sol.correctAnswer}
        </p>
      </div>

      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Detailed Explanation
        </div>
        <p className="mt-1 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line">
          {sol.detailedExplanation}
        </p>
      </div>

      {sol.formulaAndCalculation && (
        <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Formula &amp; Stepwise Numerical Calculation
          </div>
          <p className="mt-1 font-mono text-xs text-stone-800 dark:text-stone-200 whitespace-pre-line">
            {sol.formulaAndCalculation}
          </p>
        </div>
      )}

      {sol.chemicalEquations && sol.chemicalEquations.length > 0 && (
        <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] p-3 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <FlaskConical className="h-3.5 w-3.5" />
            Balanced Chemical Equations
          </div>
          {sol.chemicalEquations.map((eq, idx) => (
            <div
              key={idx}
              className="font-mono text-xs text-stone-900 dark:text-stone-100"
            >
              {eq}
            </div>
          ))}
        </div>
      )}

      {sol.diagramId && (
        <BoardPaperDiagram
          diagramId={sol.diagramId}
          caption={sol.diagramCaption}
        />
      )}

      <div className="text-[11px] text-stone-500 dark:text-stone-400">
        NCERT Reference:{' '}
        <span className="font-medium text-stone-700 dark:text-stone-300">
          {sol.ncertConcept}
        </span>
      </div>

      {sol.markingScheme.length > 0 && (
        <div className="pt-2 border-t border-stone-200 dark:border-stone-700 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
            <span>Question-Wise Stepwise Marking Scheme</span>
            {allowToggle && (
              <span className="normal-case font-normal text-stone-500 dark:text-stone-400">
                Toggle checkboxes to adjust self-evaluated step marks
              </span>
            )}
          </div>
          <div className="space-y-1.5">
            {sol.markingScheme.map((pt: MarkingPoint) => {
              const checked = Boolean(studentCreditMap?.[pt.id]);
              return (
                <div
                  key={pt.id}
                  className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2 text-xs ${
                    checked
                      ? 'border-emerald-600/40 bg-emerald-500/10 text-stone-900 dark:text-stone-100'
                      : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                    {allowToggle && questionId && studentCreditMap ? (
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePoint(questionId, pt.id, studentCreditMap)}
                        className="mt-0.5 h-4 w-4 accent-emerald-600 rounded"
                      />
                    ) : null}
                    <span>
                      <span>{pt.step}</span>
                      {pt.acceptableAlternatives && (
                        <span className="block text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                          Alternative accepted: {pt.acceptableAlternatives}
                        </span>
                      )}
                    </span>
                  </label>
                  <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {pt.marks}M
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Scorecard Card */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {subMeta.upperTitle} Subject Test Results · {paper.paperCode}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
              {result.paperTitle}
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Completed {new Date(result.completedAt).toLocaleString()} · Stored under {subMeta.name} test history
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onRetakeTest(paper.subject, paper.level)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Test
            </button>
            <button
              type="button"
              onClick={() => onReviewAnswers(paper.subject, paper.level, 'answer-key')}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Eye className="h-4 w-4" />
              Answer Key &amp; Marking
            </button>
            <button
              type="button"
              onClick={() => onDownloadPdf(paper.subject, paper.level)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => onBackToTests(paper.subject)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <ArrowLeft className="h-4 w-4" />
              {subMeta.name} Tests
            </button>
          </div>
        </div>

        {/* Section 9 Analytics Cards: Total Marks, Obtained, %, Accuracy %, Time Taken, Counts */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Marks Obtained</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-stone-900 dark:text-stone-50">
              {result.totalMarksAwarded}/{result.maxMarks}
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Score Percentage</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {result.percentage}%
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Attempted Accuracy</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-teal-700 dark:text-teal-400">
              {result.accuracyPercentage}%
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Time Taken</div>
            <div className="mt-1 flex items-center gap-1.5 font-mono tabular-nums text-xl font-bold text-stone-900 dark:text-stone-50">
              <Clock className="h-4 w-4 text-stone-400" />
              {formatBoardTimer(result.timeTakenSeconds)}
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Correct / Partial</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {result.correctCount} / {result.partialCount}
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-4">
            <div className="text-xs text-stone-500 dark:text-stone-400">Incorrect / Unattempted</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-rose-600 dark:text-rose-400">
              {result.incorrectCount} / {result.unattemptedCount}
            </div>
          </div>
        </div>

        {/* Section-Wise A / B / C / D Breakdown */}
        <div className="space-y-3 pt-2 border-t border-stone-100 dark:border-stone-800">
          <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
            Section-Wise Breakdown (8×1M + 3×2M + 2×3M + 2×5M = 30 Marks)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {result.sectionBreakdown.map((sec) => (
              <div
                key={sec.section}
                className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-[#1c1a17]/70 p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-stone-800 dark:text-stone-100 truncate pr-2">
                    Sec {sec.section} ({sec.questionCount}Q)
                  </span>
                  <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 shrink-0">
                    {sec.marksAwarded}/{sec.maxMarks} ({sec.percentage}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                  <div
                    className="h-full bg-emerald-600"
                    style={{ width: `${sec.percentage}%` }}
                  />
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {sec.correctCount} full · {sec.partialCount} partial · {sec.incorrectCount} wrong ·{' '}
                  {sec.unattemptedCount} skipped
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weak Topics Analysis */}
        <div className="space-y-3 pt-2 border-t border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              Weak Topics Analysis (&lt;75% score)
            </h2>
          </div>

          {result.weakTopics.length === 0 ? (
            <div className="rounded-xl border border-emerald-600/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
              Strong performance across all tested {subMeta.name} topics — every topic scored 75% or above.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {result.weakTopics.map((wt) => (
                <div
                  key={`${wt.chapterId}-${wt.topic}`}
                  className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-stone-500 dark:text-stone-400">
                      Chapter {wt.chapterId}
                    </div>
                    <div className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                      {wt.topic}
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                      {wt.accuracy}%
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">
                      {wt.marksAwarded}/{wt.marksMax}M
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Solutions & Stepwise Review */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Detailed Solutions &amp; Marking Evaluation ({filteredQuestions.length} Questions)
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'A', 'B', 'C', 'D'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors ${
                  sectionFilter === sec
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300'
                }`}
              >
                {sec === 'ALL' ? 'All Sections' : `Sec ${sec}`}
              </button>
            ))}

            {(
              [
                ['all', 'All'],
                ['correct', 'Full'],
                ['partial', 'Partial'],
                ['incorrect', 'Wrong'],
                ['unattempted', 'Skipped'],
              ] as Array<[StatusFilter, string]>
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors ${
                  statusFilter === val
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {filteredQuestions.map((q) => {
            const ev = result.evaluations[q.id];
            const resp = result.responses[q.id];
            const status = ev?.status ?? 'unattempted';
            const creditedMap = ev?.creditedPointIds ?? {};

            const statusMeta =
              status === 'correct'
                ? {
                    label: 'Full Marks',
                    Icon: CheckCircle2,
                    color: 'text-emerald-700 dark:text-emerald-400',
                  }
                : status === 'partial'
                  ? {
                      label: 'Partial Credit',
                      Icon: MinusCircle,
                      color: 'text-amber-700 dark:text-amber-400',
                    }
                  : status === 'incorrect'
                    ? {
                        label: 'Zero Marks',
                        Icon: XCircle,
                        color: 'text-rose-600 dark:text-rose-400',
                      }
                    : {
                        label: 'Unattempted',
                        Icon: FileText,
                        color: 'text-stone-500 dark:text-stone-400',
                      };
            const StatusIcon = statusMeta.Icon;

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
                  <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                      Q.{q.questionNumber}
                    </span>{' '}
                    · Section {q.section} · Ch {q.chapterId} ({q.topic}) · {q.competencyTag}
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.color}`}
                    >
                      <StatusIcon className="h-4 w-4" />
                      {statusMeta.label}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-stone-900 dark:text-stone-100">
                      {ev?.marksAwarded ?? 0}/{q.marks} M
                    </span>
                  </div>
                </div>

                <div className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line">
                  {q.prompt}
                </div>

                {q.diagramId && (
                  <BoardPaperDiagram
                    diagramId={q.diagramId}
                    caption={q.diagramCaption}
                  />
                )}

                {(q.kind === 'mcq' || q.kind === 'assertion-reason') && q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isCorrectOpt = oIdx === q.correctIndex;
                      const isStudentOpt = resp?.selectedOptionIndex === oIdx;
                      let cls =
                        'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300';
                      if (isCorrectOpt) {
                        cls =
                          'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 font-semibold';
                      } else if (isStudentOpt && !isCorrectOpt) {
                        cls =
                          'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                      }
                      return (
                        <div key={oIdx} className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${cls}`}>
                          <span className="font-mono font-bold mr-2">
                            ({String.fromCharCode(65 + oIdx)})
                          </span>
                          {opt}
                          {isStudentOpt ? ' · Your choice' : ''}
                          {isCorrectOpt ? ' · Correct' : ''}
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.kind !== 'mcq' && q.kind !== 'assertion-reason' && (
                  <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1c1a17] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      Your Written Answer ({q.solution?.markingScheme.length ?? 0} Marking Points)
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-stone-800 dark:text-stone-200 whitespace-pre-line">
                      {resp?.subjectiveText?.trim()
                        ? resp.subjectiveText
                        : 'No written response submitted.'}
                    </p>
                  </div>
                )}

                {q.solution &&
                  renderSolutionDetailsBlock(
                    q.solution,
                    creditedMap,
                    q.id,
                    q.kind !== 'mcq' && q.kind !== 'assertion-reason'
                  )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
