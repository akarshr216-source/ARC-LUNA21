import React, { useState } from 'react';
import { Atom, Dna, Zap, X } from 'lucide-react';
import { SubjectId } from '../types/science';

export const SUBJECT_THEME: Record<
  SubjectId,
  {
    label: string;
    accentText: string;
    accentBg: string;
    accentBorder: string;
    barColor: string;
    imageSrc: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  chemistry: {
    label: 'Chemistry',
    accentText: 'text-amber-700 dark:text-amber-400',
    accentBg: 'bg-amber-500/10 dark:bg-amber-400/10',
    accentBorder: 'border-amber-600/30 dark:border-amber-400/30',
    barColor: 'bg-amber-600 dark:bg-amber-500',
    imageSrc: '/src/assets/images/subject_chemistry_lab_1796533266070.jpg',
    Icon: Atom,
  },
  biology: {
    label: 'Biology',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    accentBg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
    accentBorder: 'border-emerald-600/30 dark:border-emerald-400/30',
    barColor: 'bg-emerald-600 dark:bg-emerald-500',
    imageSrc: '/src/assets/images/subject_biology_botany_1796533266746.jpg',
    Icon: Dna,
  },
  physics: {
    label: 'Physics',
    accentText: 'text-teal-700 dark:text-teal-400',
    accentBg: 'bg-teal-500/10 dark:bg-teal-400/10',
    accentBorder: 'border-teal-600/30 dark:border-teal-400/30',
    barColor: 'bg-teal-600 dark:bg-teal-500',
    imageSrc: '/src/assets/images/subject_physics_optics_1796533266756.jpg',
    Icon: Zap,
  },
};

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Science Illustration',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-stone-200 dark:bg-stone-800 text-stone-500 dark:text-stone-400 text-xs font-medium p-4 text-center ${className}`}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#25221e] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h3
            id="confirm-modal-title"
            className="text-lg font-semibold text-stone-900 dark:text-stone-100"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          {message}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap rounded-lg border border-stone-300 dark:border-stone-700 px-4 py-2 text-sm font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
              destructive
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
