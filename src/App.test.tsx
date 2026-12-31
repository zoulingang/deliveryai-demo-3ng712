import { describe, expect, it } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '@/App'

const changeHash = (hash: string) => {
  act(() => {
    window.history.replaceState(null, '', hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

describe('App 欢迎页与路由集成流程', () => {
  it('首页默认规范化为 #/home 并展示桌台绑定入口', async () => {
    window.history.replaceState(null, '', '/')
    render(<App />)

    await waitFor(() => expect(window.location.hash).toBe('#/home'))
    expect(screen.getByRole('button', { name: /A08 · 大厅/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /B12 · 卡座/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /C06 · 包间/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /D03 · 窗边/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '快速进入 A08 桌' })).toBeInTheDocument()
  })

  it('AC-1 选择 B12 桌台后进入欢迎页并同步 #/welcome', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/')
    render(<App />)
    await waitFor(() => expect(window.location.hash).toBe('#/home'))

    await user.click(screen.getByRole('button', { name: /B12 · 卡座/ }))

    await waitFor(() => expect(window.location.hash).toBe('#/welcome'))
    expect(screen.getByRole('heading', { level: 1, name: '欢迎光临沸点！' })).toBeInTheDocument()
    expect(screen.getByText('您在 B12 · 卡座')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '快速进入 A08 桌' })).not.toBeInTheDocument()
  })

  it('AC-1 首页「快速进入 A08 桌」进入欢迎页并展示 A08 大厅', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/')
    render(<App />)
    await waitFor(() => expect(window.location.hash).toBe('#/home'))

    await user.click(screen.getByRole('button', { name: '快速进入 A08 桌' }))

    await waitFor(() => expect(window.location.hash).toBe('#/welcome'))
    expect(screen.getByText('您在 A08 · 大厅')).toBeInTheDocument()
    expect(screen.getByText('沸点 · 星河里店')).toBeInTheDocument()
  })

  it('AC-2 欢迎页点击「进入点餐」进入菜单页并同步 #/menu', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/#/welcome')
    render(<App />)
    expect(screen.getByText('您在 A08 · 大厅')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '进入点餐' }))

    await waitFor(() => expect(window.location.hash).toBe('#/menu'))
    expect(screen.getByRole('heading', { level: 1, name: '想吃什么，一起点。' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('搜索锅底、菜品或饮品')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '欢迎光临沸点！' })).not.toBeInTheDocument()
  })

  it('AC-3 站内未绑定桌台改 hash 访问 #/welcome 回落首页', async () => {
    window.history.replaceState(null, '', '/')
    render(<App />)
    await waitFor(() => expect(window.location.hash).toBe('#/home'))

    changeHash('#/welcome')

    await waitFor(() => expect(window.location.hash).toBe('#/home'))
    expect(screen.getByRole('button', { name: /A08 · 大厅/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '欢迎光临沸点！' })).not.toBeInTheDocument()
  })

  it('AC-3 深链直接打开 #/welcome 自动绑定 A08（HDL-016）', () => {
    window.history.replaceState(null, '', '/#/welcome')
    render(<App />)

    expect(window.location.hash).toBe('#/welcome')
    expect(screen.getByRole('heading', { level: 1, name: '欢迎光临沸点！' })).toBeInTheDocument()
    expect(screen.getByText('您在 A08 · 大厅')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '快速进入 A08 桌' })).not.toBeInTheDocument()
  })

  it('非法 hash 地址回落 #/home', async () => {
    window.history.replaceState(null, '', '/#/not-a-view')
    render(<App />)

    await waitFor(() => expect(window.location.hash).toBe('#/home'))
    expect(screen.getByRole('button', { name: /A08 · 大厅/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '欢迎光临沸点！' })).not.toBeInTheDocument()
  })

  it('已绑定桌台时站内 hash 切换 welcome ↔ home 保持桌台上下文', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/')
    render(<App />)
    await waitFor(() => expect(window.location.hash).toBe('#/home'))

    await user.click(screen.getByRole('button', { name: /B12 · 卡座/ }))
    await screen.findByRole('button', { name: '进入点餐' })
    await user.click(screen.getByRole('button', { name: '进入点餐' }))
    await waitFor(() => expect(window.location.hash).toBe('#/menu'))
    expect(screen.getByPlaceholderText('搜索锅底、菜品或饮品')).toBeInTheDocument()

    changeHash('#/welcome')
    await waitFor(() => expect(screen.getByText('您在 B12 · 卡座')).toBeInTheDocument())
    expect(window.location.hash).toBe('#/welcome')

    changeHash('#/home')
    await waitFor(() => expect(screen.getByRole('button', { name: /B12 · 卡座/ })).toBeInTheDocument())
    expect(window.location.hash).toBe('#/home')
  })

  it('欢迎页老人模式入口可切换并持久化到 localStorage', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/#/welcome')
    render(<App />)

    expect(document.documentElement).not.toHaveClass('elderly')
    await user.click(screen.getByRole('button', { name: '开启老人模式' }))

    await waitFor(() => expect(document.documentElement).toHaveClass('elderly'))
    expect(localStorage.getItem('elderly-mode')).toBe('true')
    expect(screen.getByRole('button', { name: '老人模式已开启，点击关闭' })).toBeInTheDocument()
  })
})
