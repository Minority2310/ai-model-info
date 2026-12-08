# ai-model-info

近 180 天大模型发布索引：11 家厂商、官方与 OpenRouter 价格，每日自动更新。
React 19 + TypeScript + Vite+，部署于 Cloudflare Workers Static Assets：
`https://agent.minority2310.com/models/`（已上线）。

## 快速开始

```bash
make setup
make check
make dev
```

开发地址为 `http://localhost:5173/models/`。生产构建产物在 `dist/`，
预览：`pnpm build && pnpm preview`（http://localhost:4173/models/）。

## 检查

`make check` 依次执行格式、lint、类型、测试、构建与密钥扫描。

## 数据管道

- `fetch_models_info.py`：从 models.dev 拉取并过滤数据（仅标准库）。
- `.github/workflows/update-data.yml`：每日北京时间 08:00（UTC 00:00）运行脚本，
  更新 `public/data/latest.json` 与按日历史文件并自动 commit。
- push 触发 Cloudflare Workers Builds 自动重新部署（Workers Builds 连接见部署文档）。

## 部署

见 `docs/05-deployment.md`。生产部署命令：`npx wrangler deploy`；路由与
`assets.base_path` 均写在 `wrangler.jsonc`。

## 结构

```text
src/types.ts        数据契约与视图状态类型
src/data.ts         解析/筛选/排序/格式化/URL 编解码（纯函数）
src/App.tsx         页面：加载态、筛选栏、模型表格
src/ModelDetail.tsx 模型详情侧面板
public/data/        latest.json + 按日历史数据
wrangler.jsonc      Workers Static Assets 配置
docs/               G0–G5 工程文档
```
