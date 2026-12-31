import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { hashToView, initialViewFromHash, useViewRoute, viewToHash } from '@/hooks/useViewRoute'
import type { ViewName } from '@/types'

const dispatchHashChange = (hash: string) => {
  window.history.replaceState(null, '', hash)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

describe('viewToHash / hashToView', () => {
  it.each<[ViewName, string]>([
    ['home', '#/home'],
    ['welcome', '#/welcome'],
    ['menu', '#/menu'],
    ['order', '#/order'],
    ['checkout', '#/checkout'],
  ])('视图 %s 映射为 %s', (view, hash) => {
    expect(viewToHash(view)).toBe(hash)
    expect(hashToView(hash)).toBe(view)
  })

  it('兼容无斜杠与裸名称的 hash 写法', () => {
    expect(hashToView('#welcome')).toBe('welcome')
    expect(hashToView('welcome')).toBe('welcome')
  })

  it.each(['', '#/', '#/not-a-view', '#/welcome/extra', '#/home?x=1'])('非法 hash「%s」返回 null', (hash) => {
    expect(hashToView(hash)).toBeNull()
  })
})

describe('initialViewFromHash', () => {
  it('读取合法 hash 对应的初始视图', () => {
    window.history.replaceState(null, '', '/#/menu')

    expect(initialViewFromHash()).toBe('menu')
  })

  it('无 hash 或非法 hash 返回 null', () => {
    window.history.replaceState(null, '', '/')
    expect(initialViewFromHash()).toBeNull()

    window.history.replaceState(null, '', '/#/unknown')
    expect(initialViewFromHash()).toBeNull()
  })
})

describe('useViewRoute 视图与 hash 双向同步', () => {
  it('首次加载缺少 hash 时规范化为 #/home，且不新增历史记录', () => {
    window.history.replaceState(null, '', '/')
    const historyLength = window.history.length
    const onNavigate = vi.fn()

    renderHook(() => useViewRoute('home', { onNavigate }))

    expect(window.location.hash).toBe('#/home')
    expect(window.history.length).toBe(historyLength)
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('深链已有合法 hash 时保持原地址不变', () => {
    window.history.replaceState(null, '', '/#/welcome')
    const onNavigate = vi.fn()

    renderHook(() => useViewRoute('welcome', { onNavigate, canView: () => true }))

    expect(window.location.hash).toBe('#/welcome')
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('视图变化时同步写入对应 hash', () => {
    window.history.replaceState(null, '', '/')
    const onNavigate = vi.fn()
    const { rerender } = renderHook(
      ({ view }) => useViewRoute(view, { onNavigate }),
      { initialProps: { view: 'home' as ViewName } },
    )

    expect(window.location.hash).toBe('#/home')

    rerender({ view: 'welcome' })
    expect(window.location.hash).toBe('#/welcome')

    rerender({ view: 'menu' })
    expect(window.location.hash).toBe('#/menu')
  })

  it('hash 变化到可达视图时触发 onNavigate', () => {
    window.history.replaceState(null, '', '/')
    const onNavigate = vi.fn()
    renderHook(() => useViewRoute('home', { onNavigate, canView: () => true }))

    act(() => dispatchHashChange('#/welcome'))

    expect(onNavigate).toHaveBeenCalledWith('welcome')
    expect(window.location.hash).toBe('#/welcome')
  })

  it('hash 与当前视图一致时不重复触发 onNavigate', () => {
    window.history.replaceState(null, '', '/#/welcome')
    const onNavigate = vi.fn()
    renderHook(() => useViewRoute('welcome', { onNavigate, canView: () => true }))

    act(() => dispatchHashChange('#/welcome'))

    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('未绑定桌台请求不可达视图时回落 #/home，不触发导航', () => {
    window.history.replaceState(null, '', '/')
    const onNavigate = vi.fn()
    renderHook(() => useViewRoute('home', { onNavigate, canView: (view) => view === 'home' }))

    act(() => dispatchHashChange('#/welcome'))

    expect(window.location.hash).toBe('#/home')
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('从其他视图请求不可达视图时回落 home 并通知 onNavigate', () => {
    window.history.replaceState(null, '', '/#/menu')
    const onNavigate = vi.fn()
    renderHook(() => useViewRoute('menu', { onNavigate, canView: (view) => view === 'home' || view === 'menu' }))

    act(() => dispatchHashChange('#/welcome'))

    expect(window.location.hash).toBe('#/home')
    expect(onNavigate).toHaveBeenCalledWith('home')
  })

  it('非法 hash 回落 #/home 并通知 onNavigate', () => {
    window.history.replaceState(null, '', '/#/menu')
    const onNavigate = vi.fn()
    renderHook(() => useViewRoute('menu', { onNavigate }))

    act(() => dispatchHashChange('#/not-a-view'))

    expect(window.location.hash).toBe('#/home')
    expect(onNavigate).toHaveBeenCalledWith('home')
  })
})
