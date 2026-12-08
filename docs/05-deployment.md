# 部署方案

> 项目：ai-model-info
> 阶段：G5
> 状态：本地验证通过；远程步骤待用户执行（2026-12-07）

## 开发环境

- 方式：本机 Node 24+ / pnpm 12（Docker Compose 为可选备用）
- 启动命令：`make setup && make dev`（开发）；`pnpm build && pnpm preview`（产物预览，http://localhost:4173/models/）
- 依赖服务：无（数据文件已在 public/data/）
- 种子数据：public/data/latest.json（2026-12-07 真实数据）

## 生产环境

- 选择：Cloudflare Workers Static Assets（Serverless 静态托管）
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
| 预发部署 | 待执行 | workers.dev 预览域名（上线步骤 4） | 用户 |
| 回滚 | 待执行 | Dashboard Deployments 回滚（回滚步骤） | 用户 |

## 上线步骤

1. 建仓并推送：在 GitHub 新建仓库 `ai-model-info`（建议公开，Actions 免费不限时长），然后本地执行：
   `git init && git add -A && git commit -m "feat: models index site" && git branch -M main && git remote add origin git@github.com:<你的账号>/ai-model-info.git && git push -u origin main`
2. 验证数据 workflow：GitHub → Actions → update-data → Run workflow（workflow_dispatch 手动触发一次），确认生成/更新 `public/data/latest.json` 并出现 bot commit。
3. 连接 Workers Builds：Cloudflare Dashboard → Workers & Pages → Create → Worker → Import a repository → 选 `ai-model-info`；构建配置：Build command `pnpm build`，Deploy command `npx wrangler deploy`（默认即可，读取 wrangler.jsonc 的 assets.directory=./dist）；Node 版本默认 ≥24 满足 engines。首次部署完成后得到 `ai-model-info.<子域>.workers.dev`。
4. 预发验证：访问 `https://ai-model-info.<子域>.workers.dev/models/`，确认页面、数据、筛选、详情正常。注意：workers.dev 域名下根路径 `/` 为 404 属预期（站点在 /models/ 子路径）。
5. 接入自定义域名（先排查现状）：Dashboard → 域名 minority2310.com → 查看 `agent` 子域当前绑定（Workers 路由列表 / Pages 自定义域 / DNS 记录），然后二选一：
   - 路径 A（现有站是 Worker）：在现有 Worker 的 Settings → Domains & Routes 检查冲突后，给新 Worker 添加 Route `agent.minority2310.com/models/*`（zone: minority2310.com）。Worker 路由按最长前缀匹配，/models/* 会优先命中新 Worker，其余路径不受影响。若现有 Worker 用 fetch 转发而非平台路由，则在其入口脚本加 `if (url.pathname.startsWith("/models/")) return env.MODES.fetch(request)`（service binding 名为 MODES，指向 ai-model-info）。
   - 路径 B（现有站是 Pages 或其他）：同样给新 Worker 添加 Route `agent.minority2310.com/models/*`；Worker 路由优先级高于 Pages 自定义域，无需改动现有项目。若 agent 子域 DNS 不存在，需先添加一条 proxied 的 AAAA `100::`（或 CNAME 指向现有目标）占位记录使路由生效。
6. 终验：访问 `https://agent.minority2310.com/models/`，核对数据日期、筛选、详情、移动端；再访问现有站点首页确认未受影响。

## 回滚步骤

1. 部署回滚：Cloudflare Dashboard → Workers → ai-model-info → Deployments → 选择上一版本 → Rollback。
2. 数据回滚：`git revert <坏数据 commit> && git push`，Workers Builds 自动重新部署。
3. 路由摘除：删除新 Worker 的 `agent.minority2310.com/models/*` 路由即可让现有站点恢复原状（新 Worker 仍可经 workers.dev 访问）。
