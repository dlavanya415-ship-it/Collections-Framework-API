package com.library.model;

import java.time.Year;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Pattern;

/**
 * Immutable domain model representing a cataloged book in the library system.
 * <p>
 * Enforces explicit domain validation on construction and throws descriptive
 * {@link IllegalArgumentException} messages on null, empty, blank, malformed, or out-of-range inputs.
 */
public final class BookRecord implements Comparable<BookRecord> {

    public static final int MIN_PUBLICATION_YEAR = 1450;
    public static final int MAX_TOTAL_COPIES = 10_000;
    public static final double MIN_RATING = 0.0;
    public static final double MAX_RATING = 5.0;

    private static final Pattern ISBN_PATTERN = Pattern.compile("^(?:\\d{9}[\\dX]|\\d{13})$");

    /** Custom comparator: newest publication year first, then natural order. */
    public static final Comparator<BookRecord> BY_PUBLICATION_YEAR_DESC =
            Comparator.comparingInt(BookRecord::getPublicationYear)
                    .reversed()
                    .thenComparing(Comparator.naturalOrder());

    /** Custom comparator: highest rating first, then natural order. */
    public static final Comparator<BookRecord> BY_RATING_DESC =
            Comparator.comparingDouble(BookRecord::getRating)
                    .reversed()
                    .thenComparing(Comparator.naturalOrder());

    /** Custom comparator: author name ascending (case-insensitive), then natural order. */
    public static final Comparator<BookRecord> BY_AUTHOR_THEN_TITLE =
            Comparator.comparing(BookRecord::getAuthor, String.CASE_INSENSITIVE_ORDER)
                    .thenComparing(Comparator.naturalOrder());

    /** Custom comparator: most available copies first, then natural order. */
    public static final Comparator<BookRecord> BY_AVAILABLE_COPIES_DESC =
            Comparator.comparingInt(BookRecord::getAvailableCopies)
                    .reversed()
                    .thenComparing(Comparator.naturalOrder());

    private final String isbn;
    private final String title;
    private final String author;
    private final int publicationYear;
    private final int totalCopies;
    private final int availableCopies;
    private final double rating;
    private final Set<String> categories;

    /**
     * Constructs and validates a {@link BookRecord}.
     *
     * @param isbn            ISBN-10 or ISBN-13 (hyphens/spaces allowed, normalized internally)
     * @param title           non-blank title (1 to 200 characters)
     * @param author          non-blank author name (1 to 120 characters)
     * @param publicationYear year between {@value #MIN_PUBLICATION_YEAR} and next calendar year
     * @param totalCopies     total inventory copies (1 to {@value #MAX_TOTAL_COPIES})
     * @param availableCopies currently available copies (0 to {@code totalCopies})
     * @param rating          reader rating from {@value #MIN_RATING} to {@value #MAX_RATING}
     * @param categories      non-empty collection of non-blank category tags
     * @throws IllegalArgumentException if any argument fails validation
     */
    public BookRecord(
            String isbn,
            String title,
            String author,
            int publicationYear,
            int totalCopies,
            int availableCopies,
            double rating,
            Collection<String> categories) {

        this.isbn = validateAndNormalizeIsbn(isbn);
        this.title = validateText(title, "title", 200);
        this.author = validateText(author, "author", 120);
        this.publicationYear = validatePublicationYear(publicationYear);
        this.totalCopies = validateTotalCopies(totalCopies);
        this.availableCopies = validateAvailableCopies(availableCopies, this.totalCopies);
        this.rating = validateRating(rating);
        this.categories = validateCategories(categories);
    }

    private static String validateAndNormalizeIsbn(String rawIsbn) {
        if (rawIsbn == null || rawIsbn.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid ISBN: ISBN must not be null, empty, or blank.");
        }
        String normalized = rawIsbn.replace("-", "").replace(" ", "").trim().toUpperCase();
        if (!ISBN_PATTERN.matcher(normalized).matches()) {
            throw new IllegalArgumentException(
                    "Invalid ISBN '" + rawIsbn.trim()
                            + "': expected a 10-digit (last character may be X) or 13-digit ISBN.");
        }
        return normalized;
    }

