# 架构设计

> 项目：ai-model-info
> 阶段：G2
> 状态：已确认（2026-12-07）

## 规模判断

- 档位：S
- 依据：单人、纯静态单页、单 JSON 数据文件（~100KB / 91 条）、无后端无数据库

## 模块划分

| 模块 | 职责 | Owner | 公开接口 |
|---|---|---|---|
| `fetch_models_info.py` | 数据获取：拉 catalog、过滤、附价格、写 JSON（既有，零改动） | 用户 | CLI：`--output-dir --date --max-age-days` |
| `.github/workflows/update-data.yml` | 每日调度脚本并 commit 数据 | CI | cron + workflow_dispatch |
| `src/types.ts` | 数据契约类型 + 视图状态类型 | 前端 | `ModelRecord` `ViewState` 等 |
| `src/data.ts` | 纯函数域：解析/筛选/排序/格式化/URL 编解码 | 前端 | `parseCatalog` `applyFilters` `sortModels` `viewToQuery` `queryToView` 等 |
| `src/App.tsx` | 页面壳：加载状态、筛选栏、表格、状态编排 | 前端 | `App` 组件 |
| `src/ModelDetail.tsx` | 详情侧面板 | 前端 | `ModelDetail` 组件 |
| `wrangler.jsonc` | Workers Static Assets 部署配置 | 部署 | assets.directory=./dist |

## 依赖方向

```text
App / ModelDetail -> data（纯函数） -> types
data -> (无运行时依赖)
workflow -> fetch_models_info.py -> public/data/*.json
App -> public/data/latest.json（仅 fetch，构建时不 import）
```

无反向依赖：纯函数层不 import React；组件不直接触碰 fetch 之外的 IO。

## 数据流

1. GitHub Actions（每日 UTC 00:00）运行 `python fetch_models_info.py --output-dir public/data`。
2. 复制当日文件为 `public/data/latest.json`，有变更则 commit+push。
3. push 触发 Workers Builds：`pnpm install && pnpm build` → dist/（含 data/）发布到 Workers Static Assets。
4. 浏览器加载 `/models/` → App fetch `${BASE_URL}data/latest.json` → parseCatalog 校验 → 筛选/排序（纯函数）→ 表格渲染；筛选状态经 viewToQuery 写回 URL。

## 错误模型

| 错误码 | 含义 | HTTP 状态 | 处理方式 |
|---|---|---|---|
| fetch 非 2xx | 数据文件不可达 | 404/5xx | 错误态 + 「重新加载」按钮 |
| parseCatalog 抛错 | JSON 非数组 | 200 但内容坏 | 同上错误态展示消息 |
| 单条记录非法 | 字段缺失 | — | parseCatalog 静默过滤该条，不整页失败 |
| 筛选无结果 | 合法空集 | — | 空态 + 「清除筛选」 |

## 关键状态机

| 当前状态 | 事件 | 下一状态 | 非法转换处理 |
|---|---|---|---|
| loading | fetch 成功且解析通过 | ready | — |
| loading | fetch 失败/解析抛错 | error | — |
| error | 点击重新加载 | （整页 reload → loading） | — |
| ready | 筛选变化 | ready（visible 重算） | URL 非法参数在 queryToView 中被忽略回默认 |

## 部署拓扑

- 进程与服务：Cloudflare Worker（仅静态资产服务，无自定义脚本）；GitHub Actions runner（每日一次）
- 数据存储：git 仓库 `public/data/`（latest.json + 按日历史文件）
- 外部依赖：models.dev catalog（仅 Actions 侧访问）；agent.minority2310.com 现有站点的路由接入（人工步骤）

## 确认记录

| 日期 | 确认人 | 结论 |
|---|---|---|
| 2026-12-07 | 用户 | 数据管道 Actions+latest 单文件、base=/models/ 已确认；契约见 03-api.md |
