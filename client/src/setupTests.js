import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

// jsdom has no layout, so there is never a change of size to report.
globalThis.ResizeObserver = class {
  observe() {}
  disconnect() {}
};

// Tests run as if the user asked for less motion, so every change is instant.
window.matchMedia = (query) => ({
  matches: query.includes('prefers-reduced-motion'),
  addEventListener() {},
  removeEventListener() {},
});
