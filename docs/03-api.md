# API 契约

> 项目：ai-model-info
> 阶段：G2
> 状态：已冻结（2026-12-07）

## 契约位置

- 文件：`src/types.ts`（TypeScript 类型）；样本 `public/data/latest.json`
- 校验命令：`pnpm test`（含「真实数据契约」用例：latest.json 全量可解析）

## 鉴权

- 方式：无（公开静态 JSON）
- 权限边界：只读；写入仅经 GitHub Actions bot commit

## 端点

| 方法 | 路径 | 用途 | 成功响应 | 失败响应 |
|---|---|---|---|---|
| GET | `/models/data/latest.json` | 全量模型数组 | 200 + `ModelRecord[]` | 404（未生成）/5xx → 前端错误态 |
| GET | `/models/data/models_models-dev_YYYYMMDD.json` | 历史快照 | 200 + 同构数组 | 404 |

## 错误码

| 错误码 | 含义 | 触发条件 |
|---|---|---|
| （无自定义错误码） | 静态文件服务 | 失败仅体现为 HTTP 状态；前端按 02-architecture 错误模型处理 |

## 记录结构（ModelRecord）

与 `fetch_models_info.py` 输出一一对应：`id/name/lab/lab_name/family/type/description/providers_count/limit{context,output}/modalities{input,output}/capabilities{reasoning,tool_call,temperature}/weights{open,url}/pricing{official,openrouter}/knowledge/release_date/last_updated`。
pricing 条目可含 `provider/input/output/cache_read/cache_write/reasoning/input_audio/tiers`，均可能缺失；null 语义=无数据，前端显示 "—"。

## URL 视图参数（前端契约）

| 参数 | 含义 | 取值 |
|---|---|---|
| q | 搜索词（name/id/lab_name 忽略大小写子串） | 任意字符串 |
| labs | 厂商多选 | LAB_ORDER 内 id，逗号分隔 |
| mod | 模型类型多选 | language,image,video,speech |
| license | 开闭源多选 | open,closed（open=weights.open） |
| region | 中外多选 | cn,foreign（CN_LABS 硬编码 7 家） |
| sort / dir | 排序 | date,context,price / asc,desc |
| group | 分组维度（单选） | none,modality（按类型）,lab,license,region |

非法值忽略回默认；旧参数 reasoning/tool/price/open 直接忽略（能力与价格筛选已移除）。
模型类型判定：type=image/video/transcription 直映射图片/视频/语音；chat 输出含 video>image>audio 依优先级归对应类，其余归语言（modelType 纯函数）。

## 版本策略

- 策略：无版本号；schema 由脚本与 types.ts 同步演进，契约测试兜底
- 弃用窗口：不适用（单消费者）
- 破坏性变更流程：改脚本输出 → 同步 types.ts 与 parseCatalog → 契约测试过 → 同一 commit 提交

## 冻结清单

- [x] 每个核心用例都有对应数据来源（U1–U5 全部消费 latest.json）
- [x] 每个端点有成功与失败示例（200 数组 / 404 错误态）
- [x] 鉴权与权限边界明确（公开只读）
- [x] 错误码可枚举（无自定义码，HTTP 语义）
- [x] 契约校验通过（pnpm test 真实数据契约用例）

## 冻结记录

| 日期 | 确认人 | 契约版本 |
|---|---|---|
| 2026-12-07 | 用户（计划批准） | v1：与脚本当前输出一致 |
