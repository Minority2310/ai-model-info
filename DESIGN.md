# Design

<!-- impeccable:design-schema 1 -->

## World

经典瑞士国际主义平面风格（用户钉死方向）。页面是一张印刷的模型索引表：纸白底、近黑墨、唯一瑞士红。方角、细线、严格网格、左对齐、大量留白；无阴影、无渐变、无圆角卡片。Operate 模式：精确与克制即品牌。

## Tokens

| Token | 值 | 用途 |
|---|---|---|
| --paper | #fafaf8 | 页面底色（纸白） |
| --ink | #111111 | 正文与粗规则线 |
| --ink-soft | #555550 | 次要文字（对比度 ≥4.5:1） |
| --hairline | #d8d8d2 | 行分隔细线、控件描边 |
| --red | #e30613 | 强调色：标题标记、选中态、链接下划线、排序箭头 |
| --red-tint | #fdf0f0 | 选中行底色 |
| --blue | #1f4fd1 | 开源标识方块 |
| --mark-muted | #a3a39b | 闭源标识方块 |
| --gutter | clamp(20px, 4vw, 56px) | 页面左右留白 |

## Typography

- 拉丁：Inter 可变字体（自托管 woff2，src/assets/fonts/，100–900 全重量）；中文回退 PingFang SC / Hiragino Sans GB / Noto Sans SC / Microsoft YaHei。
- 层级：h1 clamp(32–52px)/700/-0.02em；详情 h2 26px/700；正文 15px/1.55；表头 12px/500/+0.04em；辅助 12–13px。
- 全部数字 tabular-nums（表格、价格、日期、计数）。

## Components

- 品牌标志（.brand-mark）：手绘 SVG 网络节点——中心实心节点 + 四角空心节点 + 连线，1.5 stroke、单色瑞士红；桌面 30px、移动端 22px，标题左侧、垂直居中。
- 筛选 chip：方角、1px hairline 描边；按下态=墨底纸字（aria-pressed）；清除筛选=红描边红字。
- 搜索框：方角 hairline 描边，右侧手绘清除叉（有词时显示，hover 变红）；原生 search 取消按钮已隐藏。
- 工具栏（搜索行右侧）：单个「筛选」下拉（内含厂商/模态/开闭源/中外四个手风琴二级组）+ 分组 select + 清除筛选。触发器为 chip 变体，带 CSS 三角 caret（展开翻转）；激活计数红底方块。面板：纸底、1px 墨边、柔和投影（0 8px 24px 12% 墨），组间 hairline 分隔，选项选中态=右侧 7px 红方点；点击外部/Esc 关闭。移动端面板左对齐防溢出。
- 模态图标：5 枚自绘 SVG（文本 T 字/图片相框山形/视频摄像机/语音声波/文档折角页），16px、1.5px stroke、currentColor；单元格=输入图标组 + hairline 色斜杠 + 输出图标组；移动端 14px。
- 分组下拉：原生 select 方角化，手绘 SVG chevron 背景；无可见标签，默认显示「不分组」。
- 分组标题行（章节带）：整宽浅墨底 #f1f1ec、吸顶（sticky top:0）、14px 上下内边距、左内边距 0；caret 位于组带右端（margin-left:auto），标题从表格左边缘开始，与表头、模型名同轴；16px/700 瑞士红标题 + 红色 caret + 「N 个模型」灰色计数；组间 2px 墨线，首组不画；整带 hover 变 #e9e9e2；语义为 `th scope="colgroup"`。
- 表格：列序 模型/厂商/发布日期/输入·输出模态/上下文/输出上限/输入·输出价格；价格单行「入 / 出」；2px 墨线表头底线 + 1px hairline 行线；行 hover #f1f1ec；选中行 red-tint；排序表头为按钮，激活列显示红色 ↑/↓。
- 开闭源标识：模型名右侧 7px 方块，开源蓝 #1f4fd1、闭源灰 #a3a39b；`role="img"` + title/aria-label「开源/闭源」；页脚有图例。
- 详情侧面板：右侧固定 440px，2px 墨线左边框，键值对以 hairline 分隔；唯一动效=180ms cubic-bezier(0.16,1,0.3,1) 滑入（prefers-reduced-motion 时禁用）。
- 图标：5 枚模态 SVG（文本/图片/视频/语音/文档）+ 关闭叉，统一手绘 1.5px stroke，无图标库、无 emoji。

## Browser surfaces

::selection 红底纸字；:focus-visible 2px 红色 outline；滚动条 ink/paper；链接下划线红色、offset 3px。

## Responsive

- ≤900px：隐藏输出上限列。
- ≤640px：再隐藏厂商、发布日期、上下文列；名称截断 ellipsis（红点内联）；标题区纵排；详情面板全屏宽。核心列（模型/模态图标/价格）始终保留，其余字段详情面板可查。

## States

加载（role=status）、失败（role=alert + 重新加载）、空态（清除筛选）、行 hover/选中、chip 按下、排序激活、键盘焦点——全部已实现并经组件测试与截图目检。

## Provenance

- 字体：Inter（Google Fonts，OFL），经 impeccable font-fetch 获取，自托管。
- 截图：.impeccable/shots/1440x900.png、390x844.png（impeccable shot）；detail-desktop.png（ego-browser 实拍）。均为本项目渲染产物，无外部图片资产。
- 检测器：overused-font（Inter）警告已知悉——用户钉死瑞士风（Helvetica/Inter 系），brief wins，见 docs/harness/decisions.md。
