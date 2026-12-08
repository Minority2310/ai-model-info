import { useEffect, useRef } from "react";

import { formatPrice, formatTokens } from "./data";
import type { CostInfo, ModelRecord } from "./types";

const COST_FIELDS: Array<[key: keyof CostInfo, label: string]> = [
  ["input", "输入"],
  ["output", "输出"],
  ["cache_read", "缓存读取"],
  ["cache_write", "缓存写入"],
  ["reasoning", "推理"],
  ["input_audio", "音频输入"],
];

function CostTable({ title, cost }: { title: string; cost: CostInfo | null }) {
  return (
    <section className="detail-cost">
      <h3>
        {title}
        {cost?.provider ? <span className="cost-provider">{cost.provider}</span> : null}
      </h3>
      {cost === null ? (
        <p className="detail-empty">无报价</p>
      ) : (
        <dl>
          {COST_FIELDS.filter(([field]) => typeof cost[field] === "number").map(
            ([field, label]) => (
              <div key={field}>
                <dt>{label}</dt>
                <dd>${formatPrice(cost[field] as number)}</dd>
              </div>
            ),
          )}
        </dl>
      )}
    </section>
  );
}

export function ModelDetail({ model, onClose }: { model: ModelRecord; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <aside className="detail" aria-label={`${model.name} 详情`}>
      <div className="detail-head">
        <div>
          <p className="detail-lab">{model.lab_name}</p>
          <h2>{model.name}</h2>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="detail-close"
          onClick={onClose}
          aria-label="关闭详情"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>

      <p className="detail-id">{model.id}</p>
      {model.description ? <p className="detail-desc">{model.description}</p> : null}

      <dl className="detail-facts">
        <div>
          <dt>发布日期</dt>
          <dd>{model.release_date ?? "—"}</dd>
        </div>
        <div>
          <dt>最近更新</dt>
          <dd>{model.last_updated ?? "—"}</dd>
        </div>
        <div>
          <dt>系列</dt>
          <dd>{model.family ?? "—"}</dd>
        </div>
        <div>
          <dt>类型</dt>
          <dd>{model.type}</dd>
        </div>
        <div>
          <dt>上下文</dt>
          <dd>{formatTokens(model.limit.context)}</dd>
        </div>
        <div>
          <dt>输出上限</dt>
          <dd>{formatTokens(model.limit.output)}</dd>
        </div>
        <div>
          <dt>输入模态</dt>
          <dd>{model.modalities.input.join(" / ") || "—"}</dd>
        </div>
        <div>
          <dt>输出模态</dt>
          <dd>{model.modalities.output.join(" / ") || "—"}</dd>
        </div>
        <div>
          <dt>知识截止</dt>
          <dd>{model.knowledge ?? "—"}</dd>
        </div>
        <div>
          <dt>供应商数</dt>
          <dd>{model.providers_count}</dd>
        </div>
        <div>
          <dt>能力</dt>
          <dd>
            {[
              model.capabilities.reasoning ? "reasoning" : null,
              model.capabilities.tool_call ? "tool_call" : null,
              model.capabilities.temperature ? "temperature" : null,
            ]
              .filter(Boolean)
              .join(" / ") || "—"}
          </dd>
        </div>
        <div>
          <dt>开放权重</dt>
          <dd>
            {model.weights.open ? (
              model.weights.url ? (
                <a href={model.weights.url} target="_blank" rel="noreferrer">
                  下载权重
                </a>
              ) : (
                "是"
              )
            ) : (
              "否"
            )}
          </dd>
        </div>
      </dl>

      <div className="detail-pricing">
        <p className="detail-unit">价格单位：美元 / 百万 tokens</p>
        <CostTable title="官方渠道" cost={model.pricing.official} />
        <CostTable title="OpenRouter" cost={model.pricing.openrouter} />
      </div>
    </aside>
  );
}
