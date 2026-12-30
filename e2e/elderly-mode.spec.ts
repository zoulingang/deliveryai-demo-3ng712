import { test, expect, type Page } from '@playwright/test'

/** 从首页绑定指定桌台并进入欢迎页（默认中文界面）。 */
async function bindTable(page: Page, code: string) {
  await page.goto('/')
  await page.getByRole('button', { name: new RegExp(`${code} ·`) }).click()
  await expect(page).toHaveURL(/#\/welcome$/)
}

test.describe('老人模式 - E2E 验收测试', () => {
  test('ELDERLY-001: 首页展示老人模式入口，可切换开关并同步 html class', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/#\/home$/)

    const enableToggle = page.getByRole('button', { name: '开启老人模式' })
    await expect(enableToggle).toBeVisible()
    await expect(enableToggle).toHaveAttribute('aria-pressed', 'false')
    await expect(enableToggle).toContainText('老人模式')
    await expect(enableToggle).not.toContainText('已开启')

    await enableToggle.click()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    const disableToggle = page.getByRole('button', { name: '老人模式已开启，点击关闭' })
    await expect(disableToggle).toBeVisible()
    await expect(disableToggle).toHaveAttribute('aria-pressed', 'true')
    await expect(disableToggle).toContainText('老人模式已开启')

    await disableToggle.click()
    await expect(page.locator('html')).not.toHaveClass(/elderly/)
    await expect(page.getByRole('button', { name: '开启老人模式' })).toHaveAttribute('aria-pressed', 'false')
    await expect(page.getByRole('button', { name: '开启老人模式' })).not.toContainText('已开启')
  })

  test('ELDERLY-002: 欢迎页展示老人模式入口并可切换，状态正确反映', async ({ page }) => {
    await bindTable(page, 'B12')

    const enableToggle = page.getByRole('button', { name: '开启老人模式' })
    await expect(enableToggle).toBeVisible()
    await expect(enableToggle).toHaveAttribute('aria-pressed', 'false')

    await enableToggle.click()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    const disableToggle = page.getByRole('button', { name: '老人模式已开启，点击关闭' })
    await expect(disableToggle).toBeVisible()
    await expect(disableToggle).toHaveAttribute('aria-pressed', 'true')
    await expect(disableToggle).toContainText('老人模式已开启')
    // 欢迎页既有桌台信息与主按钮保持可见
    await expect(page.getByText('您在 B12 · 卡座')).toBeVisible()
    await expect(page.getByRole('button', { name: '进入点餐' })).toBeVisible()

    await disableToggle.click()
    await expect(page.locator('html')).not.toHaveClass(/elderly/)
    await expect(page.getByRole('button', { name: '开启老人模式' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('ELDERLY-003: 开启后根字号 125%、触控高度与对比度增强生效', async ({ page }) => {
    await bindTable(page, 'B12')
    await page.getByRole('button', { name: '开启老人模式' }).click()
    await expect(page.locator('html')).toHaveClass(/elderly/)

    // 根字号：16px * 125% = 20px（等待过渡完成）
    await expect.poll(async () => page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('20px')

    // 按钮最小高度与渲染高度 ≥ 44px
    const enterButton = page.getByRole('button', { name: '进入点餐' })
    await expect.poll(async () => enterButton.evaluate((el) => parseFloat(getComputedStyle(el).minHeight))).toBeGreaterThanOrEqual(44)
    await expect.poll(async () => enterButton.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)

    // 低对比度 class 的增强规则生效：text-amber-500 在老人模式下加深为 #8f5a00
    await expect.poll(async () => page.locator('main svg.text-amber-500').first().evaluate((el) => getComputedStyle(el).color)).toBe('rgb(143, 90, 0)')
    // 半透明文字 opacity-80 在老人模式下提升为完全不透明
    await expect.poll(async () => page.getByText('模拟门店').evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  })

  test('ELDERLY-004: 老人模式偏好持久化，刷新后保持开启/关闭', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: '开启老人模式' }).click()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    await expect.poll(async () => page.evaluate(() => localStorage.getItem('elderly-mode'))).toBe('true')

    await page.reload()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    await expect(page.getByRole('button', { name: '老人模式已开启，点击关闭' })).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: '老人模式已开启，点击关闭' }).click()
    await expect(page.locator('html')).not.toHaveClass(/elderly/)
    await expect.poll(async () => page.evaluate(() => localStorage.getItem('elderly-mode'))).toBe('false')

    await page.reload()
    await expect(page.getByRole('button', { name: '开启老人模式' })).toBeVisible()
    await expect(page.locator('html')).not.toHaveClass(/elderly/)
    await expect(page.getByRole('button', { name: '开启老人模式' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('ELDERLY-005: 英文界面下老人模式按钮、aria-label 与提示为英文', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('i18nextLng', 'en'))
    await page.goto('/')

    const enableToggle = page.getByRole('button', { name: 'Turn on Elderly Mode' })
    await expect(enableToggle).toBeVisible()
    await expect(enableToggle).toContainText('Elderly Mode')
    await enableToggle.click()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    const disableToggle = page.getByRole('button', { name: 'Elderly Mode On, click to turn off' })
    await expect(disableToggle).toHaveAttribute('aria-pressed', 'true')
    await expect(disableToggle).toContainText('Elderly Mode On')

    // 进入菜单后顶栏老人模式按钮 aria-label 与提示消息均为英文
    await page.getByRole('button', { name: /A08/ }).first().click()
    await expect(page).toHaveURL(/#\/welcome$/)
    await expect(page.getByRole('button', { name: 'Elderly Mode On, click to turn off' })).toBeVisible()
    await page.getByRole('button', { name: 'Start Ordering' }).click()
    await expect(page).toHaveURL(/#\/menu$/)

    const topbarDisable = page.getByRole('button', { name: 'Switch to Standard Mode' })
    await expect(topbarDisable).toBeVisible()
    await topbarDisable.click()
    await expect(page.locator('html')).not.toHaveClass(/elderly/)
    await expect(page.getByText('Elderly mode disabled', { exact: true })).toBeVisible()

    const topbarEnable = page.getByRole('button', { name: 'Switch to Elderly Mode' })
    await expect(topbarEnable).toBeVisible()
    await topbarEnable.click()
    await expect(page.locator('html')).toHaveClass(/elderly/)
    await expect(page.getByText('Elderly mode enabled', { exact: true })).toBeVisible()
  })

  test('ELDERLY-006: 老人模式下过渡与动画时长接近 0，取消平滑滚动', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: '开启老人模式' }).click()
    await expect(page.locator('html')).toHaveClass(/elderly/)

    const readMotion = () => page.evaluate(() => {
      const toMs = (value: string) => Math.max(
        0,
        ...value.split(',').map((part) => {
          const trimmed = part.trim()
          const numeric = Number.parseFloat(trimmed) || 0
          return trimmed.endsWith('ms') ? numeric : numeric * 1000
        }),
      )
      const root = document.documentElement
      const button = document.querySelector('main button') as HTMLElement
      const animated = document.querySelector('.animate-rise') as HTMLElement
      return {
        scrollBehavior: getComputedStyle(root).scrollBehavior,
        buttonTransitionMs: toMs(getComputedStyle(button).transitionDuration),
        animatedDurationMs: toMs(getComputedStyle(animated).animationDuration),
        animatedIterations: getComputedStyle(animated).animationIterationCount,
      }
    })

    await expect.poll(async () => (await readMotion()).buttonTransitionMs).toBeLessThan(1)
    await expect.poll(async () => (await readMotion()).animatedDurationMs).toBeLessThan(1)
    await expect.poll(async () => (await readMotion()).animatedIterations).toBe('1')
    await expect.poll(async () => (await readMotion()).scrollBehavior).toBe('auto')
  })
})
