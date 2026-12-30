import { test, expect, type Page } from '@playwright/test'

const tableCases = [
  { code: 'A08', area: '大厅' },
  { code: 'B12', area: '卡座' },
  { code: 'C06', area: '包间' },
  { code: 'D03', area: '窗边' },
] as const

/** 从首页点击桌台卡片绑定指定桌台，并等待进入欢迎页。 */
async function bindTable(page: Page, code: string) {
  await page.goto('/')
  await page.getByRole('button', { name: new RegExp(`${code} ·`) }).click()
  await expect(page).toHaveURL(/#\/welcome$/)
}

/** 断言欢迎页展示指定桌台信息与欢迎内容（默认中文界面）。 */
async function expectWelcomeContent(page: Page, tableLabel: string) {
  await expect(page.getByText(`您在 ${tableLabel}`)).toBeVisible()
  await expect(page.getByText('欢迎光临', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: '欢迎光临沸点！', level: 1 })).toBeVisible()
  await expect(page.getByText('模拟门店')).toBeVisible()
  await expect(page.getByRole('heading', { name: '沸点 · 星河里店' })).toBeVisible()
  await expect(page.getByText('营业中')).toBeVisible()
  await expect(page.getByRole('img', { name: '热气腾腾的火锅', exact: true })).toBeVisible()
}

