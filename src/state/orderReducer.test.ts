import { describe, expect, it } from 'vitest'
import { initialState, orderReducer } from '@/state/orderReducer'
import type { AppAction, AppState, CartItem } from '@/types'

const makeItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  uid: 'uid-1',
  productId: 'p3',
  name: '琥珀嫩牛肉',
  price: 42,
  quantity: 1,
  image: 'beef.jpg',
  spec: '整份 · 原味',
  orderedBy: '姚乾',
  ...overrides,
})

const baseState = (): AppState => ({
  ...initialState,
  table: null,
  cart: [],
  orderItems: [],
  services: [],
  soldOut: ['p8'],
  paid: false,
})

describe('orderReducer 核心动作', () => {
  it('BIND_TABLE 绑定桌台并进入欢迎页', () => {
    const next = orderReducer(baseState(), { type: 'BIND_TABLE', table: 'B12' })

    expect(next.table).toBe('B12')
    expect(next.view).toBe('welcome')
    expect(next.lastMessage).toBe('已绑定 B12，欢迎光临')
  })

  it('SET_VIEW 仅切换当前视图', () => {
    const state = { ...baseState(), table: 'A08' }
    const next = orderReducer(state, { type: 'SET_VIEW', view: 'menu' })

    expect(next.view).toBe('menu')
    expect(next.table).toBe('A08')
    expect(next.cart).toEqual([])
  })

  it('ADD_CART 新增菜品，相同菜品/规格/下单人合并数量', () => {
    const first = orderReducer(baseState(), { type: 'ADD_CART', item: makeItem({ uid: 'u1' }) })
    expect(first.cart).toHaveLength(1)
    expect(first.cart[0].quantity).toBe(1)
    expect(first.lastMessage).toBe('姚乾 点了 琥珀嫩牛肉')

    const merged = orderReducer(first, { type: 'ADD_CART', item: makeItem({ uid: 'u2' }) })
    expect(merged.cart).toHaveLength(1)
    expect(merged.cart[0].uid).toBe('u1')
    expect(merged.cart[0].quantity).toBe(2)
  })

  it('ADD_CART 规格或下单人不同则保留为独立条目', () => {
    const first = orderReducer(baseState(), { type: 'ADD_CART', item: makeItem({ uid: 'u1' }) })
    const differentSpec = orderReducer(first, { type: 'ADD_CART', item: makeItem({ uid: 'u2', spec: '半份 · 原味' }) })
    const differentDiner = orderReducer(differentSpec, { type: 'ADD_CART', item: makeItem({ uid: 'u3', orderedBy: '林溪' }) })

    expect(differentDiner.cart).toHaveLength(3)
    expect(differentDiner.cart.map((item) => item.uid)).toEqual(['u1', 'u2', 'u3'])
  })

  it('CHANGE_QTY 增减数量，数量减到 0 时移除条目', () => {
    const state = { ...baseState(), cart: [makeItem({ uid: 'u1', quantity: 2 })] }

    const increased = orderReducer(state, { type: 'CHANGE_QTY', uid: 'u1', delta: 1 })
    expect(increased.cart[0].quantity).toBe(3)

    const removed = orderReducer(state, { type: 'CHANGE_QTY', uid: 'u1', delta: -2 })
    expect(removed.cart).toEqual([])
  })

  it('SUBMIT_ORDER 将购物车转入订单并进入订单视图', () => {
    const state = { ...baseState(), table: 'A08', view: 'menu' as const, cart: [makeItem({ uid: 'u1' })] }
    const next = orderReducer(state, { type: 'SUBMIT_ORDER' })

    expect(next.cart).toEqual([])
    expect(next.orderItems).toHaveLength(1)
    expect(next.orderItems[0]).toMatchObject({ uid: 'u1', stage: 'submitted' })
    expect(next.orderStage).toBe('submitted')
    expect(next.view).toBe('order')
    expect(next.lastMessage).toBe('订单提交成功')
  })

  it('SUBMIT_ORDER 已有订单时为加菜并保留原订单条目', () => {
    const existing = { ...makeItem({ uid: 'old' }), stage: 'served' as const }
    const state: AppState = { ...baseState(), view: 'menu', orderItems: [existing], cart: [makeItem({ uid: 'new' })] }
    const next = orderReducer(state, { type: 'SUBMIT_ORDER' })

    expect(next.orderItems.map((item) => item.uid)).toEqual(['old', 'new'])
    expect(next.orderItems[1].stage).toBe('submitted')
    expect(next.lastMessage).toBe('加菜已提交后厨')
  })

  it('SUBMIT_ORDER 空购物车时返回原状态', () => {
    const state = { ...baseState(), view: 'menu' as const }
    const next = orderReducer(state, { type: 'SUBMIT_ORDER' })

    expect(next).toBe(state)
  })

  it('SET_STAGE 同步更新履约阶段与所有订单条目', () => {
    const orderItems = [
      { ...makeItem({ uid: 'u1' }), stage: 'submitted' as const },
      { ...makeItem({ uid: 'u2' }), stage: 'accepted' as const },
    ]
    const state: AppState = { ...baseState(), view: 'order', orderItems }
    const next = orderReducer(state, { type: 'SET_STAGE', stage: 'cooking' })

    expect(next.orderStage).toBe('cooking')
    expect(next.orderItems.map((item) => item.stage)).toEqual(['cooking', 'cooking'])
    expect(next.lastMessage).toBe('菜品制作中')
  })

  it('TOGGLE_SOLD_OUT 切换菜品售罄状态', () => {
    const state = baseState()

    const soldOut = orderReducer(state, { type: 'TOGGLE_SOLD_OUT', productId: 'p3' })
    expect(soldOut.soldOut).toEqual(['p8', 'p3'])

    const restored = orderReducer(soldOut, { type: 'TOGGLE_SOLD_OUT', productId: 'p8' })
    expect(restored.soldOut).toEqual(['p3'])
  })

  it('CALL_SERVICE 新增待响应呼叫，RESPOND_SERVICES 批量响应', () => {
    const called = orderReducer(baseState(), { type: 'CALL_SERVICE', service: 'service.broth' })
    expect(called.services).toHaveLength(1)
    expect(called.services[0]).toMatchObject({ type: '加汤', status: 'waiting' })
    expect(called.services[0].id).toBeTruthy()
    expect(called.lastMessage).toBe('已呼叫：加汤')

    const responded = orderReducer(called, { type: 'RESPOND_SERVICES' })
    expect(responded.services[0].status).toBe('responded')
    expect(responded.lastMessage).toBe('服务员已响应呼叫')
  })

  it('REQUEST_CANCEL 标记退菜申请，PAY 标记已支付', () => {
    const orderItems = [{ ...makeItem({ uid: 'u1' }), stage: 'cooking' as const }]
    const state: AppState = { ...baseState(), orderItems }

    const cancelRequested = orderReducer(state, { type: 'REQUEST_CANCEL', uid: 'u1' })
    expect(cancelRequested.orderItems[0].cancelState).toBe('requested')
    expect(cancelRequested.lastMessage).toBe('退菜申请已提交，请等待服务员确认')

    const paid = orderReducer(state, { type: 'PAY' })
    expect(paid.paid).toBe(true)
    expect(paid.lastMessage).toBe('支付完成，感谢用餐')
  })

  it('RESET 恢复初始状态，SET_MESSAGE 更新提示文案', () => {
    const dirty: AppState = {
      ...baseState(),
      table: 'B12',
      view: 'checkout',
      cart: [makeItem()],
      orderItems: [{ ...makeItem(), stage: 'served' }],
      paid: true,
    }

    const reset = orderReducer(dirty, { type: 'RESET' })
    expect(reset).toMatchObject({
      view: 'home',
      table: null,
      cart: [],
      orderItems: [],
      paid: false,
      soldOut: ['p8'],
      services: [],
      lastMessage: '演示已重置',
    })

    const messaged = orderReducer(reset, { type: 'SET_MESSAGE', message: '自定义提示' })
    expect(messaged.lastMessage).toBe('自定义提示')
  })

  it('未知动作保持状态不变', () => {
    const state = baseState()
    const next = orderReducer(state, { type: 'UNKNOWN_ACTION' } as unknown as AppAction)

    expect(next).toBe(state)
  })
})
