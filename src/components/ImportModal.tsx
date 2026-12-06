import React, { useState } from 'react';
import { CheckCircle2, FileText, FileUp, ShieldCheck, X } from 'lucide-react';
import { ImportedPdfRecord, OswaalCategory, QuizQuestion } from '../types/science';
import { CHAPTERS, OSWAAL_CATEGORIES } from '../utils/questionBank';
import { parseImportedQuestionText } from '../utils/importer';
import { storePdfBlob } from '../utils/storage';

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onQuestionsImported: (questions: QuizQuestion[]) => void;
  onPdfAdded: (record: ImportedPdfRecord) => void;
}

export function ImportModal({
  open,
  onClose,
  onQuestionsImported,
  onPdfAdded,
}: ImportModalProps) {
  const [tab, setTab] = useState<'questions' | 'pdf'>('questions');
  const [chapterId, setChapterId] = useState<number>(1);
  const [category, setCategory] = useState<OswaalCategory>('Oswaal-Style MCQ');
  const [attribution, setAttribution] = useState<string>(
    'Authorized User Copy — Oswaal / Personal Study Notes'
  );
  const [pasteText, setPasteText] = useState<string>('');
  const [selectedFormat, setSelectedFormat] = useState<'json' | 'csv' | 'txt'>('txt');
  const [parseFeedback, setParseFeedback] = useState<{
    parsedCount: number;
    errors: string[];
  } | null>(null);

  // PDF organizer state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfNotes, setPdfNotes] = useState<string>('');
  const [pdfTopic, setPdfTopic] = useState<string>(CHAPTERS[0].topics[0]);
  const [pdfStatus, setPdfStatus] = useState<string>('');

  if (!open) return null;

  const activeChapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'txt';
    if (ext === 'json' || ext === 'csv' || ext === 'txt') {
      setSelectedFormat(ext);
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPasteText(String(reader.result ?? ''));
      setParseFeedback(null);
    };
    reader.readAsText(file);
  };

  const handleImportQuestions = () => {
    const res = parseImportedQuestionText(pasteText, selectedFormat, {
      defaultChapterId: chapterId,
      defaultCategory: category,
      sourceAttribution: attribution.trim() || 'Authorized User-Supplied Material',
    });

    if (res.questions.length > 0) {
      onQuestionsImported(res.questions);
      setPasteText('');
    }
    setParseFeedback({
      parsedCount: res.questions.length,
      errors: res.errors,
    });
  };

  const handleLoadSampleTemplate = () => {
    if (selectedFormat === 'txt') {
      setPasteText(
        `Q: Which gas is evolved when zinc granules react with dilute sulphuric acid?\nA: Oxygen\nB: Hydrogen\nC: Carbon dioxide\nD: Nitrogen\nANS: B\nEXP: Zn + H2SO4 -> ZnSO4 + H2(g); hydrogen burns with a pop sound.`
      );
    } else if (selectedFormat === 'csv') {
      setPasteText(
        `question,optionA,optionB,optionC,optionD,correctIndex,explanation,chapterId,marks,category\n"What is the pH of pure distilled water at 298 K?","0","5","7","14","2","Pure water is neutral with pH = 7.",2,1,"Oswaal-Style MCQ"`
      );
    } else {
      setPasteText(
        JSON.stringify(
          [
            {
              chapterId,
              topic: activeChapter.topics[0],
              type: 'mcq',
              difficulty: 'medium',
              marks: 1,
              oswaalCategory: category,
              question: 'Which mirror always forms a virtual, erect, and diminished image?',
              options: ['Concave mirror', 'Convex mirror', 'Plane mirror', 'Parabolic mirror'],
              correctIndex: 1,
              explanation: 'A convex mirror diverges rays and always produces an erect, diminished virtual image.',
            },
          ],
          null,
          2
        )
      );
    }
    setParseFeedback(null);
  };

  const handleSavePdf = async () => {
    if (!pdfFile) return;
    const id = `pdf-${Date.now()}`;
    try {
      await storePdfBlob(id, pdfFile);
      const record: ImportedPdfRecord = {
        id,
        fileName: pdfFile.name,
        chapterId,
        topic: pdfTopic,
        category,
        sourceAttribution: attribution.trim() || 'Authorized User-Supplied PDF',
        sizeBytes: pdfFile.size,
        addedAt: new Date().toISOString(),
        notes: pdfNotes.trim(),
      };
      onPdfAdded(record);
      setPdfFile(null);
      setPdfNotes('');
      setPdfStatus('PDF added cleanly to your local Study Organizer.');
    } catch {
      setPdfStatus('Could not store PDF locally in this browser session.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 shadow-2xl my-8 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <h2
              id="import-modal-title"
              className="font-display text-xl font-bold text-stone-900 dark:text-stone-100"
            >
              Import Authorized Material & PDF Organizer
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              All imports remain strictly private in your browser with preserved source attribution.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Close import modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Legal & Attribution Banner */}
        <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-600/25 p-3.5 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
          <span>
            Only upload legally obtained question banks or personal study PDFs where permitted.
            Imported questions are marked <strong>User Imported</strong> and retain your custom
            attribution.
          </span>
        </div>

        {/* Mode Switch */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('questions')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              tab === 'questions'
                ? 'bg-emerald-600 text-white'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            <FileUp className="h-4 w-4" />
            Import Questions (JSON / CSV / TXT)
          </button>
          <button
            type="button"
            onClick={() => setTab('pdf')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              tab === 'pdf'
                ? 'bg-emerald-600 text-white'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            <FileText className="h-4 w-4" />
            PDF Question-Bank Organizer
          </button>
        </div>

        {/* Common Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Target Chapter
            </label>
            <select
              value={chapterId}
              onChange={(e) => {
                const nextId = Number(e.target.value);
                setChapterId(nextId);
                const ch = CHAPTERS.find((c) => c.id === nextId);
                if (ch) setPdfTopic(ch.topics[0]);
              }}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              {CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.id}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Question Bank Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as OswaalCategory)}
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            >
              {OSWAAL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Source Attribution Label
            </label>
            <input
              type="text"
              value={attribution}
              onChange={(e) => setAttribution(e.target.value)}
              placeholder="e.g., Personal Oswaal Reference Copy 2024"
              className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        {tab === 'questions' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {(['txt', 'csv', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setSelectedFormat(fmt)}
                    className={`rounded-md px-2.5 py-1 text-xs font-mono uppercase font-semibold border ${
                      selectedFormat === fmt
                        ? 'border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    .{fmt}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleLoadSampleTemplate}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline ml-1"
                >
                  Insert Sample Format
                </button>
              </div>

              <label className="cursor-pointer rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800">
                Choose File
                <input
                  type="file"
                  accept=".json,.csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={7}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Upload a .json, .csv, or .txt file above, or paste structured questions directly..."
              className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-3 font-mono text-xs text-stone-900 dark:text-stone-100 focus:border-emerald-600 focus:outline-none"
            />

            {parseFeedback && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#1c1a17] p-3 text-xs space-y-1">
                {parseFeedback.parsedCount > 0 && (
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Imported {parseFeedback.parsedCount} question(s) into the practice bank.
                  </div>
                )}
                {parseFeedback.errors.map((err, i) => (
                  <div key={i} className="text-rose-600 dark:text-rose-400">
                    {err}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-200"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!pasteText.trim()}
                onClick={handleImportQuestions}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Import Questions
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Chapter Topic
              </label>
              <select
                value={pdfTopic}
                onChange={(e) => setPdfTopic(e.target.value)}
                className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
              >
                {activeChapter.topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Select Authorized PDF File
              </label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  setPdfFile(e.target.files?.[0] ?? null);
                  setPdfStatus('');
                }}
                className="block w-full text-xs text-stone-600 dark:text-stone-300 file:mr-3 file:rounded-lg file:border file:border-stone-300 dark:file:border-stone-700 file:bg-stone-100 dark:file:bg-stone-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Study Notes / Page Index
              </label>
              <input
                type="text"
                value={pdfNotes}
                onChange={(e) => setPdfNotes(e.target.value)}
                placeholder="e.g., Pages 14–22: Case-based competency drills"
                className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1c1a17] px-3 py-2 text-xs sm:text-sm text-stone-900 dark:text-stone-100"
              />
            </div>

            {pdfStatus && (
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {pdfStatus}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-200"
              >
                Close
              </button>
              <button
                type="button"
                disabled={!pdfFile}
                onClick={handleSavePdf}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Save PDF to Organizer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
