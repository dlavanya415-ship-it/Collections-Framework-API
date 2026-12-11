export class IllegalArgumentException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IllegalArgumentException';
  }
}

export interface BookRecordInput {
  isbn: string;
  title: string;
  author: string;
  publicationYear: number;
  totalCopies: number;
  availableCopies: number;
  rating: number;
  categories: string[];
}

export type SortMode =
  | 'NATURAL'
  | 'BY_RATING_DESC'
  | 'BY_PUBLICATION_YEAR_DESC'
  | 'BY_AUTHOR_THEN_TITLE'
  | 'BY_AVAILABLE_COPIES_DESC';

export const MIN_PUBLICATION_YEAR = 1450;
export const MAX_TOTAL_COPIES = 10_000;
export const MIN_RATING = 0.0;
export const MAX_RATING = 5.0;

const ISBN_PATTERN = /^(?:\d{9}[\dX]|\d{13})$/;

export class BookRecord {
  public readonly isbn: string;
  public readonly title: string;
  public readonly author: string;
  public readonly publicationYear: number;
  public readonly totalCopies: number;
  public readonly availableCopies: number;
  public readonly rating: number;
  public readonly categories: readonly string[];

  constructor(input: BookRecordInput) {
    this.isbn = BookRecord.validateAndNormalizeIsbn(input.isbn);
    this.title = BookRecord.validateText(input.title, 'title', 200);
    this.author = BookRecord.validateText(input.author, 'author', 120);
    this.publicationYear = BookRecord.validatePublicationYear(input.publicationYear);
    this.totalCopies = BookRecord.validateTotalCopies(input.totalCopies);
    this.availableCopies = BookRecord.validateAvailableCopies(input.availableCopies, this.totalCopies);
    this.rating = BookRecord.validateRating(input.rating);
    this.categories = BookRecord.validateCategories(input.categories);
  }

  static validateAndNormalizeIsbn(rawIsbn: string | null | undefined): string {
    if (rawIsbn == null || rawIsbn.trim().length === 0) {
      throw new IllegalArgumentException(
        'Invalid ISBN: ISBN must not be null, empty, or blank.'
      );
    }
    const normalized = rawIsbn.replace(/[-\s]/g, '').trim().toUpperCase();
    if (!ISBN_PATTERN.test(normalized)) {
      throw new IllegalArgumentException(
        `Invalid ISBN '${rawIsbn.trim()}': expected a 10-digit (last character may be X) or 13-digit ISBN.`
      );
    }
    return normalized;
  }

  private static validateText(
    value: string | null | undefined,
    fieldName: string,
    maxLength: number
  ): string {
    if (value == null || value.trim().length === 0) {
      throw new IllegalArgumentException(
        `Invalid ${fieldName}: ${fieldName} must not be null, empty, or blank.`
      );
    }
    const trimmed = value.trim();
    if (trimmed.length > maxLength) {
      throw new IllegalArgumentException(
        `Invalid ${fieldName}: length ${trimmed.length} exceeds maximum allowed length of ${maxLength} characters.`
      );
    }
    return trimmed;
  }

