import React, { useState } from 'react';
import { ShieldAlert, Play } from 'lucide-react';
import {
  BookRecord,
  IllegalArgumentException,
  InMemoryLibraryRepository,
} from '../lib/libraryRepository';

interface ValidationScenario {
  id: string;
  target: 'BookRecord' | 'InMemoryLibraryRepository';
  title: string;
  invalidInputSummary: string;
  execute: () => void;
}

const VALIDATION_SCENARIOS: ValidationScenario[] = [
  {
    id: 'blank-isbn',
    target: 'BookRecord',
    title: 'Null or Blank ISBN',
    invalidInputSummary: 'isbn = "   "',
    execute: () => {
      new BookRecord({
        isbn: '   ',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        publicationYear: 2008,
        totalCopies: 3,
        availableCopies: 2,
        rating: 4.7,
        categories: ['Engineering'],
      });
    },
  },
  {
    id: 'malformed-isbn',
    target: 'BookRecord',
    title: 'Malformed ISBN Format',
    invalidInputSummary: 'isbn = "123-ABC"',
    execute: () => {
      new BookRecord({
        isbn: '123-ABC',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        publicationYear: 2008,
        totalCopies: 3,
        availableCopies: 2,
        rating: 4.7,
        categories: ['Engineering'],
      });
    },
  },
  {
    id: 'year-out-of-range',
    target: 'BookRecord',
    title: 'Out-of-Range Publication Year',
    invalidInputSummary: 'publicationYear = 1400',
    execute: () => {
      new BookRecord({
        isbn: '978-0132350884',
        title: 'Medieval Manuscript',
        author: 'Unknown',
        publicationYear: 1400,
        totalCopies: 1,
        availableCopies: 1,
        rating: 4.0,
        categories: ['History'],
      });
    },
  },
  {
    id: 'copies-exceeded',
    target: 'BookRecord',
    title: 'Available Copies > Total Copies',
    invalidInputSummary: 'totalCopies = 2, availableCopies = 5',
    execute: () => {
      new BookRecord({
        isbn: '978-0132350884',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        publicationYear: 2008,
        totalCopies: 2,
        availableCopies: 5,
        rating: 4.7,
        categories: ['Engineering'],
      });
    },
  },
  {
    id: 'rating-out-of-range',
    target: 'BookRecord',
    title: 'Rating Outside [0.0, 5.0]',
    invalidInputSummary: 'rating = 6.2',
    execute: () => {
      new BookRecord({
        isbn: '978-0132350884',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        publicationYear: 2008,
        totalCopies: 2,
        availableCopies: 1,
        rating: 6.2,
        categories: ['Engineering'],
      });
    },
  },
  {
    id: 'blank-category-entry',
    target: 'BookRecord',
    title: 'Blank Category Tag Entry',
    invalidInputSummary: 'categories = ["Java", "  "]',
    execute: () => {
      new BookRecord({
        isbn: '978-0132350884',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        publicationYear: 2008,
        totalCopies: 2,
        availableCopies: 1,
        rating: 4.7,
        categories: ['Java', '  '],
      });
    },
  },
  {
    id: 'repo-save-null',
    target: 'InMemoryLibraryRepository',
    title: 'Null Item in repository.save()',
    invalidInputSummary: 'repository.save(null)',
    execute: () => {
      const repo = new InMemoryLibraryRepository();
      repo.save(null);
    },
  },
  {
    id: 'repo-find-blank',
    target: 'InMemoryLibraryRepository',
    title: 'Blank ID in repository.findById()',
    invalidInputSummary: 'repository.findById("   ")',
    execute: () => {
      const repo = new InMemoryLibraryRepository();
      repo.findById('   ');
    },
  },
  {
    id: 'repo-remove-null',
    target: 'InMemoryLibraryRepository',
    title: 'Null ID in repository.removeById()',
    invalidInputSummary: 'repository.removeById(null)',
    execute: () => {
      const repo = new InMemoryLibraryRepository();
      repo.removeById(null);
    },
  },
  {
    id: 'repo-sort-null',
    target: 'InMemoryLibraryRepository',
    title: 'Null Comparator in repository.findAllSorted()',
    invalidInputSummary: 'repository.findAllSorted(null)',
    execute: () => {
      const repo = new InMemoryLibraryRepository();
      repo.findAllSorted(null);
    },
  },
  {
    id: 'repo-category-blank',
    target: 'InMemoryLibraryRepository',
    title: 'Blank Filter in findByCategorySorted()',
    invalidInputSummary: 'repository.findByCategorySorted("")',
    execute: () => {
      const repo = new InMemoryLibraryRepository();
      repo.findByCategorySorted('');
    },
  },
];

export const ValidationLabView: React.FC = () => {
  const [results, setResults] = useState<Record<string, string>>({});

  const runScenario = (scenario: ValidationScenario) => {
    try {
      scenario.execute();
    } catch (err) {
      if (err instanceof IllegalArgumentException) {
        setResults((prev) => ({ ...prev, [scenario.id]: err.message }));
      }
    }
  };

  const runAll = () => {
    const next: Record<string, string> = {};
    for (const scenario of VALIDATION_SCENARIOS) {
      try {
        scenario.execute();
      } catch (err) {
        if (err instanceof IllegalArgumentException) {
          next[scenario.id] = err.message;
        }
      }
    }
    setResults(next);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Input Validation & IllegalArgumentException Suite
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Trigger domain and repository guard clauses to verify clear error messages on null,
            empty, blank, malformed, and out-of-range inputs.
          </p>
        </div>
        <button
          type="button"
          onClick={runAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          Run All 11 Checks
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {VALIDATION_SCENARIOS.map((scenario) => {
          const errorMessage = results[scenario.id];
          return (
            <div key={scenario.id} className="p-4 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{scenario.target}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{scenario.invalidInputSummary}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{scenario.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => runScenario(scenario)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                >
                  Trigger Validation
                </button>
              </div>

              {errorMessage && (
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-900">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="font-mono leading-relaxed">
                    <span className="font-semibold">IllegalArgumentException:</span> {errorMessage}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
