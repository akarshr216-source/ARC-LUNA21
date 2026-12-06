import bioEasyJson from '../data/miniPapers/bioEasy.json';
import bioMediumJson from '../data/miniPapers/bioMedium.json';
import bioHardJson from '../data/miniPapers/bioHard.json';
import phyEasyJson from '../data/miniPapers/phyEasy.json';
import phyMediumJson from '../data/miniPapers/phyMedium.json';
import phyHardJson from '../data/miniPapers/phyHard.json';
import chemEasyJson from '../data/miniPapers/chemEasy.json';
import chemMediumJson from '../data/miniPapers/chemMedium.json';
import chemHardJson from '../data/miniPapers/chemHard.json';
import {
  BoardPaperLevel,
  BoardPaperQuestion,
  BoardPaperSectionId,
  BoardQuestionEvaluation,
  BoardQuestionResponse,
  BoardSectionPerformance,
  SubjectId,
  SubjectMiniAttemptResult,
  SubjectMiniPaper,
  SubjectMiniWeakTopic,
} from '../types/science';
import { isResponseAttempted, matchesMarkingPoint } from './boardPapers';

export const SUBJECT_MINI_PAPERS: SubjectMiniPaper[] = [
  bioEasyJson as SubjectMiniPaper,
  bioMediumJson as SubjectMiniPaper,
  bioHardJson as SubjectMiniPaper,
  phyEasyJson as SubjectMiniPaper,
  phyMediumJson as SubjectMiniPaper,
  phyHardJson as SubjectMiniPaper,
  chemEasyJson as SubjectMiniPaper,
  chemMediumJson as SubjectMiniPaper,
  chemHardJson as SubjectMiniPaper,
];

export const SUBJECT_MINI_META: Record<
  SubjectId,
  {
    name: string;
    upperTitle: string;
    chaptersLine: string;
    summary: string;
  }
> = {
  biology: {
    name: 'Biology',
    upperTitle: 'BIOLOGY',
    chaptersLine: 'Chapters 5, 6, 7, 8 & 13 · World of Living & Environment',
    summary:
      'Life Processes, Control & Coordination, Reproduction, Heredity (non-deleted), and Our Environment.',
  },
  physics: {
    name: 'Physics',
    upperTitle: 'PHYSICS',
    chaptersLine: 'Chapters 9, 10, 11 & 12 · Optics, Electricity & Magnetism',
    summary:
      'Reflection & Refraction, Human Eye & Dispersion, Ohm’s Law Circuits, Joule Heating, and Domestic Magnetism.',
  },
  chemistry: {
    name: 'Chemistry',
    upperTitle: 'CHEMISTRY',
    chaptersLine: 'Chapters 1, 2, 3 & 4 · Chemical Substances & Carbon Compounds',
    summary:
      'Chemical Equations, Acids-Bases-Salts, Metals & Metallurgy, and Carbon Compounds & Soaps.',
  },
};

export const MINI_LEVEL_LABELS: Record<
  BoardPaperLevel,
  {
    heading: string;
    tag: string;
    focus: string;
  }
> = {
  easy: {
    heading: 'EASY – 30 Minutes',
    tag: 'Foundation Level · NCERT Direct',
    focus: 'Basic concepts, definitions, laws, SI units, simple equations & labelled diagrams.',
  },
  medium: {
    heading: 'MEDIUM – 30 Minutes',
    tag: 'Board Standard · Application & Assertion-Reason',
    focus: 'Conceptual comparisons, Assertion-Reason MCQs, standard numericals, and reaction analysis.',
  },
  hard: {
    heading: 'HARD – 30 Minutes',
    tag: 'Advanced HOTS · Multi-Concept Competency',
    focus: 'Multi-step numericals, experimental setups, complex chains, and analytical case studies.',
  },
};

export function getSubjectMiniPaper(
  subject: SubjectId,
  level: BoardPaperLevel
): SubjectMiniPaper {
  const found = SUBJECT_MINI_PAPERS.find(
    (p) => p.subject === subject && p.level === level
  );
  if (!found) {
    throw new Error(`Missing SubjectMiniPaper for ${subject}/${level}`);
  }
  return found;
}

export function getPapersForSubject(subject: SubjectId): SubjectMiniPaper[] {
  const order: BoardPaperLevel[] = ['easy', 'medium', 'hard'];
  return order.map((lvl) => getSubjectMiniPaper(subject, lvl));
}

function roundHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

function buildMiniSectionBreakdown(
  paper: SubjectMiniPaper,
  evaluations: Record<string, BoardQuestionEvaluation>
): BoardSectionPerformance[] {
  const sections: BoardPaperSectionId[] = ['A', 'B', 'C', 'D'];
  return sections.map((secId) => {
    const meta = paper.sections.find((s) => s.id === secId);
    const secQs = paper.questions.filter((q) => q.section === secId);
    let marksAwarded = 0;
    let maxMarks = 0;
    let correctCount = 0;
    let partialCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    for (const q of secQs) {
      maxMarks += q.marks;
      const ev = evaluations[q.id];
      if (!ev) {
        unattemptedCount += 1;
        continue;
      }
      marksAwarded += ev.marksAwarded;
      if (ev.status === 'correct') correctCount += 1;
      else if (ev.status === 'partial') partialCount += 1;
      else if (ev.status === 'incorrect') incorrectCount += 1;
      else unattemptedCount += 1;
    }

    marksAwarded = roundHalf(marksAwarded);
    return {
      section: secId,
      title: meta?.title ?? `Section ${secId}`,
      maxMarks,
      marksAwarded,
      questionCount: secQs.length,
      correctCount,
      partialCount,
      incorrectCount,
      unattemptedCount,
      percentage: maxMarks > 0 ? Math.round((marksAwarded / maxMarks) * 100) : 0,
    };
  });
}

function buildWeakTopics(
  paper: SubjectMiniPaper,
  evaluations: Record<string, BoardQuestionEvaluation>
): SubjectMiniWeakTopic[] {
  const map = new Map<
    string,
    { chapterId: number; topic: string; marksAwarded: number; marksMax: number }
  >();

  for (const q of paper.questions) {
    const ev = evaluations[q.id];
    const key = `${q.chapterId}::${q.topic}`;
    const prev = map.get(key) ?? {
      chapterId: q.chapterId,
      topic: q.topic,
      marksAwarded: 0,
      marksMax: 0,
    };
    prev.marksMax += q.marks;
    prev.marksAwarded += ev?.marksAwarded ?? 0;
    map.set(key, prev);
  }

  return Array.from(map.values())
    .map((entry) => ({
      ...entry,
      marksAwarded: roundHalf(entry.marksAwarded),
      accuracy:
        entry.marksMax > 0
          ? Math.round((entry.marksAwarded / entry.marksMax) * 100)
          : 0,
    }))
    .filter((t) => t.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy || b.marksMax - a.marksMax);
}

export function evaluateSubjectMiniSubmission(
  paper: SubjectMiniPaper,
  responses: Record<string, BoardQuestionResponse>,
  timeTakenSeconds: number
): SubjectMiniAttemptResult {
  const evaluations: Record<string, BoardQuestionEvaluation> = {};

  for (const q of paper.questions) {
    const resp = responses[q.id];
    const attempted = isResponseAttempted(q, resp);

    if (!attempted) {
      evaluations[q.id] = {
        questionId: q.id,
        questionNumber: q.questionNumber,
        section: q.section,
        marksMax: q.marks,
        marksAwarded: 0,
        status: 'unattempted',
        chosenVariant: 'main',
        creditedPointIds: {},
      };
      continue;
    }

    if (q.kind === 'mcq' || q.kind === 'assertion-reason') {
      const isRight = resp?.selectedOptionIndex === q.correctIndex;
      const msId = q.solution?.markingScheme?.[0]?.id ?? `${q.id}-m1`;
      evaluations[q.id] = {
        questionId: q.id,
        questionNumber: q.questionNumber,
        section: q.section,
        marksMax: q.marks,
        marksAwarded: isRight ? q.marks : 0,
        status: isRight ? 'correct' : 'incorrect',
        chosenVariant: 'main',
        creditedPointIds: { [msId]: isRight },
      };
      continue;
    }

    const pts = q.solution?.markingScheme ?? [];
    const txt = resp?.subjectiveText ?? '';
    const credited: Record<string, boolean> = {};
    let awarded = 0;

    for (const pt of pts) {
      const matched = matchesMarkingPoint(txt, pt);
      credited[pt.id] = matched;
      if (matched) awarded += pt.marks;
    }

    awarded = Math.min(q.marks, roundHalf(awarded));
    evaluations[q.id] = {
      questionId: q.id,
      questionNumber: q.questionNumber,
      section: q.section,
      marksMax: q.marks,
      marksAwarded: awarded,
      status:
        awarded >= q.marks
          ? 'correct'
          : awarded > 0
            ? 'partial'
            : 'incorrect',
      chosenVariant: 'main',
      creditedPointIds: credited,
    };
  }

  return finalizeMiniAttempt(
    paper,
    evaluations,
    responses,
    timeTakenSeconds,
    `mini-${paper.subject}-${paper.level}-${Date.now()}`,
    new Date().toISOString()
  );
}

