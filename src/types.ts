export interface CostInfo {
  provider?: string;
  input?: number;
  output?: number;
  cache_read?: number;
  cache_write?: number;
  reasoning?: number;
  input_audio?: number;
  tiers?: unknown;
}

export interface ModelRecord {
  id: string;
  name: string;
  lab: string;
  lab_name: string;
  family: string | null;
  type: string;
  description: string;
  providers_count: number;
  limit: {
    context: number | null;
    output: number | null;
  };
  modalities: {
    input: string[];
    output: string[];
  };
  capabilities: {
    reasoning: boolean;
    tool_call: boolean;
    temperature: boolean;
  };
  weights: {
    open: boolean;
    url: string | null;
  };
  pricing: {
    official: CostInfo | null;
    openrouter: CostInfo | null;
  };
  knowledge: string | null;
  release_date: string | null;
  last_updated: string | null;
}

export type SortKey = "date" | "context" | "price";
export type SortDir = "asc" | "desc";
export type ModelType = "language" | "image" | "video" | "speech";
export type License = "open" | "closed";
export type Region = "cn" | "foreign";
export type GroupBy = "none" | "modality" | "lab" | "license" | "region";

export interface Filters {
  labs: string[];
  modalities: ModelType[];
  license: License[];
  region: Region[];
}

export interface ViewState {
  search: string;
  filters: Filters;
  sortKey: SortKey;
  sortDir: SortDir;
  groupBy: GroupBy;
}

export const DEFAULT_FILTERS: Filters = {
  labs: [],
  modalities: [],
  license: [],
  region: [],
};

export const DEFAULT_VIEW: ViewState = {
  search: "",
  filters: DEFAULT_FILTERS,
  sortKey: "date",
  sortDir: "desc",
  groupBy: "none",
};
