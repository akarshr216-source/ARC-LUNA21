import React from 'react';
import { Award, Clock, Layers, Play, Shuffle, SlidersHorizontal } from 'lucide-react';
import {
  BoardPaperAttemptResult,
  BoardPaperLevel,
  QuizConfig,
  SubjectId,
  SubjectMiniAttemptResult,
} from '../types/science';
import { CHAPTERS } from '../utils/questionBank';
import { ThreeLevelPaperCards } from './BoardPapersView';
import { ScienceSubjectCardsStrip } from './SubjectMiniTestsView';

interface MockTestsViewProps {
  boardPaperAttempts: BoardPaperAttemptResult[];
  subjectMiniAttempts: Record<SubjectId, SubjectMiniAttemptResult[]>;
  onStartBoardExam: (level: BoardPaperLevel, forceFresh?: boolean) => void;
  onDownloadBoardPdf: (level: BoardPaperLevel) => void;
  onViewBoardSolutions: (level: BoardPaperLevel) => void;
  onOpenSubjectTests: (subject?: SubjectId) => void;
  onStartPresetQuiz: (config: QuizConfig) => void;
  onOpenCustomSetup: () => void;
}

export function MockTestsView({
  boardPaperAttempts,
  subjectMiniAttempts,
  onStartBoardExam,
  onDownloadBoardPdf,
  onViewBoardSolutions,
  onOpenSubjectTests,
  onStartPresetQuiz,
  onOpenCustomSetup,
}: MockTestsViewProps) {
  const presets: Array<{
    title: string;
    subtitle: string;
    questionCount: number;
    durationMinutes: number;
    mode: 'practice' | 'exam';
    negativeMarking: boolean;
    badge: string;
  }> = [
    {
      title: 'Quick 10-Question Sprint',
      subtitle: 'Balanced random sampler across Chemistry, Biology, and Physics.',
      questionCount: 10,
      durationMinutes: 10,
      mode: 'practice',
      negativeMarking: false,
      badge: '10 Qs · 10 Min · Practice',
    },
    {
      title: 'Standard 20-Question Section Test',
      subtitle: 'Covers CBSE Section A MCQs and Assertion-Reason format.',
      questionCount: 20,
      durationMinutes: 20,
      mode: 'practice',
      negativeMarking: false,
      badge: '20 Qs · 20 Min · Practice',
    },
    {
      title: '30-Question Unit Mastery Exam',
      subtitle: 'Timed exam simulation across all 13 chapters with full breakdown.',
      questionCount: 30,
      durationMinutes: 35,
      mode: 'exam',
      negativeMarking: false,
      badge: '30 Qs · 35 Min · Exam',
    },
    {
      title: '50-Question Pre-Board Mock',
      subtitle: 'Comprehensive full-syllabus test covering competency & application Qs.',
      questionCount: 50,
      durationMinutes: 60,
      mode: 'exam',
      negativeMarking: true,
      badge: '50 Qs · 60 Min · -0.25 Neg',
    },
    {
      title: '100-Question Grand Marathon Mock',
      subtitle: 'Full-scale endurance simulation drawn evenly from all 13 NCERT chapters.',
      questionCount: 100,
      durationMinutes: 120,
      mode: 'exam',
      negativeMarking: true,
      badge: '100 Qs · 120 Min · -0.25 Neg',
    },
  ];

  const launchPreset = (p: (typeof presets)[number]) => {
    onStartPresetQuiz({
      title: p.title,
      source: 'full-mock',
      mode: p.mode,
      questionCount: p.questionCount,
      timerEnabled: true,
      durationSeconds: p.durationMinutes * 60,
      negativeMarking: p.negativeMarking,
      negativeMarkValue: 0.25,
      marksPerCorrect: 1,
      shuffleQuestions: true,
      shuffleOptions: true,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Full Syllabus Mock Tests & Timed Drills
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 mt-1">
            Practice Tests & CBSE Full-Syllabus Mocks
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 mt-1">
            Stratified random selection across all 13 NCERT chapters with countdown timer and optional negative marking.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCustomSetup}
          className="whitespace-nowrap inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Custom Test Builder
        </button>
      </div>

      {/* Three-Level Official 80-Mark Board Papers */}
      <ThreeLevelPaperCards
        boardPaperAttempts={boardPaperAttempts}
        onStartBoardExam={onStartBoardExam}
        onDownloadBoardPdf={onDownloadBoardPdf}
        onViewBoardSolutions={onViewBoardSolutions}
      />

      {/* Science Subject-Wise 30-Minute Mini Tests */}
      <ScienceSubjectCardsStrip
        subjectMiniAttempts={subjectMiniAttempts}
        onSelectSubject={(sub) => onOpenSubjectTests(sub)}
      />

      {/* Preset Test Length Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {presets.map((p) => (
          <div
            key={p.title}
            className="flex flex-col justify-between rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-5 space-y-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-amber-700 dark:text-amber-400">
                <Clock className="h-3.5 w-3.5" />
                {p.badge}
              </div>
              <h2 className="mt-2 text-lg font-bold text-stone-900 dark:text-stone-100">
                {p.title}
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {p.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => launchPreset(p)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 dark:bg-stone-100 px-4 py-2.5 text-sm font-semibold text-white dark:text-stone-900 hover:bg-emerald-600 dark:hover:bg-emerald-500 dark:hover:text-white transition-colors"
            >
              <Play className="h-4 w-4" />
              Launch Test
            </button>
          </div>
        ))}

        {/* Quick Topic/Format Launch Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-600/30 bg-emerald-50/70 dark:bg-emerald-950/25 p-5 space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <Shuffle className="h-3.5 w-3.5" />
              Special Board Drills
            </div>
            <h2 className="mt-2 text-lg font-bold text-stone-900 dark:text-stone-100">
              PYQ-Style & High-Yield Important Qs
            </h2>
            <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300">
              Jump straight into CBSE previous-year style questions or examiner-favourite important questions.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onStartPresetQuiz({
                  title: 'CBSE Previous-Year Style Questions (30 Qs)',
                  source: 'pyq',
                  mode: 'practice',
                  questionCount: 30,
                  timerEnabled: true,
                  durationSeconds: 30 * 60,
                  negativeMarking: false,
                  negativeMarkValue: 0.25,
                  marksPerCorrect: 1,
                  shuffleQuestions: true,
                  shuffleOptions: true,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Award className="h-3.5 w-3.5" />
              PYQ-Style Quiz
            </button>
            <button
              type="button"
              onClick={() =>
                onStartPresetQuiz({
                  title: 'Important Board Questions (30 Qs)',
                  source: 'important',
                  mode: 'practice',
                  questionCount: 30,
                  timerEnabled: true,
                  durationSeconds: 30 * 60,
                  negativeMarking: false,
                  negativeMarkValue: 0.25,
                  marksPerCorrect: 1,
                  shuffleQuestions: true,
                  shuffleOptions: true,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#25221e] px-3 py-2.5 text-xs font-semibold text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Layers className="h-3.5 w-3.5" />
              Important Qs
            </button>
          </div>
        </div>
      </div>

      {/* Chapter-wise 20Q Quick Launch */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
          Chapter-Wise 20-Question Quick Tests
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() =>
                onStartPresetQuiz({
                  title: `Ch ${ch.id}: ${ch.title} (20 Qs)`,
                  source: 'chapter',
                  mode: 'practice',
                  chapterId: ch.id,
                  questionCount: 20,
                  timerEnabled: true,
                  durationSeconds: 20 * 60,
                  negativeMarking: false,
                  negativeMarkValue: 0.25,
                  marksPerCorrect: 1,
                  shuffleQuestions: true,
                  shuffleOptions: true,
                })
              }
              className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] px-4 py-3 text-left hover:border-emerald-600 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400">
                  Chapter {ch.id} · {ch.subject}
                </div>
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                  {ch.title}
                </div>
              </div>
              <Play className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
