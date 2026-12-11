import libraryRepositoryRaw from '../main/java/com/library/repository/LibraryRepository.java?raw';
import inMemoryRepoRaw from '../main/java/com/library/repository/InMemoryLibraryRepository.java?raw';
import bookRecordRaw from '../main/java/com/library/model/BookRecord.java?raw';
import collectionsApiDemoRaw from '../main/java/com/library/CollectionsApiDemo.java?raw';
import bookRecordTestRaw from '../test/java/com/library/model/BookRecordTest.java?raw';
import inMemoryRepoTestRaw from '../test/java/com/library/repository/InMemoryLibraryRepositoryTest.java?raw';
import pomXmlRaw from '../../pom.xml?raw';
import readmeMdRaw from '../../README.md?raw';

export interface ProjectSourceFile {
  id: string;
  label: string;
  path: string;
  role: string;
  content: string;
}

export const JAVA_PROJECT_FILES: ProjectSourceFile[] = [
  {
    id: 'library-repository',
    label: 'LibraryRepository.java',
    path: 'src/main/java/com/library/repository/LibraryRepository.java',
    role: 'Generic repository interface <T, ID>',
    content: libraryRepositoryRaw,
  },
  {
    id: 'in-memory-repo',
    label: 'InMemoryLibraryRepository.java',
    path: 'src/main/java/com/library/repository/InMemoryLibraryRepository.java',
    role: 'HashMap + TreeSet + sorted ArrayList implementation',
    content: inMemoryRepoRaw,
  },
  {
    id: 'book-record',
    label: 'BookRecord.java',
    path: 'src/main/java/com/library/model/BookRecord.java',
    role: 'Comparable domain model with validation',
    content: bookRecordRaw,
  },
  {
    id: 'collections-demo',
    label: 'CollectionsApiDemo.java',
    path: 'src/main/java/com/library/CollectionsApiDemo.java',
    role: 'Main entry point demonstrating Collections & errors',
    content: collectionsApiDemoRaw,
  },
  {
    id: 'book-record-test',
    label: 'BookRecordTest.java',
    path: 'src/test/java/com/library/model/BookRecordTest.java',
    role: 'JUnit 5 domain validation unit tests',
    content: bookRecordTestRaw,
  },
  {
    id: 'repo-test',
    label: 'InMemoryLibraryRepositoryTest.java',
    path: 'src/test/java/com/library/repository/InMemoryLibraryRepositoryTest.java',
    role: 'JUnit 5 repository sorting, duplicate & error tests',
    content: inMemoryRepoTestRaw,
  },
  {
    id: 'pom-xml',
    label: 'pom.xml',
    path: 'pom.xml',
    role: 'Maven build & JUnit 5 configuration',
    content: pomXmlRaw,
  },
  {
    id: 'readme-md',
    label: 'README.md',
    path: 'README.md',
    role: 'Architecture, validation & run documentation',
    content: readmeMdRaw,
  },
];
