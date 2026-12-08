# 阶段证据

> 每个阶段的命令与关键输出记录在此。口头的"已完成"不算证据。

| 阶段 | 命令 | 关键输出 | 时间 | 执行人 |
|---|---|---|---|---|
| G0 | 结构化提问 3 轮 | 功能/管道/语言/栈/域名/时间全部确认，见 00-intake 确认记录 | 2026-12-07 | 用户+agent |
| G1 | 栈候选提问 | React+TS+Vite 确认；scaffold.py --stack react 生成 34 文件 | 2026-12-07 | 用户+agent |
| G2 | pnpm test（契约用例） | latest.json 91 条全量解析通过；03-api 冻结 | 2026-12-07 | agent |
| G3 | make check | 全部通过；错误注入（TS2322）被 typecheck 拦截后还原 | 2026-12-07 | agent |
| G4 | pnpm test + impeccable shot + ego-browser | 26 tests passed；1440/390 截图+详情面板目检通过 | 2026-12-07 | agent |
| G5 | pnpm build + vp preview + npx wrangler deploy | 本地 `/models/`、资源、数据 200；生产 https://agent.minority2310.com/models/ 200；两条路由已创建；数据 workflow 手动触发成功 | 2026-12-08 | agent |
