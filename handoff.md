# Handoff

## 任务 10（2026-12-08）：Cloudflare Workers 上线与 GitHub 自动发布

### 已完成
- GitHub 公开仓库：https://github.com/Minority2310/ai-model-info（homepage 指向生产 URL）。
- 初始提交 `eda478f`；CI 通过；Actions 默认权限已设为 read/write。
- `wrangler.jsonc` 增加 `assets.base_path="/models"` 与两条路由；`wrangler@4.171.1` 固定；`packageManager pnpm@12.26.0`；`.nvmrc=24`。
- 首次部署成功：Worker `ai-model-info`，Version `d19f1125-6673-45c0-8ed3-b3ddafecd462`；数据更新后重新部署 Version `103a1699-0425-48f8-af5c-84be0c561802`。
- 线上验收：`/models/` 200、JS/CSS/data 200、`/models` 307、根路径仍 404。
- 数据 workflow 手动触发成功：run 48095714734，bot commit `ec781d2`。

### Workers Builds
- 用户已于 2026-12-09 完成 Dashboard 连接（生产分支 `main`，Build `pnpm run build`，Deploy `npx wrangler deploy`，auto build 开启）。
- 自动部署已验证：push `7f25e75` → build `b640ba70`（success，16:17–16:18Z）→ 部署 Version `0d9fdb0b`。
- 数据 workflow 已验证提交权限（bot commit `ec781d2`）；同日重跑返回 “No data changes”，后续数据变更会走同一 push 自动部署路径。

### 注意
- 首次路由生效有短暂传播延迟（首轮 curl 404，约 1 分钟后 200）。
- 失败回滚：Dashboard Deployments 选上一版本；或移除两条 `/models` 路由恢复现有站点。

---

## 任务 9（2026-12-08）：网络标志与红色分组标题

### 交付内容
- 标题左侧红方块替换为手绘 SVG 网络标志：中心实心节点 + 四角空心节点 + 四条连线，1.5 stroke、单色瑞士红；桌面 30px、移动端 22px；装饰性 aria-hidden。
- 分组标题文字改为瑞士红 #e30613，caret 随标题变红；计数保持灰色次要层级。
- masthead-title 改为垂直居中，保证标志与 52px 标题平衡。

### 验证
- 45 个测试全绿（新增 .brand-mark 存在、旧 .mark 移除断言）；make check 全绿。
- 截图目检：桌面默认态、按厂商分组态、移动端 390px 通过（.impeccable/shots/brand-default.png、1440x900.png、390x844.png）。
- 红色标题在浅底 #f1f1ec 上对比度约 4.9:1。

---

## 任务 8（2026-12-08）：开闭源标识改为名称右侧色块

### 交付内容
- 移除模型名左侧红色开放权重点；所有模型名右侧统一显示 7px 方块：开源蓝 #1f4fd1、闭源灰 #a3a39b。
- 色块带 `role="img"`、title 与 aria-label「开源/闭源」；页脚新增「■ 开源　■ 闭源」图例。
- 左侧对齐：表头「模型」、组标题、模型名起点均为表格左边界 x=44；分组 caret 移至组带右端（margin-left:auto），保持标题与模型名同轴。
- 移动端名称省略号截断时，右侧色块仍保留可见。

### 验证
- 44 个测试全绿（新增色块 role/aria-label 与页脚图例断言）；make check 全绿。
- 坐标实测：header x=44、groupToggle x=44、rowName x=44；开源色 rgb(31,79,209)、闭源 rgb(163,163,155)，图例两色一致。
- 截图目检：分组态桌面、页脚图例、移动端 390px 通过（.impeccable/shots/license-marks.png、license-legend.png）。

---

## 任务 7（2026-12-08）：分组标题对齐修正

### 问题
组带额外 12px 左内边距 + caret + 红色方块，使组标题文字比行内模型名右移约 37px；组带红方块与行首开放权重红点不在同一竖轴，形成两条红列，错位感明显。

### 交付内容
- 删除组标题装饰红方块；红色仅保留数据语义（开放权重）。
- 组带左内边距改为 0；caret 落在表格左边缘，与行首红点同轴；标题文字起点与模型名误差 3px（实测 62 vs 59）。
- 保留浅底、16px/700、吸顶、组间 2px 墨线、整带折叠与 hover；移动端左内边距同步为 0。

### 验证
- 43 个测试全绿；make check 全绿。
- 浏览器实测：band/caret/toggle 均 x=44，组标题 x≈62，行内模型名 x≈59；截图目检桌面、吸顶、移动端通过（.impeccable/shots/group-align.png、group-align-sticky.png）。

---

## 任务 6（2026-12-08）：分组标题升级为章节带

