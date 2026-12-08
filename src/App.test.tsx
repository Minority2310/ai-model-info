import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { App } from "./App";
import { parseCatalog } from "./data";

const samplePayload = [
  {
    id: "deepseek/test-a",
    name: "Test A",
    lab: "deepseek",
    lab_name: "DeepSeek",
    family: null,
    type: "chat",
    description: "测试模型 A",
    providers_count: 3,
    limit: { context: 128000, output: 8192 },
    modalities: { input: ["text"], output: ["text"] },
    capabilities: { reasoning: true, tool_call: false, temperature: true },
    weights: { open: true, url: "https://example.com/weights" },
    pricing: { official: { provider: "deepseek", input: 0.5, output: 1.5 }, openrouter: null },
    knowledge: null,
    release_date: "2026-11-01",
    last_updated: "2026-11-02",
  },
  {
    id: "openai/test-b",
    name: "Test B",
    lab: "openai",
    lab_name: "OpenAI",
    family: null,
    type: "chat",
    description: "",
    providers_count: 1,
    limit: { context: 400000, output: 128000 },
    modalities: { input: ["text", "image"], output: ["text"] },
    capabilities: { reasoning: false, tool_call: true, temperature: true },
    weights: { open: false, url: null },
    pricing: { official: null, openrouter: { input: 2, output: 8 } },
    knowledge: null,
    release_date: "2026-12-01",
    last_updated: "2026-12-01",
  },
];

