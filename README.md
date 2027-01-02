# 沸点火锅点单演示（hdl-order-demo）

一个面向火锅门店场景的移动端点单与门店履约概念演示应用，用于展示从绑定餐桌、多人点餐到订单履约和结账支付的完整流程。

项目为纯前端 React SPA，所有业务逻辑与数据均在浏览器内存中运行，不依赖后端 API；`server/` 仅为可选的健康检查服务，不参与核心演示链路。

> 本项目为概念演示，不代表正式产品。本仓库同时用于体验 DeliveryAI 从需求澄清到发布的完整研发协作流程。

## 在线体验

GitHub Pages 部署地址：

```text
https://zoulingang.github.io/deliveryai-demo-3ng712/
```

## 核心流程

主流程视图状态机为 `home → welcome → menu → order → checkout`，每个视图与 URL hash 一一对应：

| 视图 | 地址 | 说明 |
| --- | --- | --- |
| 首页 | `#/home` | 绑定餐桌并进入点餐流程 |
| 欢迎页 | `#/welcome` | 桌台欢迎信息与点餐引导 |
| 菜单页 | `#/menu` | 按分类浏览、搜索与选择菜品 |
| 订单页 | `#/order` | 查看订单与制作/上菜进度 |
| 结账页 | `#/checkout` | 账单确认与支付成功模拟 |

支持深链接与浏览器前进/后退；地址非法时会自动回落到有效视图。

## 功能介绍

- 绑定餐桌并进入点餐流程
- 按分类浏览、搜索和选择菜品
- 配置菜品规格、口味及下单人，超级辣选项提供风险提示
- 多人协同点餐与购物车管理
- 查看订单制作及上菜进度
- 呼叫加汤、饮料、餐具和结账服务
- 演示控制台：模拟菜品售罄、服务响应与履约阶段推进
- 模拟结账和支付成功流程
- 支持中英文切换和老人模式

## 技术栈

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 3.4
- Radix UI、lucide-react、class-variance-authority
- i18next / react-i18next（中/英）
- 状态管理：`useReducer` 内存态
- 测试：Vitest + Testing Library（单元测试）、Playwright（E2E）

## 环境要求

- Node.js 18 或更高版本
- npm 9 或更高版本

## 本地开发

安装依赖：

```bash
npm install
```

启动开发服务：

```bash
npm run dev
```

服务默认运行在 `http://localhost:5173`。如果该端口已被占用，Vite 会自动选择其他可用端口。

## 常用命令

```bash
# 启动开发服务
npm run dev

# 执行代码检查
npm run lint

# 执行单元测试（Vitest，仅收集 src/ 下的用例）
npm test

# 执行端到端测试（Playwright，自动拉起开发服务）
npx playwright test

# 仅类型检查
npx tsc -b --noEmit

# 构建生产版本
npm run build
```

生产构建产物会生成在 `dist/` 目录。

## 项目结构

```text
.
├── e2e/                    # Playwright 端到端测试
├── docs/                   # 测试与发布核验规范
├── server/                 # 可选健康检查服务（GET /ping，不参与核心链路）
├── src/
│   ├── assets/             # 图片资源
│   ├── components/         # 页面及通用组件（单元测试与组件同目录）
│   ├── data/               # 菜单等演示数据
│   ├── hooks/              # React Hooks（视图路由、老人模式）
│   ├── lib/                # 通用工具函数
│   ├── state/              # 订单状态管理（useReducer）
│   ├── test/               # Vitest 全局 setup
│   ├── App.tsx             # 应用入口组件
│   ├── i18n.ts             # 中英文文案
│   └── index.css           # 全局样式
├── .github/workflows/      # GitHub Pages 部署工作流
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── vitest.config.ts        # 单元测试配置（jsdom + Testing Library）
```

## 预览模式

访问以下地址可以直接进入已绑定餐桌并带有购物车数据的菜单预览：

```text
http://localhost:5173/?preview=menu
```

实际端口以 Vite 启动日志为准。

## 可选健康检查服务

`server/` 是一个独立的 Express 应用，仅提供 `GET /ping` 健康检查接口（默认端口 3001），不参与前端核心演示链路，需要单独安装依赖和启动：

```bash
cd server
npm install
npm run dev
```

## 相关文档

- [AGENTS.md](AGENTS.md)：仓库事实、目录结构、样式与编码约定
- [docs/agent-testing.md](docs/agent-testing.md)：测试执行、用例编写与提交前自审规范
- [docs/agent-release.md](docs/agent-release.md)：GitHub Pages 发布核验步骤
