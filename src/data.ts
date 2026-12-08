import type {
  Filters,
  GroupBy,
  License,
  ModelRecord,
  ModelType,
  Region,
  SortDir,
  SortKey,
  ViewState,
} from "./types";
import { DEFAULT_FILTERS, DEFAULT_VIEW } from "./types";

export const LAB_ORDER = [
  "deepseek",
  "zhipuai",
  "moonshotai",
  "alibaba",
  "tencent",
  "stepfun",
  "minimax",
  "openai",
  "anthropic",
  "google",
  "xai",
] as const;

export const CN_LABS: readonly string[] = [
  "deepseek",
  "zhipuai",
  "moonshotai",
  "alibaba",
  "tencent",
  "stepfun",
  "minimax",
];

export const MODEL_TYPES: ModelType[] = ["language", "image", "video", "speech"];

export function modelType(model: ModelRecord): ModelType {
  if (model.type === "image") return "image";
  if (model.type === "video") return "video";
  if (model.type === "transcription") return "speech";
  if (model.modalities.output.includes("video")) return "video";
  if (model.modalities.output.includes("image")) return "image";
  if (model.modalities.output.includes("audio")) return "speech";
  return "language";
}

export function modelRegion(model: ModelRecord): Region {
  return CN_LABS.includes(model.lab) ? "cn" : "foreign";
}

export function modelLicense(model: ModelRecord): License {
  return model.weights.open ? "open" : "closed";
}

export function matchesSearch(model: ModelRecord, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === "") return true;
  return (
    model.name.toLowerCase().includes(needle) ||
    model.id.toLowerCase().includes(needle) ||
    model.lab_name.toLowerCase().includes(needle)
  );
}

export function isModelRecord(value: unknown): value is ModelRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record["id"] === "string" &&
    typeof record["name"] === "string" &&
    typeof record["lab"] === "string" &&
    typeof record["limit"] === "object" &&
    typeof record["pricing"] === "object"
  );
}

export function parseCatalog(payload: unknown): ModelRecord[] {
  if (!Array.isArray(payload)) {
    throw new Error("数据格式错误：期望模型数组");
  }
  return payload.filter(isModelRecord);
}

export function latestUpdate(models: ModelRecord[]): string | null {
  let latest: string | null = null;
  for (const model of models) {
    const stamp = model.last_updated ?? model.release_date;
    if (stamp && (latest === null || stamp > latest)) latest = stamp;
  }
  return latest;
}

export function inputPrice(model: ModelRecord): number | null {
  const official = model.pricing.official?.input;
  if (typeof official === "number") return official;
  const openrouter = model.pricing.openrouter?.input;
  if (typeof openrouter === "number") return openrouter;
  return null;
}

export function applyFilters(models: ModelRecord[], filters: Filters): ModelRecord[] {
  return models.filter((model) => {
    if (filters.labs.length > 0 && !filters.labs.includes(model.lab)) return false;
    if (filters.modalities.length > 0 && !filters.modalities.includes(modelType(model))) {
      return false;
    }
    if (filters.license.length > 0 && !filters.license.includes(modelLicense(model))) {
      return false;
    }
    if (filters.region.length > 0 && !filters.region.includes(modelRegion(model))) {
      return false;
    }
    return true;
  });
}

export interface ModelGroup {
  key: string;
  label: string;
  models: ModelRecord[];
}

const TYPE_LABELS: Record<ModelType, string> = {
  language: "语言模型",
  image: "图片模型",
  video: "视频模型",
  speech: "语音模型",
};

export function groupModels(
  models: ModelRecord[],
  groupBy: GroupBy,
  labNames: Map<string, string>,
): ModelGroup[] {
  if (groupBy === "none") {
    return [{ key: "all", label: "", models }];
  }
  const buckets = new Map<string, ModelRecord[]>();
  const push = (key: string, model: ModelRecord) => {
    const bucket = buckets.get(key);
    if (bucket) bucket.push(model);
    else buckets.set(key, [model]);
  };
  let order: string[];
  let label: (key: string) => string;
  if (groupBy === "modality") {
    order = [...MODEL_TYPES];
    label = (key) => TYPE_LABELS[key as ModelType];
    for (const model of models) push(modelType(model), model);
  } else if (groupBy === "lab") {
    order = [...LAB_ORDER];
    label = (key) => labNames.get(key) ?? key;
    for (const model of models) push(model.lab, model);
  } else if (groupBy === "license") {
    order = ["open", "closed"];
    label = (key) => (key === "open" ? "开源模型" : "闭源模型");
    for (const model of models) push(modelLicense(model), model);
  } else {
    order = ["cn", "foreign"];
    label = (key) => (key === "cn" ? "中国厂商" : "外国厂商");
    for (const model of models) push(modelRegion(model), model);
  }
  return order
    .filter((key) => buckets.has(key))
    .map((key) => ({ key, label: label(key), models: buckets.get(key)! }));
}

