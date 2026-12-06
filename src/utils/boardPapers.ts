import paperEasyJson from '../data/papers/paperEasy.json';
import paperMediumJson from '../data/papers/paperMedium.json';
import paperHardJson from '../data/papers/paperHard.json';
import {
  BoardPaper,
  BoardPaperAttemptResult,
  BoardPaperLevel,
  BoardPaperQuestion,
  BoardPaperSectionId,
  BoardQuestionEvaluation,
  BoardQuestionResponse,
  BoardSectionPerformance,
  MarkingPoint,
} from '../types/science';

const paperEasy = paperEasyJson as BoardPaper;
const paperMedium = paperMediumJson as BoardPaper;
const paperHard = paperHardJson as BoardPaper;

export const BOARD_PAPERS: BoardPaper[] = [paperEasy, paperMedium, paperHard];

export function getBoardPaper(level: BoardPaperLevel): BoardPaper {
  switch (level) {
    case 'easy':
      return paperEasy;
    case 'medium':
      return paperMedium;
    case 'hard':
      return paperHard;
  }
}

export const BOARD_LEVEL_META: Record<
  BoardPaperLevel,
  {
    cardHeading: string;
    levelBadge: string;
    subtitle: string;
    accentText: string;
    accentBorder: string;
    buttonBg: string;
  }
