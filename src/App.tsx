import { useMemo, useState } from 'react';
import { CatalogView } from './components/CatalogView';
import { CollectionsInspectorView } from './components/CollectionsInspectorView';
import { ValidationLabView } from './components/ValidationLabView';
import { SourceBrowserView } from './components/SourceBrowserView';
import { AddBookModal } from './components/AddBookModal';
import {
  BOOK_COMPARATORS,
  BookRecord,
  IllegalArgumentException,
  SortMode,
  createSeededRepository,
} from './lib/libraryRepository';

type ActiveTab = 'catalog' | 'collections' | 'validation' | 'source';

export default function App() {
  const [repository, setRepository] = useState(() => createSeededRepository());
  const [version, setVersion] = useState(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('NATURAL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const snapshot = useMemo(() => {
    // Recompute whenever repository mutates (tracked via version counter)
    void version;
    const comparator =
      sortMode === 'NATURAL' ? undefined : BOOK_COMPARATORS[sortMode];

    const allSorted = repository.findAllSorted(comparator);
    const categories = repository.findDistinctCategories();
    const visibleBooks =
      selectedCategory !== null && categories.includes(selectedCategory)
        ? [...repository.findByCategorySorted(selectedCategory)].sort(
            comparator ?? ((a, b) => a.compareTo(b))
          )
        : allSorted;

    return {
      totalCount: repository.count(),
      categories,
      visibleBooks,
      naturalSortedList: repository.findAllSorted(),
      mapEntries: repository.snapshotMapEntries(),
    };
  }, [repository, version, selectedCategory, sortMode]);

  const handleSaveBook = (book: BookRecord) => {
    repository.save(book);
    setVersion((v) => v + 1);
  };

  const handleRemoveBook = (isbn: string) => {
    repository.removeById(isbn);
    if (
      selectedCategory !== null &&
      !repository.findDistinctCategories().includes(selectedCategory)
    ) {
      setSelectedCategory(null);
    }
    setVersion((v) => v + 1);
  };

  const handleLookupById = (isbn: string) => {
    try {
      const book = repository.findById(isbn);
      return { book, error: null };
    } catch (err) {
      if (err instanceof IllegalArgumentException) {
        return { book: null, error: err.message };
      }
      return { book: null, error: 'Lookup failed.' };
    }
  };

  const handleResetSeed = () => {
    setRepository(createSeededRepository());
    setSelectedCategory(null);
    setSortMode('NATURAL');
    setVersion((v) => v + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: Zone 1 (Brand) — Zone 2 (4 Nav Links) — Zone 3 (1 Primary CTA) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('catalog');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Lexicon Repository
          </a>

          <nav className="flex items-center gap-6 text-sm font-medium overflow-x-auto">
            {(
              [
                ['catalog', 'Catalog'],
                ['collections', 'Collections'],
                ['validation', 'Validation Lab'],
                ['source', 'Java Source'],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tabId
                    ? 'border-blue-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add Book
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {activeTab === 'catalog' && 'Library Catalog & Repository Operations'}
              {activeTab === 'collections' && 'Synchronized Map, Set, and Sorted List Inspector'}
              {activeTab === 'validation' && 'Domain & Repository Validation Suite'}
              {activeTab === 'source' && 'Java 17 & JUnit 5 Project Source'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {activeTab === 'catalog' &&
                'InMemoryLibraryRepository<BookRecord, String> backed by HashMap O(1) lookup, TreeSet categories, and Comparable/Comparator sorted Lists.'}
              {activeTab === 'collections' &&
                'Inspect live internal collection state and run the CollectionsApiDemo sequence.'}
              {activeTab === 'validation' &&
                'Verify descriptive IllegalArgumentException messages across BookRecord and LibraryRepository guards.'}
              {activeTab === 'source' &&
                'Complete Maven project structure including interfaces, domain validation, JUnit 5 unit tests, and README.md.'}
            </p>
          </div>
        </div>

        {activeTab === 'catalog' && (
          <CatalogView
            books={snapshot.visibleBooks}
            totalCount={snapshot.totalCount}
            categories={snapshot.categories}
            selectedCategory={selectedCategory}
            sortMode={sortMode}
            onSelectCategory={setSelectedCategory}
            onChangeSortMode={setSortMode}
            onLookupById={handleLookupById}
            onRemoveById={handleRemoveBook}
            onResetSeed={handleResetSeed}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'collections' && (
          <CollectionsInspectorView
            mapEntries={snapshot.mapEntries}
            categories={snapshot.categories}
            sortedList={snapshot.naturalSortedList}
          />
        )}

        {activeTab === 'validation' && <ValidationLabView />}

        {activeTab === 'source' && <SourceBrowserView />}
      </main>

      <AddBookModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveBook}
      />
    </div>
  );
}
