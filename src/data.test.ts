import { describe, expect, it } from "vitest";

import {
  applyFilters,
  formatPrice,
  formatTokens,
  groupModels,
  inputPrice,
  latestUpdate,
  matchesSearch,
  modelType,
  parseCatalog,
  queryToView,
  sortModels,
  viewToQuery,
} from "./data";
import type { ModelRecord } from "./types";
import { DEFAULT_FILTERS, DEFAULT_VIEW } from "./types";

function makeModel(overrides: Partial<ModelRecord> = {}): ModelRecord {
  return {
    id: "lab/model-x",
    name: "Model X",
    lab: "deepseek",
    lab_name: "DeepSeek",
    family: null,
    type: "chat",
    description: "",
    providers_count: 1,
    limit: { context: 128_000, output: 8_192 },
    modalities: { input: ["text"], output: ["text"] },
    capabilities: { reasoning: false, tool_call: false, temperature: true },
    weights: { open: false, url: null },
    pricing: { official: null, openrouter: null },
    knowledge: null,
    release_date: "2026-10-01",
    last_updated: "2026-10-01",
    ...overrides,
  };
}

describe("parseCatalog", () => {
  it("拒绝非数组输入", () => {
    expect(() => parseCatalog({})).toThrow("数据格式错误");
  });

  it("过滤非法记录", () => {
    const valid = makeModel();
    expect(parseCatalog([valid, null, { id: 1 }, "x"])).toEqual([valid]);
  });
});

describe("applyFilters", () => {
  const models = [
    makeModel({ id: "deepseek/a", lab: "deepseek" }),
    makeModel({
      id: "openai/b",
      lab: "openai",
      capabilities: { reasoning: true, tool_call: true, temperature: true },
      weights: { open: true, url: "https://example.com" },
      pricing: { official: { input: 1, output: 2 }, openrouter: null },
    }),
    makeModel({
      id: "google/c",
      lab: "google",
      pricing: { official: null, openrouter: { input: 3, output: 4 } },
    }),
  ];

  it("无筛选返回全部", () => {
    expect(applyFilters(models, DEFAULT_FILTERS)).toHaveLength(3);
  });

  it("按 lab 多选筛选", () => {
    const result = applyFilters(models, { ...DEFAULT_FILTERS, labs: ["openai", "google"] });
    expect(result.map((model) => model.id)).toEqual(["openai/b", "google/c"]);
  });

  it("开闭源与能力无关，仅按 weights.open", () => {
    const result = applyFilters(models, {
      ...DEFAULT_FILTERS,
      license: ["open"],
    });
    expect(result.map((model) => model.id)).toEqual(["openai/b"]);
  });

  it("类型筛选按新四分类，同维 OR", () => {
    const vision = makeModel({
      id: "x/vl",
      modalities: { input: ["text", "image"], output: ["text"] },
    });
    const imageGen = makeModel({
      id: "x/img",
      modalities: { input: ["text"], output: ["text", "image"] },
    });
    const videoGen = makeModel({
      id: "x/vid",
      modalities: { input: ["text"], output: ["video"] },
    });
    const pool = [vision, imageGen, videoGen];
    expect(
      applyFilters(pool, { ...DEFAULT_FILTERS, modalities: ["image"] }).map((m) => m.id),
    ).toEqual(["x/img"]);
    expect(
      applyFilters(pool, { ...DEFAULT_FILTERS, modalities: ["image", "video"] }).map((m) => m.id),
    ).toEqual(["x/img", "x/vid"]);
    expect(
      applyFilters(pool, { ...DEFAULT_FILTERS, modalities: ["language"] }).map((m) => m.id),
    ).toEqual(["x/vl"]);
  });

  it("开闭源与中外筛选，跨维度 AND", () => {
    const cnOpen = makeModel({ id: "deepseek/o", weights: { open: true, url: null } });
    const cnClosed = makeModel({ id: "tencent/c" });
    const usOpen = makeModel({
      id: "google/o",
      lab: "google",
      weights: { open: true, url: null },
    });
    const pool = [cnOpen, cnClosed, usOpen];
    expect(applyFilters(pool, { ...DEFAULT_FILTERS, region: ["cn"] }).map((m) => m.id)).toEqual([
      "deepseek/o",
      "tencent/c",
    ]);
    expect(
      applyFilters(pool, { ...DEFAULT_FILTERS, license: ["closed"] }).map((m) => m.id),
    ).toEqual(["tencent/c"]);
    expect(
      applyFilters(pool, { ...DEFAULT_FILTERS, region: ["cn"], license: ["open"] }).map(
        (m) => m.id,
      ),
    ).toEqual(["deepseek/o"]);
    expect(
      applyFilters(pool, {
        ...DEFAULT_FILTERS,
        region: ["cn", "foreign"],
        license: ["open", "closed"],
      }),
    ).toHaveLength(3);
  });
});

