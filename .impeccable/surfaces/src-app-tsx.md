---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface: AI 模型信息页（/models/）

Scope: 单页数据工具首页；visitor mode: Operate。
Audience: 项目所有者与小范围技术受众；job: 扫读近 180 天新模型、搜索、按厂商/模态/开闭源/中外筛选与分组、查看单模型完整字段；proof: public/data/latest.json 真实数据；constraints: 中文 UI、子路径 /models/、纯静态、无后端。

## Direction contract

THESIS: 页面即一张瑞士印刷的模型索引表——拒绝仪表盘卡片群，用严格网格与排版层级让 91 行数据本身成为版面。
OWN-WORLD: 纸白 #FAFAF8 底、近黑 #111 墨色、唯一瑞士红 #E30613；Inter 自托管 + 中文系统黑体回退；1px 细黑分隔线、方角、无渐变；tabular-nums 数字。
STORY: 访客第一眼看到"最新模型已按日期排好"，相信数据新鲜（更新时间戳）与价格可信（官方渠道标注），随即搜索/筛选并点开详情。
FIRST VIEWPORT: 顶部左对齐大号标题"AI 模型信息"与红色方块标记，右侧数据更新时间与总数；下方一行：左侧全局搜索框，右侧收纳式筛选下拉（厂商/模态/开闭源/中外/能力与价格）+分组 select；首屏主体即表格前 10+ 行，红点标记开放权重。主操作=搜索与筛选下拉，位于标题下方一条线内。
FORM: 用户整体钉死方向（经典瑞士风），跳过 roll；seed: none (pinned)，pin 原话："我初步设想是使用国际主义平面设计风格"，后确认"经典瑞士风"；任务4用户指令：标题改"AI 模型信息"、搜索居左、筛选分组收纳右侧下拉。
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

Unresolved: 无。
