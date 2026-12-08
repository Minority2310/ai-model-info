# 验证矩阵

> 项目：ai-model-info
> 阶段：G4
> 状态：本地全绿（2026-12-07）；远程项待人工执行

## 分层说明

- L1：契约、集成、属性测试，所有项目必做。
- L2：schema 校验、不变量断言、健康检查。
- L3：TLA+ / Alloy / Dafny，仅并发、资金、权限、分布式状态机。

## 矩阵

| 不变量 | 层级 | 实现位置 | 执行命令 | 状态 |
|---|---|---|---|---|
| latest.json 全量记录可解析（数据契约） | L1 | src/App.test.tsx「真实数据契约」 | pnpm test | ✅ |
| 非法记录被过滤、非数组抛错 | L1 | src/data.test.ts parseCatalog | pnpm test | ✅ |
| 筛选组合为 AND；lab 多选为 OR | L1 | src/data.test.ts applyFilters | pnpm test | ✅ |
| 排序 null 恒最后；不改原数组 | L1 | src/data.test.ts sortModels | pnpm test | ✅ |
| URL 编解码往返一致；非法参数回默认 | L1 | src/data.test.ts URL 同步 | pnpm test | ✅ |
| 加载/失败/空/详情/URL 恢复各态正确 | L1 | src/App.test.tsx 组件测试 | pnpm test | ✅ |
| 价格/token 格式化正确 | L1 | src/data.test.ts 格式化 | pnpm test | ✅ |
| 类型错误能被门禁拦截 | L2 | 注入演练（见执行记录） | pnpm typecheck | ✅ |
| 无硬编码密钥 | L2 | scripts/check-secrets.mjs | make check | ✅ |
| 桌面/移动端渲染无溢出、详情面板可用 | L2 | impeccable shot + ego-browser 目检 | 截图于 .impeccable/shots/ | ✅ |
| workflow 手动触发并 commit | L2 | GitHub Actions | `gh workflow run update-data.yml` | ✅（run 48095714734，commit ec781d2） |
| /models/ 线上可访问 | L2 | Workers 部署 | curl/截图生产 URL | ✅（页面/资源/数据 200） |
| Workers Builds push 自动部署 | L2 | Workers Builds | push `7f25e75` → build `b640ba70` success → Version `0d9fdb0b` | ✅ |

## L3 触发说明

- 触发条件：并发、资金、权限、分布式状态机 —— 本项目均不涉及
- 建模范围：不适用
- 未建模部分及理由：纯静态只读展示，无共享可变状态

## 未覆盖项

| 项目 | 原因 | 复查周期 | 负责人 |
|---|---|---|---|
| 端到端浏览器自动化回归 | 组件测试+截图目检已覆盖核心路径；个人项目规模小 | 需要时补 Playwright | 用户 |
| Actions/部署远程验证 | harness 规则禁止自动远程部署；列入人工清单 | 建仓当日 | 用户 |

## 执行记录

| 日期 | 命令 | 结果 |
|---|---|---|
| 2026-12-07 | pnpm test | 26 passed（2 文件） |
| 2026-12-07 | make check | format/lint/typecheck/test/build/secrets 全绿 |
| 2026-12-07 | 注入 `const injected: number = "not a number"` → pnpm typecheck | 拦截（TS2322），还原后通过 |
| 2026-12-07 | impeccable shot 1440x900 / 390x844 + 详情面板截图 | 目检通过；修复移动端列溢出与 token 格式化精度 |
| 2026-12-08 | npx wrangler deploy | 成功；routes 已创建；Version d19f1125 |
| 2026-12-08 | curl 生产 URL | /models/ 200、JS/CSS/数据 200、/models 307、根路径 404 |
| 2026-12-08 | gh workflow run update-data | 成功；bot commit ec781d2 |
| 2026-12-09 | git push 7f25e75 | Workers Builds build b640ba70 成功，自动部署 Version 0d9fdb0b |
| 2026-12-09 | gh workflow run update-data（重跑） | 成功；同日数据无变化，workflow 幂等跳过 commit |
