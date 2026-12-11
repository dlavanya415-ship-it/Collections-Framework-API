package com.library.model;

import org.junit.jupiter.api.Test;

import java.time.Year;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BookRecordTest {

    @Test
    void constructsValidBookAndNormalizesFields() {
        BookRecord book = new BookRecord(
                " 978-0134685991 ",
                "  Effective Java  ",
                "  Joshua Bloch ",
                2018,
                5,
                3,
                4.954,
                Arrays.asList("Java", "java", "Software Engineering", "  Architecture  "));

        assertEquals("9780134685991", book.getIsbn());
        assertEquals("Effective Java", book.getTitle());
        assertEquals("Joshua Bloch", book.getAuthor());
        assertEquals(2018, book.getPublicationYear());
        assertEquals(5, book.getTotalCopies());
        assertEquals(3, book.getAvailableCopies());
        assertEquals(4.95, book.getRating());
        assertEquals(3, book.getCategories().size());
        assertEquals(List.of("Architecture", "Java", "Software Engineering"), List.copyOf(book.getCategories()));
    }

    @Test
    void acceptsIsbn10WithTrailingX() {
        BookRecord book = new BookRecord(
                "0-201-63361-x",
                "Design Patterns",
                "Erich Gamma",
                1994,
                2,
                2,
                4.8,
                List.of("Design Patterns"));

        assertEquals("020163361X", book.getIsbn());
    }

    @Test
    void throwsClearMessageForNullOrBlankIsbn() {
        IllegalArgumentException nullEx = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord(null, "Clean Code", "Robert C. Martin", 2008, 1, 1, 4.5, List.of("Engineering")));
        assertTrue(nullEx.getMessage().contains("ISBN must not be null, empty, or blank"));

        IllegalArgumentException blankEx = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("   ", "Clean Code", "Robert C. Martin", 2008, 1, 1, 4.5, List.of("Engineering")));
        assertTrue(blankEx.getMessage().contains("ISBN must not be null, empty, or blank"));
    }

    @Test
    void throwsClearMessageForMalformedIsbn() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("12345", "Clean Code", "Robert C. Martin", 2008, 1, 1, 4.5, List.of("Engineering")));
        assertTrue(ex.getMessage().contains("expected a 10-digit"));
    }

    @Test
    void throwsClearMessageForBlankOrOverlongTitleAndAuthor() {
        IllegalArgumentException titleEx = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", " ", "Robert C. Martin", 2008, 1, 1, 4.5, List.of("Engineering")));
        assertTrue(titleEx.getMessage().contains("title must not be null, empty, or blank"));

        String longAuthor = "A".repeat(121);
        IllegalArgumentException authorEx = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", longAuthor, 2008, 1, 1, 4.5, List.of("Engineering")));
        assertTrue(authorEx.getMessage().contains("exceeds maximum allowed length of 120"));
    }

    @Test
    void throwsClearMessageForOutOfRangePublicationYear() {
        IllegalArgumentException tooEarly = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 1449, 1, 1, 4.5, List.of("Engineering")));
        assertTrue(tooEarly.getMessage().contains("publication year 1449"));

        int futureYear = Year.now().getValue() + 2;
        IllegalArgumentException tooLate = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Future Book", "Author", futureYear, 1, 1, 4.5, List.of("Sci-Fi")));
        assertTrue(tooLate.getMessage().contains("must be between 1450"));
    }

    @Test
    void throwsClearMessageForInvalidCopyCounts() {
        IllegalArgumentException zeroTotal = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 0, 0, 4.5, List.of("Engineering")));
        assertTrue(zeroTotal.getMessage().contains("totalCopies 0"));

        IllegalArgumentException negativeAvail = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 3, -1, 4.5, List.of("Engineering")));
        assertTrue(negativeAvail.getMessage().contains("availableCopies -1"));

        IllegalArgumentException exceedAvail = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 3, 4, 4.5, List.of("Engineering")));
        assertTrue(exceedAvail.getMessage().contains("between 0 and totalCopies (3)"));
    }

    @Test
    void throwsClearMessageForInvalidRating() {
        IllegalArgumentException highRating = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 2, 1, 5.5, List.of("Engineering")));
        assertTrue(highRating.getMessage().contains("Invalid rating 5.5"));

        IllegalArgumentException nanRating = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 2, 1, Double.NaN, List.of("Engineering")));
        assertTrue(nanRating.getMessage().contains("finite value between 0.0 and 5.0"));
    }

    @Test
    void throwsClearMessageForInvalidCategoriesAndImmutableSet() {
        IllegalArgumentException emptyEx = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 2, 1, 4.5, Collections.emptyList()));
        assertTrue(emptyEx.getMessage().contains("at least one non-blank category"));

        IllegalArgumentException blankEntryEx = assertThrows(IllegalArgumentException.class, () ->
                new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 2, 1, 4.5, Arrays.asList("Java", "  ")));
        assertTrue(blankEntryEx.getMessage().contains("category tags must not be null, empty, or blank"));

        BookRecord valid = new BookRecord("9780132350884", "Clean Code", "Robert C. Martin", 2008, 2, 1, 4.5, List.of("Java"));
        assertThrows(UnsupportedOperationException.class, () -> valid.getCategories().add("Mutated"));
    }
}