    private static String validateText(String value, String fieldName, int maxLength) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid " + fieldName + ": " + fieldName + " must not be null, empty, or blank.");
        }
        String trimmed = value.trim();
        if (trimmed.length() > maxLength) {
            throw new IllegalArgumentException(
                    "Invalid " + fieldName + ": length " + trimmed.length()
                            + " exceeds maximum allowed length of " + maxLength + " characters.");
        }
        return trimmed;
    }

    private static int validatePublicationYear(int year) {
        int maxYear = Year.now().getValue() + 1;
        if (year < MIN_PUBLICATION_YEAR || year > maxYear) {
            throw new IllegalArgumentException(
                    "Invalid publication year " + year + ": must be between "
                            + MIN_PUBLICATION_YEAR + " and " + maxYear + ".");
        }
        return year;
    }

    private static int validateTotalCopies(int total) {
        if (total < 1 || total > MAX_TOTAL_COPIES) {
            throw new IllegalArgumentException(
                    "Invalid totalCopies " + total + ": must be between 1 and "
                            + MAX_TOTAL_COPIES + ".");
        }
        return total;
    }

    private static int validateAvailableCopies(int available, int total) {
        if (available < 0 || available > total) {
            throw new IllegalArgumentException(
                    "Invalid availableCopies " + available + ": must be between 0 and totalCopies ("
                            + total + ").");
        }
        return available;
    }

    private static double validateRating(double rating) {
        if (Double.isNaN(rating) || Double.isInfinite(rating) || rating < MIN_RATING || rating > MAX_RATING) {
            throw new IllegalArgumentException(
                    "Invalid rating " + rating + ": must be a finite value between "
                            + MIN_RATING + " and " + MAX_RATING + ".");
        }
        return Math.round(rating * 100.0) / 100.0;
    }

    private static Set<String> validateCategories(Collection<String> rawCategories) {
        if (rawCategories == null || rawCategories.isEmpty()) {
            throw new IllegalArgumentException(
                    "Invalid categories: at least one non-blank category must be provided.");
        }
        Set<String> sortedUnique = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        for (String category : rawCategories) {
            if (category == null || category.isBlank()) {
                throw new IllegalArgumentException(
                        "Invalid category entry: category tags must not be null, empty, or blank.");
            }
            sortedUnique.add(category.trim());
        }
        return Collections.unmodifiableSet(sortedUnique);
    }

    public String getIsbn() {
        return isbn;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthor() {
        return author;
    }

    public int getPublicationYear() {
        return publicationYear;
    }

    public int getTotalCopies() {
        return totalCopies;
    }

    public int getAvailableCopies() {
        return availableCopies;
    }

    public double getRating() {
        return rating;
    }

    public Set<String> getCategories() {
        return categories;
    }

    /**
     * Natural ordering: case-insensitive title, then case-insensitive author, then ISBN.
     */
    @Override
    public int compareTo(BookRecord other) {
        if (other == null) {
            throw new IllegalArgumentException("Cannot compare BookRecord to null.");
        }
        int titleCmp = String.CASE_INSENSITIVE_ORDER.compare(this.title, other.title);
        if (titleCmp != 0) {
            return titleCmp;
        }
        int authorCmp = String.CASE_INSENSITIVE_ORDER.compare(this.author, other.author);
        if (authorCmp != 0) {
            return authorCmp;
        }
        return this.isbn.compareTo(other.isbn);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof BookRecord that)) {
            return false;
        }
        return publicationYear == that.publicationYear
                && totalCopies == that.totalCopies
                && availableCopies == that.availableCopies
                && Double.compare(that.rating, rating) == 0
                && isbn.equals(that.isbn)
                && title.equals(that.title)
                && author.equals(that.author)
                && categories.equals(that.categories);
    }

    @Override
    public int hashCode() {
        return Objects.hash(isbn, title, author, publicationYear, totalCopies, availableCopies, rating, categories);
    }

    @Override
    public String toString() {
        return String.format(
                "BookRecord{isbn='%s', title='%s', author='%s', year=%d, copies=%d/%d, rating=%.2f, categories=%s}",
                isbn, title, author, publicationYear, availableCopies, totalCopies, rating, categories);
    }
}
