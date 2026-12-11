package com.library;

import com.library.model.BookRecord;
import com.library.repository.InMemoryLibraryRepository;
import com.library.repository.LibraryRepository;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Console demonstration of the Level 2 Java Library Management System.
 * <p>
 * Showcases generic repository operations backed by Map, Set, and sorted List,
 * natural and custom Comparator sorting, distinct category tracking, and
 * descriptive {@link IllegalArgumentException} messages on invalid inputs.
 */
public final class CollectionsApiDemo {

    private CollectionsApiDemo() {
    }

    public static void main(String[] args) {
        LibraryRepository<BookRecord, String> repository = new InMemoryLibraryRepository<>(
                BookRecord::getIsbn,
                BookRecord::getCategories);

        System.out.println("=== 1. Saving Valid Book Records ===");
        List<BookRecord> seedBooks = List.of(
                new BookRecord(
                        "978-0134685991",
                        "Effective Java",
                        "Joshua Bloch",
                        2018,
                        6,
                        4,
                        4.95,
                        List.of("Java", "Software Engineering", "Best Practices")),
                new BookRecord(
                        "978-0132350884",
                        "Clean Code",
                        "Robert C. Martin",
                        2008,
                        5,
                        2,
                        4.70,
                        List.of("Software Engineering", "Architecture")),
                new BookRecord(
                        "978-1617294945",
                        "Spring in Action",
                        "Craig Walls",
                        2022,
                        4,
                        4,
                        4.65,
                        List.of("Java", "Backend")),
                new BookRecord(
                        "978-0596009205",
                        "Head First Design Patterns",
                        "Eric Freeman",
                        2020,
                        3,
                        1,
                        4.80,
                        List.of("Design Patterns", "Architecture", "Java")),
                new BookRecord(
                        "978-0135957059",
                        "The Pragmatic Programmer",
                        "David Thomas",
                        2019,
                        7,
                        5,
                        4.90,
                        List.of("Software Engineering", "Career")));

        for (BookRecord book : seedBooks) {
            repository.save(book);
        }
        System.out.println("Saved " + repository.count() + " books into repository.\n");

        System.out.println("=== 2. O(1) Map Lookup by ISBN ===");
        Optional<BookRecord> found = repository.findById("9780134685991");
        found.ifPresent(book -> System.out.println("Found: " + book));
        System.out.println("Exists ISBN 0000000000? " + repository.existsById("0000000000") + "\n");

        System.out.println("=== 3. Distinct Sorted Categories (TreeSet) ===");
        Set<String> categories = repository.findDistinctCategories();
        System.out.println("Unique Categories (" + categories.size() + "): " + categories + "\n");

        System.out.println("=== 4. Natural Comparable Sort (Title -> Author -> ISBN) ===");
        repository.findAllSorted().forEach(book ->
                System.out.printf("  - %-28s | %-18s | %d | %.2f%n",
                        book.getTitle(), book.getAuthor(), book.getPublicationYear(), book.getRating()));

        System.out.println("\n=== 5. Custom Comparator Sort (Highest Rating First) ===");
        repository.findAllSorted(BookRecord.BY_RATING_DESC).forEach(book ->
                System.out.printf("  - %.2f | %-28s | %s%n",
                        book.getRating(), book.getTitle(), book.getAuthor()));

        System.out.println("\n=== 6. Filter by Category ('Architecture') ===");
        repository.findByCategorySorted("Architecture").forEach(book ->
                System.out.println("  - " + book.getTitle() + " " + book.getCategories()));

        System.out.println("\n=== 7. Input Validation & Error Handling Examples ===");
        demonstrateInvalidOperation("Blank ISBN in BookRecord", () ->
                new BookRecord("   ", "Untitled", "Author", 2020, 1, 1, 4.0, List.of("Java")));

        demonstrateInvalidOperation("Out-of-range publication year", () ->
                new BookRecord("9780134685991", "Ancient Text", "Author", 1200, 1, 1, 4.0, List.of("History")));

        demonstrateInvalidOperation("Available copies exceeding total copies", () ->
                new BookRecord("9780134685991", "Sample Book", "Author", 2021, 2, 5, 4.0, List.of("Java")));

        demonstrateInvalidOperation("Blank category entry in list", () ->
                new BookRecord("9780134685991", "Sample Book", "Author", 2021, 2, 1, 4.0, Arrays.asList("Java", "  ")));

        demonstrateInvalidOperation("Null entity passed to repository.save()", () ->
                repository.save(null));

        demonstrateInvalidOperation("Blank ID passed to repository.findById()", () ->
                repository.findById("   "));

        demonstrateInvalidOperation("Null ID passed to repository.removeById()", () ->
                repository.removeById(null));

        demonstrateInvalidOperation("Null Comparator passed to repository.findAllSorted(comparator)", () ->
                repository.findAllSorted(null));
    }

    private static void demonstrateInvalidOperation(String scenario, Runnable action) {
        try {
            action.run();
        } catch (IllegalArgumentException ex) {
            System.out.println("  [Caught as expected] " + scenario + " -> " + ex.getMessage());
        }
    }
}
