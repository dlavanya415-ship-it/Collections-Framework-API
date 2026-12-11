import React, { useState } from 'react';
import { Search, Trash2, RotateCcw, ArrowUpDown } from 'lucide-react';
import {
  BookRecord,
  IllegalArgumentException,
  SORT_MODE_LABELS,
  SortMode,
} from '../lib/libraryRepository';

interface CatalogViewProps {
  books: readonly BookRecord[];
  totalCount: number;
  categories: readonly string[];
  selectedCategory: string | null;
  sortMode: SortMode;
  onSelectCategory: (category: string | null) => void;
  onChangeSortMode: (mode: SortMode) => void;
  onLookupById: (isbn: string) => { book: BookRecord | null; error: string | null };
  onRemoveById: (isbn: string) => void;
  onResetSeed: () => void;
  onOpenAddModal: () => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  books,
  totalCount,
  categories,
  selectedCategory,
  sortMode,
  onSelectCategory,
  onChangeSortMode,
  onLookupById,
  onRemoveById,
  onResetSeed,
  onOpenAddModal,
}) => {
  const [lookupInput, setLookupInput] = useState('');
  const [lookupFeedback, setLookupFeedback] = useState<{
    status: 'idle' | 'found' | 'missing' | 'error';
    book?: BookRecord;
    message?: string;
  }>({ status: 'idle' });

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = onLookupById(lookupInput);
      if (result.error) {
        setLookupFeedback({ status: 'error', message: result.error });
      } else if (result.book) {
        setLookupFeedback({ status: 'found', book: result.book });
      } else {
        setLookupFeedback({
          status: 'missing',
          message: `Optional.empty() — no BookRecord mapped to key '${lookupInput.trim()}'.`,
        });
      }
    } catch (err) {
      if (err instanceof IllegalArgumentException) {
        setLookupFeedback({ status: 'error', message: err.message });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Summary Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Stored Records (Map)</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {totalCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">O(1) HashMap key index</p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Unique Categories (Set)</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {categories.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Sorted TreeSet entries</p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Visible Rows (List)</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {books.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{SORT_MODE_LABELS[sortMode].javaSignature}</p>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-slate-500">Available Copies</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {books.reduce((sum, b) => sum + b.availableCopies, 0)}
            <span className="text-sm font-normal text-slate-400">
              {' '}
              / {books.reduce((sum, b) => sum + b.totalCopies, 0)}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Across filtered results</p>
        </div>
      </div>

      {/* O(1) Lookup + Sort Controls */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form onSubmit={handleLookupSubmit} className="flex flex-1 items-center gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Lookup by ISBN via Map.get(id), e.g. 978-0134685991"
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Find by ID
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="whitespace-nowrap">Sort Order</span>
              <select
                value={sortMode}
                onChange={(e) => onChangeSortMode(e.target.value as SortMode)}
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {(Object.keys(SORT_MODE_LABELS) as SortMode[]).map((mode) => (
                  <option key={mode} value={mode}>
                    {SORT_MODE_LABELS[mode].label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onResetSeed}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Seed Data
            </button>
          </div>
        </div>

        {/* Lookup Result Feedback */}
        {lookupFeedback.status !== 'idle' && (
          <div
            className={`px-3.5 py-2.5 rounded-md border text-sm flex items-center justify-between gap-4 ${
              lookupFeedback.status === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : lookupFeedback.status === 'found'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div>
              {lookupFeedback.status === 'found' && lookupFeedback.book && (
                <span>
                  <strong className="font-semibold">Found in HashMap:</strong>{' '}
                  {lookupFeedback.book.title} by {lookupFeedback.book.author}{' '}
                  <span className="font-mono text-xs">
                    ({lookupFeedback.book.isbn} · {lookupFeedback.book.availableCopies}/
                    {lookupFeedback.book.totalCopies} available)
                  </span>
                </span>
              )}
              {lookupFeedback.status === 'missing' && (
                <span>
                  <strong className="font-semibold">Not Found:</strong> {lookupFeedback.message}
                </span>
              )}
              {lookupFeedback.status === 'error' && (
                <span>
                  <strong className="font-semibold">IllegalArgumentException:</strong>{' '}
                  {lookupFeedback.message}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setLookupFeedback({ status: 'idle' })}
              className="text-xs font-medium underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Distinct TreeSet Category Filter Bar */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
            Category Set:
          </span>
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === null
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(selectedCategory === cat ? null : cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sorted List Data Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {books.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <h3 className="text-base font-semibold text-slate-900">
              No matching records in repository
            </h3>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              Add a new validated BookRecord or restore the initial seed catalog to inspect
              sorted List retrieval and category Set synchronization.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Add Book
              </button>
              <button
                type="button"
                onClick={onResetSeed}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Restore Seed Catalog
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">ISBN</th>
                  <th className="py-2.5 px-4">Title & Author</th>
                  <th className="py-2.5 px-4">Categories</th>
                  <th className="py-2.5 px-4 text-right">Year</th>
                  <th className="py-2.5 px-4 text-right">Copies</th>
                  <th className="py-2.5 px-4 text-right">Rating</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {books.map((book) => (
                  <tr key={book.isbn} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {book.isbn}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{book.title}</div>
                      <div className="text-xs text-slate-500">{book.author}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {book.categories.join(' · ')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {book.publicationYear}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {book.availableCopies}/{book.totalCopies}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-medium text-slate-900 tabular-nums">
                      {book.rating.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveById(book.isbn)}
                        aria-label={`Remove ${book.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
