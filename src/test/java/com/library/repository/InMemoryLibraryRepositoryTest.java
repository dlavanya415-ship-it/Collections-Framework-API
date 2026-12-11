package com.library.repository;

import com.library.model.BookRecord;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class InMemoryLibraryRepositoryTest {

    private LibraryRepository<BookRecord, String> repository;
    private BookRecord effectiveJava;
    private BookRecord cleanCode;
    private BookRecord pragmaticProgrammer;

    @BeforeEach
    void setUp() {
        repository = new InMemoryLibraryRepository<>(BookRecord::getIsbn, BookRecord::getCategories);
        effectiveJava = new BookRecord(
                "978-0134685991", "Effective Java", "Joshua Bloch",
                2018, 6, 4, 4.95, List.of("Java", "Best Practices"));
        cleanCode = new BookRecord(
                "978-0132350884", "Clean Code", "Robert C. Martin",
                2008, 5, 2, 4.70, List.of("Architecture", "Software Engineering"));
        pragmaticProgrammer = new BookRecord(
                "978-0135957059", "The Pragmatic Programmer", "David Thomas",
                2019, 7, 5, 4.90, List.of("Career", "Software Engineering"));
    }

    @Test
    void saveAndFindByIdUsesMapLookup() {
        repository.save(effectiveJava);
        repository.save(cleanCode);

        assertEquals(2, repository.count());
        assertTrue(repository.existsById("9780134685991"));
        Optional<BookRecord> result = repository.findById("9780134685991");
        assertTrue(result.isPresent());
        assertEquals("Effective Java", result.get().getTitle());
        assertTrue(repository.findById("9999999999999").isEmpty());
    }

    @Test
    void findAllSortedUsesNaturalAndCustomComparatorOrdering() {
        repository.save(pragmaticProgrammer);
        repository.save(effectiveJava);
        repository.save(cleanCode);

        List<String> naturalTitles = repository.findAllSorted().stream()
                .map(BookRecord::getTitle)
                .toList();
        assertEquals(List.of("Clean Code", "Effective Java", "The Pragmatic Programmer"), naturalTitles);

        List<String> byRatingDesc = repository.findAllSorted(BookRecord.BY_RATING_DESC).stream()
                .map(BookRecord::getTitle)
                .toList();
        assertEquals(List.of("Effective Java", "The Pragmatic Programmer", "Clean Code"), byRatingDesc);

        List<String> byYearDesc = repository.findAllSorted(BookRecord.BY_PUBLICATION_YEAR_DESC).stream()
                .map(BookRecord::getTitle)
                .toList();
        assertEquals(List.of("The Pragmatic Programmer", "Effective Java", "Clean Code"), byYearDesc);
    }

    @Test
    void handlesDuplicateIsbnUpsertAndCategorySetSync() {
        repository.save(effectiveJava);
        repository.save(cleanCode);

        // Save updated edition with same ISBN and changed categories
        BookRecord updatedEffectiveJava = new BookRecord(
                "978-0134685991", "Effective Java (Updated)", "Joshua Bloch",
                2018, 8, 6, 4.98, List.of("Java", "JVM"));
        repository.save(updatedEffectiveJava);

        assertEquals(2, repository.count());
        assertEquals("Effective Java (Updated)", repository.findById("9780134685991").orElseThrow().getTitle());

        Set<String> categories = repository.findDistinctCategories();
        assertFalse(categories.contains("Best Practices"));
        assertEquals(List.of("Architecture", "Java", "JVM", "Software Engineering"), List.copyOf(categories));
    }

    @Test
    void removeByIdSynchronizesMapSetAndSortedList() {
        repository.save(effectiveJava);
        repository.save(cleanCode);
        repository.save(pragmaticProgrammer);

        assertTrue(repository.removeById("9780132350884"));
        assertFalse(repository.removeById("9780132350884"));
        assertEquals(2, repository.count());
        assertFalse(repository.existsById("9780132350884"));

        // Architecture was only on Clean Code, so it must no longer appear in distinct categories
        assertFalse(repository.findDistinctCategories().contains("Architecture"));
        // Software Engineering remains because Pragmatic Programmer still carries it
        assertTrue(repository.findDistinctCategories().contains("Software Engineering"));

        List<String> remaining = repository.findAllSorted().stream().map(BookRecord::getTitle).toList();
        assertEquals(List.of("Effective Java", "The Pragmatic Programmer"), remaining);
    }

    @Test
    void findByCategorySortedMatchesCaseInsensitively() {
        repository.save(pragmaticProgrammer);
        repository.save(cleanCode);
        repository.save(effectiveJava);

        List<BookRecord> matches = repository.findByCategorySorted("  software engineering ");
        assertEquals(List.of("Clean Code", "The Pragmatic Programmer"),
                matches.stream().map(BookRecord::getTitle).toList());
    }

    @Test
    void returnedCollectionsAreUnmodifiable() {
        repository.save(effectiveJava);
        assertThrows(UnsupportedOperationException.class, () -> repository.findAllSorted().add(cleanCode));
        assertThrows(UnsupportedOperationException.class, () -> repository.findDistinctCategories().add("Mutated"));
    }

    @Test
    void validatesRepositoryConfigurationAndOperationInputsWithClearMessages() {
        IllegalArgumentException badIdExtractor = assertThrows(IllegalArgumentException.class, () ->
                new InMemoryLibraryRepository<BookRecord, String>(null, BookRecord::getCategories));
        assertTrue(badIdExtractor.getMessage().contains("idExtractor must not be null"));

        IllegalArgumentException badCategoryExtractor = assertThrows(IllegalArgumentException.class, () ->
                new InMemoryLibraryRepository<BookRecord, String>(BookRecord::getIsbn, null));
        assertTrue(badCategoryExtractor.getMessage().contains("categoryExtractor must not be null"));

        IllegalArgumentException saveNull = assertThrows(IllegalArgumentException.class, () -> repository.save(null));
        assertTrue(saveNull.getMessage().contains("cannot store a null entity"));

        IllegalArgumentException findNull = assertThrows(IllegalArgumentException.class, () -> repository.findById(null));
        assertTrue(findNull.getMessage().contains("Invalid ID for findById"));

        IllegalArgumentException findBlank = assertThrows(IllegalArgumentException.class, () -> repository.findById("  "));
        assertTrue(findBlank.getMessage().contains("must not be empty or blank"));

        IllegalArgumentException removeNull = assertThrows(IllegalArgumentException.class, () -> repository.removeById(null));
        assertTrue(removeNull.getMessage().contains("Invalid ID for removeById"));

        IllegalArgumentException removeBlank = assertThrows(IllegalArgumentException.class, () -> repository.removeById(""));
        assertTrue(removeBlank.getMessage().contains("must not be empty or blank"));

        IllegalArgumentException nullComp = assertThrows(IllegalArgumentException.class, () -> repository.findAllSorted(null));
        assertTrue(nullComp.getMessage().contains("comparator must not be null"));

        IllegalArgumentException blankCategory = assertThrows(IllegalArgumentException.class, () ->
                repository.findByCategorySorted("  "));
        assertTrue(blankCategory.getMessage().contains("category must not be null, empty, or blank"));
    }

    @Test
    void validatesExtractedIdAndCategoriesDuringSave() {
        LibraryRepository<String, String> brokenIdRepo = new InMemoryLibraryRepository<>(
                item -> "   ",
                item -> List.of("General"));
        IllegalArgumentException blankIdEx = assertThrows(IllegalArgumentException.class, () ->
                brokenIdRepo.save("Sample"));
        assertTrue(blankIdEx.getMessage().contains("Invalid ID for save"));

        LibraryRepository<String, String> brokenCatRepo = new InMemoryLibraryRepository<>(
                item -> item,
                item -> Arrays.asList("Valid", " "));
        IllegalArgumentException blankCatEx = assertThrows(IllegalArgumentException.class, () ->
                brokenCatRepo.save("Sample"));
        assertTrue(blankCatEx.getMessage().contains("category entries must not be null, empty, or blank"));
    }
}
