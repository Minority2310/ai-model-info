import { useEffect, useMemo, useState } from "react";

import {
  LAB_ORDER,
  applyFilters,
  formatPrice,
  formatTokens,
  groupModels,
  latestUpdate,
  matchesSearch,
  parseCatalog,
  queryToView,
  sortModels,
  viewToQuery,
} from "./data";
import { ModelDetail } from "./ModelDetail";
import { FilterPanel } from "./FilterPanel";
import { ModalityGroup } from "./ModalityIcons";
import type { GroupBy, License, ModelRecord, ModelType, Region, SortKey, ViewState } from "./types";
import { DEFAULT_FILTERS } from "./types";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; models: ModelRecord[] };

const TYPE_OPTIONS: Array<{ value: ModelType; label: string }> = [
  { value: "language", label: "语言" },
  { value: "image", label: "图片" },
  { value: "video", label: "视频" },
  { value: "speech", label: "语音" },
];

const LICENSE_OPTIONS: Array<{ value: License; label: string }> = [
  { value: "open", label: "开源" },
  { value: "closed", label: "闭源" },
];

const REGION_OPTIONS: Array<{ value: Region; label: string }> = [
  { value: "cn", label: "中国" },
  { value: "foreign", label: "外国" },
];

const GROUP_OPTIONS: Array<{ value: GroupBy; label: string }> = [
  { value: "none", label: "不分组" },
  { value: "modality", label: "按类型" },
  { value: "lab", label: "按厂商" },
  { value: "license", label: "按开闭源" },
  { value: "region", label: "按中外" },
];

function toggleItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
}

