import '@testing-library/jest-dom';
import 'fake-indexeddb/auto';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { resetDbConnectionForTests } from '@/services/database/indexedDb';

afterEach(() => {
  cleanup();
  resetDbConnectionForTests();
});
