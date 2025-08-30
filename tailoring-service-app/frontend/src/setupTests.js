import '@testing-library/jest-dom'

// Mock window.confirm for delete operations
global.confirm = vi.fn(() => true)

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

// Mock console methods
global.console = {
  ...console,
  error: vi.fn(),
  warn: vi.fn(),
}