describe("modelType", () => {
  it("type 字段直映射", () => {
    expect(modelType(makeModel({ type: "image" }))).toBe("image");
    expect(modelType(makeModel({ type: "video" }))).toBe("video");
    expect(modelType(makeModel({ type: "transcription" }))).toBe("speech");
    expect(modelType(makeModel({ type: "chat" }))).toBe("language");
  });

  it("chat 输出兼容归类，优先级 视频>图片>语音", () => {
    expect(
      modelType(makeModel({ modalities: { input: ["text"], output: ["text", "image"] } })),
    ).toBe("image");
    expect(
      modelType(makeModel({ modalities: { input: ["text"], output: ["audio", "video"] } })),
    ).toBe("video");
    expect(
      modelType(makeModel({ modalities: { input: ["text"], output: ["text", "audio"] } })),
    ).toBe("speech");
    expect(
      modelType(makeModel({ modalities: { input: ["text", "image"], output: ["text"] } })),
    ).toBe("language");
  });
});

describe("matchesSearch", () => {
  const model = makeModel({ id: "alibaba/qwen4-max", name: "Qwen4 Max", lab_name: "Alibaba" });

  it("空词恒真", () => {
    expect(matchesSearch(model, "")).toBe(true);
    expect(matchesSearch(model, "   ")).toBe(true);
  });

  it("匹配名称/id/厂商名，忽略大小写", () => {
    expect(matchesSearch(model, "qWEN")).toBe(true);
    expect(matchesSearch(model, "ALIBABA")).toBe(true);
    expect(matchesSearch(model, "alibaba/qwen")).toBe(true);
    expect(matchesSearch(model, "gpt")).toBe(false);
  });
});

describe("groupModels", () => {
  const pool = [
    makeModel({ id: "openai/g", lab: "openai", lab_name: "OpenAI" }),
    makeModel({
      id: "deepseek/d",
      weights: { open: true, url: null },
    }),
    makeModel({
      id: "x/img",
      lab: "xai",
      lab_name: "xAI",
      modalities: { input: ["text"], output: ["image"] },
    }),
    makeModel({
      id: "x/aud",
      lab: "xai",
      lab_name: "xAI",
      modalities: { input: ["audio"], output: ["audio"] },
    }),
  ];
  const labNames = new Map([
    ["deepseek", "DeepSeek"],
    ["openai", "OpenAI"],
    ["xai", "xAI"],
  ]);

  it("不分组返回单组", () => {
    const groups = groupModels(pool, "none", labNames);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.models).toHaveLength(4);
  });

  it("类型分组四类全覆盖，计数守恒", () => {
    const groups = groupModels(pool, "modality", labNames);
    expect(groups.map((g) => g.key)).toEqual(["language", "image", "speech"]);
    expect(groups.reduce((sum, g) => sum + g.models.length, 0)).toBe(4);
    expect(groups[0]!.label).toBe("语言模型");
    expect(groups[2]!.label).toBe("语音模型");
  });

  it("厂商分组按 LAB_ORDER，开闭源开源在前，中外中国在前", () => {
    expect(groupModels(pool, "lab", labNames).map((g) => g.key)).toEqual([
      "deepseek",
      "openai",
      "xai",
    ]);
    expect(groupModels(pool, "license", labNames).map((g) => g.key)).toEqual(["open", "closed"]);
    expect(groupModels(pool, "region", labNames).map((g) => g.key)).toEqual(["cn", "foreign"]);
  });

  it("空组不出现", () => {
    const groups = groupModels([pool[0]!], "region", labNames);
    expect(groups.map((g) => g.key)).toEqual(["foreign"]);
  });
});

