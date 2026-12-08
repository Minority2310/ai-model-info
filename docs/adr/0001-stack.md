# ADR 0001：技术栈选型

- 状态：已接受
- 日期：2026-12-07
- 决策人：用户

## 背景

纯前端展示每日生成的模型 JSON；部署到 Cloudflare Workers Static Assets 的 /models/ 子路径；单人维护，无后端。

## 决策

React 19.3 + TypeScript 5.9 strict + Vite+（vite-plus 1.9.0）+ pnpm 12；vitest 5.1.2（jsdom）；vite/vitest 版本经 pnpm-workspace.yaml overrides 与 vite-plus 对齐；对外检查入口统一 `make check`。

## 替代方案

| 方案 | 优点 | 缺点 | 否决理由 |
|---|---|---|---|
| 原生 HTML/JS | 零依赖零构建 | 交互与状态手写量大、无类型 | 功能含筛选/排序/详情/URL 同步，维护成本高 |
| Vue 3 | SFC 顺手 | 工具链需 ESLint+vue-tsc 分叉 | 用户选择 React |
| Next.js | 全家桶 | SSR/路由无需求 | 纯静态场景过重 |

## 后果

- 正面：一条工具链覆盖全部检查；类型契约与 JSON 数据一一对应；CI 与本地一致。
- 负面：vite-plus 版本矩阵需遵守 overrides，升级需整体对齐。
- 后续动作：升级 vite-plus 时同步更新 overrides 中 vite-core 与 vitest 版本。