/** 移动端 390x844 下滚动首页并绑定 B12，校验欢迎页与菜单页均从顶部开始展示。 */
async function expectMobileScrollReset(page: Page, elderlyToggleName: string) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page).toHaveURL(/#\/home$/)

  // 首页滚动到底部后点击下方 B12 桌台卡片
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, left: 0, behavior: 'instant' }))
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await page.getByRole('button', { name: /B12 ·/ }).click()

  await expect(page).toHaveURL(/#\/welcome$/)
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.getByRole('heading', { name: '欢迎光临沸点！', level: 1 })).toBeInViewport()
  await expect(page.getByText('您在 B12 · 卡座')).toBeInViewport()
  await expect(page.getByRole('button', { name: elderlyToggleName })).toBeInViewport()

  // 欢迎页滚动到底部后点击“进入点餐”，菜单页不应继承滚动偏移
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, left: 0, behavior: 'instant' }))
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await page.getByRole('button', { name: '进入点餐' }).click()

  await expect(page).toHaveURL(/#\/menu$/)
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.getByRole('heading', { name: '想吃什么，一起点。' })).toBeInViewport()
  await expect(page.getByPlaceholder('搜索锅底、菜品或饮品')).toBeInViewport()

  // 浏览器后退/前进切换视图时同样重置滚动位置
  await page.evaluate(() => window.scrollTo({ top: 400, left: 0, behavior: 'instant' }))
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await page.goBack()
  await expect(page).toHaveURL(/#\/welcome$/)
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBe(0)
  await page.goForward()
  await expect(page).toHaveURL(/#\/menu$/)
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBe(0)
}

test.describe('欢迎页 - E2E 验收测试', () => {
  test('WELCOME-001: 绑定桌台后欢迎页展示桌台编号、区域与欢迎内容', async ({ page }) => {
    await bindTable(page, 'B12')
    await expectWelcomeContent(page, 'B12 · 卡座')
  })

  for (const [index, { code, area }] of tableCases.entries()) {
    test(`WELCOME-001.${index + 1}: 桌台 ${code} 编号与区域「${area}」映射正确`, async ({ page }) => {
      await bindTable(page, code)
      await expect(page.getByText(`您在 ${code} · ${area}`)).toBeVisible()
    })
  }

  test('WELCOME-002: 欢迎页点击「进入点餐」进入菜单页', async ({ page }) => {
    await bindTable(page, 'B12')
    await page.getByRole('button', { name: '进入点餐' }).click()
    await expect(page).toHaveURL(/#\/menu$/)
    await expect(page.getByRole('heading', { name: '想吃什么，一起点。' })).toBeVisible()
    await expect(page.getByPlaceholder('搜索锅底、菜品或饮品')).toBeVisible()
    await expect(page.getByRole('button', { name: '锅底' })).toBeVisible()
  })

  test('WELCOME-003: 未绑定桌台时站内访问 #/welcome 回落首页', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/#\/home$/)
    // 站内改 hash 触发 hashchange（非深链打开，不触发自动绑定 A08）
    await page.evaluate(() => {
      window.location.hash = '#/welcome'
    })
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.getByRole('button', { name: /A08/ }).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: '欢迎光临沸点！' })).not.toBeVisible()
  })

  test('WELCOME-004: 已绑定桌台时 #/welcome 与视图状态双向同步', async ({ page }) => {
    await bindTable(page, 'B12')
    await expect(page.getByText('您在 B12 · 卡座')).toBeVisible()

    // 浏览器后退回首页，前进回欢迎页且桌台信息仍可见
    await page.goBack()
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.getByRole('button', { name: /B12 ·/ })).toBeVisible()
    await page.goForward()
    await expect(page).toHaveURL(/#\/welcome$/)
    await expect(page.getByText('您在 B12 · 卡座')).toBeVisible()

    // 从菜单页站内改 hash 为 #/welcome，展示欢迎页并保持该地址
    await page.getByRole('button', { name: '进入点餐' }).click()
    await expect(page).toHaveURL(/#\/menu$/)
    await page.evaluate(() => {
      window.location.hash = '#/welcome'
    })
    await expect(page).toHaveURL(/#\/welcome$/)
    await expect(page.getByText('您在 B12 · 卡座')).toBeVisible()
    await expect(page.getByRole('heading', { name: '欢迎光临沸点！', level: 1 })).toBeVisible()
  })

  test('WELCOME-005: 直接打开并刷新 #/welcome 深链自动绑定 A08', async ({ page }) => {
    await page.goto('/#/welcome')
    await expect(page).toHaveURL(/#\/welcome$/)
    await expectWelcomeContent(page, 'A08 · 大厅')
    await page.reload()
    await expect(page).toHaveURL(/#\/welcome$/)
    await expectWelcomeContent(page, 'A08 · 大厅')
  })

  test('WELCOME-006: 首页「快速进入 A08 桌」进入欢迎页', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: '快速进入 A08 桌' }).click()
    await expect(page).toHaveURL(/#\/welcome$/)
    await expectWelcomeContent(page, 'A08 · 大厅')
  })

  test('WELCOME-007: 欢迎页展示亲子友好服务信息', async ({ page }) => {
    await bindTable(page, 'B12')
    await expect(page.getByRole('heading', { name: '亲子友好' })).toBeVisible()
    await expect(page.getByText('儿童座椅', { exact: true })).toBeVisible()
    await expect(page.getByText('儿童餐具', { exact: true })).toBeVisible()
    await expect(page.getByText('儿童餐', { exact: true })).toBeVisible()
    await expect(page.getByText(/可随时联系服务员为您准备/)).toBeVisible()
  })

  test('WELCOME-008: 欢迎页展示儿童点餐引导', async ({ page }) => {
    await bindTable(page, 'B12')
    await expect(page.getByRole('heading', { name: '儿童点餐引导' })).toBeVisible()
    const guide = page.getByText(/不辣或微辣/)
    await expect(guide).toBeVisible()
    await expect(guide).toContainText('番茄')
    await expect(guide).toContainText('菌汤')
    await expect(guide).toContainText('主食')
    await expect(guide).toContainText('饮品')
    await expect(guide).toContainText('少辣')
    await expect(guide).toContainText('向服务员说明')
  })

  test('WELCOME-009: 欢迎页展示儿童安全提示', async ({ page }) => {
    await bindTable(page, 'B12')
    await expect(page.getByRole('heading', { name: '儿童安全提示' })).toBeVisible()
    await expect(page.getByText(/热汤.*远离锅边/)).toBeVisible()
    await expect(page.getByText(/桌角.*烫手餐具/)).toBeVisible()
    await expect(page.getByText(/成人协助/)).toBeVisible()
    await expect(page.getByText(/防烫/)).toBeVisible()
  })

  test('WELCOME-010: 英文界面下欢迎页展示英文亲子与安全提示', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('i18nextLng', 'en'))
    await bindTable(page, 'B12')
    await expect(page.getByText('You are at B12 · Booth')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Family Friendly' })).toBeVisible()
    await expect(page.getByText('High Chair', { exact: true })).toBeVisible()
    await expect(page.getByText('Kids Tableware', { exact: true })).toBeVisible()
    await expect(page.getByText('Kids Meal', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Kids Ordering Guide' })).toBeVisible()
    await expect(page.getByText(/non-spicy or mild/)).toBeVisible()
    await expect(page.getByText(/tomato or mushroom broth/)).toBeVisible()
    await expect(page.getByText(/staples and drinks/)).toBeVisible()
    await expect(page.getByText(/less or no spice/)).toBeVisible()
    await expect(page.getByText(/available on request/)).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Child Safety Tips' })).toBeVisible()
    await expect(page.getByText(/keep children away from the pot/)).toBeVisible()
    await expect(page.getByText(/table corners and hot tableware/)).toBeVisible()
    await expect(page.getByText(/let an adult help/)).toBeVisible()
  })

  test('WELCOME-011: 移动端视图切换时重置滚动位置（常规模式）', async ({ page }) => {
    await expectMobileScrollReset(page, '开启老人模式')
  })

  test('WELCOME-012: 移动端视图切换时重置滚动位置（老人模式）', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('elderly-mode', 'true'))
    await expectMobileScrollReset(page, '老人模式已开启，点击关闭')
    await expect(page.locator('html')).toHaveClass(/elderly/)
  })
})