describe("sortModels", () => {
  const models = [
    makeModel({
      id: "a",
      name: "A",
      release_date: "2026-09-01",
      limit: { context: 200_000, output: null },
    }),
    makeModel({
      id: "b",
      name: "B",
      release_date: "2026-11-01",
      limit: { context: 128_000, output: null },
    }),
    makeModel({
      id: "c",
      name: "C",
      release_date: null,
      limit: { context: null, output: null },
      pricing: { official: { input: 0.5, output: 1 }, openrouter: null },
    }),
  ];

  it("默认按日期倒序，空日期排最后", () => {
    const result = sortModels(models, "date", "desc");
    expect(result.map((model) => model.id)).toEqual(["b", "a", "c"]);
  });

  it("按上下文排序，null 始终排最后", () => {
    expect(sortModels(models, "context", "desc").map((m) => m.id)).toEqual(["a", "b", "c"]);
    expect(sortModels(models, "context", "asc").map((m) => m.id)).toEqual(["b", "a", "c"]);
  });

  it("按输入价格排序，无价排最后", () => {
    expect(sortModels(models, "price", "asc").map((m) => m.id)).toEqual(["c", "a", "b"]);
  });

  it("不修改原数组", () => {
    const before = models.map((model) => model.id);
    sortModels(models, "date", "asc");
    expect(models.map((model) => model.id)).toEqual(before);
  });
});

describe("格式化", () => {
  it("formatTokens", () => {
    expect(formatTokens(null)).toBe("—");
    expect(formatTokens(8_192)).toBe("8.19K");
    expect(formatTokens(128_000)).toBe("128K");
    expect(formatTokens(1_048_576)).toBe("1.05M");
    expect(formatTokens(2_000_000)).toBe("2M");
    expect(formatTokens(262_144)).toBe("262K");
    expect(formatTokens(1_100_000)).toBe("1.1M");
  });

  it("formatPrice", () => {
    expect(formatPrice(undefined)).toBe("—");
    expect(formatPrice(0)).toBe("0");
    expect(formatPrice(0.002997)).toBe("0.003");
    expect(formatPrice(0.06)).toBe("0.06");
    expect(formatPrice(1.5)).toBe("1.5");
    expect(formatPrice(15)).toBe("15");
  });
});

describe("inputPrice / latestUpdate", () => {
  it("官方价优先于 OpenRouter", () => {
    const model = makeModel({
      pricing: { official: { input: 1 }, openrouter: { input: 2 } },
    });
    expect(inputPrice(model)).toBe(1);
  });

  it("无官方价退 OpenRouter", () => {
    const model = makeModel({ pricing: { official: null, openrouter: { input: 2 } } });
    expect(inputPrice(model)).toBe(2);
  });

  it("latestUpdate 取最大时间戳", () => {
    const models = [
      makeModel({ last_updated: "2026-10-01" }),
      makeModel({ last_updated: "2026-12-04" }),
      makeModel({ last_updated: null, release_date: "2026-11-01" }),
    ];
    expect(latestUpdate(models)).toBe("2026-12-04");
    expect(latestUpdate([])).toBeNull();
  });
});

describe("URL 同步", () => {
  it("默认视图产生空 query", () => {
    expect(viewToQuery(DEFAULT_VIEW)).toBe("");
    expect(queryToView("")).toEqual(DEFAULT_VIEW);
  });

  it("往返一致", () => {
    const view = {
      search: "qwen",
      filters: {
        labs: ["openai", "deepseek"],
        modalities: ["image", "speech"] as ("image" | "speech")[],
        license: ["open" as const],
        region: ["cn" as const],
      },
      sortKey: "price" as const,
      sortDir: "asc" as const,
      groupBy: "region" as const,
    };
    expect(queryToView(viewToQuery(view))).toEqual(view);
  });

  it("忽略非法参数", () => {
    const view = queryToView(
      "?labs=unknown,openai&sort=bogus&dir=up&mod=text,image&license=free&region=mars&group=bogus",
    );
    expect(view.filters.labs).toEqual(["openai"]);
    expect(view.sortKey).toBe("date");
    expect(view.sortDir).toBe("desc");
    expect(view.filters.modalities).toEqual(["image"]);
    expect(view.filters.license).toEqual([]);
    expect(view.filters.region).toEqual([]);
    expect(view.groupBy).toBe("none");
  });

  it("旧能力/价格/open 参数直接忽略", () => {
    const view = queryToView("?open=1&reasoning=1&tool=1&price=official");
    expect(view.filters).toEqual(DEFAULT_FILTERS);
    expect(viewToQuery(view)).toBe("");
  });
});