function SortHeader({
  label,
  sortKeyName,
  view,
  onSort,
  className,
}: {
  label: string;
  sortKeyName: SortKey;
  view: ViewState;
  onSort: (key: SortKey) => void;
  className?: string;
}) {
  const active = view.sortKey === sortKeyName;
  return (
    <th
      scope="col"
      className={className}
      aria-sort={active ? (view.sortDir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button type="button" className="sort-button" onClick={() => onSort(sortKeyName)}>
        {label}
        <span className="sort-arrow" aria-hidden="true">
          {active ? (view.sortDir === "asc" ? "↑" : "↓") : ""}
        </span>
      </button>
    </th>
  );
}

export function App() {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [view, setView] = useState<ViewState>(() => queryToView(window.location.search));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}data/latest.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        if (!cancelled) setLoad({ status: "ready", models: parseCatalog(payload) });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoad({
            status: "error",
            message: error instanceof Error ? error.message : "未知错误",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const query = viewToQuery(view);
    const url = `${window.location.pathname}${query}`;
    window.history.replaceState(null, "", url);
  }, [view]);

  const models = load.status === "ready" ? load.models : [];
  const visible = useMemo(
    () =>
      sortModels(
        applyFilters(models, view.filters).filter((model) => matchesSearch(model, view.search)),
        view.sortKey,
        view.sortDir,
      ),
    [models, view],
  );
  const selected = visible.find((model) => model.id === selectedId) ?? null;
  const updatedAt = useMemo(() => latestUpdate(models), [models]);

  const labNames = useMemo(() => {
    const names = new Map<string, string>();
    for (const model of models) names.set(model.lab, model.lab_name);
    return names;
  }, [models]);

  function toggleLab(lab: string) {
    setView((prev) => ({
      ...prev,
      filters: { ...prev.filters, labs: toggleItem(prev.filters.labs, lab) },
    }));
  }

  function toggleListFilter(
    key: "modalities" | "license" | "region",
    value: ModelType | License | Region,
  ) {
    setView((prev) => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: toggleItem(prev.filters[key] as string[], value),
      },
    }));
  }

  function handleSort(key: SortKey) {
    setView((prev) =>
      prev.sortKey === key
        ? { ...prev, sortDir: prev.sortDir === "asc" ? "desc" : "asc" }
        : { ...prev, sortKey: key, sortDir: key === "price" ? "asc" : "desc" },
    );
  }

  function resetFilters() {
    setView((prev) => ({
      ...prev,
      search: "",
      filters: DEFAULT_FILTERS,
    }));
  }

  function toggleGroupCollapsed(key: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const hasFilters =
    view.filters.labs.length > 0 ||
    view.filters.modalities.length > 0 ||
    view.filters.license.length > 0 ||
    view.filters.region.length > 0 ||
    view.search.trim() !== "";

  const groups = useMemo(
    () => groupModels(visible, view.groupBy, labNames),
    [visible, view.groupBy, labNames],
  );

  return (
    <div className="page">
      <header className="masthead">
        <div className="masthead-title">
          <svg className="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M12 12 5.5 6.5M12 12l6.5-5.5M12 12l-6.5 5.5M12 12l6.5 5.5" />
              <circle cx="5.5" cy="6.5" r="1.8" />
              <circle cx="18.5" cy="6.5" r="1.8" />
              <circle cx="5.5" cy="17.5" r="1.8" />
              <circle cx="18.5" cy="17.5" r="1.8" />
            </g>
            <circle cx="12" cy="12" r="2.8" fill="currentColor" />
          </svg>
          <h1>AI 模型信息收集</h1>
        </div>
        <div className="masthead-meta">
          {load.status === "ready" ? (
            <>
              <p>
                近 180 天 · <strong>{models.length}</strong> 个模型
              </p>
              <p>数据更新于 {updatedAt ?? "—"}</p>
            </>
          ) : (
            <p>models.dev 数据</p>
          )}
        </div>
      </header>

      <div className="searchbar">
        <div className="search-field">
          <input
            type="search"
            className="search-input"
            role="searchbox"
            aria-label="搜索模型或厂商"
            placeholder="搜索模型或厂商"
            value={view.search}
            onChange={(event) => setView((prev) => ({ ...prev, search: event.target.value }))}
          />
          {view.search !== "" ? (
            <button
              type="button"
              className="search-clear"
              aria-label="清除搜索"
              onClick={() => setView((prev) => ({ ...prev, search: "" }))}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          ) : null}
        </div>
        <div className="toolbar" role="group" aria-label="筛选与分组">
          <FilterPanel
            sections={[
              {
                key: "labs",
                label: "厂商",
                activeCount: view.filters.labs.length,
                options: LAB_ORDER.map((lab) => ({
                  value: lab,
                  label: labNames.get(lab) ?? lab,
                  pressed: view.filters.labs.includes(lab),
                })),
                onToggle: toggleLab,
              },
              {
                key: "modalities",
                label: "模态",
                activeCount: view.filters.modalities.length,
                options: TYPE_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                  pressed: view.filters.modalities.includes(option.value),
                })),
                onToggle: (value) => toggleListFilter("modalities", value as ModelType),
              },
              {
                key: "license",
                label: "开闭源",
                activeCount: view.filters.license.length,
                options: LICENSE_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                  pressed: view.filters.license.includes(option.value),
                })),
                onToggle: (value) => toggleListFilter("license", value as License),
              },
              {
                key: "region",
                label: "中外",
                activeCount: view.filters.region.length,
                options: REGION_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                  pressed: view.filters.region.includes(option.value),
                })),
                onToggle: (value) => toggleListFilter("region", value as Region),
              },
            ]}
          />
          <label className="group-select">
            <select
              aria-label="分组"
              value={view.groupBy}
              onChange={(event) =>
                setView((prev) => ({ ...prev, groupBy: event.target.value as GroupBy }))
              }
            >
              {GROUP_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {hasFilters ? (
            <button type="button" className="chip chip-reset" onClick={resetFilters}>
              清除筛选
            </button>
          ) : null}
        </div>
      </div>

      <main className="content">
        {load.status === "loading" ? (
          <p className="state-note" role="status">
            正在加载数据…
          </p>
        ) : load.status === "error" ? (
          <div className="state-note" role="alert">
            <p>数据加载失败：{load.message}</p>
            <button type="button" className="chip" onClick={() => window.location.reload()}>
              重新加载
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="state-note">
            <p>没有符合条件的模型。</p>
            {hasFilters ? (
              <button type="button" className="chip" onClick={resetFilters}>
                清除筛选
              </button>
            ) : null}
          </div>
        ) : (
          <table className="models">
            <caption className="visually-hidden">
              近 180 天发布的模型列表，共 {visible.length} 条
            </caption>
            <thead>
              <tr>
                <th scope="col" className="col-name">
                  模型
                </th>
                <th scope="col" className="col-lab">
                  厂商
                </th>
                <SortHeader
                  label="发布日期"
                  sortKeyName="date"
                  view={view}
                  onSort={handleSort}
                  className="col-date"
                />
                <th scope="col" className="col-modality">
                  输入 / 输出模态
                </th>
                <SortHeader
                  label="上下文"
                  sortKeyName="context"
                  view={view}
                  onSort={handleSort}
                  className="col-context num"
                />
                <th scope="col" className="col-outlimit num">
                  输出上限
                </th>
                <SortHeader
                  label="输入 / 输出价格"
                  sortKeyName="price"
                  view={view}
                  onSort={handleSort}
                  className="col-price num"
                />
              </tr>
            </thead>
            {groups.map((group) => {
              const isCollapsed = collapsed.has(group.key);
              return (
                <tbody key={group.key}>
                  {view.groupBy !== "none" ? (
                    <tr className="group-row">
                      <th scope="colgroup" colSpan={7}>
                        <button
                          type="button"
                          className="group-toggle"
                          aria-expanded={!isCollapsed}
                          onClick={() => toggleGroupCollapsed(group.key)}
                        >
                          {group.label}
                          <span className="group-count">{group.models.length} 个模型</span>
                          <span
                            className={isCollapsed ? "group-caret is-collapsed" : "group-caret"}
                            aria-hidden="true"
                          />
                        </button>
                      </th>
                    </tr>
                  ) : null}
                  {isCollapsed
                    ? null
                    : group.models.map((model) => {
                        const price = model.pricing.official ?? model.pricing.openrouter;
                        const isOpen = model.id === selectedId;
                        return (
                          <tr
                            key={model.id}
                            className={isOpen ? "row-selected" : undefined}
                            onClick={() => setSelectedId(isOpen ? null : model.id)}
                          >
                            <td className="col-name">
                              <span className="name-line">
                                <button
                                  type="button"
                                  className="name-button"
                                  aria-expanded={isOpen}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedId(isOpen ? null : model.id);
                                  }}
                                >
                                  {model.name}
                                </button>
                                <span
                                  className={
                                    model.weights.open
                                      ? "license-mark license-mark-open"
                                      : "license-mark license-mark-closed"
                                  }
                                  role="img"
                                  aria-label={model.weights.open ? "开源" : "闭源"}
                                  title={model.weights.open ? "开源" : "闭源"}
                                />
                              </span>
                              <span className="row-sub">{model.id}</span>
                            </td>
                            <td className="col-lab">{model.lab_name}</td>
                            <td className="col-date">{model.release_date ?? "—"}</td>
                            <td className="col-modality">
                              <ModalityGroup
                                input={model.modalities.input}
                                output={model.modalities.output}
                              />
                            </td>
                            <td className="col-context num">{formatTokens(model.limit.context)}</td>
                            <td className="col-outlimit num">{formatTokens(model.limit.output)}</td>
                            <td className="col-price num">
                              {price
                                ? `${formatPrice(price.input)} / ${formatPrice(price.output)}`
                                : "—"}
                            </td>
                          </tr>
                        );
                      })}
                </tbody>
              );
            })}
          </table>
        )}

        {load.status === "ready" && visible.length > 0 ? (
          <p className="result-count">
            {visible.length} / {models.length} 个模型
          </p>
        ) : null}
      </main>

      {selected ? <ModelDetail model={selected} onClose={() => setSelectedId(null)} /> : null}

      <footer className="colophon">
        <p className="legend">
          <span className="legend-item">
            <span className="license-mark license-mark-open" aria-hidden="true" />
            开源
          </span>
          <span className="legend-item">
            <span className="license-mark license-mark-closed" aria-hidden="true" />
            闭源
          </span>
        </p>
        <p>
          数据来源{" "}
          <a href="https://models.dev" target="_blank" rel="noreferrer">
            models.dev
          </a>
          ，每日 08:00（北京时间）自动更新。价格单位：美元 / 百万 tokens。
        </p>
      </footer>
    </div>
  );
}