export function sortModels(models: ModelRecord[], key: SortKey, dir: SortDir): ModelRecord[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...models].sort((a, b) => {
    if (key === "date") {
      const left = a.release_date ?? "";
      const right = b.release_date ?? "";
      const result = left < right ? -1 : left > right ? 1 : 0;
      if (result !== 0) return sign * result;
      return a.name.localeCompare(b.name);
    }
    const left = key === "context" ? a.limit.context : inputPrice(a);
    const right = key === "context" ? b.limit.context : inputPrice(b);
    if (left === null && right === null) return a.name.localeCompare(b.name);
    if (left === null) return 1;
    if (right === null) return -1;
    const result = left - right;
    if (result !== 0) return sign * result;
    return a.name.localeCompare(b.name);
  });
}

export function formatTokens(value: number | null): string {
  if (value === null) return "—";
  const unit =
    value >= 1_000_000
      ? { divisor: 1_000_000, suffix: "M" }
      : value >= 1_000
        ? { divisor: 1_000, suffix: "K" }
        : null;
  if (unit === null) return String(value);
  const scaled = value / unit.divisor;
  const exact = value % unit.divisor === 0;
  const text = exact
    ? String(scaled)
    : scaled < 10
      ? scaled.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")
      : String(Math.round(scaled));
  return `${text}${unit.suffix}`;
}

export function formatPrice(value: number | undefined): string {
  if (typeof value !== "number") return "—";
  if (value === 0) return "0";
  if (value < 0.01) return value.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  if (value < 1) return value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

const SORT_KEYS: SortKey[] = ["date", "context", "price"];
const GROUP_KEYS: GroupBy[] = ["none", "modality", "lab", "license", "region"];
const LICENSES: License[] = ["open", "closed"];
const REGIONS: Region[] = ["cn", "foreign"];

function parseList<T extends string>(param: string | null, allowed: T[]): T[] {
  return (param ?? "").split(",").filter((item): item is T => (allowed as string[]).includes(item));
}

export function viewToQuery(view: ViewState): string {
  const params = new URLSearchParams();
  if (view.search.trim() !== "") params.set("q", view.search.trim());
  if (view.filters.labs.length > 0) params.set("labs", view.filters.labs.join(","));
  if (view.filters.modalities.length > 0) params.set("mod", view.filters.modalities.join(","));
  if (view.filters.license.length > 0) params.set("license", view.filters.license.join(","));
  if (view.filters.region.length > 0) params.set("region", view.filters.region.join(","));
  if (view.sortKey !== DEFAULT_VIEW.sortKey) params.set("sort", view.sortKey);
  if (view.sortDir !== DEFAULT_VIEW.sortDir) params.set("dir", view.sortDir);
  if (view.groupBy !== DEFAULT_VIEW.groupBy) params.set("group", view.groupBy);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function queryToView(search: string): ViewState {
  const params = new URLSearchParams(search);
  const labs = (params.get("labs") ?? "")
    .split(",")
    .filter((lab): lab is (typeof LAB_ORDER)[number] =>
      (LAB_ORDER as readonly string[]).includes(lab),
    );
  const sortParam = params.get("sort");
  const sortKey = SORT_KEYS.includes(sortParam as SortKey)
    ? (sortParam as SortKey)
    : DEFAULT_VIEW.sortKey;
  const sortDir: SortDir = params.get("dir") === "asc" ? "asc" : "desc";
  const groupParam = params.get("group");
  const groupBy = GROUP_KEYS.includes(groupParam as GroupBy)
    ? (groupParam as GroupBy)
    : DEFAULT_VIEW.groupBy;
  return {
    search: params.get("q") ?? "",
    filters: {
      ...DEFAULT_FILTERS,
      labs,
      modalities: parseList(params.get("mod"), MODEL_TYPES),
      license: parseList(params.get("license"), LICENSES),
      region: parseList(params.get("region"), REGIONS),
    },
    sortKey,
    sortDir,
    groupBy,
  };
}
