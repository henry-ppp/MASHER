import '@testing-library/jest-dom';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import './dbTestEnv';
import { setupBrowserMocks } from './browserMocks';

// Initialize all browser mocks
setupBrowserMocks();

// Clean up after each test
afterEach(() => {
  cleanup();
}); 