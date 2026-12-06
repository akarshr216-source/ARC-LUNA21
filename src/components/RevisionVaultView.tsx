import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  Layers,
  Play,
  RotateCw,
  Star,
} from 'lucide-react';
import { QuizConfig } from '../types/science';
import { CHAPTERS, getAllQuestions } from '../utils/questionBank';

interface RevisionVaultViewProps {
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  masteredFlashcards: string[];
  onToggleMasteredFlashcard: (cardId: string) => void;
  onStartPresetQuiz: (config: QuizConfig) => void;
}

type VaultTab = 'important' | 'pyq' | 'flashcards' | 'bookmarks';

export function RevisionVaultView({
  bookmarks,
  onToggleBookmark,
  masteredFlashcards,
  onToggleMasteredFlashcard,
  onStartPresetQuiz,
}: RevisionVaultViewProps) {
  const [activeTab, setActiveTab] = useState<VaultTab>('important');
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const allQuestions = useMemo(() => getAllQuestions(), []);

  const importantList = useMemo(() => {
    return allQuestions.filter(
      (q) =>
        (q.isImportant || q.type === 'important' || q.marks >= 2) &&
        (chapterFilter === 'all' || q.chapterId === chapterFilter)
    );
  }, [allQuestions, chapterFilter]);

  const pyqList = useMemo(() => {
    return allQuestions.filter(
      (q) =>
        (q.isPYQ || q.type === 'pyq') &&
        (chapterFilter === 'all' || q.chapterId === chapterFilter)
    );
  }, [allQuestions, chapterFilter]);

  const bookmarkedList = useMemo(() => {
    const set = new Set(bookmarks);
    return allQuestions.filter(
      (q) =>
        set.has(q.id) &&
        (chapterFilter === 'all' || q.chapterId === chapterFilter)
    );
  }, [allQuestions, bookmarks, chapterFilter]);

  const allFlashcards = useMemo(() => {
    return CHAPTERS.filter(
      (c) => chapterFilter === 'all' || c.id === chapterFilter
    ).flatMap((c) =>
      c.flashcards.map((fc) => ({
        ...fc,
        chapterId: c.id,
        chapterTitle: c.title,
      }))
    );
  }, [chapterFilter]);

  const activeQuestionList =
    activeTab === 'important'
      ? importantList
      : activeTab === 'pyq'
      ? pyqList
      : bookmarkedList;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Revision Vault & Exam Bank
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-1">
            Important Questions, PYQ-Style, Flashcards & Bookmarks
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={chapterFilter === 'all' ? 'all' : String(chapterFilter)}
            onChange={(e) =>
              setChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
          >
            <option value="all">All 13 Chapters</option>
            {CHAPTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Ch {ch.id}: {ch.title}
              </option>
            ))}
          </select>

          {activeTab !== 'flashcards' && activeQuestionList.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onStartPresetQuiz({
                  title:
                    activeTab === 'important'
                      ? 'Important Questions Drill'
                      : activeTab === 'pyq'
                      ? 'CBSE PYQ-Style Drill'
                      : 'Bookmarked Questions Revision',
                  source:
                    activeTab === 'important'
                      ? 'important'
                      : activeTab === 'pyq'
                      ? 'pyq'
                      : 'bookmarks',
                  chapterId: chapterFilter === 'all' ? undefined : chapterFilter,
                  mode: 'practice',
                  questionCount: Math.min(30, activeQuestionList.length),
                  timerEnabled: true,
                  durationSeconds: Math.min(30, activeQuestionList.length) * 60,
                  negativeMarking: false,
                  negativeMarkValue: 0.25,
                  marksPerCorrect: 1,
                  shuffleQuestions: true,
                  shuffleOptions: true,
                })
              }
              className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Play className="h-4 w-4" />
              Quiz This Set
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'important', label: `Important Questions (${importantList.length})`, Icon: Star },
            { id: 'pyq', label: `Previous-Year Style Qs (${pyqList.length})`, Icon: Award },
            { id: 'flashcards', label: `Revision Flashcards (${allFlashcards.length})`, Icon: Layers },
            { id: 'bookmarks', label: `Bookmarks (${bookmarkedList.length})`, Icon: Bookmark },
          ] as const
        ).map((t) => {
          const Icon = t.Icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`whitespace-nowrap inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors ${
                activeTab === t.id
                  ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                  : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'flashcards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allFlashcards.map((card) => {
            const isFlipped = Boolean(flippedIds[card.id]);
            const isMastered = masteredFlashcards.includes(card.id);
            return (
              <div key={card.id} className="space-y-2">
                <div
                  onClick={() =>
                    setFlippedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFlippedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }));
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="perspective-1000 h-52 w-full cursor-pointer focus:outline-none"
                >
                  <div
                    className={`relative h-full w-full transition-transform duration-500 transform-style-3d ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    <div className="absolute inset-0 backface-hidden rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                        <span className="truncate font-semibold">
                          Ch {card.chapterId} · {card.topic}
                        </span>
                        <RotateCw className="h-3.5 w-3.5 shrink-0" />
                      </div>
                      <div className="text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                        {card.front}
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                        Tap to reveal
                      </div>
                    </div>

                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/40 p-5 flex flex-col justify-between">
                      <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                        Ch {card.chapterId} · Key Answer
                      </div>
                      <div className="text-xs sm:text-sm text-stone-800 dark:text-stone-100 leading-relaxed overflow-y-auto">
                        {card.back}
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400">
                        Tap to flip back
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onToggleMasteredFlashcard(card.id)}
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded ${
                      isMastered
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isMastered ? 'Mastered' : 'Mark Mastered'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeQuestionList.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-10 text-center text-sm text-stone-600 dark:text-stone-300">
          {activeTab === 'bookmarks'
            ? 'No bookmarked questions yet. Tap the bookmark icon on any question while studying or taking a quiz to save it here.'
            : 'No questions found for this chapter filter.'}
        </div>
      ) : (
        <div className="space-y-4">
          {activeQuestionList.slice(0, 50).map((q, idx) => {
            const isRevealed = Boolean(revealedIds[q.id]);
            const isBookmarked = bookmarks.includes(q.id);
            return (
              <div
                key={q.id}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                      #{idx + 1}
                    </span>{' '}
                    · Ch {q.chapterId} · {q.topic} · {q.normalizedYear} ·{' '}
                    <span className="font-mono">{q.marks}M</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    className={`p-1.5 rounded-lg ${
                      isBookmarked
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                        : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                    }`}
                    aria-label="Toggle bookmark"
                  >
                    <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <p className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line">
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={`${q.id}-vault-${optIdx}`}
                      className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                        isRevealed && optIdx === q.correctIndex
                          ? 'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
                      }`}
                    >
                      <span className="font-mono font-semibold mr-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  {isRevealed ? 'Hide Answer & Explanation' : 'Reveal Answer & Explanation'}
                </button>

                {isRevealed && (
                  <div className="rounded-lg bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-600/20 p-3.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
