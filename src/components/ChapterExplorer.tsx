import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Layers,
  RotateCw,
  Target,
} from 'lucide-react';
import { ChapterMeta, DifficultyLevel, QuestionFormat } from '../types/science';
import { CHAPTERS, getQuestionsByChapter } from '../utils/questionBank';
import { SUBJECT_THEME } from './SubjectBadge';

interface ChapterExplorerProps {
  selectedChapterId: number;
  onSelectChapter: (chapterId: number) => void;
  masteredFlashcards: string[];
  onToggleMasteredFlashcard: (cardId: string) => void;
  bookmarks: string[];
  onToggleBookmark: (questionId: string) => void;
  onLaunchQuiz: (opts: {
    chapterId: number;
    topicFilter?: string;
    typeFilter?: QuestionFormat | 'all';
    difficultyFilter?: DifficultyLevel | 'all';
  }) => void;
}

type ChapterTab = 'overview' | 'concepts' | 'flashcards' | 'bank';

export function ChapterExplorer({
  selectedChapterId,
  onSelectChapter,
  masteredFlashcards,
  onToggleMasteredFlashcard,
  bookmarks,
  onToggleBookmark,
  onLaunchQuiz,
}: ChapterExplorerProps) {
  const [activeTab, setActiveTab] = useState<ChapterTab>('overview');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<QuestionFormat | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const chapter: ChapterMeta = useMemo(
    () => CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0],
    [selectedChapterId]
  );

  const chapterQuestions = useMemo(
    () => getQuestionsByChapter(chapter.id),
    [chapter.id]
  );

  const filteredQuestions = useMemo(() => {
    return chapterQuestions.filter((q) => {
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [chapterQuestions, topicFilter, typeFilter, difficultyFilter]);

  const theme = SUBJECT_THEME[chapter.subject];
  const SubjectIcon = theme.Icon;

  const handleChapterChange = (id: number) => {
    onSelectChapter(id);
    setTopicFilter('all');
    setTypeFilter('all');
    setDifficultyFilter('all');
    setFlippedIds({});
  };

  const toggleFlipCard = (cardId: string) => {
    setFlippedIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const flipAllCards = (showBack: boolean) => {
    const next: Record<string, boolean> = {};
    chapter.flashcards.forEach((fc) => {
      next[fc.id] = showBack;
    });
    setFlippedIds(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Sidebar: 13 Chapters */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 px-1">
          NCERT Chapters (1–13)
        </div>
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {CHAPTERS.map((c) => {
            const active = c.id === chapter.id;
            const cTheme = SUBJECT_THEME[c.subject];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleChapterChange(c.id)}
                className={`shrink-0 lg:w-full text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                  active
                    ? 'border-emerald-600 bg-emerald-600/10 text-stone-900 dark:text-stone-50'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/70'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span className={cTheme.accentText}>
                    Ch {c.id} · {cTheme.label}
                  </span>
                  {active && <ChevronRight className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <div className="mt-0.5 text-sm font-semibold line-clamp-1">
                  {c.title}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-6">
        {/* Chapter Header */}
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${theme.accentText}`}>
                  <SubjectIcon className="h-3.5 w-3.5" />
                  Chapter {chapter.id} · {theme.label}
                </span>
                <span>·</span>
                <span>{chapter.ncertUnit}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{chapterQuestions.length} Questions</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
                {chapter.title}
              </h1>
              <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300 max-w-3xl">
                {chapter.overview}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onLaunchQuiz({ chapterId: chapter.id })}
              className="shrink-0 whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <Target className="h-4 w-4" />
              Practice Chapter Quiz
            </button>
          </div>

          {/* Sub-navigation Tabs */}
          <div className="mt-6 flex flex-wrap gap-2 border-t border-stone-100 dark:border-stone-800 pt-4">
            {(
              [
                { id: 'overview', label: 'Topics & Drills' },
                { id: 'concepts', label: 'Key Concepts & Equations' },
                { id: 'flashcards', label: `Flashcards (${chapter.flashcards.length})` },
                { id: 'bank', label: `Question Bank (${chapterQuestions.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Overview & Topic-wise Quick Launch */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Topic-Wise Study & Quick Quizzes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapter.topics.map((topic, idx) => {
                const count = chapterQuestions.filter((q) => q.topic === topic).length;
                return (
                  <div
                    key={topic}
                    className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-mono text-stone-500 dark:text-stone-400">
                        Topic {chapter.id}.{idx + 1} · {count} Questions
                      </div>
                      <h3 className="mt-1 text-base font-bold text-stone-900 dark:text-stone-100">
                        {topic}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTopicFilter(topic);
                          setActiveTab('bank');
                        }}
                        className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                      >
                        Browse Questions
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchQuiz({ chapterId: chapter.id, topicFilter: topic })
                        }
                        className="whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Quiz Topic
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Key Concepts & Equations */}
        {activeTab === 'concepts' && (
          <div className="space-y-4">
            {chapter.concepts.map((concept) => (
              <div
                key={concept.topic}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  {concept.topic}
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-stone-700 dark:text-stone-200">
                  {concept.summary}
                </p>
                {concept.keyEquationsOrTerms.length > 0 && (
                  <div className="rounded-lg bg-stone-50 dark:bg-[#1c1a17] border border-stone-200/70 dark:border-stone-800 p-3.5 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      Key Equations & Must-Know Terms
                    </div>
                    <ul className="space-y-1 text-xs sm:text-sm font-mono text-stone-800 dark:text-stone-200">
                      {concept.keyEquationsOrTerms.map((eq) => (
                        <li key={eq} className="leading-relaxed">
                          • {eq}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Interactive 3D-Flip Flashcards */}
        {activeTab === 'flashcards' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-stone-600 dark:text-stone-300">
                Click any card to flip between prompt and concise NCERT answer.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => flipAllCards(true)}
                  className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Reveal All Backs
                </button>
                <button
                  type="button"
                  onClick={() => flipAllCards(false)}
                  className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Reset Fronts
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapter.flashcards.map((card) => {
                const isFlipped = Boolean(flippedIds[card.id]);
                const isMastered = masteredFlashcards.includes(card.id);
                return (
                  <div key={card.id} className="space-y-2">
                    <div
                      onClick={() => toggleFlipCard(card.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleFlipCard(card.id);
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
                        {/* Front */}
                        <div className="absolute inset-0 backface-hidden rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 flex flex-col justify-between shadow-xs">
                          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                            <span className="font-medium truncate">{card.topic}</span>
                            <RotateCw className="h-3.5 w-3.5 shrink-0" />
                          </div>
                          <div className="text-base font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                            {card.front}
                          </div>
                          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                            Tap to flip
                          </div>
                        </div>

                        {/* Back */}
                        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/40 p-5 flex flex-col justify-between shadow-xs">
                          <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
                            <span className="font-semibold">Answer / Concept</span>
                            <RotateCw className="h-3.5 w-3.5" />
                          </div>
                          <div className="text-sm leading-relaxed text-stone-800 dark:text-stone-100 overflow-y-auto">
                            {card.back}
                          </div>
                          <div className="text-[11px] text-stone-500 dark:text-stone-400">
                            Tap to flip back
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleMasteredFlashcard(card.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md transition-colors ${
                          isMastered
                            ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                            : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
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
          </div>
        )}

        {/* Tab 4: Chapter Question Browser */}
        {activeTab === 'bank' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
                  Topic
                </label>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
                >
                  <option value="all">All Topics</option>
                  {chapter.topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
                  Question Type
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as QuestionFormat | 'all')}
                  className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
                >
                  <option value="all">All Formats</option>
                  <option value="mcq">Multiple Choice (MCQ)</option>
                  <option value="assertion-reason">Assertion & Reason</option>
                  <option value="true-false">True / False</option>
                  <option value="application">Application-Based</option>
                  <option value="competency">Competency-Based</option>
                  <option value="pyq">Previous-Year Style</option>
                  <option value="important">Important Exam Qs</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-500 dark:text-stone-400 mb-1">
                  Difficulty
                </label>
                <select
                  value={difficultyFilter}
                  onChange={(e) =>
                    setDifficultyFilter(e.target.value as DifficultyLevel | 'all')
                  }
                  className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
                >
                  <option value="all">All Difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
              <span>
                Showing{' '}
                <strong className="font-mono tabular-nums text-stone-900 dark:text-stone-100">
                  {filteredQuestions.length}
                </strong>{' '}
                filtered questions
              </span>
              {filteredQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onLaunchQuiz({
                      chapterId: chapter.id,
                      topicFilter,
                      typeFilter,
                      difficultyFilter,
                    })
                  }
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Run Quiz on Filtered Set
                </button>
              )}
            </div>

            <div className="space-y-3">
              {filteredQuestions.map((q, idx) => {
                const isRevealed = Boolean(revealedIds[q.id]);
                const isBookmarked = bookmarks.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                        <span className="font-mono font-semibold text-stone-800 dark:text-stone-200">
                          Q{idx + 1}
                        </span>{' '}
                        · {q.topic} · <span className="capitalize">{q.type}</span> ·{' '}
                        <span className="capitalize">{q.difficulty}</span> ·{' '}
                        <span className="font-mono">{q.marks}M</span> · {q.sourceOrigin}
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(q.id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isBookmarked
                            ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                            : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                        }`}
                        aria-label="Bookmark question"
                      >
                        <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    {q.casePassage && (
                      <div className="rounded-lg bg-stone-50 dark:bg-[#1c1a17] border border-stone-200 dark:border-stone-800 p-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                        <span className="font-semibold text-stone-900 dark:text-stone-100">
                          Case Context:{' '}
                        </span>
                        {q.casePassage}
                      </div>
                    )}

                    <p className="text-sm sm:text-base font-medium text-stone-900 dark:text-stone-100 whitespace-pre-line leading-relaxed">
                      {q.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isAns = optIdx === q.correctIndex;
                        return (
                          <div
                            key={`${q.id}-opt-${optIdx}`}
                            className={`rounded-lg border px-3 py-2 text-xs sm:text-sm ${
                              isRevealed && isAns
                                ? 'border-emerald-600 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold'
                                : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
                            }`}
                          >
                            <span className="font-mono mr-2 font-semibold">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        {isRevealed ? 'Hide Answer & Explanation' : 'Show Answer & Explanation'}
                      </button>
                    </div>

                    {isRevealed && (
                      <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-600/20 p-3.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200 space-y-1">
                        <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                          Correct Answer: {String.fromCharCode(65 + q.correctIndex)}
                        </div>
                        <p className="leading-relaxed">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
