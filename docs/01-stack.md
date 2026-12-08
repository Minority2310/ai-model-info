# 技术栈选型

> 项目：ai-model-info
> 阶段：G1
> 状态：已确认（2026-12-07）

## 硬约束

- 合规与数据驻留：公开数据，无约束
- 部署形态：Cloudflare Workers Static Assets，纯静态，子路径 /models/
- 团队经验：单人，harness 流程前端统一 Vite+ 工具链
- 许可限制：无（依赖均为 MIT/Apache 系）

## 候选对比

| 维度 | 权重 | 候选 A | 候选 B |
|---|---|---|---|
| 团队熟悉度 | 30% | React+TS：用户选择 | 原生 HTML/JS：无构建但交互手写量大 |
| 生态成熟度 | 20% | React 生态成熟，测试库齐备 | 原生无生态依赖 |
| 类型安全 | 15% | TS strict 全开 | 无类型 |
| 部署复杂度 | 15% | 构建产物 dist/ 直接给 Workers assets | 同样简单 |
| 性能与资源 | 10% | ~73KB gzip JS，够用 | 更小但开发成本高 |
| 许可与维护 | 10% | vite-plus 统一工具链，单依赖面 | 零依赖但自维护交互代码 |
| **加权总分** | 100% | 选 A（用户确认） | — |

## 结论

- 语言：TypeScript 5.9（strict）
- 运行时版本：Node.js ≥24（本机 26，CI 24）
- 框架：React 19.3
- 包管理器：pnpm 12
- 测试框架：vitest 5.1.2 + Testing Library + jsdom
- 项目管理工具：Vite+（vite-plus 1.9.0）统一 dev/build/fmt/lint/check/test；Makefile 对外只暴露 `make check`

## 版本矩阵

| 组件 | 版本 | 锁定方式 | 升级策略 |
|---|---|---|---|
| react / react-dom | 19.3.1 | pnpm-lock.yaml | 跟随 vite-plus 兼容矩阵 |
| typescript | 5.9.3 | pnpm-lock.yaml | minor 手动升 |
| vite-plus | 1.9.0 | pnpm-lock.yaml | 与 overrides 中 vite-core 8.4.0 对齐 |
| vitest | 5.1.2 | overrides 强制 | 与 vite-plus 内置版本一致，勿单独升 |
| vite（别名） | npm:@voidzero-dev/vite-plus-core@8.4.0 | pnpm-workspace.yaml overrides | 随 vite-plus 升级 |
| Python（数据脚本） | 3.12（CI） | workflow 固定 | 脚本仅标准库 |

## 被否决方案

| 候选 | 否决理由 |
|---|---|
| Vue+TS | 用户未选；需额外 ESLint+vue-tsc 配套 |
| 原生 HTML/JS | 筛选/排序/详情/URL 同步手写量大，无类型保障 |
| Next.js | SSR 无需求，纯静态场景过重 |
| Cloudflare Pages | 官方新功能重心已转向 Workers |

## 确认记录

| 日期 | 确认人 | 结论 |
|---|---|---|
| 2026-12-07 | 用户 | React + TS + Vite（推荐档）确认 |
