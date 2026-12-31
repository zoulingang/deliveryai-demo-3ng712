import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import i18next from '@/i18n'

// jsdom 未实现滚动 API，App 视图切换会调用 window.scrollTo
Object.defineProperty(window, 'scrollTo', { writable: true, value: vi.fn() })
Element.prototype.scrollIntoView = vi.fn()

// jsdom 未实现 matchMedia，补齐后响应式/第三方组件可安全读取
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// jsdom 未实现 ResizeObserver，Radix 弹窗在测量时会用到
if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverMock {
    observe() {
      // noop
    }
    unobserve() {
      // noop
    }
    disconnect() {
      // noop
    }
  }
  vi.stubGlobal('ResizeObserver', ResizeObserverMock)
}

beforeEach(async () => {
  await i18next.changeLanguage('zh')
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.className = ''
  window.history.replaceState(null, '', '/')
})
