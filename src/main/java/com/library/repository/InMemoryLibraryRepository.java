package com.library.repository;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NavigableSet;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.Function;

/**
 * In-memory implementation of {@link LibraryRepository} backed by three synchronized Java Collections:
 * <ul>
 *     <li>{@link HashMap} for O(1) average-time ID lookup, upsert, and removal.</li>
 *     <li>{@link TreeSet} for maintaining unique, case-insensitive sorted category tags.</li>
 *     <li>{@link ArrayList} kept in natural {@link Comparable} order for fast sorted retrieval.</li>
 * </ul>
 *
 * @param <T>  the comparable entity type
 * @param <ID> the unique identifier type
 */
public class InMemoryLibraryRepository<T extends Comparable<? super T>, ID> implements LibraryRepository<T, ID> {

    private final Map<ID, T> storageById = new HashMap<>();
    private final NavigableSet<String> distinctCategories = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
    private final List<T> sortedCache = new ArrayList<>();

    private final Function<T, ID> idExtractor;
    private final Function<T, Collection<String>> categoryExtractor;

    /**
     * Creates a repository with custom ID and category extractors.
     *
     * @param idExtractor       function that extracts a non-null ID from an entity
     * @param categoryExtractor function that extracts category/tag names from an entity
     * @throws IllegalArgumentException if either extractor function is null
     */
    public InMemoryLibraryRepository(
            Function<T, ID> idExtractor,
            Function<T, Collection<String>> categoryExtractor) {
        if (idExtractor == null) {
            throw new IllegalArgumentException(
                    "Invalid repository configuration: idExtractor must not be null.");
        }
        if (categoryExtractor == null) {
            throw new IllegalArgumentException(
                    "Invalid repository configuration: categoryExtractor must not be null.");
        }
        this.idExtractor = idExtractor;
        this.categoryExtractor = categoryExtractor;
    }

    @Override
    public T save(T item) {
        if (item == null) {
            throw new IllegalArgumentException(
                    "Invalid item for save: cannot store a null entity in the repository.");
        }

        ID id = validateId(idExtractor.apply(item), "save");
        List<String> validatedCategories = validateCategories(categoryExtractor.apply(item));

        storageById.put(id, item);
        rebuildDerivedCollections();
        if (validatedCategories.isEmpty()) {
            // Ensure distinctCategories remains synchronized via rebuildDerivedCollections()
            return item;
        }
        return item;
    }

    @Override
    public Optional<T> findById(ID id) {
        ID validId = validateId(id, "findById");
        return Optional.ofNullable(storageById.get(validId));
    }

    @Override
    public boolean removeById(ID id) {
        ID validId = validateId(id, "removeById");
        T removed = storageById.remove(validId);
        if (removed == null) {
            return false;
        }
        rebuildDerivedCollections();
        return true;
    }

    @Override
    public List<T> findAllSorted() {
        return Collections.unmodifiableList(new ArrayList<>(sortedCache));
    }

    @Override
    public List<T> findAllSorted(Comparator<? super T> comparator) {
        if (comparator == null) {
            throw new IllegalArgumentException(
                    "Invalid comparator for findAllSorted: comparator must not be null. "
                            + "Use findAllSorted() for natural Comparable ordering.");
        }
        List<T> copy = new ArrayList<>(sortedCache);
        copy.sort(comparator);
        return Collections.unmodifiableList(copy);
    }

    @Override
    public Set<String> findDistinctCategories() {
        return Collections.unmodifiableSortedSet(new TreeSet<>(distinctCategories));
    }

    @Override
    public List<T> findByCategorySorted(String category) {
        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid category for findByCategorySorted: category must not be null, empty, or blank.");
        }
        String normalizedTarget = category.trim();
        List<T> matches = new ArrayList<>();
        for (T item : sortedCache) {
            Collection<String> itemCategories = categoryExtractor.apply(item);
            if (itemCategories != null) {
                for (String itemCategory : itemCategories) {
                    if (itemCategory != null && itemCategory.trim().equalsIgnoreCase(normalizedTarget)) {
                        matches.add(item);
                        break;
                    }
                }
            }
        }
        return Collections.unmodifiableList(matches);
    }

    @Override
    public boolean existsById(ID id) {
        ID validId = validateId(id, "existsById");
        return storageById.containsKey(validId);
    }

    @Override
    public int count() {
        return storageById.size();
    }

    @Override
    public void clear() {
        storageById.clear();
        distinctCategories.clear();
        sortedCache.clear();
    }

    private ID validateId(ID id, String operation) {
        if (id == null) {
            throw new IllegalArgumentException(
                    "Invalid ID for " + operation + ": identifier must not be null.");
        }
        if (id instanceof String strId && strId.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid ID for " + operation + ": string identifier must not be empty or blank.");
        }
        return id;
    }

    private List<String> validateCategories(Collection<String> rawCategories) {
        if (rawCategories == null) {
            throw new IllegalArgumentException(
                    "Invalid categories for save: extracted category collection must not be null.");
        }
        List<String> cleaned = new ArrayList<>(rawCategories.size());
        for (String category : rawCategories) {
            if (category == null || category.isBlank()) {
                throw new IllegalArgumentException(
                        "Invalid category for save: category entries must not be null, empty, or blank.");
            }
            cleaned.add(category.trim());
        }
        return cleaned;
    }

    private void rebuildDerivedCollections() {
        sortedCache.clear();
        sortedCache.addAll(storageById.values());
        Collections.sort(sortedCache);

        distinctCategories.clear();
        for (T item : sortedCache) {
            Collection<String> itemCategories = categoryExtractor.apply(item);
            if (itemCategories != null) {
                for (String category : itemCategories) {
                    if (category != null && !category.isBlank()) {
                        distinctCategories.add(category.trim());
                    }
                }
            }
        }
    }
}
