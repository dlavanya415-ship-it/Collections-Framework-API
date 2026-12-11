import React, { useState } from 'react';
import { Play } from 'lucide-react';
import {
  BookRecord,
  BOOK_COMPARATORS,
  IllegalArgumentException,
  createSeededRepository,
} from '../lib/libraryRepository';

interface CollectionsInspectorViewProps {
  mapEntries: Array<[string, BookRecord]>;
  categories: readonly string[];
  sortedList: readonly BookRecord[];
}

export const CollectionsInspectorView: React.FC<CollectionsInspectorViewProps> = ({
  mapEntries,
  categories,
  sortedList,
}) => {
  const [demoOutput, setDemoOutput] = useState<string[] | null>(null);

  const runDemoSequence = () => {
    const repo = createSeededRepository();
    const lines: string[] = [];
    lines.push('=== 1. Saving Valid Book Records ===');
    lines.push(`Saved ${repo.count()} books into repository.`);
    lines.push('');
    lines.push('=== 2. O(1) Map Lookup by ISBN ===');
    const found = repo.findById('9780134685991');
    if (found) {
      lines.push(
        `Found: BookRecord{isbn='${found.isbn}', title='${found.title}', author='${found.author}', year=${found.publicationYear}, rating=${found.rating.toFixed(2)}}`
      );
    }
    lines.push(`Exists ISBN 0000000000? ${repo.existsById('0000000000')}`);
    lines.push('');
    lines.push('=== 3. Distinct Sorted Categories (TreeSet) ===');
    const cats = repo.findDistinctCategories();
    lines.push(`Unique Categories (${cats.length}): [${cats.join(', ')}]`);
    lines.push('');
    lines.push('=== 4. Natural Comparable Sort (Title -> Author -> ISBN) ===');
    repo.findAllSorted().forEach((b) => {
      lines.push(`  - ${b.title} | ${b.author} | ${b.publicationYear} | ${b.rating.toFixed(2)}`);
    });
    lines.push('');
    lines.push('=== 5. Custom Comparator Sort (Highest Rating First) ===');
    repo.findAllSorted(BOOK_COMPARATORS.BY_RATING_DESC).forEach((b) => {
      lines.push(`  - ${b.rating.toFixed(2)} | ${b.title} | ${b.author}`);
    });
    lines.push('');
    lines.push("=== 6. Filter by Category ('Architecture') ===");
    repo.findByCategorySorted('Architecture').forEach((b) => {
      lines.push(`  - ${b.title} [${b.categories.join(', ')}]`);
    });
    lines.push('');
    lines.push('=== 7. Input Validation & Error Handling Examples ===');

    const invalidCases: Array<[string, () => void]> = [
      [
        'Blank ISBN in BookRecord',
        () =>
          new BookRecord({
            isbn: '   ',
            title: 'Untitled',
            author: 'Author',
            publicationYear: 2020,
            totalCopies: 1,
            availableCopies: 1,
            rating: 4.0,
            categories: ['Java'],
          }),
      ],
      [
        'Out-of-range publication year',
        () =>
          new BookRecord({
            isbn: '9780134685991',
            title: 'Ancient Text',
            author: 'Author',
            publicationYear: 1200,
            totalCopies: 1,
            availableCopies: 1,
            rating: 4.0,
            categories: ['History'],
          }),
      ],
      [
        'Available copies exceeding total copies',
        () =>
          new BookRecord({
            isbn: '9780134685991',
            title: 'Sample Book',
            author: 'Author',
            publicationYear: 2021,
            totalCopies: 2,
            availableCopies: 5,
            rating: 4.0,
            categories: ['Java'],
          }),
      ],
      ['Null entity passed to repository.save()', () => repo.save(null)],
      ['Blank ID passed to repository.findById()', () => repo.findById('   ')],
      ['Null ID passed to repository.removeById()', () => repo.removeById(null)],
      ['Null Comparator passed to repository.findAllSorted(comparator)', () => repo.findAllSorted(null)],
    ];

    for (const [label, fn] of invalidCases) {
      try {
        fn();
      } catch (err) {
        if (err instanceof IllegalArgumentException) {
          lines.push(`  [Caught as expected] ${label} -> ${err.message}`);
        }
      }
    }

    setDemoOutput(lines);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map<ID, T> */}
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-900">
              01. HashMap&lt;String, BookRecord&gt;
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              O(1) average primary-key lookup, upsert, and removal
            </p>
          </div>
          <div className="divide-y divide-slate-100 text-xs flex-1">
            {mapEntries.length === 0 ? (
              <p className="p-4 text-slate-500">Map is currently empty.</p>
            ) : (
              mapEntries.map(([key, val]) => (
                <div key={key} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-mono text-blue-700 font-medium tabular-nums shrink-0">
                    {key}
                  </span>
                  <span className="text-slate-700 truncate">{val.title}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* NavigableSet<String> */}
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-900">
              02. TreeSet&lt;String&gt; Categories
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Deduplicated, case-insensitive sorted category index
            </p>
          </div>
          <div className="divide-y divide-slate-100 text-xs flex-1">
            {categories.length === 0 ? (
              <p className="p-4 text-slate-500">Set is currently empty.</p>
            ) : (
              categories.map((cat, idx) => (
                <div key={cat} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-slate-800 font-medium">{cat}</span>
                  <span className="font-mono text-slate-400 tabular-nums">#{idx + 1}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* List<T> sortedCache */}
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-900">
              03. ArrayList&lt;BookRecord&gt; Sorted Cache
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Natural Comparable order (Title → Author → ISBN)
            </p>
          </div>
          <div className="divide-y divide-slate-100 text-xs flex-1">
            {sortedList.length === 0 ? (
              <p className="p-4 text-slate-500">Sorted list is currently empty.</p>
            ) : (
              sortedList.map((book, idx) => (
                <div key={book.isbn} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      [{idx}]
                    </span>
                    <span className="text-slate-800 font-medium truncate">{book.title}</span>
                  </div>
                  <span className="font-mono text-slate-500 tabular-nums shrink-0">
                    {book.publicationYear}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* CollectionsApiDemo Console Simulation */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              CollectionsApiDemo.java Output Preview
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Executes the full main() sequence across Map, Set, sorted List, and validation guards
            </p>
          </div>
          <button
            type="button"
            onClick={runDemoSequence}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run Demo Sequence
          </button>
        </div>

        <div className="bg-slate-950 text-slate-100 p-4 font-mono text-xs leading-relaxed overflow-x-auto min-h-48">
          {demoOutput ? (
            <pre className="whitespace-pre-wrap">{demoOutput.join('\n')}</pre>
          ) : (
            <p className="text-slate-400">
              Click "Run Demo Sequence" to execute the CollectionsApiDemo workflow and inspect stdout output.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
