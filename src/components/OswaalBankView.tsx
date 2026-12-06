import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  FileText,
  FileUp,
  Filter,
  Play,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  DifficultyLevel,
  EnrichedQuestion,
  ImportedPdfRecord,
  MarksValue,
  OswaalCategory,
  PracticeSourceOrigin,
  QuizQuestion,
} from '../types/science';
import {
  CHAPTERS,
  OSWAAL_CATEGORIES,
  filterQuestions,
  getAvailableYearTags,
} from '../utils/questionBank';
import { getPdfBlob } from '../utils/storage';
import { ImportModal } from './ImportModal';

interface OswaalBankViewProps {
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  importedPdfs: ImportedPdfRecord[];
  onQuestionsImported: (questions: QuizQuestion[]) => void;
  onPdfAdded: (record: ImportedPdfRecord) => void;
  onDeletePdf: (id: string) => void;
  onClearImportedQuestions: () => void;
  hasUserImportedQuestions: boolean;
  onLaunchFilteredQuiz: (title: string, items: EnrichedQuestion[]) => void;
  bankVersion: number;
}

export function OswaalBankView({
  bookmarks,
  onToggleBookmark,
  importedPdfs,
  onQuestionsImported,
  onPdfAdded,
  onDeletePdf,
  onClearImportedQuestions,
  hasUserImportedQuestions,
  onLaunchFilteredQuiz,
  bankVersion,
}: OswaalBankViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<OswaalCategory | 'all'>('all');
  const [chapterId, setChapterId] = useState<number | 'all'>('all');
  const [topic, setTopic] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [marks, setMarks] = useState<MarksValue | 'all'>('all');
  const [year, setYear] = useState<string>('all');
  const [sourceOrigin, setSourceOrigin] = useState<PracticeSourceOrigin | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [pageSize, setPageSize] = useState<number>(25);
  const [importOpen, setImportOpen] = useState<boolean>(false);

  // Embedded PDF viewer modal
  const [viewingPdf, setViewingPdf] = useState<{
    record: ImportedPdfRecord;
    url: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (viewingPdf) URL.revokeObjectURL(viewingPdf.url);
    };
  }, [viewingPdf]);

  const yearTags = useMemo(() => getAvailableYearTags(), [bankVersion]);

  const availableTopics = useMemo(() => {
    if (chapterId === 'all') return [];
    return CHAPTERS.find((c) => c.id === chapterId)?.topics ?? [];
  }, [chapterId]);

  const filteredItems = useMemo(() => {
    return filterQuestions({
      chapterId,
      topic: chapterId === 'all' ? 'all' : topic,
      oswaalCategory: selectedCategory,
      difficulty,
      marks,
      year,
      sourceOrigin,
      searchQuery,
    });
  }, [
    chapterId,
    topic,
    selectedCategory,
    difficulty,
    marks,
    year,
    sourceOrigin,
    searchQuery,
    bankVersion,
  ]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setChapterId('all');
    setTopic('all');
    setDifficulty('all');
    setMarks('all');
    setYear('all');
    setSourceOrigin('all');
    setSearchQuery('');
  };

  const handleOpenPdf = async (record: ImportedPdfRecord) => {
    const blob = await getPdfBlob(record.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setViewingPdf({ record, url });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Copyright Attribution Banner */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              CBSE Board Format Practice · 12 Exam Categories
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
              Oswaal Question Bank & Reference Practice
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 max-w-3xl">
              Filter by NCERT textbook exercises, Oswaal-style competency, case-based, source-based,
              Assertion-Reason, HOTS, CBSE Sample Paper, and 1/2/3/5-mark board patterns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] px-4 py-2.5 text-sm font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <FileUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Import / PDF Organizer
            </button>
            <button
              type="button"
              disabled={filteredItems.length === 0}
              onClick={() =>
                onLaunchFilteredQuiz(
                  selectedCategory === 'all'
                    ? 'Oswaal-Style Reference Practice'
                    : `${selectedCategory} Practice`,
                  filteredItems.slice(0, 30)
                )
              }
              className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              <Play className="h-4 w-4" />
              Quiz Filtered ({Math.min(30, filteredItems.length)} Qs)
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-3.5 flex items-start gap-2.5 text-xs text-stone-600 dark:text-stone-300">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
          <div>
            <strong>Copyright & Source Attribution Notice:</strong> No copyrighted Oswaal pages or
            answer keys are reproduced. Built-in questions are strictly labeled either{' '}
            <strong>NCERT</strong> or <strong>Oswaal-Style Original</strong> (independently written
            to CBSE patterns). You may import your own legally obtained study files or organize
            personal PDFs locally as <strong>User Imported</strong>.
          </div>
        </div>
      </div>

      {/* 12 Category Tabs */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          <span>12 Exam Categories</span>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="text-emerald-700 dark:text-emerald-400 hover:underline normal-case font-semibold"
            >
              Show All Categories
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
              selectedCategory === 'all'
                ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            All Categories
          </button>
          {OSWAAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                selectedCategory === cat
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 7-Way Advanced Filter Grid */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
            <Filter className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Advanced Question Filters
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Chapter
            </label>
            <select
              value={chapterId === 'all' ? 'all' : String(chapterId)}
              onChange={(e) => {
                const v = e.target.value;
                setChapterId(v === 'all' ? 'all' : Number(v));
                setTopic('all');
              }}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">All 13 Chapters</option>
              {CHAPTERS.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.id}: {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Topic
            </label>
            <select
              value={topic}
              disabled={chapterId === 'all'}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100 disabled:opacity-50"
            >
              <option value="all">
                {chapterId === 'all' ? 'Select Chapter First' : 'All Chapter Topics'}
              </option>
              {availableTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'all')}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">All Levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Marks Weightage
            </label>
            <select
              value={marks === 'all' ? 'all' : String(marks)}
              onChange={(e) =>
                setMarks(
                  e.target.value === 'all' ? 'all' : (Number(e.target.value) as MarksValue)
                )
              }
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">All Marks (1–5)</option>
              <option value="1">1 Mark (Objective / A&R)</option>
              <option value="2">2 Marks (Short Answer I)</option>
              <option value="3">3 Marks (Short Answer II)</option>
              <option value="4">4 Marks (Case / Source-Based)</option>
              <option value="5">5 Marks (Long Answer)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Board Exam Year / Pattern
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">All Years & Patterns</option>
              {yearTags.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Practice Source
            </label>
            <select
              value={sourceOrigin}
              onChange={(e) =>
                setSourceOrigin(e.target.value as PracticeSourceOrigin | 'all')
              }
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="all">All Sources</option>
              <option value="NCERT">NCERT Textbook / Exemplar</option>
              <option value="Oswaal-Style Original">Oswaal-Style Original</option>
              <option value="User Imported">User Imported Material</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
              Keyword Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reaction, formula, defect, theorem, source..."
                className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] pl-9 pr-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Saved Local PDF Study Organizer Shelf (if user added PDFs) */}
      {(importedPdfs.length > 0 || hasUserImportedQuestions) && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              Your Authorized Imported Material & PDF Study Shelf
            </h2>
            {hasUserImportedQuestions && (
              <button
                type="button"
                onClick={onClearImportedQuestions}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
              >
                Remove Imported Questions
              </button>
            )}
          </div>

          {importedPdfs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {importedPdfs.map((pdf) => (
                <div
                  key={pdf.id}
                  className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-[#1c1a17] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                      <FileText className="h-4 w-4 text-amber-600 shrink-0" />
                      <span className="truncate">{pdf.fileName}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 truncate">
                      Ch {pdf.chapterId} · {pdf.category} · {pdf.sourceAttribution}
                    </div>
                    {pdf.notes && (
                      <div className="mt-0.5 text-xs text-stone-600 dark:text-stone-300 truncate">
                        {pdf.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenPdf(pdf)}
                      className="rounded-lg border border-stone-300 dark:border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-200 dark:hover:bg-stone-800 inline-flex items-center gap-1"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePdf(pdf.id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10"
                      aria-label="Delete PDF record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
        <span>
          Showing{' '}
          <strong className="font-mono tabular-nums text-stone-900 dark:text-stone-100">
            {Math.min(pageSize, filteredItems.length)}
          </strong>{' '}
          of{' '}
          <strong className="font-mono tabular-nums text-stone-900 dark:text-stone-100">
            {filteredItems.length}
          </strong>{' '}
          matching questions
        </span>
      </div>

      {/* Question Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-10 text-center space-y-3">
          <div className="text-base font-semibold text-stone-800 dark:text-stone-200">
            No questions match this filter combination.
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.slice(0, pageSize).map((q, idx) => {
            const isRevealed = Boolean(revealedIds[q.id]);
            const isBookmarked = bookmarks.includes(q.id);
            return (
              <div
                key={q.id}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                      #{idx + 1}
                    </span>{' '}
                    · Ch {q.chapterId} · {q.topic} ·{' '}
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {q.oswaalCategory}
                    </span>{' '}
                    · <span className="font-mono font-semibold">{q.marks}M</span> ·{' '}
                    <span className="capitalize">{q.difficulty}</span> · {q.normalizedYear} ·{' '}
                    <span className="font-semibold text-stone-700 dark:text-stone-300">
                      {q.sourceOrigin}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                      isBookmarked
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                        : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                    }`}
                    aria-label="Toggle bookmark"
                  >
                    <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                {q.casePassage && (
                  <div className="rounded-lg bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-3.5 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                      Source / Case Passage:{' '}
                    </span>
                    {q.casePassage}
                  </div>
                )}

                <p className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line leading-relaxed">
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = optIdx === q.correctIndex;
                    return (
                      <div
                        key={`${q.id}-opt-${optIdx}`}
                        className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                          isRevealed && isCorrect
                            ? 'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold'
                            : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
                        }`}
                      >
                        <span className="font-mono font-semibold mr-2">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    {isRevealed
                      ? 'Hide Answer & Marking Scheme'
                      : 'Reveal Answer, Explanation & Marking Scheme'}
                  </button>
                  <span className="text-[11px] text-stone-500 dark:text-stone-400">
                    Attribution: {q.sourceAttribution}
                  </span>
                </div>

                {isRevealed && (
                  <div className="rounded-xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-600/20 p-4 space-y-2.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Correct Key: {String.fromCharCode(65 + q.correctIndex)}
                    </div>
                    <p className="leading-relaxed">{q.explanation}</p>
                    {q.markingSchemePoints && q.markingSchemePoints.length > 0 && (
                      <div className="pt-2 border-t border-emerald-600/20 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          CBSE Stepwise Marking Scheme ({q.marks} Marks)
                        </div>
                        <ul className="space-y-1 text-xs">
                          {q.markingSchemePoints.map((pt, i) => (
                            <li key={i}>• {pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {pageSize < filteredItems.length && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setPageSize((prev) => prev + 25)}
                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-5 py-2.5 text-sm font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                Load More Questions ({filteredItems.length - pageSize} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Import Modal */}
      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onQuestionsImported={onQuestionsImported}
        onPdfAdded={onPdfAdded}
      />

      {/* In-App PDF Viewer Modal */}
      {viewingPdf && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex h-[85vh] w-full max-w-5xl flex-col rounded-2xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 px-5 py-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {viewingPdf.record.fileName}
                </h3>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {viewingPdf.record.sourceAttribution}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(viewingPdf.url);
                  setViewingPdf(null);
                }}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                aria-label="Close PDF viewer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={viewingPdf.record.fileName}
              src={viewingPdf.url}
              className="h-full w-full flex-1 bg-stone-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
