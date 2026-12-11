# Level 2 Java Library Management System (Collections API)

A Java 17 Library Management System built around the Java Collections Framework (`Map`, `Set`, and sorted `List`) with generic repository abstractions, strict domain and repository input validation, JUnit 5 unit tests, and an interactive browser-based explorer.

## Project Structure

```text
pom.xml
src/
├── main/java/com/library/
│   ├── CollectionsApiDemo.java                 # Console demo: CRUD, sorting, categories & invalid input handling
│   ├── model/
│   │   └── BookRecord.java                     # Immutable Comparable domain model with field validation
│   └── repository/
│       ├── LibraryRepository.java              # Generic repository interface <T, ID>
│       └── InMemoryLibraryRepository.java      # Map + Set + sorted List implementation
└── test/java/com/library/
    ├── model/
    │   └── BookRecordTest.java                 # JUnit 5 domain validation & normalization tests
    └── repository/
        └── InMemoryLibraryRepositoryTest.java  # JUnit 5 Map/Set/List, sorting & edge-case tests
```

## Repository Design & Java Collections Usage

`LibraryRepository<T, ID>` defines a generic contract for storing, looking up, removing, filtering, and sorting entities. `InMemoryLibraryRepository<T extends Comparable<? super T>, ID>` synchronizes three Java Collections internally:

| Collection | Concrete Type | Complexity | Purpose |
| :--- | :--- | :--- | :--- |
| `Map<ID, T>` | `HashMap` | O(1) avg | Fast primary-key lookup (`findById`, `existsById`), upsert (`save`), and deletion (`removeById`). |
| `NavigableSet<String>` | `TreeSet` | O(log k) | Maintains unique, case-insensitively sorted category tags across all stored records. Rebuilt cleanly on upsert/removal so deleted records do not leave stale categories behind. |
| `List<T>` | `ArrayList` | O(n log n) write / O(1) copy read | Stores an ordered cache sorted by natural `Comparable` ordering (`Collections.sort`) for `findAllSorted()`. Custom `Comparator` queries (`findAllSorted(Comparator)`) copy and sort defensively without mutating the repository state. |

All collection getters (`findAllSorted`, `findAllSorted(Comparator)`, `findDistinctCategories`, `findByCategorySorted`, and `BookRecord.getCategories()`) return unmodifiable views so callers cannot corrupt repository invariants.

## Input Validation & Error Messages

Both `BookRecord` and `InMemoryLibraryRepository` perform eager validation and throw descriptive `IllegalArgumentException` messages explaining what failed and what is expected:

### `BookRecord` Validation Rules
- **ISBN**: Rejects `null`, empty, or blank values (`"Invalid ISBN: ISBN must not be null, empty, or blank."`) and non-ISBN-10/ISBN-13 strings (`"Invalid ISBN '...': expected a 10-digit (last character may be X) or 13-digit ISBN."`). Normalizes hyphens/spaces and uppercases trailing `X`.
- **Title & Author**: Rejects `null`, empty, or blank text (`"Invalid title: title must not be null, empty, or blank."`), and enforces max lengths (200 chars for title, 120 chars for author).
- **Publication Year**: Rejects years outside `[1450, currentYear + 1]` (`"Invalid publication year <year>: must be between 1450 and <maxYear>."`).
- **Inventory Counts**: Enforces `1 <= totalCopies <= 10000` and `0 <= availableCopies <= totalCopies` with explicit range messages.
- **Rating**: Rejects `NaN`, `Infinity`, or values outside `[0.0, 5.0]` (`"Invalid rating <val>: must be a finite value between 0.0 and 5.0."`).
- **Categories**: Requires a non-null, non-empty collection with no null/blank entries, normalized into an unmodifiable case-insensitive `TreeSet`.

### `InMemoryLibraryRepository` Validation Rules
- **Constructor**: Rejects `null` `idExtractor` or `categoryExtractor` functions.
- **`save(T item)`**: Rejects `null` items (`"Invalid item for save: cannot store a null entity in the repository."`), `null`/blank extracted IDs, and `null`/blank category entries.
- **`findById(ID id)` / `removeById(ID id)` / `existsById(ID id)`**: Rejects `null` IDs (`"Invalid ID for <op>: identifier must not be null."`) and blank `String` IDs (`"Invalid ID for <op>: string identifier must not be empty or blank."`).
- **`findAllSorted(Comparator<? super T>)`**: Rejects `null` comparators (`"Invalid comparator for findAllSorted: comparator must not be null. Use findAllSorted() for natural Comparable ordering."`).
- **`findByCategorySorted(String category)`**: Rejects `null`, empty, or blank category queries.

## How to Compile, Run, and Test (Java 17+ / Maven)

### Using Maven (Recommended)
```bash
# Compile main and test sources and run all JUnit 5 tests
mvn test

# Run the CollectionsApiDemo console application
mvn compile exec:java
```

### Using `javac` and `java` Directly
```bash
# Compile main sources
mkdir -p out/main
javac -d out/main $(find src/main/java -name "*.java")

# Run the console demo
java -cp out/main com.library.CollectionsApiDemo
```

To run JUnit 5 tests without Maven, download `junit-platform-console-standalone-1.11.4.jar` and execute:
```bash
mkdir -p out/test
javac -cp out/main:junit-platform-console-standalone-1.11.4.jar -d out/test $(find src/test/java -name "*.java")
java -jar junit-platform-console-standalone-1.11.4.jar execute --class-path out/main:out/test --scan-class-path
```
