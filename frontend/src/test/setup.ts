import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { apiMock } from './apiMock';

beforeAll(() => {
  apiMock.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  apiMock.resetHandlers();
});

afterAll(() => {
  apiMock.close();
});