  private static validatePublicationYear(year: number): number {
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < MIN_PUBLICATION_YEAR || year > maxYear) {
      throw new IllegalArgumentException(
        `Invalid publication year ${year}: must be between ${MIN_PUBLICATION_YEAR} and ${maxYear}.`
      );
    }
    return year;
  }

  private static validateTotalCopies(total: number): number {
    if (!Number.isInteger(total) || total < 1 || total > MAX_TOTAL_COPIES) {
      throw new IllegalArgumentException(
        `Invalid totalCopies ${total}: must be between 1 and ${MAX_TOTAL_COPIES}.`
      );
    }
    return total;
  }

  private static validateAvailableCopies(available: number, total: number): number {
    if (!Number.isInteger(available) || available < 0 || available > total) {
      throw new IllegalArgumentException(
        `Invalid availableCopies ${available}: must be between 0 and totalCopies (${total}).`
      );
    }
    return available;
  }

  private static validateRating(rating: number): number {
    if (Number.isNaN(rating) || !Number.isFinite(rating) || rating < MIN_RATING || rating > MAX_RATING) {
      throw new IllegalArgumentException(
        `Invalid rating ${rating}: must be a finite value between ${MIN_RATING.toFixed(1)} and ${MAX_RATING.toFixed(1)}.`
      );
    }
    return Math.round(rating * 100) / 100;
  }

  private static validateCategories(rawCategories: string[] | null | undefined): readonly string[] {
    if (!rawCategories || rawCategories.length === 0) {
      throw new IllegalArgumentException(
        'Invalid categories: at least one non-blank category must be provided.'
      );
    }
    const dedup = new Map<string, string>();
    for (const category of rawCategories) {
      if (category == null || category.trim().length === 0) {
        throw new IllegalArgumentException(
          'Invalid category entry: category tags must not be null, empty, or blank.'
        );
      }
      const trimmed = category.trim();
      const lower = trimmed.toLowerCase();
      if (!dedup.has(lower)) {
        dedup.set(lower, trimmed);
      }
    }
    const sorted = Array.from(dedup.values()).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
    return Object.freeze(sorted);
  }

  compareTo(other: BookRecord): number {
    if (!other) {
      throw new IllegalArgumentException('Cannot compare BookRecord to null.');
    }
    const titleCmp = this.title.localeCompare(other.title, undefined, { sensitivity: 'base' });
    if (titleCmp !== 0) return titleCmp;
    const authorCmp = this.author.localeCompare(other.author, undefined, { sensitivity: 'base' });
    if (authorCmp !== 0) return authorCmp;
    return this.isbn.localeCompare(other.isbn);
  }
}

export const BOOK_COMPARATORS: Record<SortMode, (a: BookRecord, b: BookRecord) => number> = {
  NATURAL: (a, b) => a.compareTo(b),
  BY_RATING_DESC: (a, b) => b.rating - a.rating || a.compareTo(b),
  BY_PUBLICATION_YEAR_DESC: (a, b) => b.publicationYear - a.publicationYear || a.compareTo(b),
  BY_AUTHOR_THEN_TITLE: (a, b) =>
    a.author.localeCompare(b.author, undefined, { sensitivity: 'base' }) || a.compareTo(b),
  BY_AVAILABLE_COPIES_DESC: (a, b) => b.availableCopies - a.availableCopies || a.compareTo(b),
};

export const SORT_MODE_LABELS: Record<SortMode, { label: string; javaSignature: string }> = {
  NATURAL: {
    label: 'Natural Comparable (Title)',
    javaSignature: 'findAllSorted()',
  },
  BY_RATING_DESC: {
    label: 'Highest Rating First',
    javaSignature: 'findAllSorted(BookRecord.BY_RATING_DESC)',
  },
  BY_PUBLICATION_YEAR_DESC: {
    label: 'Newest Publication Year',
    javaSignature: 'findAllSorted(BookRecord.BY_PUBLICATION_YEAR_DESC)',
  },
  BY_AUTHOR_THEN_TITLE: {
    label: 'Author Ascending',
    javaSignature: 'findAllSorted(BookRecord.BY_AUTHOR_THEN_TITLE)',
  },
  BY_AVAILABLE_COPIES_DESC: {
    label: 'Most Available Copies',
    javaSignature: 'findAllSorted(BookRecord.BY_AVAILABLE_COPIES_DESC)',
  },
};

export class InMemoryLibraryRepository {
  private readonly storageById = new Map<string, BookRecord>();
  private readonly distinctCategories = new Set<string>();
  private sortedCache: BookRecord[] = [];

  save(item: BookRecord | null | undefined): BookRecord {
    if (item == null) {
      throw new IllegalArgumentException(
        'Invalid item for save: cannot store a null entity in the repository.'
      );
    }
    const id = this.validateId(item.isbn, 'save');
    this.storageById.set(id, item);
    this.rebuildDerivedCollections();
    return item;
  }

  findById(id: string | null | undefined): BookRecord | null {
    const validId = this.validateId(id, 'findById');
    return this.storageById.get(validId) ?? null;
  }

  removeById(id: string | null | undefined): boolean {
    const validId = this.validateId(id, 'removeById');
    const existed = this.storageById.delete(validId);
    if (!existed) {
      return false;
    }
    this.rebuildDerivedCollections();
    return true;
  }