### 交付内容
- 组标题从普通行升级为整宽章节带：浅墨底 #f1f1ec、16px/700 标题、10px 红方标记、「N 个模型」次要计数；组间 2px 墨线、首组不画；整带 hover 变色。
- 吸顶：sticky top:0，长组滚动时标题常驻；整条带可点击折叠。
- 语义：`<td colSpan={7}>` 改为 `<th scope="colgroup" colSpan={7}>`，屏幕阅读器可识别列组。
- 移动端内边距收窄至 12px 8px 10px，其余不变。

### 验证
- 43 个测试全绿（新增 scope/colspan 与「N 个模型」断言）；make check 全绿。
- 截图目检：分组默认态、滚动吸顶态、移动端 390px 通过（.impeccable/shots/group-band.png、group-band-sticky.png）。

---

## 任务 5（2026-12-08）：新分类、单筛选下拉与新表头

### 交付内容
- 标题改「AI 模型信息收集」（h1 + title）。
- 模型四分类：语言/图片/视频/语音；判定=type 直映射（image/video/transcription）+ chat 输出兼容（video>image>audio 优先级），见 src/data.ts modelType；筛选与「按类型」分组均用此分类，无「其他」桶。
- 筛选收纳为单个「筛选」下拉（src/FilterPanel.tsx），内含厂商/模态/开闭源/中外手风琴二级组（同时展开一个）；能力与价格筛选移除（详情面板仍展示）。
- 表头新序：模型、厂商、发布日期、输入/输出模态、上下文、输出上限、输入/输出价格；价格单行「入 / 出」不带来源。
- 模态图标列：5 枚自绘 SVG（文本/图片/视频/语音/文档 pdf），输入组 / 输出组，中文 aria-label（src/ModalityIcons.tsx）。
- URL：mod 值改 language,image,video,speech；reasoning/tool/price/open 旧参数直接忽略（无兼容映射）。
- 响应式：≤900px 隐藏输出上限；≤640px 再隐藏厂商/日期/上下文，名称 ellipsis 截断。

### 验证
- 43 个测试全绿（modelType 判定、四分类筛选/分组、二级面板开合、新表头与价格单元格、图标 aria-label、旧参数忽略）；make check 全绿。
- 截图目检：桌面默认态、筛选面板展开态、移动端 390px 通过（.impeccable/shots/filter-panel-v5.png 等）。
- 文档同步：docs/03-api.md、DESIGN.md。

---

## 任务 4（2026-12-07）：标题与工具栏收纳改版

### 交付内容
- 标题改为「AI 模型信息」（h1 与 index.html title）。
- 搜索框居左；右侧工具栏收纳式下拉：厂商/模态/开闭源/中外/能力与价格 五个 FilterMenu（src/FilterMenu.tsx），不再摊开 chips；分组 select 与「清除筛选」同在右侧。
- 下拉交互：触发器带 caret 与红底激活计数；点击外部/Esc 关闭；选项多选取舍不变（同维 OR、跨维 AND）；URL 参数与筛选语义完全不变。
- 移动端：搜索独占一行，工具栏换行左对齐，面板左对齐防溢出。

### 验证
- 41 个测试全绿（新增下拉开合/外部点击关闭用例，旧用例适配展开步骤）；make check 全绿。
- 截图目检：默认态、厂商菜单展开态、移动端 390px 通过（.impeccable/shots/menu-open.png 等）。

---

## 任务 3（2026-12-07）：全局搜索 + 四维筛选与分组

### 交付内容
- 全局搜索：masthead 下方搜索框，忽略大小写子串匹配 name/id/lab_name，有词时显示清除叉；搜索词入 URL（q）。
- 新筛选维度：输出模态（文本/图片/视频，仅按输出判定）、开源/闭源（替代原「开放权重」开关）、中国/外国（CN_LABS 7 家硬编码）；厂商多选沿用。语义：同维 OR、跨维 AND。推理/工具调用/价格来源保留。
- 单维度分组：右上「分组」下拉（不分组/按模态/按厂商/按开闭源/按中外）；分组表格多 tbody，组标题+计数可折叠；模态分组含「其他」桶（audio-only），计数守恒。
- URL 新参数：q/mod/license/region/group；旧 open=1 读取映射 license=open（写出仅新参数）。
- 「清除筛选」同时清空搜索词与全部筛选维度。

### 验证
- 40 个测试全绿（新增搜索/模态/开闭源/中外/分组/URL 用例）；make check 全绿。
- 截图目检：默认态、搜索 qwen、按中外分组、移动端 390px 均通过（.impeccable/shots/）。
- 契约文档已更新：docs/03-api.md「URL 视图参数」。

### 注意
- 后续新增 lab 需同步维护 src/data.ts 的 CN_LABS 与 LAB_ORDER。
- 分组折叠状态不持久化（会话内存）。

---

## 任务 2（2026-12-07）：模型索引站（React + Actions + Workers）

