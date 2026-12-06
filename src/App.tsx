import React, { useCallback, useEffect, useState } from 'react';
import {
  ActiveQuizQuestion,
  AppRoute,
  DifficultyLevel,
  EnrichedQuestion,
  ImportedPdfRecord,
  QuestionFormat,
  QuizConfig,
  QuizQuestion,
  QuizResultSummary,
  QuizSource,
  UserProgressState,
} from './types/science';
import {
  clearProgressState,
  deletePdfBlob,
  getTodayIsoDate,
  getYesterdayIsoDate,
  loadImportedPdfMetadata,
  loadImportedQuestions,
  loadProgressState,
  saveImportedPdfMetadata,
  saveImportedQuestions,
  saveProgressState,
} from './utils/storage';
import { invalidateQuestionBankCache } from './utils/questionBank';
import {
  buildConfiguredQuiz,
  buildDailyQuizConfig,
  prepareActiveQuestions,
} from './utils/quizEngine';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { ChapterExplorer } from './components/ChapterExplorer';
import { OswaalBankView } from './components/OswaalBankView';
import { MockTestsView } from './components/MockTestsView';
import { RevisionVaultView } from './components/RevisionVaultView';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { QuizSetupModal } from './components/QuizSetupModal';
import { ActiveQuizView } from './components/ActiveQuizView';
import { QuizResultsView } from './components/QuizResultsView';

