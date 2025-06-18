import { vi } from 'vitest';

// Mock ResizeObserver at module level
class ResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  private callback: ResizeObserverCallback;

  observe() {
    // Call the callback with a mock entry
    this.callback(
      [
        {
          target: document.createElement('div'),
          contentRect: {
            x: 0,
            y: 0,
            width: 100,
            height: 100,
            top: 0,
            right: 100,
            bottom: 100,
            left: 0,
            toJSON: () => ({
              x: 0,
              y: 0,
              width: 100,
              height: 100,
              top: 0,
              right: 100,
              bottom: 100,
              left: 0,
            }),
          },
          borderBoxSize: [{ blockSize: 100, inlineSize: 100 }],
          contentBoxSize: [{ blockSize: 100, inlineSize: 100 }],
          devicePixelContentBoxSize: [{ blockSize: 100, inlineSize: 100 }],
        },
      ],
      this
    );
  }

  unobserve() {}
  disconnect() {}
}

// Define ResizeObserver at module level
Object.defineProperty(globalThis, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: ResizeObserver,
});

// Mock window.matchMedia
const mockMatchMedia = (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
});

// Mock IntersectionObserver
class IntersectionObserverMock {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
  root = null;
  rootMargin = '';
  thresholds = [];
}

// Initialize all mocks
export function setupBrowserMocks() {
  // matchMedia
  global.matchMedia = mockMatchMedia;

  // IntersectionObserver
  global.IntersectionObserver = IntersectionObserverMock as any;

  // requestAnimationFrame and cancelAnimationFrame
  global.requestAnimationFrame = (callback) => setTimeout(callback, 0);
  global.cancelAnimationFrame = (id) => clearTimeout(id);
} 