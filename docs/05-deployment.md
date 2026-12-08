# 部署方案

> 项目：ai-model-info
> 阶段：G5
> 状态：已上线；Workers Builds 已连接（2026-12-09），push 自动部署已验证

## 开发环境

- 方式：本机 Node 24+ / pnpm 12（Docker Compose 为可选备用）
- 启动命令：`make setup && make dev`（开发）；`pnpm build && pnpm preview`（产物预览，http://localhost:4173/models/）
- 依赖服务：无（数据文件已在 public/data/）
- 种子数据：public/data/latest.json（真实数据，随每日 workflow 更新）

## 生产环境

- 选择：Cloudflare Workers Static Assets（Serverless 静态托管）
- Worker：`ai-model-info`
- 地址：`https://agent.minority2310.com/models/`
- 路由：`agent.minority2310.com/models`、`agent.minority2310.com/models/*`（zone `minority2310.com`）
- 子路径：`assets.base_path: "/models"`（Wrangler ≥4.148）
- 理由：用户指定；免费额度充足；Git 集成自动构建；每日数据 push 即自动重新部署
- 区域与可用区：Cloudflare 全球边缘，无需选择
- 伸缩策略：平台自动

## 配置与密钥

| 配置项 | 来源 | 是否敏感 |
|---|---|---|
| GITHUB_TOKEN（Actions 内置） | workflow permissions: contents: write | 平台托管，不入库 |
| Workers Builds Git 授权 | Cloudflare Dashboard OAuth | 平台托管，不入库 |

- 密钥管理方式：全部走平台内置授权，本项目无需任何自定义密钥
- 是否入库：否（make check 含密钥扫描）

## 可观测性

- 日志：Workers observability 已开启（wrangler.jsonc）；Actions 运行日志
- 指标：Cloudflare Dashboard 请求量；Actions 成功率
- 追踪：不适用
- 告警：GitHub 默认 workflow 失败邮件；仓库 60 天无活动会邮件提醒 schedule 停用

## 迁移

- 工具：无数据库，无迁移
- 向前兼容策略：数据契约见 03-api.md；历史按日文件保留可回溯
- 回滚方式：Cloudflare Dashboard → Workers → Deployments 一键回滚到上一版本；或 git revert 数据 commit 触发重新部署

## 演练记录

| 演练 | 日期 | 结果 | 负责人 |
|---|---|---|---|
| 本地一键启动 | 2026-12-07 | pnpm build + preview，/models/ 页面/筛选/详情/移动端截图验证通过 | agent |
| 首次生产部署 | 2026-12-08 | `npx wrangler deploy` 成功；Version `d19f1125-6673-45c0-8ed3-b3ddafecd462`；两条路由已创建 | agent |
| 数据更新后部署 | 2026-12-08 | 同步 `ec781d2` 数据后重新部署；Version `103a1699-0425-48f8-af5c-84be0c561802` | agent |
| 线上验收 | 2026-12-08 | `/models/` 200、JS/CSS/数据 200、`/models` 307、根路径仍 404 | agent |
| Workers Builds | 2026-12-09 | 用户连接成功；push `7f25e75` 触发 build `b640ba70`，构建成功并部署 Version `0d9fdb0b` | 用户 + agent |
| 回滚 | 待执行 | Dashboard Deployments 回滚（回滚步骤） | 用户 |

## 上线步骤

1. 建仓并推送（已完成）：`https://github.com/Minority2310/ai-model-info`，公开仓库，homepage 指向生产 URL。
2. 数据 workflow 权限（已完成）：Actions 默认权限设为 read/write，`update-data` 可用内置 token 提交数据。
3. 首次部署（已完成）：`npx wrangler deploy` 创建 Worker 并应用两条 `/models` 路由。
4. 线上验收（已完成）：页面、静态资源、`latest.json` 均为 200；根路径保持原行为。
5. 连接 Workers Builds（已完成 2026-12-09）：Cloudflare Dashboard → Workers & Pages → `ai-model-info` → Settings → Build → Connect Git repository；选择 `Minority2310/ai-model-info`；生产分支 `main`；Build command `pnpm build`；Deploy command `npx wrangler deploy`。
6. 自动部署终验（已完成）：push `7f25e75` → Workers Builds build `b640ba70`（success）→ 部署 Version `0d9fdb0b`。构建配置：branch `main`、Build `pnpm run build`、Deploy `npx wrangler deploy`、auto build 开启。
7. 数据 workflow 同日重跑返回 “No data changes”（幂等）；此前 bot commit `ec781d2` 已验证提交权限，后续数据变更 commit 会按同一 push 路径触发自动部署。

## 回滚步骤

1. 部署回滚：Cloudflare Dashboard → Workers → ai-model-info → Deployments → 选择上一版本 → Rollback。
2. 数据回滚：`git revert <坏数据 commit> && git push`，Workers Builds 自动重新部署。
3. 路由摘除：删除新 Worker 的 `agent.minority2310.com/models/*` 路由即可让现有站点恢复原状（新 Worker 仍可经 workers.dev 访问）。
