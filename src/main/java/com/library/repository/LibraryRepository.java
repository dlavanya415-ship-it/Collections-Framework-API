package com.library.repository;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Generic repository contract for managing library domain entities using Java Collections.
 *
 * @param <T>  the entity type stored in the repository
 * @param <ID> the unique identifier type used for O(1) lookup
 */
public interface LibraryRepository<T, ID> {

    /**
     * Persists a new entity or updates an existing entity with the same identifier.
     *
     * @param item the entity to save (must not be null)
     * @return the saved entity
     * @throws IllegalArgumentException if {@code item}, its extracted ID, or its categories are invalid
     */
    T save(T item);

    /**
     * Retrieves an entity by its unique identifier in O(1) average time.
     *
     * @param id the identifier to look up (must not be null or blank if a String)
     * @return an {@link Optional} containing the matching entity, or empty if absent
     * @throws IllegalArgumentException if {@code id} is null or blank
     */
    Optional<T> findById(ID id);

    /**
     * Removes the entity associated with the given identifier.
     *
     * @param id the identifier to remove (must not be null or blank if a String)
     * @return {@code true} if an entity was removed, {@code false} if no matching ID existed
     * @throws IllegalArgumentException if {@code id} is null or blank
     */
    boolean removeById(ID id);

    /**
     * Returns all stored entities sorted according to their natural {@link Comparable} order.
     *
     * @return an unmodifiable list of all entities in natural sorted order
     */
    List<T> findAllSorted();

    /**
     * Returns all stored entities sorted according to the supplied {@link Comparator}.
     *
     * @param comparator the comparator defining custom sort order (must not be null)
     * @return an unmodifiable list of all entities sorted by {@code comparator}
     * @throws IllegalArgumentException if {@code comparator} is null
     */
    List<T> findAllSorted(Comparator<? super T> comparator);

    /**
     * Returns all distinct, sorted category/tag names across currently stored entities.
     *
     * @return an unmodifiable sorted set of unique category names
     */
    Set<String> findDistinctCategories();

    /**
     * Returns all entities belonging to the requested category, sorted by natural order.
     *
     * @param category the category name to match case-insensitively (must not be null or blank)
     * @return an unmodifiable list of matching entities in natural sorted order
     * @throws IllegalArgumentException if {@code category} is null or blank
     */
    List<T> findByCategorySorted(String category);

    /**
     * Checks whether an entity with the specified identifier exists in the repository.
     *
     * @param id the identifier to check (must not be null or blank if a String)
     * @return {@code true} if present, {@code false} otherwise
     * @throws IllegalArgumentException if {@code id} is null or blank
     */
    boolean existsById(ID id);

    /**
     * Returns the total number of stored entities.
     *
     * @return entity count
     */
    int count();

    /**
     * Removes all entities and clears all category/sort indices.
     */
    void clear();
}
