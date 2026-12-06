import React from 'react';
import {
  ArrowRight,
  Award,
  Clock,
  Download,
  Eye,
  FileText,
  History,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  BoardPaperLevel,
  SubjectId,
  SubjectMiniAttemptResult,
} from '../types/science';
import { formatBoardTimer } from '../utils/boardPapers';
import { loadSubjectMiniDraft } from '../utils/storage';
import {
  MINI_LEVEL_LABELS,
  SUBJECT_MINI_META,
  getPapersForSubject,
} from '../utils/subjectMiniPapers';
import { SUBJECT_THEME } from './SubjectBadge';

const SUBJECT_ORDER: SubjectId[] = ['biology', 'physics', 'chemistry'];

interface ScienceSubjectCardsStripProps {
  subjectMiniAttempts?: Record<SubjectId, SubjectMiniAttemptResult[]>;
  onSelectSubject: (subject: SubjectId) => void;
}

export function ScienceSubjectCardsStrip({
  subjectMiniAttempts,
  onSelectSubject,
}: ScienceSubjectCardsStripProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Subject-Wise 30-Minute Mini Exams · Easy, Medium &amp; Hard
          </div>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
            SCIENCE SUBJECT-WISE TESTS
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-300 max-w-3xl">
            Practise focused 15-question, 30-mark, 30-minute tests separately for Biology, Physics, and Chemistry across three independent difficulty levels.
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400 whitespace-nowrap">
          9 Independent Papers · 135 Unique Qs
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SUBJECT_ORDER.map((subId) => {
          const theme = SUBJECT_THEME[subId];
          const Icon = theme.Icon;
          const meta = SUBJECT_MINI_META[subId];
          const attempts = subjectMiniAttempts?.[subId] ?? [];
          const bestAttempt = attempts.reduce<SubjectMiniAttemptResult | null>(
            (best, curr) =>
              !best || curr.totalMarksAwarded > best.totalMarksAwarded ? curr : best,
            null
          );

          return (
            <button
              key={subId}
              type="button"
              onClick={() => onSelectSubject(subId)}
              className={`group text-left flex flex-col justify-between rounded-2xl border bg-white dark:bg-[#25221e] p-5 sm:p-6 transition-all hover:border-stone-400 dark:hover:border-stone-600 ${theme.accentBorder}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className={`inline-flex items-center gap-1.5 ${theme.accentText}`}>
                    <Icon className="h-4 w-4" />
                    {meta.chaptersLine.split('·')[0].trim()}
                  </span>
                  <span className="font-mono text-stone-500 dark:text-stone-400">
                    3 Papers · 30 Min
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
                  {meta.upperTitle}
                </h3>

                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  {meta.summary}
                </p>

                <div className="text-xs font-mono text-stone-500 dark:text-stone-400 border-t border-stone-100 dark:border-stone-800 pt-2.5">
                  Easy · Medium · Hard · 15 Qs · 30 Marks each
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 text-xs font-semibold">
                <span className="text-stone-600 dark:text-stone-300 font-mono tabular-nums">
                  {bestAttempt
                    ? `Best: ${bestAttempt.totalMarksAwarded}/30 (${attempts.length} run${attempts.length === 1 ? '' : 's'})`
                    : 'No attempts yet'}
                </span>
                <span className={`inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform ${theme.accentText}`}>
                  Open {meta.name} Papers
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface SubjectMiniTestsViewProps {
  selectedSubject: SubjectId;
  onSelectSubject: (subject: SubjectId) => void;
  subjectMiniAttempts: Record<SubjectId, SubjectMiniAttemptResult[]>;
  onStartTest: (subject: SubjectId, level: BoardPaperLevel, forceFresh?: boolean) => void;
  onViewResults: (attempt: SubjectMiniAttemptResult) => void;
  onReviewAnswers: (subject: SubjectId, level: BoardPaperLevel) => void;
  onDownloadPdf: (subject: SubjectId, level: BoardPaperLevel) => void;
}

export function SubjectMiniTestsView({
  selectedSubject,
  onSelectSubject,
  subjectMiniAttempts,
  onStartTest,
  onViewResults,
  onReviewAnswers,
  onDownloadPdf,
}: SubjectMiniTestsViewProps) {
  const activeMeta = SUBJECT_MINI_META[selectedSubject];
  const activeTheme = SUBJECT_THEME[selectedSubject];
  const ActiveIcon = activeTheme.Icon;
  const papers = getPapersForSubject(selectedSubject);
  const subjectAttempts = [...(subjectMiniAttempts[selectedSubject] ?? [])].reverse();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Main Section Title + Three Subject Cards (BIOLOGY | PHYSICS | CHEMISTRY) */}
      <section className="space-y-5">
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 sm:p-7 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                CBSE Class 10 Science (086) · Official 2026–27 Syllabus
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
                SCIENCE SUBJECT-WISE TESTS
              </h1>
              <p className="text-sm text-stone-600 dark:text-stone-300 max-w-3xl">
                Choose a subject card below to open its three independent Easy, Medium, and Hard 30-minute practice examinations with separate answer keys, marking schemes, and subject-wise result tracking.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0 text-center">
              <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5">
                <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-50">
                  15
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">Questions</div>
              </div>
              <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5">
                <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-50">
                  30
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">Max Marks</div>
              </div>
              <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5">
                <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-50">
                  30m
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">Timer</div>
              </div>
            </div>
          </div>

          {/* Pattern Clarification Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300">
            <div>
              <strong className="font-mono text-stone-900 dark:text-stone-100">8 × 1M</strong> MCQs (8M)
            </div>
            <div>
              <strong className="font-mono text-stone-900 dark:text-stone-100">3 × 2M</strong> Short Answer (6M)
            </div>
            <div>
              <strong className="font-mono text-stone-900 dark:text-stone-100">2 × 3M</strong> Application (6M)
            </div>
            <div>
              <strong className="font-mono text-stone-900 dark:text-stone-100">2 × 5M</strong> Competency/HOTS (10M)
            </div>
          </div>
        </div>

        {/* Three Subject Selector Cards: BIOLOGY | PHYSICS | CHEMISTRY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SUBJECT_ORDER.map((subId) => {
            const theme = SUBJECT_THEME[subId];
            const Icon = theme.Icon;
            const meta = SUBJECT_MINI_META[subId];
            const isSelected = selectedSubject === subId;
            const attemptsCount = (subjectMiniAttempts[subId] ?? []).length;

            return (
              <button
                key={subId}
                type="button"
                onClick={() => onSelectSubject(subId)}
                className={`text-left rounded-2xl border p-5 transition-all bg-white dark:bg-[#25221e] ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                    : 'border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={`inline-flex items-center gap-1.5 ${theme.accentText}`}>
                    <Icon className="h-4 w-4" />
                    {meta.name}
                  </span>
                  <span className="font-mono tabular-nums text-stone-500 dark:text-stone-400">
                    {attemptsCount} saved test{attemptsCount === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="mt-1.5 font-display text-xl font-bold text-stone-900 dark:text-stone-50">
                  {meta.upperTitle}
                </div>
                <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {meta.chaptersLine}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Subject's Three Difficulty Cards (EASY | MEDIUM | HARD — 30 Minutes) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ActiveIcon className={`h-5 w-5 ${activeTheme.accentText}`} />
            <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-50">
              {activeMeta.name} Mini Question Papers (Easy · Medium · Hard)
            </h2>
          </div>
          <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
            {activeMeta.chaptersLine}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {papers.map((paper) => {
            const lvlMeta = MINI_LEVEL_LABELS[paper.level];
            const draft = loadSubjectMiniDraft(paper.subject, paper.level);
            const latestAttempt = [...(subjectMiniAttempts[paper.subject] ?? [])]
              .reverse()
              .find((a) => a.level === paper.level);

            const levelButtonClass =
              paper.level === 'easy'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : paper.level === 'medium'
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-teal-600 hover:bg-teal-700 text-white';

            return (
              <article
                key={paper.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 sm:p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-stone-700 dark:text-stone-200">
                      {lvlMeta.tag}
                    </span>
                    <span className="font-mono text-stone-500 dark:text-stone-400 whitespace-nowrap">
                      {paper.paperCode}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-stone-900 dark:text-stone-50">
                    {lvlMeta.heading}
                  </h3>

                  {/* Explicit Card Specs */}
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-2.5 text-center text-xs">
                    <div>
                      <div className="font-mono tabular-nums font-bold text-stone-900 dark:text-stone-100">
                        {paper.questionCount}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-stone-400">
                        Questions
                      </div>
                    </div>
                    <div>
                      <div className="font-mono tabular-nums font-bold text-stone-900 dark:text-stone-100">
                        {paper.maxMarks}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-stone-400">
                        Max Marks
                      </div>
                    </div>
                    <div>
                      <div className="font-mono tabular-nums font-bold text-stone-900 dark:text-stone-100 inline-flex items-center gap-1 justify-center">
                        <Clock className="h-3 w-3 text-stone-400" />
                        {draft
                          ? formatBoardTimer(draft.remainingSeconds).slice(3)
                          : '30:00'}
                      </div>
                      <div className="text-[10px] text-stone-500 dark:text-stone-400">
                        {draft ? 'Saved Timer' : 'Countdown'}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {lvlMeta.focus}
                  </p>

                  {latestAttempt && (
                    <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-3 py-2 flex items-center justify-between text-xs">
                      <span className="text-stone-600 dark:text-stone-300 font-medium">
                        Last score
                      </span>
                      <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {latestAttempt.totalMarksAwarded}/30 ({latestAttempt.percentage}%)
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartTest(paper.subject, paper.level, false)}
                      className={`flex-1 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${levelButtonClass}`}
                    >
                      <Play className="h-4 w-4" />
                      {draft ? 'Resume & Submit' : 'Start Test'}
                    </button>
                    {draft && (
                      <button
                        type="button"
                        onClick={() => onStartTest(paper.subject, paper.level, true)}
                        title="Discard saved draft and restart 30:00 timer"
                        className="whitespace-nowrap inline-flex items-center justify-center gap-1 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onReviewAnswers(paper.subject, paper.level)}
                      className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Review Answers
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadPdf(paper.subject, paper.level)}
                      className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF
                    </button>
                  </div>

                  {latestAttempt && (
                    <button
                      type="button"
                      onClick={() => onViewResults(latestAttempt)}
                      className="w-full whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <Award className="h-3.5 w-3.5" />
                      View Results ({latestAttempt.totalMarksAwarded}/30 · {latestAttempt.accuracyPercentage}% Acc)
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Separate Stored Subject Results Section */}
      <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              {activeMeta.name} Stored Test Results
            </h2>
          </div>
          <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
            {subjectAttempts.length} attempt{subjectAttempts.length === 1 ? '' : 's'}
          </span>
        </div>

        {subjectAttempts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 dark:border-stone-700 p-6 text-center text-sm text-stone-500 dark:text-stone-400">
            No completed {activeMeta.name} mini-tests yet. Click Start Test on Easy, Medium, or Hard above to launch a 30-minute timed test.
          </div>
        ) : (
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {subjectAttempts.map((att) => (
              <div
                key={att.attemptId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
                    <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    {att.paperTitle}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {new Date(att.completedAt).toLocaleString()} · Time:{' '}
                    <span className="font-mono tabular-nums">
                      {formatBoardTimer(att.timeTakenSeconds)}
                    </span>{' '}
                    · Accuracy: {att.accuracyPercentage}% · Weak topics:{' '}
                    {att.weakTopics.length > 0
                      ? att.weakTopics
                          .slice(0, 2)
                          .map((w) => w.topic)
                          .join(', ')
                      : 'None'}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="font-mono tabular-nums text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {att.totalMarksAwarded}/{att.maxMarks} ({att.percentage}%)
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewResults(att)}
                    className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
                  >
                    View Results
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
