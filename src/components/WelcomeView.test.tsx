import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import i18next from '@/i18n'
import { WelcomeView } from '@/components/WelcomeView'

function renderWelcome(overrides: Partial<Parameters<typeof WelcomeView>[0]> = {}) {
  const props = {
    table: 'A08',
    elderly: false,
    onToggleElderly: vi.fn(),
    onEnter: vi.fn(),
    ...overrides,
  }
  render(<WelcomeView {...props} />)
  return props
}

describe('WelcomeView 欢迎页', () => {
  it('AC-1 展示门店信息、欢迎语与当前桌台', () => {
    renderWelcome({ table: 'A08' })

    expect(screen.getByRole('heading', { level: 1, name: '欢迎光临沸点！' })).toBeInTheDocument()
    expect(screen.getByText('欢迎光临', { exact: true })).toBeInTheDocument()
    expect(screen.getByText('您在 A08 · 大厅')).toBeInTheDocument()
    expect(screen.getByText('模拟门店')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '沸点 · 星河里店' })).toBeInTheDocument()
    expect(screen.getByText('营业中')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '热气腾腾的火锅' })).toBeInTheDocument()
  })

  it.each([
    ['A08', '大厅'],
    ['B12', '卡座'],
    ['C06', '包间'],
    ['D03', '窗边'],
  ])('AC-1 桌台 %s 正确映射区域「%s」', (table, area) => {
    renderWelcome({ table })

    expect(screen.getByText(`您在 ${table} · ${area}`)).toBeInTheDocument()
  })

  it('未收录桌台仅展示编号，不拼接空区域', () => {
    renderWelcome({ table: 'Z99' })

    expect(screen.getByText('您在 Z99')).toBeInTheDocument()
  })

  it('AC-2 点击「进入点餐」触发 onEnter 一次', async () => {
    const user = userEvent.setup()
    const props = renderWelcome()

    await user.click(screen.getByRole('button', { name: '进入点餐' }))

    expect(props.onEnter).toHaveBeenCalledTimes(1)
    expect(props.onToggleElderly).not.toHaveBeenCalled()
  })

  it('老人模式入口默认关闭，点击触发 onToggleElderly', async () => {
    const user = userEvent.setup()
    const props = renderWelcome()

    const toggle = screen.getByRole('button', { name: '开启老人模式' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveTextContent('老人模式')

    await user.click(toggle)

    expect(props.onToggleElderly).toHaveBeenCalledTimes(1)
    expect(props.onEnter).not.toHaveBeenCalled()
  })

  it('老人模式开启时展示激活态文案与高亮样式', () => {
    renderWelcome({ elderly: true })

    const toggle = screen.getByRole('button', { name: '老人模式已开启，点击关闭' })
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveTextContent('老人模式已开启')
    expect(toggle).toHaveClass('bg-chili-500')
  })

  it('展示亲子友好、儿童点餐引导与儿童安全提示', () => {
    renderWelcome({ table: 'B12' })

    expect(screen.getByRole('heading', { name: '亲子友好' })).toBeInTheDocument()
    expect(screen.getByText('儿童座椅', { exact: true })).toBeInTheDocument()
    expect(screen.getByText('儿童餐具', { exact: true })).toBeInTheDocument()
    expect(screen.getByText('儿童餐', { exact: true })).toBeInTheDocument()
    expect(screen.getByText(/可随时联系服务员为您准备/)).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: '儿童点餐引导' })).toBeInTheDocument()
    const guide = screen.getByText(/不辣或微辣/)
    expect(guide).toHaveTextContent('番茄')
    expect(guide).toHaveTextContent('菌汤')
    expect(guide).toHaveTextContent('主食')
    expect(guide).toHaveTextContent('饮品')
    expect(guide).toHaveTextContent('向服务员说明')

    expect(screen.getByRole('heading', { name: '儿童安全提示' })).toBeInTheDocument()
    expect(screen.getByText(/热汤.*远离锅边/)).toBeInTheDocument()
    expect(screen.getByText(/桌角.*烫手餐具/)).toBeInTheDocument()
    expect(screen.getByText(/成人协助/)).toBeInTheDocument()
    expect(screen.getByText(/防烫/)).toBeInTheDocument()
  })

  it('英文界面下欢迎语、桌台区域与按钮使用英文文案', async () => {
    await i18next.changeLanguage('en')
    renderWelcome({ table: 'B12' })

    expect(screen.getByRole('heading', { level: 1, name: 'Welcome to Boiling Point!' })).toBeInTheDocument()
    expect(screen.getByText('You are at B12 · Booth')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start Ordering' })).toBeInTheDocument()
  })
})