> = {
  easy: {
    cardHeading: 'EASY PAPER',
    levelBadge: 'Basic Level · Foundation & NCERT Direct',
    subtitle:
      'Tests core definitions, balanced basic equations, single-step numericals, and direct NCERT concepts across all 13 chapters.',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    accentBorder: 'border-emerald-600/30 dark:border-emerald-500/30',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  medium: {
    cardHeading: 'MEDIUM PAPER',
    levelBadge: 'Board Examination Level · Standard CBSE Pattern',
    subtitle:
      'Matches the standard CBSE Class 10 Science Board Examination difficulty with conceptual reasoning, ray diagrams, and balanced case studies.',
    accentText: 'text-amber-700 dark:text-amber-400',
    accentBorder: 'border-amber-600/30 dark:border-amber-500/30',
    buttonBg: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  hard: {
    cardHeading: 'HARD PAPER',
    levelBadge: 'Advanced Board Preparation · HOTS & Competency',
    subtitle:
      'Challenges top-scoring aspirants with multi-step circuits, optical sign-convention traps, organic conversions, and experimental analysis.',
    accentText: 'text-teal-700 dark:text-teal-400',
    accentBorder: 'border-teal-600/30 dark:border-teal-500/30',
    buttonBg: 'bg-teal-600 hover:bg-teal-700 text-white',
  },
};

export function formatBoardTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function normalizeEvalText(input: string): string {
  return input
    .toLowerCase()
    .replace(/Ω/g, ' ohm ')
    .replace(/×/g, ' x ')
    .replace(/°/g, ' deg ')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/→|⇒/g, '->')
    .replace(/\^/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesMarkingPoint(studentText: string, point: MarkingPoint): boolean {
  const norm = normalizeEvalText(studentText);
  if (!norm) return false;

  if (!point.matchGroups || point.matchGroups.length === 0) {
    const words = normalizeEvalText(point.step)
      .split(/[^a-z0-9+]+/)
      .filter((w) => w.length >= 4);
    if (words.length === 0) return false;
    return words.some((w) => norm.includes(w));
  }

  return point.matchGroups.every((orGroup) =>
    orGroup.some((candidate) => {
      const c = normalizeEvalText(candidate);
      return c.length > 0 && norm.includes(c);
    })
  );
}

export function isResponseAttempted(
  q: BoardPaperQuestion,
  resp?: BoardQuestionResponse
): boolean {
  if (!resp) return false;
  if (q.kind === 'mcq' || q.kind === 'assertion-reason') {
    return resp.selectedOptionIndex !== undefined && resp.selectedOptionIndex !== null;
  }
  if (q.kind === 'case-based') {
    const ca = resp.caseAnswers;
    return Boolean(
      (ca?.a && ca.a.trim().length > 0) ||
        (ca?.b && ca.b.trim().length > 0) ||
        (ca?.c && ca.c.trim().length > 0)
    );
  }
  return Boolean(resp.subjectiveText && resp.subjectiveText.trim().length > 0);
}

export function getActiveSubjectivePoints(
  q: BoardPaperQuestion,
  chosenVariant: 'main' | 'or'
): MarkingPoint[] {
  if (chosenVariant === 'or' && q.orAlternative) {
    return q.orAlternative.solution.markingScheme;
  }
  return q.solution?.markingScheme ?? [];
}

export function getActiveCasePartPoints(
  q: BoardPaperQuestion,
  cVariant: 'main' | 'or'
): Array<{ label: 'a' | 'b' | 'c'; points: MarkingPoint[] }> {
  if (!q.subParts) return [];
  return q.subParts.map((sp) => {
    if (sp.label === 'c' && cVariant === 'or' && sp.orAlternative) {
      return { label: 'c', points: sp.orAlternative.solution.markingScheme };
    }
    return { label: sp.label, points: sp.solution.markingScheme };
  });
}

function roundHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

function buildSectionBreakdown(
  paper: BoardPaper,
  evaluations: Record<string, BoardQuestionEvaluation>
): BoardSectionPerformance[] {
  const sections: BoardPaperSectionId[] = ['A', 'B', 'C'];
  return sections.map((secId) => {
    const meta = paper.sections.find((s) => s.id === secId);
    const secQuestions = paper.questions.filter((q) => q.section === secId);
    let marksAwarded = 0;
    let maxMarks = 0;
    let correctCount = 0;
    let partialCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    for (const q of secQuestions) {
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
      questionCount: secQuestions.length,
      correctCount,
      partialCount,
      incorrectCount,
      unattemptedCount,
      percentage: maxMarks > 0 ? Math.round((marksAwarded / maxMarks) * 100) : 0,
    };
  });
}

export function evaluateBoardPaperSubmission(
  paper: BoardPaper,
  responses: Record<string, BoardQuestionResponse>,
  timeTakenSeconds: number
): BoardPaperAttemptResult {
  const evaluations: Record<string, BoardQuestionEvaluation> = {};

  for (const q of paper.questions) {
    const resp = responses[q.id];
    const attempted = isResponseAttempted(q, resp);
    const chosenVariant: 'main' | 'or' =
      resp?.chosenVariant === 'or' && q.orAlternative ? 'or' : 'main';
    const cVariant: 'main' | 'or' =
      resp?.caseAnswers?.cVariant === 'or' &&
      q.subParts?.find((s) => s.label === 'c')?.orAlternative
        ? 'or'
        : 'main';

    if (!attempted) {
      evaluations[q.id] = {
        questionId: q.id,
        questionNumber: q.questionNumber,
        section: q.section,
        marksMax: q.marks,
        marksAwarded: 0,
        status: 'unattempted',
        chosenVariant,
        cVariant: q.kind === 'case-based' ? cVariant : undefined,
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

    if (q.kind === 'case-based') {
      const credited: Record<string, boolean> = {};
      let awarded = 0;
      const parts = getActiveCasePartPoints(q, cVariant);

      for (const part of parts) {
        const txt = resp?.caseAnswers?.[part.label] ?? '';
        for (const pt of part.points) {
          const matched = matchesMarkingPoint(txt, pt);
          credited[pt.id] = matched;
          if (matched) awarded += pt.marks;
        }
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
        cVariant,
        creditedPointIds: credited,
      };
      continue;
    }

    // 2M / 3M / 5M subjective
    const pts = getActiveSubjectivePoints(q, chosenVariant);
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
      chosenVariant,
      creditedPointIds: credited,
    };
  }

  return finalizeAttemptStats(
    paper,
    evaluations,
    responses,
    timeTakenSeconds,
    `board-${paper.level}-${Date.now()}`,
    new Date().toISOString()
  );
}

export function recomputeBoardPaperResult(
  paper: BoardPaper,
  prev: BoardPaperAttemptResult,
  questionId: string,
  nextCreditedPointIds: Record<string, boolean>
): BoardPaperAttemptResult {
  const q = paper.questions.find((item) => item.id === questionId);
  const prevEval = prev.evaluations[questionId];
  if (!q || !prevEval) return prev;

  if (q.kind === 'mcq' || q.kind === 'assertion-reason') {
    return prev;
  }

  let pts: MarkingPoint[] = [];
  if (q.kind === 'case-based') {
    const parts = getActiveCasePartPoints(q, prevEval.cVariant ?? 'main');
    pts = parts.flatMap((p) => p.points);
  } else {
    pts = getActiveSubjectivePoints(q, prevEval.chosenVariant);
  }

  let awarded = 0;
  for (const pt of pts) {
    if (nextCreditedPointIds[pt.id]) {
      awarded += pt.marks;
    }
  }
  awarded = Math.min(q.marks, roundHalf(awarded));

  const attempted = isResponseAttempted(q, prev.responses[questionId]);
  const nextStatus: BoardQuestionEvaluation['status'] =
    awarded >= q.marks
      ? 'correct'
      : awarded > 0
        ? 'partial'
        : attempted
          ? 'incorrect'
          : 'unattempted';

  const nextEvaluations: Record<string, BoardQuestionEvaluation> = {
    ...prev.evaluations,
    [questionId]: {
      ...prevEval,
      marksAwarded: awarded,
      status: nextStatus,
      creditedPointIds: nextCreditedPointIds,
    },
  };

  return finalizeAttemptStats(
    paper,
    nextEvaluations,
    prev.responses,
    prev.timeTakenSeconds,
    prev.attemptId,
    prev.completedAt
  );
}

function finalizeAttemptStats(
  paper: BoardPaper,
  evaluations: Record<string, BoardQuestionEvaluation>,
  responses: Record<string, BoardQuestionResponse>,
  timeTakenSeconds: number,
  attemptId: string,
  completedAt: string
): BoardPaperAttemptResult {
  const sectionBreakdown = buildSectionBreakdown(paper, evaluations);
  const totalMarksAwarded = roundHalf(
    sectionBreakdown.reduce((sum, s) => sum + s.marksAwarded, 0)
  );
  const correctCount = sectionBreakdown.reduce((sum, s) => sum + s.correctCount, 0);
  const partialCount = sectionBreakdown.reduce((sum, s) => sum + s.partialCount, 0);
  const incorrectCount = sectionBreakdown.reduce((sum, s) => sum + s.incorrectCount, 0);
  const unattemptedCount = sectionBreakdown.reduce((sum, s) => sum + s.unattemptedCount, 0);

  return {
    attemptId,
    paperId: paper.id,
    level: paper.level,
    paperTitle: paper.title,
    completedAt,
    timeTakenSeconds,
    maxMarks: paper.maxMarks,
    totalMarksAwarded,
    percentage: Math.round((totalMarksAwarded / paper.maxMarks) * 100),
    correctCount,
    partialCount,
    incorrectCount,
    unattemptedCount,
    sectionBreakdown,
    evaluations,
    responses,
  };
}
