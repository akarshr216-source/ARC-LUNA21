import React, { useState } from 'react';
import { FlaskConical, Menu, Moon, Sun, X } from 'lucide-react';
import { AppRoute } from '../types/science';

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onStartDailyQuiz: () => void;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string }> = [
  { id: 'chapters', label: 'Chapters' },
  { id: 'oswaal', label: 'Oswaal Bank' },
  { id: 'subject-tests', label: 'Subject Tests' },
  { id: 'board-papers', label: 'Board Papers' },
  { id: 'mock-tests', label: 'Mock Tests' },
  { id: 'revision', label: 'Revision' },
  { id: 'analytics', label: 'Analytics' },
];

export function Navbar({
  activeRoute,
  onNavigate,
  theme,
  onToggleTheme,
  onStartDailyQuiz,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const isBoardPaperSubRoute =
    activeRoute === 'board-papers' ||
    activeRoute === 'board-exam' ||
    activeRoute === 'board-results' ||
    activeRoute === 'board-solutions';

  const isSubjectTestSubRoute =
    activeRoute === 'subject-tests' ||
    activeRoute === 'subject-exam' ||
    activeRoute === 'subject-results' ||
    activeRoute === 'subject-solutions';

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 dark:border-stone-800/80 bg-[#faf8f4]/90 dark:bg-[#1c1a17]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none group shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition-transform group-hover:scale-105">
            <FlaskConical className="h-4 w-4" />
          </span>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap">
            NCERT Science Hub
          </span>
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === 'board-papers'
                ? isBoardPaperSubRoute
                : item.id === 'subject-tests'
                  ? isSubjectTestSubRoute
                  : activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap text-sm font-medium transition-colors py-1 border-b-2 ${
                  isActive
                    ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
                    : 'border-transparent text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + 1 Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-stone-700" />
            )}
          </button>

          <button
            type="button"
            onClick={onStartDailyQuiz}
            className="hidden sm:inline-flex whitespace-nowrap items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shadow-xs"
          >
            Daily Quiz
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 dark:border-stone-800 bg-[#faf8f4] dark:bg-[#1c1a17] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === 'board-papers'
                ? isBoardPaperSubRoute
                : item.id === 'subject-tests'
                  ? isSubjectTestSubRoute
                  : activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`block w-full text-left rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                    : 'text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartDailyQuiz();
            }}
            className="mt-2 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Daily Science Quiz
          </button>
        </div>
      )}
    </header>
  );
}
