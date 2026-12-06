import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Download,
  FileDown,
  Play,
  Printer,
} from 'lucide-react';
import {
  BoardPaper,
  BoardPaperLevel,
  BoardPaperQuestion,
  BoardSolutionDetails,
  MarkingPoint,
} from '../types/science';
import { BOARD_LEVEL_META } from '../utils/boardPapers';
import { BoardPaperDiagram } from './BoardPaperDiagram';

export type SolutionDocMode = 'paper' | 'answer-key' | 'marking-scheme' | 'complete';

interface BoardPaperSolutionViewProps {
  paper: BoardPaper;
  initialMode?: SolutionDocMode;
  autoPrintOnMount?: boolean;
  onSelectLevel: (level: BoardPaperLevel) => void;
  onStartExam: (level: BoardPaperLevel) => void;
  onBack: () => void;
}

export function BoardPaperSolutionView({
  paper,
  initialMode = 'answer-key',
  autoPrintOnMount = false,
  onSelectLevel,
  onStartExam,
  onBack,
}: BoardPaperSolutionViewProps) {
  const [mode, setMode] = useState<SolutionDocMode>(initialMode);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!autoPrintOnMount) return;
    const t = window.setTimeout(() => {
      window.print();
    }, 350);
    return () => window.clearTimeout(t);
  }, [autoPrintOnMount, paper.id]);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadOfflineHtml = () => {
    if (!sheetRef.current) return;
    const title = `${paper.paperCode.replace(/\//g, '-')}-${mode}`;
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${paper.title} — ${mode.toUpperCase()}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111827; background: #fff; margin: 24px auto; max-width: 860px; line-height: 1.5; padding: 0 16px; }
  h1,h2,h3 { margin: 0.4em 0; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
  th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; vertical-align: top; }
  th { background: #f3f4f6; }
  figure { border: 1px solid #d1d5db; border-radius: 8px; padding: 10px; margin: 10px 0; text-align: center; }
  svg { max-width: 400px; height: auto; }
  @media print { @page { size: A4; margin: 14mm; } .print-page-break { page-break-before: always; break-before: page; } }
</style>
</head>
<body>${sheetRef.current.innerHTML}</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const showPaper = mode === 'paper' || mode === 'complete';
  const showAnswerKey = mode === 'answer-key' || mode === 'complete';
  const showMarkingScheme = mode === 'marking-scheme' || mode === 'complete';

  const renderPaperQuestion = (q: BoardPaperQuestion) => (
    <div
      key={q.id}
      className="print-avoid-break py-3.5 border-b border-stone-200 dark:border-stone-700 print:border-stone-300 space-y-2"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 text-sm leading-relaxed text-stone-900 dark:text-stone-100 print:text-black whitespace-pre-line">
          <span className="font-mono font-bold mr-2">Q.{q.questionNumber}.</span>
          {q.prompt}
        </div>
        <span className="font-mono tabular-nums text-xs font-bold text-stone-700 dark:text-stone-300 print:text-black shrink-0">
          [{q.marks}M]
        </span>
      </div>

      {q.casePassage && (
        <div className="ml-6 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] print:bg-stone-50 print:border-stone-300 p-3 text-xs sm:text-sm leading-relaxed text-stone-800 dark:text-stone-200 print:text-black">
          {q.casePassage}
        </div>
      )}

      {q.diagramId && (
        <div className="ml-6 max-w-md">
          <BoardPaperDiagram diagramId={q.diagramId} caption={q.diagramCaption} />
        </div>
      )}

      {(q.kind === 'mcq' || q.kind === 'assertion-reason') && q.options && (
        <div className="ml-6 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200 print:text-black">
          {q.options.map((opt, idx) => (
            <div key={idx}>
              <span className="font-mono font-semibold mr-1.5">
                ({String.fromCharCode(65 + idx)})
              </span>
              {opt}
            </div>
          ))}
        </div>
      )}

      {q.orAlternative && (
        <div className="ml-6 pt-2 space-y-2">
          <div className="text-center font-mono text-xs font-bold tracking-widest uppercase text-stone-600 dark:text-stone-400 print:text-black">
            OR
          </div>
          <div className="text-sm leading-relaxed text-stone-900 dark:text-stone-100 print:text-black whitespace-pre-line">
            {q.orAlternative.prompt}
          </div>
          {q.orAlternative.diagramId && (
            <div className="max-w-md">
              <BoardPaperDiagram
                diagramId={q.orAlternative.diagramId}
                caption={q.orAlternative.diagramCaption}
              />
            </div>
          )}
        </div>
      )}

      {q.kind === 'case-based' && q.subParts && (
        <div className="ml-6 space-y-2 pt-1 text-sm text-stone-900 dark:text-stone-100 print:text-black">
          {q.subParts.map((sp) => (
            <div key={sp.label} className="space-y-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono font-semibold mr-1.5">({sp.label})</span>
                  {sp.prompt}
                </div>
                <span className="font-mono text-xs font-semibold shrink-0">[{sp.marks}M]</span>
              </div>
              {sp.orAlternative && (
                <div className="pl-5 text-stone-800 dark:text-stone-200 print:text-black">
                  <span className="font-mono font-bold mr-2">OR</span>
                  {sp.orAlternative.prompt}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSolutionEntry = (
    qNumLabel: string,
    marks: number,
    sol: BoardSolutionDetails,
    optionNote?: string
  ) => (
    <div className="print-avoid-break rounded-xl border border-stone-200 dark:border-stone-700 print:border-stone-300 p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-stone-900 dark:text-stone-100 print:text-black">
          {qNumLabel} {optionNote ? `(${optionNote})` : ''}
        </span>
        <span className="font-mono text-stone-500 dark:text-stone-400 print:text-black">
          {marks} Mark{marks > 1 ? 's' : ''} · {sol.ncertConcept}
        </span>
      </div>
      <div className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 print:text-black whitespace-pre-line">
        Answer: {sol.correctAnswer}
      </div>
      <div className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 print:text-black leading-relaxed whitespace-pre-line">
        {sol.detailedExplanation}
      </div>
      {sol.formulaAndCalculation && (
        <div className="font-mono text-xs bg-stone-50 dark:bg-[#1c1a17] print:bg-stone-50 border border-stone-200 dark:border-stone-700 print:border-stone-300 rounded-lg p-2.5 text-stone-800 dark:text-stone-200 print:text-black whitespace-pre-line">
          {sol.formulaAndCalculation}
        </div>
      )}
      {sol.chemicalEquations && sol.chemicalEquations.length > 0 && (
        <div className="font-mono text-xs bg-stone-50 dark:bg-[#1c1a17] print:bg-stone-50 border border-stone-200 dark:border-stone-700 print:border-stone-300 rounded-lg p-2.5 text-stone-800 dark:text-stone-200 print:text-black space-y-0.5">
          {sol.chemicalEquations.map((eq, i) => (
            <div key={i}>{eq}</div>
          ))}
        </div>
      )}
      {sol.diagramId && (
        <div className="max-w-md">
          <BoardPaperDiagram diagramId={sol.diagramId} caption={sol.diagramCaption} />
        </div>
      )}
    </div>
  );

  const collectMarkingRows = (
    q: BoardPaperQuestion
  ): Array<{ label: string; totalMarks: number; points: MarkingPoint[] }> => {
    if (q.kind === 'case-based' && q.subParts) {
      const rows: Array<{ label: string; totalMarks: number; points: MarkingPoint[] }> = [];
      for (const sp of q.subParts) {
        rows.push({
          label: `Q.${q.questionNumber}(${sp.label})`,
          totalMarks: sp.marks,
          points: sp.solution.markingScheme,
        });
        if (sp.orAlternative) {
          rows.push({
            label: `Q.${q.questionNumber}(${sp.label}) [OR]`,
            totalMarks: sp.marks,
            points: sp.orAlternative.solution.markingScheme,
          });
        }
      }
      return rows;
    }

    const rows: Array<{ label: string; totalMarks: number; points: MarkingPoint[] }> = [];
    if (q.solution) {
      rows.push({
        label: `Q.${q.questionNumber}`,
        totalMarks: q.marks,
        points: q.solution.markingScheme,
      });
    }
    if (q.orAlternative) {
      rows.push({
        label: `Q.${q.questionNumber} [OR]`,
        totalMarks: q.marks,
        points: q.orAlternative.solution.markingScheme,
      });
    }
    return rows;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Interactive Toolbar (Hidden in Print/PDF) */}
      <div className="no-print rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Board Papers
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {(['easy', 'medium', 'hard'] as BoardPaperLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onSelectLevel(lvl)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  paper.level === lvl
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {BOARD_LEVEL_META[lvl].cardHeading}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-stone-100 dark:border-stone-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['paper', 'Question Paper (PDF)'],
                ['answer-key', 'Answer Key & Solutions'],
                ['marking-scheme', 'CBSE Marking Scheme'],
                ['complete', 'Complete Pack'],
              ] as Array<[SolutionDocMode, string]>
            ).map(([mId, label]) => (
              <button
                key={mId}
                type="button"
                onClick={() => setMode(mId)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  mode === mId
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                    : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] text-stone-700 dark:text-stone-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              Save / Print PDF (A4)
            </button>
            <button
              type="button"
              onClick={handleDownloadOfflineHtml}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download HTML
            </button>
            <button
              type="button"
              onClick={() => onStartExam(paper.level)}
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
            >
              <Play className="h-3.5 w-3.5" />
              Start Timed Exam
            </button>
          </div>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <div
        ref={sheetRef}
        className="print-sheet rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 sm:p-10 space-y-8 shadow-xs"
      >
        {/* CBSE Paper Header */}
        <header className="text-center border-b-2 border-stone-900 dark:border-stone-200 print:border-black pb-4 space-y-1.5">
          <div className="text-xs font-mono uppercase tracking-widest text-stone-600 dark:text-stone-400 print:text-black">
            {paper.examType} · Paper Code: {paper.paperCode}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 print:text-black">
            {paper.className} — {paper.subjectName}
          </h1>
          <div className="text-sm font-semibold text-stone-700 dark:text-stone-200 print:text-black">
            {paper.title} ({paper.subtitle})
          </div>
          <div className="flex items-center justify-between pt-2 text-xs font-mono font-bold text-stone-900 dark:text-stone-100 print:text-black">
            <span>Time Allowed: 3 Hours</span>
            <span>Maximum Marks: {paper.maxMarks}</span>
          </div>
        </header>

        {/* PART 1: PRINTABLE QUESTION PAPER */}
        {showPaper && (
          <section className="space-y-6">
            <div className="rounded-xl border border-stone-200 dark:border-stone-700 print:border-stone-400 bg-stone-50 dark:bg-[#1c1a17] print:bg-stone-50 p-4 space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 print:text-black">
                General Instructions:
              </h2>
              <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-stone-700 dark:text-stone-300 print:text-black">
                {paper.generalInstructions.map((inst, i) => (
                  <li key={i}>{inst}</li>
                ))}
              </ol>
            </div>

            {paper.sections.map((sec) => {
              const secQs = paper.questions.filter((q) => q.section === sec.id);
              return (
                <div key={sec.id} className="space-y-2">
                  <div className="border-y border-stone-900 dark:border-stone-300 print:border-black py-2 px-3 bg-stone-100 dark:bg-[#1c1a17] print:bg-stone-100 flex items-center justify-between">
                    <h2 className="font-display text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 print:text-black">
                      {sec.title}
                    </h2>
                    <span className="font-mono text-xs font-bold text-stone-700 dark:text-stone-300 print:text-black">
                      {sec.questionRange} · {sec.totalMarks} Marks
                    </span>
                  </div>

                  <div>{secQs.map(renderPaperQuestion)}</div>
                </div>
              );
            })}
          </section>
        )}

        {/* PART 2: SEPARATE ANSWER KEY & DETAILED SOLUTIONS */}
        {showAnswerKey && (
          <section className={`space-y-5 ${showPaper ? 'print-page-break pt-4' : ''}`}>
            <div className="flex items-center justify-between border-b-2 border-stone-900 dark:border-stone-300 print:border-black pb-2">
              <div className="flex items-center gap-2">
                <BookOpenCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-400 print:text-black" />
                <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-50 print:text-black">
                  Official Answer Key &amp; Detailed Solutions — {paper.paperCode}
                </h2>
              </div>
              <span className="font-mono text-xs text-stone-500 print:text-black">
                39 Questions · 80 Marks
              </span>
            </div>

            {/* Quick 1M OMR Key Strip */}
            <div className="rounded-xl border border-stone-200 dark:border-stone-700 print:border-stone-300 p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-200 print:text-black">
                Quick Objective Answer Key (1-Mark MCQs &amp; Assertion-Reason)
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-2 text-xs font-mono">
                {paper.questions
                  .filter((q) => q.kind === 'mcq' || q.kind === 'assertion-reason')
                  .map((q) => (
                    <div
                      key={q.id}
                      className="rounded border border-stone-200 dark:border-stone-700 print:border-stone-300 px-2 py-1 text-center text-stone-900 dark:text-stone-100 print:text-black"
                    >
                      Q{q.questionNumber}:{' '}
                      <strong>
                        {String.fromCharCode(65 + (q.correctIndex ?? 0))}
                      </strong>
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-3">
              {paper.questions.map((q) => {
                if (q.kind === 'case-based' && q.subParts) {
                  return (
                    <div key={q.id} className="space-y-2">
                      {q.subParts.map((sp) => (
                        <React.Fragment key={`${q.id}-${sp.label}`}>
                          {renderSolutionEntry(
                            `Q.${q.questionNumber}(${sp.label})`,
                            sp.marks,
                            sp.solution
                          )}
                          {sp.orAlternative &&
                            renderSolutionEntry(
                              `Q.${q.questionNumber}(${sp.label}) OR`,
                              sp.marks,
                              sp.orAlternative.solution
                            )}
                        </React.Fragment>
                      ))}
                    </div>
                  );
                }

                return (
                  <div key={q.id} className="space-y-2">
                    {q.solution &&
                      renderSolutionEntry(
                        `Q.${q.questionNumber}`,
                        q.marks,
                        q.solution,
                        q.options && q.correctIndex !== undefined
                          ? `Option ${String.fromCharCode(65 + q.correctIndex)}`
                          : undefined
                      )}
                    {q.orAlternative &&
                      renderSolutionEntry(
                        `Q.${q.questionNumber} OR`,
                        q.marks,
                        q.orAlternative.solution
                      )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PART 3: SEPARATE CBSE STEPWISE MARKING SCHEME */}
        {showMarkingScheme && (
          <section
            className={`space-y-4 ${
              showPaper || showAnswerKey ? 'print-page-break pt-4' : ''
            }`}
          >
            <div className="flex items-center justify-between border-b-2 border-stone-900 dark:border-stone-300 print:border-black pb-2">
              <div className="flex items-center gap-2">
                <Download className="h-5 w-5 text-emerald-700 dark:text-emerald-400 print:text-black" />
                <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-50 print:text-black">
                  CBSE Stepwise Marking Scheme &amp; Value Points — {paper.paperCode}
                </h2>
              </div>
              <span className="font-mono text-xs text-stone-500 print:text-black">
                Max Marks: 80
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-stone-100 dark:bg-[#1c1a17] print:bg-stone-100 text-left">
                    <th className="border border-stone-300 dark:border-stone-700 print:border-stone-400 px-3 py-2 font-mono w-28">
                      Q. No.
                    </th>
                    <th className="border border-stone-300 dark:border-stone-700 print:border-stone-400 px-3 py-2">
                      Value Points / Expected Stepwise Answer &amp; Alternatives
                    </th>
                    <th className="border border-stone-300 dark:border-stone-700 print:border-stone-400 px-3 py-2 font-mono text-right w-24">
                      Marks
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paper.questions.flatMap((q) =>
                    collectMarkingRows(q).map((row) => (
                      <tr
                        key={row.label}
                        className="print-avoid-break border-b border-stone-200 dark:border-stone-800 print:border-stone-300"
                      >
                        <td className="border border-stone-300 dark:border-stone-700 print:border-stone-400 px-3 py-2.5 font-mono font-bold align-top text-stone-900 dark:text-stone-100 print:text-black">
                          {row.label}
                        </td>
                        <td className="border border-stone-300 dark:border-stone-700 print:border-stone-400 px-3 py-2.5 align-top text-stone-800 dark:text-stone-200 print:text-black">
                          <ul className="space-y-1.5">
                            {row.points.map((pt) => (
                              <li key={pt.id} className="flex items-start justify-between gap-3">
                                <span>
                                  • {pt.step}
                                  {pt.acceptableAlternatives && (
                                    <span className="block text-[11px] text-stone-500 dark:text-stone-400 print:text-stone-700 pl-3">
                                      Accepted alternative: {pt.acceptableAlternatives}
                                    </span>
                                  )}
                                </span>
                                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 print:text-black shrink-0">
                                  ({pt.marks}M)
                                </span>
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td className="border border-stone-300 dark:border-stone-700 print:border-stone-400 px-3 py-2.5 font-mono font-bold text-right align-top text-stone-900 dark:text-stone-100 print:text-black">
                          {row.totalMarks}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
