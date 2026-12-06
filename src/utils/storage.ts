import {
  BoardExamDraft,
  BoardPaperLevel,
  ImportedPdfRecord,
  QuizQuestion,
  SubjectId,
  SubjectMiniExamDraft,
  UserProgressState,
} from '../types/science';

const PROGRESS_KEY = 'ncert_c10_science_progress_v1';
const IMPORTED_QUESTIONS_KEY = 'ncert_c10_imported_questions_v1';
const IMPORTED_PDF_META_KEY = 'ncert_c10_imported_pdfs_v1';
const BOARD_EXAM_DRAFT_PREFIX = 'ncert_c10_board_exam_draft_v1_';
const SUBJECT_MINI_DRAFT_PREFIX = 'ncert_c10_subject_mini_draft_v1_';

const PDF_DB_NAME = 'ncert_c10_pdf_vault';
const PDF_STORE_NAME = 'pdfs';

export function getDefaultProgressState(): UserProgressState {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    bookmarks: [],
    completedAttempts: [],
    boardPaperAttempts: [],
    subjectMiniAttempts: {
      biology: [],
      physics: [],
      chemistry: [],
    },
    dailyStreak: {
      lastCompletedDate: null,
      streakCount: 0,
      completedDates: [],
    },
    masteredFlashcards: [],
    theme: prefersDark ? 'dark' : 'light',
  };
}

export function loadProgressState(): UserProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return getDefaultProgressState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const defaults = getDefaultProgressState();
    const parsedMini = parsed.subjectMiniAttempts;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : defaults.bookmarks,
      completedAttempts: Array.isArray(parsed.completedAttempts)
        ? parsed.completedAttempts
        : defaults.completedAttempts,
      boardPaperAttempts: Array.isArray(parsed.boardPaperAttempts)
        ? parsed.boardPaperAttempts
        : defaults.boardPaperAttempts,
      subjectMiniAttempts: {
        biology: Array.isArray(parsedMini?.biology) ? parsedMini.biology : [],
        physics: Array.isArray(parsedMini?.physics) ? parsedMini.physics : [],
        chemistry: Array.isArray(parsedMini?.chemistry) ? parsedMini.chemistry : [],
      },
      dailyStreak: parsed.dailyStreak ?? defaults.dailyStreak,
      masteredFlashcards: Array.isArray(parsed.masteredFlashcards)
        ? parsed.masteredFlashcards
        : defaults.masteredFlashcards,
      theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : defaults.theme,
    };
  } catch {
    return getDefaultProgressState();
  }
}

export function saveProgressState(state: UserProgressState): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // Trim oldest attempt snapshots if localStorage approaches quota
    try {
      const trimmed: UserProgressState = {
        ...state,
        completedAttempts: state.completedAttempts.slice(-20).map((a, idx, arr) =>
          idx < arr.length - 5 ? { ...a, questionsSnapshot: [] } : a
        ),
      };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore unrecoverable storage quota errors
    }
  }
}

export function clearProgressState(): UserProgressState {
  const current = loadProgressState();
  const fresh: UserProgressState = {
    ...getDefaultProgressState(),
    theme: current.theme,
  };
  saveProgressState(fresh);
  return fresh;
}

export function loadImportedQuestions(): QuizQuestion[] {
  try {
    const raw = localStorage.getItem(IMPORTED_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QuizQuestion[]) : [];
  } catch {
    return [];
  }
}

export function saveImportedQuestions(questions: QuizQuestion[]): void {
  try {
    localStorage.setItem(IMPORTED_QUESTIONS_KEY, JSON.stringify(questions));
  } catch {
    // Ignore storage error
  }
}

export function loadImportedPdfMetadata(): ImportedPdfRecord[] {
  try {
    const raw = localStorage.getItem(IMPORTED_PDF_META_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ImportedPdfRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveImportedPdfMetadata(records: ImportedPdfRecord[]): void {
  try {
    localStorage.setItem(IMPORTED_PDF_META_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage error
  }
}

function openPdfDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(PDF_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PDF_STORE_NAME)) {
        db.createObjectStore(PDF_STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function storePdfBlob(id: string, blob: Blob): Promise<void> {
  const db = await openPdfDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PDF_STORE_NAME, 'readwrite');
    tx.objectStore(PDF_STORE_NAME).put({ id, blob });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPdfBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openPdfDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PDF_STORE_NAME, 'readonly');
      const req = tx.objectStore(PDF_STORE_NAME).get(id);
      req.onsuccess = () => {
        const result = req.result as { id: string; blob: Blob } | undefined;
        resolve(result ? result.blob : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deletePdfBlob(id: string): Promise<void> {
  try {
    const db = await openPdfDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PDF_STORE_NAME, 'readwrite');
      tx.objectStore(PDF_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IndexedDB error
  }
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadBoardExamDraft(level: BoardPaperLevel): BoardExamDraft | null {
  try {
    const raw = localStorage.getItem(`${BOARD_EXAM_DRAFT_PREFIX}${level}`);
    if (!raw) return null;
    return JSON.parse(raw) as BoardExamDraft;
  } catch {
    return null;
  }
}

export function saveBoardExamDraft(draft: BoardExamDraft): void {
  try {
    localStorage.setItem(`${BOARD_EXAM_DRAFT_PREFIX}${draft.level}`, JSON.stringify(draft));
  } catch {
    // Ignore quota errors
  }
}

export function clearBoardExamDraft(level: BoardPaperLevel): void {
  try {
    localStorage.removeItem(`${BOARD_EXAM_DRAFT_PREFIX}${level}`);
  } catch {
    // Ignore storage errors
  }
}

export function loadSubjectMiniDraft(
  subject: SubjectId,
  level: BoardPaperLevel
): SubjectMiniExamDraft | null {
  try {
    const raw = localStorage.getItem(`${SUBJECT_MINI_DRAFT_PREFIX}${subject}_${level}`);
    if (!raw) return null;
    return JSON.parse(raw) as SubjectMiniExamDraft;
  } catch {
    return null;
  }
}

export function saveSubjectMiniDraft(draft: SubjectMiniExamDraft): void {
  try {
    localStorage.setItem(
      `${SUBJECT_MINI_DRAFT_PREFIX}${draft.subject}_${draft.level}`,
      JSON.stringify(draft)
    );
  } catch {
    // Ignore quota errors
  }
}

export function clearSubjectMiniDraft(
  subject: SubjectId,
  level: BoardPaperLevel
): void {
  try {
    localStorage.removeItem(`${SUBJECT_MINI_DRAFT_PREFIX}${subject}_${level}`);
  } catch {
    // Ignore storage errors
  }
}

