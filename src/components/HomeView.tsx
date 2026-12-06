import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import {
  AppRoute,
  BoardPaperLevel,
  ChapterMeta,
  SubjectId,
  UserProgressState,
} from '../types/science';
import { CHAPTERS, getAllQuestions } from '../utils/questionBank';
import { computeLifetimeAnalytics } from '../utils/analytics';
import { SUBJECT_THEME, SafeImage } from './SubjectBadge';
import { ThreeLevelPaperCards } from './BoardPapersView';
import { ScienceSubjectCardsStrip } from './SubjectMiniTestsView';

interface HomeViewProps {
  progress: UserProgressState;
  dailyCompletedToday: boolean;
  onSelectChapter: (chapterId: number) => void;
  onStartQuickQuiz: (chapterId?: number) => void;
  onStartDailyQuiz: () => void;
  onNavigate: (route: AppRoute) => void;
  onStartBoardExam: (level: BoardPaperLevel, forceFresh?: boolean) => void;
  onDownloadBoardPdf: (level: BoardPaperLevel) => void;
  onViewBoardSolutions: (level: BoardPaperLevel) => void;
  onOpenSubjectTests: (subject?: SubjectId) => void;
}

export function HomeView({
  progress,
  dailyCompletedToday,
  onSelectChapter,
  onStartQuickQuiz,
  onStartDailyQuiz,
  onNavigate,
  onStartBoardExam,
  onDownloadBoardPdf,
  onViewBoardSolutions,
  onOpenSubjectTests,
}: HomeViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSyllabusBlueprint, setShowSyllabusBlueprint] = useState(false);

  const allQuestions = useMemo(() => getAllQuestions(), []);
  const analytics = useMemo(
    () => computeLifetimeAnalytics(progress.completedAttempts),
    [progress.completedAttempts]
  );

  const chapterQuestionCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const q of allQuestions) {
      map.set(q.chapterId, (map.get(q.chapterId) ?? 0) + 1);
    }
    return map;
  }, [allQuestions]);

  const filteredChapters: ChapterMeta[] = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return CHAPTERS.filter((ch) => {
      if (subjectFilter !== 'all' && ch.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.topics.some((t) => t.toLowerCase().includes(q)) ||
        `chapter ${ch.id}`.includes(q)
      );
    });
  }, [subjectFilter, searchTerm]);

  const subjectCards: Array<{
    id: SubjectId;
    title: string;
    chaptersRange: string;
    subtitle: string;
  }> = [
    {
      id: 'chemistry',
      title: 'Chemical Substances',
      chaptersRange: 'Chapters 1 – 4',
      subtitle: 'Reactions, Acids & Bases, Metals, Carbon Compounds',
    },
    {
      id: 'biology',
      title: 'World of Living',
      chaptersRange: 'Chapters 5 – 8 & 13',
      subtitle: 'Life Processes, Control, Reproduction, Heredity, Environment',
    },
    {
      id: 'physics',
      title: 'Natural Phenomena & Effects',
      chaptersRange: 'Chapters 9 – 12',
      subtitle: 'Light Optics, Human Eye, Electricity, Magnetic Effects',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            CBSE Class 10 · Official 2026–27 Syllabus (Code 086)
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-900 dark:text-stone-50 leading-[1.12]">
            Master Class 10 Science with precision board practice.
          </h1>

          <p className="max-w-2xl text-base sm:text-lg text-stone-600 dark:text-stone-300 leading-relaxed">
            Explore all 13 NCERT chapters with interactive concept notes, 3D flip flashcards,{' '}
            <span className="font-mono tabular-nums font-semibold text-stone-900 dark:text-stone-100">
              {allQuestions.length.toLocaleString()}+
            </span>{' '}
            verified questions, timed full-syllabus mocks, and Oswaal-style competency drills.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartQuickQuiz(undefined)}
              className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <Target className="h-4 w-4" />
              Configure Custom Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate('oswaal')}
              className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-5 py-3 text-sm font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <Layers className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Oswaal Board Bank
            </button>
            <button
              type="button"
              onClick={() => onNavigate('board-papers')}
              className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              3-Level 80M Board Papers
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-[#25221e] shadow-lg aspect-video">
            <SafeImage
              src="/src/assets/images/hero_science_study_1796533265554.jpg"
              alt="Editorial science study desk with microscope, optical prism, glassware, and open textbook"
              className="h-full w-full object-cover"
              fallbackLabel="NCERT Class 10 Science Laboratory"
            />
          </div>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Verified Question Bank
          </div>
          <div className="mt-1 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
            {allQuestions.length.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            105+ per chapter · 12 exam formats
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Questions Solved
          </div>
          <div className="mt-1 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50">
            {analytics.totalQuestionsSolved}
          </div>
          <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Across {analytics.totalQuizzes} completed tests
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Overall Accuracy
          </div>
          <div className="mt-1 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            {analytics.overallAccuracy}%
          </div>
          <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Best score: {analytics.bestScorePercentage}%
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Daily Streak
          </div>
          <div className="mt-1 flex items-center gap-2 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400">
            <Flame className="h-6 w-6" />
            {progress.dailyStreak.streakCount}d
          </div>
          <div className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {dailyCompletedToday ? 'Completed today' : 'Ready for today’s 15-Q quiz'}
          </div>
        </div>
      </section>

      {/* Daily Science Quiz Spotlight Banner */}
      <section className="rounded-2xl border border-emerald-600/25 dark:border-emerald-500/25 bg-emerald-50/70 dark:bg-emerald-950/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <CalendarCheck className="h-4 w-4" />
            Daily Science Challenge · Mixed 13-Chapter Set
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
            {dailyCompletedToday
              ? 'Today’s Daily Science Quiz is complete — keep sharpening!'
              : 'Sharpen your board speed with today’s 15-question Daily Quiz'}
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Curated across Chemistry, Biology, and Physics with instant explanations and streak tracking.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartDailyQuiz}
            className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            {dailyCompletedToday ? 'Retake Daily Quiz' : 'Start Daily Quiz'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('revision')}
            className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-4 py-2.5 text-sm font-medium text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            PYQ-Style & Revision
          </button>
        </div>
      </section>

      {/* CBSE Three-Level 80-Mark Question Papers */}
      <ThreeLevelPaperCards
        boardPaperAttempts={progress.boardPaperAttempts ?? []}
        onStartBoardExam={onStartBoardExam}
        onDownloadBoardPdf={onDownloadBoardPdf}
        onViewBoardSolutions={onViewBoardSolutions}
      />

      {/* Science Subject-Wise 30-Minute Mini Tests */}
      <ScienceSubjectCardsStrip
        subjectMiniAttempts={progress.subjectMiniAttempts}
        onSelectSubject={(sub) => onOpenSubjectTests(sub)}
      />

      {/* Three Subject Pillars */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            Explore by Subject
          </h2>
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            Click a discipline to filter chapters
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {subjectCards.map((card) => {
            const theme = SUBJECT_THEME[card.id];
            const Icon = theme.Icon;
            const isSelected = subjectFilter === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  setSubjectFilter((prev) => (prev === card.id ? 'all' : card.id))
                }
                className={`group text-left overflow-hidden rounded-2xl border transition-all bg-white dark:bg-[#25221e] ${
                  isSelected
                    ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                    : 'border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
                  <SafeImage
                    src={theme.imageSrc}
                    alt={`${card.title} educational illustration`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackLabel={card.title}
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className={`inline-flex items-center gap-1.5 ${theme.accentText}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {theme.label}
                    </span>
                    <span className="text-stone-500 dark:text-stone-400 font-mono">
                      {card.chaptersRange}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* All 13 NCERT Chapters Grid */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
              All 13 NCERT Chapters
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Study notes, equations, interactive flashcards, and 105+ chapter questions each.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search chapter or topic..."
                className="w-56 sm:w-64 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] pl-9 pr-3 py-2 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            {(['all', 'chemistry', 'biology', 'physics'] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors border ${
                  subjectFilter === sub
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#25221e] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredChapters.map((ch) => {
            const theme = SUBJECT_THEME[ch.subject];
            const Icon = theme.Icon;
            const qCount = chapterQuestionCounts.get(ch.id) ?? 0;
            const mastery = analytics.chapterMastery.find((m) => m.chapterId === ch.id);

            return (
              <div
                key={ch.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 hover:border-stone-300 dark:hover:border-stone-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-stone-500 dark:text-stone-400">
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${theme.accentText}`}>
                      <Icon className="h-3.5 w-3.5" />
                      Ch {ch.id} · {theme.label}
                    </span>
                    <span className="font-mono tabular-nums">{qCount} Qs</span>
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-stone-900 dark:text-stone-100 leading-snug">
                    {ch.title}
                  </h3>

                  <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300 line-clamp-2">
                    {ch.overview}
                  </p>

                  <div className="mt-3 text-xs text-stone-500 dark:text-stone-400">
                    {ch.topics.length} core topics · {ch.flashcards.length} flashcards
                    {mastery && mastery.attempted > 0 ? (
                      <span className="ml-1 font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        · {mastery.accuracy}% accuracy
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectChapter(ch.id)}
                    className="flex-1 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Study Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartQuickQuiz(ch.id)}
                    className="flex-1 whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <Target className="h-3.5 w-3.5" />
                    Start Quiz
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Official CBSE 2026-27 Syllabus Blueprint & Filtered Exclusions */}
      <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSyllabusBlueprint((prev) => !prev)}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors"
        >
          <div className="flex items-start sm:items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                CBSE 2026–27 Board Examination Syllabus Blueprint (Subject Code 086)
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                80 Marks Theory + 20 Marks Internal Assessment · Strictly filtered against official 2026–27 CBSE exclusions
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            {showSyllabusBlueprint ? 'Hide Details' : 'View Units & Exclusions'}
            {showSyllabusBlueprint ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {showSyllabusBlueprint && (
          <div className="border-t border-stone-200 dark:border-stone-800 px-5 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Prescribed Units & Weightage (80 Marks Theory)
              </div>
              <div className="divide-y divide-stone-100 dark:divide-stone-800 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#1c1a17]/60 text-sm">
                {[
                  { unit: 'Unit I: Chemical Substances – Nature and Behaviour', chapters: 'Ch 1 – 4', marks: '25 Marks' },
                  { unit: 'Unit II: World of Living', chapters: 'Ch 5 – 8', marks: '25 Marks' },
                  { unit: 'Unit III: Natural Phenomena', chapters: 'Ch 9 – 10', marks: '12 Marks' },
                  { unit: 'Unit IV: Effects of Current', chapters: 'Ch 11 – 12', marks: '13 Marks' },
                  { unit: 'Unit V: Natural Resources', chapters: 'Ch 13', marks: '05 Marks' },
                ].map((row) => (
                  <div key={row.unit} className="px-4 py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-stone-900 dark:text-stone-100">{row.unit}</div>
                      <div className="text-xs text-stone-500 dark:text-stone-400">{row.chapters}</div>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                      {row.marks}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                <XCircle className="h-4 w-4" />
                Deleted Chapters & Out-of-Syllabus Topics Excluded
              </div>
              <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-300 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#1c1a17]/60 p-4">
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Periodic Classification of Elements:</strong> Complete chapter removed from curriculum.
                </li>
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Ch 8 (Heredity):</strong> Evolution, speciation, natural selection, homologous/analogous organs, fossils, and human evolution excluded.
                </li>
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Ch 9 (Light):</strong> Mathematical derivations of mirror and lens formulae excluded (numericals included).
                </li>
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Ch 10 (Human Eye & Colourful World):</strong> Colour of the Sun at sunrise and sunset excluded (twinkling of stars & advanced sunrise/delayed sunset included).
                </li>
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Ch 12 (Magnetic Effects):</strong> Electric motor, electromagnetic induction, Fleming’s Right-Hand Rule, and electric generator excluded.
                </li>
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Management of Natural Resources & NCERT Info Boxes:</strong> Excluded from Board Examination testing (Internal Assessment only where applicable).
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