  findAllSorted(comparator?: ((a: BookRecord, b: BookRecord) => number) | null): readonly BookRecord[] {
    if (comparator === null) {
      throw new IllegalArgumentException(
        'Invalid comparator for findAllSorted: comparator must not be null. Use findAllSorted() for natural Comparable ordering.'
      );
    }
    if (!comparator) {
      return Object.freeze([...this.sortedCache]);
    }
    const copy = [...this.sortedCache].sort(comparator);
    return Object.freeze(copy);
  }

  findDistinctCategories(): readonly string[] {
    const sorted = Array.from(this.distinctCategories).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
    return Object.freeze(sorted);
  }

  findByCategorySorted(category: string | null | undefined): readonly BookRecord[] {
    if (category == null || category.trim().length === 0) {
      throw new IllegalArgumentException(
        'Invalid category for findByCategorySorted: category must not be null, empty, or blank.'
      );
    }
    const target = category.trim().toLowerCase();
    return Object.freeze(
      this.sortedCache.filter((book) =>
        book.categories.some((cat) => cat.trim().toLowerCase() === target)
      )
    );
  }

  existsById(id: string | null | undefined): boolean {
    const validId = this.validateId(id, 'existsById');
    return this.storageById.has(validId);
  }

  count(): number {
    return this.storageById.size;
  }

  clear(): void {
    this.storageById.clear();
    this.distinctCategories.clear();
    this.sortedCache = [];
  }

  snapshotMapEntries(): Array<[string, BookRecord]> {
    return Array.from(this.storageById.entries());
  }

  private validateId(id: string | null | undefined, operation: string): string {
    if (id == null) {
      throw new IllegalArgumentException(
        `Invalid ID for ${operation}: identifier must not be null.`
      );
    }
    if (id.trim().length === 0) {
      throw new IllegalArgumentException(
        `Invalid ID for ${operation}: string identifier must not be empty or blank.`
      );
    }
    return id.replace(/[-\s]/g, '').trim().toUpperCase();
  }

  private rebuildDerivedCollections(): void {
    this.sortedCache = Array.from(this.storageById.values()).sort((a, b) => a.compareTo(b));
    this.distinctCategories.clear();
    const seenLower = new Set<string>();
    for (const item of this.sortedCache) {
      for (const category of item.categories) {
        const lower = category.trim().toLowerCase();
        if (!seenLower.has(lower)) {
          seenLower.add(lower);
          this.distinctCategories.add(category.trim());
        }
      }
    }
  }
}

export const INITIAL_SEED_BOOKS: BookRecordInput[] = [
  {
    isbn: '978-0134685991',
    title: 'Effective Java',
    author: 'Joshua Bloch',
    publicationYear: 2018,
    totalCopies: 6,
    availableCopies: 4,
    rating: 4.95,
    categories: ['Java', 'Software Engineering', 'Best Practices'],
  },
  {
    isbn: '978-0132350884',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    publicationYear: 2008,
    totalCopies: 5,
    availableCopies: 2,
    rating: 4.70,
    categories: ['Software Engineering', 'Architecture'],
  },
  {
    isbn: '978-1617294945',
    title: 'Spring in Action',
    author: 'Craig Walls',
    publicationYear: 2022,
    totalCopies: 4,
    availableCopies: 4,
    rating: 4.65,
    categories: ['Java', 'Backend'],
  },
  {
    isbn: '978-0596009205',
    title: 'Head First Design Patterns',
    author: 'Eric Freeman',
    publicationYear: 2020,
    totalCopies: 3,
    availableCopies: 1,
    rating: 4.80,
    categories: ['Design Patterns', 'Architecture', 'Java'],
  },
  {
    isbn: '978-0135957059',
    title: 'The Pragmatic Programmer',
    author: 'David Thomas',
    publicationYear: 2019,
    totalCopies: 7,
    availableCopies: 5,
    rating: 4.90,
    categories: ['Software Engineering', 'Career'],
  },
];

export function createSeededRepository(): InMemoryLibraryRepository {
  const repo = new InMemoryLibraryRepository();
  for (const input of INITIAL_SEED_BOOKS) {
    repo.save(new BookRecord(input));
  }
  return repo;
}