### 交付内容
- 前端：React 19.3 + TS 5.9 strict + Vite+（vite-plus 1.9.0），`base=/models/`；列表/筛选（lab 多选、推理/工具/开放权重、价格来源）/排序（日期/上下文/输入价）/详情侧面板/URL query 同步；加载/失败/空态齐备。
- 视觉：经典瑞士风（纸白 #fafaf8 / 墨 #111 / 瑞士红 #E30613），自托管 Inter，中文 UI；见 `DESIGN.md`、`PRODUCT.md`。
- 数据管道：`.github/workflows/update-data.yml` 每日 UTC 00:00（北京 08:00）跑 `fetch_models_info.py`，更新 `public/data/latest.json` + 按日历史文件，有变更才 bot commit；push 触发 Workers Builds 自动部署。
- 部署配置：`wrangler.jsonc`（Workers Static Assets，dist/）；目标 `https://agent.minority2310.com/models/`。
- 工程：`make check` 全绿（fmt/lint/typecheck/26 tests/build/密钥扫描）；错误注入演练被拦截；G0–G5 文档齐备（docs/）。
- 已 `git init`（main 分支），未 commit、未建仓、未远程部署（按 harness 规则留人工）。

### 用户待办（详见 docs/05-deployment.md）
1. GitHub 建仓 `ai-model-info` 并 push。
2. Actions 手动触发 update-data 验证一次。
3. Cloudflare Workers Builds 连接仓库（Build: `pnpm build`），经 workers.dev 预览验证。
4. 在 Dashboard 确认 agent.minority2310.com 现有绑定后，按路径 A/B 给新 Worker 加路由 `agent.minority2310.com/models/*`。
5. 终验目标 URL 与现有站点首页。

### 已知事项
- impeccable 检测器提示 Inter 为 overused-font：用户钉死瑞士风，brief wins，已记录 docs/harness/decisions.md。
- 移动端（≤640px）隐藏厂商/日期/输出价列，详情面板可查全部字段。
- 历史数据文件暂不清理（年约 36MB）。
- 本地预览：`pnpm build && pnpm preview` → http://localhost:4173/models/。

---

## 任务 1（2026-12-07）：新增 stepfun lab 并统一官方价格优先级

## 任务背景
用户要求在 `fetch_models_info.py` 中新增 labs（stepfun、minimax）。经核实 `minimax` 已存在，实际新增 `stepfun`。同时用户确认统一价格规则：中国厂商官方渠道国内优先、缺失退国际；外国厂商官方渠道优先；官方均缺价时兜底 OpenRouter。

## 修改内容
仅改动 `fetch_models_info.py` 三处常量，函数逻辑、排序、过滤、输出格式均未变：

- `TARGET_LABS`：在 `"minimax"` 前插入 `"stepfun"`。
- `LAB_NAMES`：新增 `"stepfun": "StepFun"`。
- `OFFICIAL_PROVIDERS`（列表顺序即取价优先级）：
  - 新增 `"stepfun": ["stepfun", "stepfun-ai"]`（国内 api.stepfun.com 优先，国际 api.stepfun.ai 兜底）。
  - `"moonshotai"` 调整为 `["moonshotai-cn", "moonshotai"]`。
  - `"alibaba"` 调整为 `["alibaba-cn", "alibaba"]`。
  - `"minimax"` 调整为 `["minimax-cn", "minimax"]`。
  - 其余不变：`deepseek`、`zhipuai`、`tencent-tokenhub`、`openai`、`anthropic`、`google`（google→google-vertex）、`xai`。

## 关键决策（用户已确认）
- 「官方缺价再用其他」仅指 OpenRouter，不引入其他第三方渠道价格。
- 订阅/套餐类渠道（coding-plan、token-plan、step-plan）一律不纳入。
- stepfun 最终采用「国内优先、国际兜底」方案（覆盖了最初「仅国内」的选择）。

## 验证结果（2026-12-07 运行）
`python3 fetch_models_info.py --output-dir /tmp`：

- 685 个模型 → labs 过滤 360 → 180 天内 91 个，输出 `/tmp/models_models-dev_20261207.json`。
- Breakdown 出现 `stepfun: 2`（step-5、step-5-preview，official 均来自 `stepfun`）。
- 中国厂商命中价格全部来自国内渠道：alibaba-cn=6、moonshotai-cn=5、minimax-cn=2、stepfun=2、tencent-tokenhub=7、deepseek=2、zhipuai=6。
- 价格覆盖：official=67、openrouter=61、either=75/91。

## 注意事项
- 输出文件名规则 `models_models-dev_{YYYYMMDD}.json` 与 180 天默认窗口未改动。
- 若某模型无国内报价会自动退国际官方渠道，再退 OpenRouter，属现有逻辑自然行为。