function mockFetchOk(payload: unknown = samplePayload) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(payload),
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("App", () => {
  it("标题左侧使用网络标志而非旧方块", async () => {
    mockFetchOk();
    render(<App />);
    await waitFor(() => expect(screen.getByRole("heading", { name: "AI 模型信息收集" })));
    expect(document.querySelector(".brand-mark")).toBeInTheDocument();
    expect(document.querySelector(".mark")).not.toBeInTheDocument();
  });

  it("展示加载态，随后渲染模型列表", async () => {
    mockFetchOk();
    render(<App />);
    expect(screen.getByRole("status")).toHaveTextContent("正在加载数据");
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());
    expect(screen.getByText("Test B")).toBeInTheDocument();
    expect(screen.getByText("数据更新于 2026-12-01")).toBeInTheDocument();
  });

  it("默认按发布日期倒序", async () => {
    mockFetchOk();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());
    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]!).getByText("Test B")).toBeInTheDocument();
  });

  it("加载失败展示错误与重试", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    render(<App />);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("HTTP 500"));
    expect(screen.getByRole("button", { name: "重新加载" })).toBeInTheDocument();
  });

  it("按 lab 筛选并同步 URL", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /^筛选/ }));
    await user.click(screen.getByRole("button", { name: /厂商/ }));
    await user.click(screen.getByRole("button", { name: "DeepSeek" }));
    expect(screen.queryByText("Test B")).not.toBeInTheDocument();
    expect(window.location.search).toContain("labs=deepseek");

    await user.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(screen.getByText("Test B")).toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("筛选无结果展示空态", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /^筛选/ }));
    await user.click(screen.getByRole("button", { name: /开闭源/ }));
    await user.click(screen.getByRole("button", { name: "开源" }));
    await user.click(screen.getByRole("button", { name: /厂商/ }));
    await user.click(screen.getByRole("button", { name: "OpenAI" }));
    expect(screen.getByText("没有符合条件的模型。")).toBeInTheDocument();
  });

  it("点击模型打开详情并可关闭", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /Test A/ }));
    const detail = screen.getByRole("complementary", { name: "Test A 详情" });
    expect(within(detail).getByText("测试模型 A")).toBeInTheDocument();
    expect(within(detail).getByText("deepseek")).toBeInTheDocument();
    expect(within(detail).getByRole("link", { name: "下载权重" })).toHaveAttribute(
      "href",
      "https://example.com/weights",
    );

    await user.click(within(detail).getByRole("button", { name: "关闭详情" }));
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("模型名右侧显示开闭源色块，页脚有图例", async () => {
    mockFetchOk();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    expect(screen.getAllByRole("img", { name: "开源" })).toHaveLength(1);
    expect(screen.getAllByRole("img", { name: "闭源" })).toHaveLength(1);

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("开源")).toBeInTheDocument();
    expect(within(footer).getByText("闭源")).toBeInTheDocument();
    expect(footer.querySelectorAll(".license-mark")).toHaveLength(2);
  });

  it("从 URL 恢复筛选状态", async () => {
    window.history.replaceState(null, "", "/?labs=openai&sort=context&dir=asc");
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test B")).toBeInTheDocument());
    expect(screen.queryByText("Test A")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^筛选/ }));
    await user.click(screen.getByRole("button", { name: /厂商/ }));
    expect(screen.getByRole("button", { name: "OpenAI" })).toHaveAttribute("aria-pressed", "true");
  });

  it("搜索过滤并支持一键清除", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    const search = screen.getByRole("searchbox", { name: "搜索模型或厂商" });
    await user.type(search, "deepseek");
    expect(screen.getByText("Test A")).toBeInTheDocument();
    expect(screen.queryByText("Test B")).not.toBeInTheDocument();
    expect(window.location.search).toContain("q=deepseek");

    await user.click(screen.getByRole("button", { name: "清除搜索" }));
    expect(screen.getByText("Test B")).toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("搜索无结果走空态，清除筛选同时清词", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());
    await user.type(screen.getByRole("searchbox"), "nonexistent");
    expect(screen.getByText("没有符合条件的模型。")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "清除筛选" })[1]!);
    expect(screen.getByText("Test A")).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("按中外分组显示组标题与计数，可折叠", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    await user.selectOptions(screen.getByRole("combobox"), "region");
    const cnGroup = screen.getByRole("button", { name: /中国厂商/ });
    expect(cnGroup).toHaveTextContent("1 个模型");
    expect(screen.getByRole("button", { name: /外国厂商/ })).toHaveTextContent("1 个模型");
    const groupHeader = screen.getByRole("columnheader", { name: /中国厂商/ });
    expect(groupHeader).toHaveAttribute("scope", "colgroup");
    expect(groupHeader).toHaveAttribute("colspan", "7");
    expect(window.location.search).toContain("group=region");

    await user.click(cnGroup);
    expect(cnGroup).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Test A")).not.toBeInTheDocument();
    expect(screen.getByText("Test B")).toBeInTheDocument();

    await user.click(cnGroup);
    expect(screen.getByText("Test A")).toBeInTheDocument();
  });

  it("搜索+筛选+分组组合生效", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    await user.type(screen.getByRole("searchbox"), "test");
    await user.click(screen.getByRole("button", { name: /^筛选/ }));
    await user.click(screen.getByRole("button", { name: /中外/ }));
    await user.click(screen.getByRole("button", { name: "中国" }));
    await user.selectOptions(screen.getByRole("combobox"), "license");
    expect(screen.getByText("Test A")).toBeInTheDocument();
    expect(screen.queryByText("Test B")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /开源模型/ })).toHaveTextContent("1");
    expect(screen.queryByRole("button", { name: /闭源模型/ })).not.toBeInTheDocument();
  });

  it("从 URL 恢复搜索词与分组", async () => {
    window.history.replaceState(null, "", "/?q=deepseek&group=modality");
    mockFetchOk();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());
    expect(screen.getByRole("searchbox")).toHaveValue("deepseek");
    expect(screen.queryByText("Test B")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /语言模型/ })).toBeInTheDocument();
  });

  it("筛选面板二级展开，点击外部关闭", async () => {
    mockFetchOk();
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    const trigger = screen.getByRole("button", { name: /^筛选/ });
    expect(screen.queryByRole("button", { name: /模态/ })).not.toBeInTheDocument();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const section = screen.getByRole("button", { name: /模态/ });
    expect(screen.queryByRole("button", { name: "图片" })).not.toBeInTheDocument();
    await user.click(section);
    expect(screen.getByRole("button", { name: "图片" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "语言" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "语音" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /厂商/ }));
    expect(screen.queryByRole("button", { name: "图片" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "DeepSeek" })).toBeInTheDocument();

    await user.click(document.body);
    expect(screen.queryByRole("button", { name: "DeepSeek" })).not.toBeInTheDocument();
  });

  it("能力与价格筛选已移除，新表头与价格合并单元格渲染", async () => {
    mockFetchOk();
    render(<App />);
    await waitFor(() => expect(screen.getByText("Test A")).toBeInTheDocument());

    expect(screen.queryByRole("button", { name: "推理" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "官方价" })).not.toBeInTheDocument();

    const headers = screen.getAllByRole("columnheader").map((th) => th.textContent);
    expect(headers).toEqual([
      "模型",
      "厂商",
      expect.stringContaining("发布日期") as unknown as string,
      "输入 / 输出模态",
      expect.stringContaining("上下文") as unknown as string,
      "输出上限",
      expect.stringContaining("输入 / 输出价格") as unknown as string,
    ]);
    expect(screen.getByText("0.5 / 1.5")).toBeInTheDocument();
    expect(screen.getByText("2 / 8")).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "文本" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("img", { name: "图片" }).length).toBeGreaterThan(0);
  });
});

describe("真实数据契约", () => {
  it("latest.json 可被完整解析", () => {
    const raw = readFileSync(resolve(__dirname, "../public/data/latest.json"), "utf8");
    const payload: unknown = JSON.parse(raw);
    const models = parseCatalog(payload);
    expect(Array.isArray(payload)).toBe(true);
    expect(models.length).toBe((payload as unknown[]).length);
    expect(models.length).toBeGreaterThan(0);
    for (const model of models) {
      expect(typeof model.name).toBe("string");
      expect(typeof model.capabilities.reasoning).toBe("boolean");
      expect(typeof model.weights.open).toBe("boolean");
    }
  });
});