export default function App() {
  const [progress, setProgress] = useState<UserProgressState>(() => loadProgressState());
  const [importedPdfs, setImportedPdfs] = useState<ImportedPdfRecord[]>(() =>
    loadImportedPdfMetadata()
  );
  const [hasUserImportedQuestions, setHasUserImportedQuestions] = useState<boolean>(
    () => loadImportedQuestions().length > 0
  );
  const [bankVersion, setBankVersion] = useState<number>(0);

  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);

  // Active Quiz & Results state
  const [activeQuiz, setActiveQuiz] = useState<{
    sessionId: string;
    config: QuizConfig;
    questions: ActiveQuizQuestion[];
  } | null>(null);
  const [currentResult, setCurrentResult] = useState<QuizResultSummary | null>(null);

  // Quiz Setup Modal state
  const [setupModal, setSetupModal] = useState<{
    open: boolean;
    source: QuizSource;
    chapterId?: number;
    topicFilter?: string;
    typeFilter?: QuestionFormat | 'all';
    difficultyFilter?: DifficultyLevel | 'all';
  }>({
    open: false,
    source: 'chapter',
  });

  // Sync Tailwind dark class on <html> and persist progress
  useEffect(() => {
    const root = document.documentElement;
    if (progress.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveProgressState(progress);
  }, [progress]);

  // Scroll to top when changing main view
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route]);

  const handleToggleTheme = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleToggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.includes(questionId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== questionId)
          : [...prev.bookmarks, questionId],
      };
    });
  }, []);

  const handleToggleMasteredFlashcard = useCallback((cardId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredFlashcards.includes(cardId);
      return {
        ...prev,
        masteredFlashcards: exists
          ? prev.masteredFlashcards.filter((id) => id !== cardId)
          : [...prev.masteredFlashcards, cardId],
      };
    });
  }, []);

  const startQuizSession = useCallback(
    (config: QuizConfig, prebuiltQuestions?: ActiveQuizQuestion[]) => {
      const questions =
        prebuiltQuestions ?? buildConfiguredQuiz(config, progress.bookmarks, []);
      setSetupModal((prev) => ({ ...prev, open: false }));
      setActiveQuiz({
        sessionId: `quiz-${Date.now()}`,
        config,
        questions,
      });
      setRoute('active-quiz');
    },
    [progress.bookmarks]
  );

  const handleStartDailyQuiz = useCallback(() => {
    const daily = buildDailyQuizConfig();
    startQuizSession(daily.config, daily.questions);
  }, [startQuizSession]);

  const handleCompleteQuiz = useCallback((summary: QuizResultSummary) => {
    setProgress((prev) => {
      const today = getTodayIsoDate();
      const yesterday = getYesterdayIsoDate();
      let nextStreak = prev.dailyStreak;

      if (summary.config.source === 'daily') {
        const alreadyDoneToday = prev.dailyStreak.completedDates.includes(today);
        if (!alreadyDoneToday) {
          const consecutive = prev.dailyStreak.lastCompletedDate === yesterday;
          nextStreak = {
            lastCompletedDate: today,
            streakCount: consecutive ? prev.dailyStreak.streakCount + 1 : 1,
            completedDates: [...prev.dailyStreak.completedDates, today],
          };
        }
      }

      return {
        ...prev,
        completedAttempts: [...prev.completedAttempts, summary],
        dailyStreak: nextStreak,
      };
    });

    setCurrentResult(summary);
    setActiveQuiz(null);
    setRoute('quiz-results');
  }, []);

  const handleDrillWeakTopics = useCallback(
    (topics: Array<{ chapterId: number; topic: string }>) => {
      const config: QuizConfig = {
        title: `Weak Topics Focused Drill (${topics.length} topic${topics.length > 1 ? 's' : ''})`,
        source: 'weak-topics',
        mode: 'practice',
        questionCount: 20,
        timerEnabled: true,
        durationSeconds: 20 * 60,
        negativeMarking: false,
        negativeMarkValue: 0.25,
        marksPerCorrect: 1,
        shuffleQuestions: true,
        shuffleOptions: true,
      };
      const questions = buildConfiguredQuiz(config, progress.bookmarks, topics);
      startQuizSession(config, questions);
    },
    [progress.bookmarks, startQuizSession]
  );

  const handleLaunchFilteredOswaalQuiz = useCallback(
    (title: string, items: EnrichedQuestion[]) => {
      const prepared = prepareActiveQuestions(items, true);
      const config: QuizConfig = {
        title,
        source: 'oswaal',
        mode: 'practice',
        questionCount: prepared.length,
        timerEnabled: true,
        durationSeconds: Math.max(10, prepared.length) * 60,
        negativeMarking: false,
        negativeMarkValue: 0.25,
        marksPerCorrect: 1,
        shuffleQuestions: true,
        shuffleOptions: true,
      };
      startQuizSession(config, prepared);
    },
    [startQuizSession]
  );

  const handleQuestionsImported = useCallback((newQuestions: QuizQuestion[]) => {
    const existing = loadImportedQuestions();
    const merged = [...existing, ...newQuestions];
    saveImportedQuestions(merged);
    invalidateQuestionBankCache();
    setHasUserImportedQuestions(merged.length > 0);
    setBankVersion((v) => v + 1);
  }, []);

  const handleClearImportedQuestions = useCallback(() => {
    saveImportedQuestions([]);
    invalidateQuestionBankCache();
    setHasUserImportedQuestions(false);
    setBankVersion((v) => v + 1);
  }, []);

  const handlePdfAdded = useCallback((record: ImportedPdfRecord) => {
    setImportedPdfs((prev) => {
      const next = [record, ...prev];
      saveImportedPdfMetadata(next);
      return next;
    });
  }, []);

  const handleDeletePdf = useCallback((id: string) => {
    void deletePdfBlob(id);
    setImportedPdfs((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveImportedPdfMetadata(next);
      return next;
    });
  }, []);

  const dailyCompletedToday = progress.dailyStreak.completedDates.includes(
    getTodayIsoDate()
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] dark:bg-[#1c1a17] text-stone-900 dark:text-stone-100 transition-colors">
      <Navbar
        activeRoute={route}
        onNavigate={(r) => setRoute(r)}
        theme={progress.theme}
        onToggleTheme={handleToggleTheme}
        onStartDailyQuiz={handleStartDailyQuiz}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            progress={progress}
            dailyCompletedToday={dailyCompletedToday}
            onSelectChapter={(id) => {
              setSelectedChapterId(id);
              setRoute('chapters');
            }}
            onStartQuickQuiz={(chId) =>
              setSetupModal({
                open: true,
                source: chId ? 'chapter' : 'custom',
                chapterId: chId,
                topicFilter: 'all',
                typeFilter: 'all',
                difficultyFilter: 'all',
              })
            }
            onStartDailyQuiz={handleStartDailyQuiz}
            onNavigate={(r) => setRoute(r)}
          />
        )}

        {route === 'chapters' && (
          <ChapterExplorer
            selectedChapterId={selectedChapterId}
            onSelectChapter={setSelectedChapterId}
            masteredFlashcards={progress.masteredFlashcards}
            onToggleMasteredFlashcard={handleToggleMasteredFlashcard}
            bookmarks={progress.bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onLaunchQuiz={(opts) =>
              setSetupModal({
                open: true,
                source: 'chapter',
                chapterId: opts.chapterId,
                topicFilter: opts.topicFilter ?? 'all',
                typeFilter: opts.typeFilter ?? 'all',
                difficultyFilter: opts.difficultyFilter ?? 'all',
              })
            }
          />
        )}

        {route === 'oswaal' && (
          <OswaalBankView
            bookmarks={progress.bookmarks}
            onToggleBookmark={handleToggleBookmark}
            importedPdfs={importedPdfs}
            onQuestionsImported={handleQuestionsImported}
            onPdfAdded={handlePdfAdded}
            onDeletePdf={handleDeletePdf}
            onClearImportedQuestions={handleClearImportedQuestions}
            hasUserImportedQuestions={hasUserImportedQuestions}
            onLaunchFilteredQuiz={handleLaunchFilteredOswaalQuiz}
            bankVersion={bankVersion}
          />
        )}

        {route === 'mock-tests' && (
          <MockTestsView
            onStartPresetQuiz={(cfg) => startQuizSession(cfg)}
            onOpenCustomSetup={() =>
              setSetupModal({
                open: true,
                source: 'full-mock',
                topicFilter: 'all',
                typeFilter: 'all',
                difficultyFilter: 'all',
              })
            }
          />
        )}

        {route === 'revision' && (
          <RevisionVaultView
            bookmarks={progress.bookmarks}
            onToggleBookmark={handleToggleBookmark}
            masteredFlashcards={progress.masteredFlashcards}
            onToggleMasteredFlashcard={handleToggleMasteredFlashcard}
            onStartPresetQuiz={(cfg) => startQuizSession(cfg)}
          />
        )}

        {route === 'analytics' && (
          <PerformanceDashboard
            progress={progress}
            onInspectAttempt={(attempt) => {
              setCurrentResult(attempt);
              setRoute('quiz-results');
            }}
            onDrillWeakTopics={handleDrillWeakTopics}
            onResetProgress={() => setProgress(clearProgressState())}
            onStartMock={() => setRoute('mock-tests')}
          />
        )}

        {route === 'active-quiz' && activeQuiz && (
          <ActiveQuizView
            key={activeQuiz.sessionId}
            config={activeQuiz.config}
            questions={activeQuiz.questions}
            bookmarks={progress.bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onCompleteQuiz={handleCompleteQuiz}
            onCancelQuiz={() => {
              setActiveQuiz(null);
              setRoute('home');
            }}
          />
        )}

        {route === 'quiz-results' && currentResult && (
          <QuizResultsView
            result={currentResult}
            bookmarks={progress.bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onRetakeQuiz={(cfg) => startQuizSession(cfg)}
            onPracticeIncorrect={(title, incorrectQs) =>
              startQuizSession(
                {
                  ...currentResult.config,
                  title,
                  source: 'custom',
                  mode: 'practice',
                  questionCount: incorrectQs.length,
                  durationSeconds: Math.max(5, incorrectQs.length) * 60,
                },
                incorrectQs
              )
            }
            onDrillWeakTopics={handleDrillWeakTopics}
            onBackHome={() => setRoute('home')}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-[#141210]/60 py-8 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
          <div>
            <span className="font-display font-bold text-stone-800 dark:text-stone-200">
              NCERT Class 10 Science Study Hub
            </span>{' '}
            · Strictly Aligned with Official CBSE Class 10 Syllabus 2026–27 (Code 086 · Chapters 1–13)
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setRoute('chapters')}
              className="hover:text-stone-900 dark:hover:text-stone-100"
            >
              Chapters
            </button>
            <button
              type="button"
              onClick={() => setRoute('oswaal')}
              className="hover:text-stone-900 dark:hover:text-stone-100"
            >
              Oswaal Bank
            </button>
            <button
              type="button"
              onClick={() => setRoute('mock-tests')}
              className="hover:text-stone-900 dark:hover:text-stone-100"
            >
              Mock Tests
            </button>
            <button
              type="button"
              onClick={() => setRoute('analytics')}
              className="hover:text-stone-900 dark:hover:text-stone-100"
            >
              Analytics
            </button>
          </div>
        </div>
      </footer>

      <QuizSetupModal
        open={setupModal.open}
        initialSource={setupModal.source}
        initialChapterId={setupModal.chapterId}
        initialTopicFilter={setupModal.topicFilter}
        initialTypeFilter={setupModal.typeFilter}
        initialDifficultyFilter={setupModal.difficultyFilter}
        onClose={() => setSetupModal((prev) => ({ ...prev, open: false }))}
        onStartQuiz={(cfg) => startQuizSession(cfg)}
      />
    </div>
  );
}
