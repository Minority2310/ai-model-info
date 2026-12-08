# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 19 + TypeScript 5.9 + Vite+（vite-plus）工具链，pnpm。用户确认。部署目标 Cloudflare Workers Static Assets，子路径 `/models/`（Vite base=/models/）。

## Users

项目所有者本人及小范围技术受众；在桌面或手机浏览器中快速浏览、筛选近期发布的大模型，比较价格与能力，辅助选型。

## Product Purpose

展示 models.dev 目录中近 180 天发布的目标厂商（11 家 lab）模型信息，附官方与 OpenRouter 价格。成功标准：打开页面即可看到最新数据，能按 lab/能力/价格来源筛选、按日期/上下文/价格排序，并查看单模型完整字段。

## Positioning

数据来自每日自动运行的本地 Python 脚本（`fetch_models_info.py`），价格优先取中国厂商国内官方渠道，缺失退国际官方渠道，再退 OpenRouter；这一渠道优先级是 models.dev 原站不具备的定制视角。

## Operating Context

GitHub Actions 每日北京时间 08:00 运行脚本，commit `public/data/latest.json` 与当日历史文件；push 触发 Workers Builds 自动部署。前端纯静态，仅 fetch 一个 JSON 文件，无后端 API。

## Capabilities and Constraints

- 列表展示：模型名、lab、发布日期、上下文/输出上限、模态、能力标记、官方/OpenRouter 价格（$/M tokens）、开放权重。
- 筛选：lab 多选、能力开关（reasoning/tool_call/开放权重）、价格来源（官方/OpenRouter）。
- 排序：发布日期（默认倒序）、上下文长度、输入价格。
- 详情面板：全部字段，含 description、family、knowledge、weights url、完整 pricing（cache/reasoning/audio/tiers）、providers_count。
- URL query 同步筛选状态，可分享。
- 中文界面；模型名与字段值保留英文原文。
- 非目标：i18n、模型对比、后端 API、用户系统。

## Brand Commitments

用户明确指定：国际主义平面设计风格（经典瑞士风）。黑白主色 + 单一瑞士红强调、无衬线、严格网格、左对齐、大量留白。此为绑定约束。

## Evidence on Hand

- 真实数据：`public/data/latest.json`（91 个模型，2026-12-07 生成）。
- 数据脚本：`fetch_models_info.py`（不可改动的既有逻辑）。
- 品牌标志：手绘 SVG 网络节点标志（`src/App.tsx` 的 `.brand-mark`），红色单色；不得虚构推荐语或客户案例。

## Product Principles

- 数据真实优先：一切展示字段来自 latest.json，不编造。
- 一屏可用：默认视图直接呈现可扫读的模型列表，无营销性开场。
- 精确克制：数据工具的可信感来自对齐、层级与一致，而非装饰。
- 链接可分享：任何筛选视图都可通过 URL 复现。

## Accessibility & Inclusion

键盘可达（筛选控件、行详情触发）、文本对比度达 WCAG AA、响应式桌面表格→移动端紧凑列表。