export function recomputeSubjectMiniResult(
  paper: SubjectMiniPaper,
  prev: SubjectMiniAttemptResult,
  questionId: string,
  nextCreditedPointIds: Record<string, boolean>
): SubjectMiniAttemptResult {
  const q: BoardPaperQuestion | undefined = paper.questions.find(
    (item) => item.id === questionId
  );
  const prevEval = prev.evaluations[questionId];
  if (!q || !prevEval) return prev;
  if (q.kind === 'mcq' || q.kind === 'assertion-reason') return prev;

  const pts = q.solution?.markingScheme ?? [];
  let awarded = 0;
  for (const pt of pts) {
    if (nextCreditedPointIds[pt.id]) {
      awarded += pt.marks;
    }
  }
  awarded = Math.min(q.marks, roundHalf(awarded));
  const attempted = isResponseAttempted(q, prev.responses[questionId]);

  const nextEvaluations: Record<string, BoardQuestionEvaluation> = {
    ...prev.evaluations,
    [questionId]: {
      ...prevEval,
      marksAwarded: awarded,
      status:
        awarded >= q.marks
          ? 'correct'
          : awarded > 0
            ? 'partial'
            : attempted
              ? 'incorrect'
              : 'unattempted',
      creditedPointIds: nextCreditedPointIds,
    },
  };

  return finalizeMiniAttempt(
    paper,
    nextEvaluations,
    prev.responses,
    prev.timeTakenSeconds,
    prev.attemptId,
    prev.completedAt
  );
}

function finalizeMiniAttempt(
  paper: SubjectMiniPaper,
  evaluations: Record<string, BoardQuestionEvaluation>,
  responses: Record<string, BoardQuestionResponse>,
  timeTakenSeconds: number,
  attemptId: string,
  completedAt: string
): SubjectMiniAttemptResult {
  const sectionBreakdown = buildMiniSectionBreakdown(paper, evaluations);
  const totalMarksAwarded = roundHalf(
    sectionBreakdown.reduce((sum, s) => sum + s.marksAwarded, 0)
  );
  const correctCount = sectionBreakdown.reduce((sum, s) => sum + s.correctCount, 0);
  const partialCount = sectionBreakdown.reduce((sum, s) => sum + s.partialCount, 0);
  const incorrectCount = sectionBreakdown.reduce((sum, s) => sum + s.incorrectCount, 0);
  const unattemptedCount = sectionBreakdown.reduce(
    (sum, s) => sum + s.unattemptedCount,
    0
  );

  let attemptedMarksMax = 0;
  let attemptedMarksAwarded = 0;
  for (const q of paper.questions) {
    const ev = evaluations[q.id];
    if (ev && ev.status !== 'unattempted') {
      attemptedMarksMax += q.marks;
      attemptedMarksAwarded += ev.marksAwarded;
    }
  }

  const accuracyPercentage =
    attemptedMarksMax > 0
      ? Math.round((attemptedMarksAwarded / attemptedMarksMax) * 100)
      : 0;

  return {
    attemptId,
    paperId: paper.id,
    subject: paper.subject,
    level: paper.level,
    paperTitle: paper.title,
    completedAt,
    timeTakenSeconds,
    maxMarks: 30,
    totalMarksAwarded,
    percentage: Math.round((totalMarksAwarded / 30) * 100),
    accuracyPercentage,
    correctCount,
    partialCount,
    incorrectCount,
    unattemptedCount,
    weakTopics: buildWeakTopics(paper, evaluations),
    sectionBreakdown,
    evaluations,
    responses,
  };
}
