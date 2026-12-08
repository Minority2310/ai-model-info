#!/usr/bin/env python3
"""Fetch https://models.dev/catalog.json, filter by target labs and release age (<=180 days), attach official & OpenRouter pricing, and save final JSON."""

from __future__ import annotations

import argparse
import json
import urllib.request
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path

CATALOG_URL = "https://models.dev/catalog.json"
DEFAULT_MAX_AGE_DAYS = 180

TARGET_LABS = [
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
]

LAB_NAMES = {
    "deepseek": "DeepSeek",
    "zhipuai": "Zhipu AI",
    "moonshotai": "Moonshot AI",
    "alibaba": "Alibaba",
    "tencent": "Tencent",
    "stepfun": "StepFun",
    "minimax": "MiniMax",
    "openai": "OpenAI",
    "anthropic": "Anthropic",
    "google": "Google",
    "xai": "xAI",
}

OFFICIAL_PROVIDERS = {
    "deepseek": ["deepseek"],
    "zhipuai": ["zhipuai"],
    "moonshotai": ["moonshotai-cn", "moonshotai"],
    "alibaba": ["alibaba-cn", "alibaba"],
    "tencent": ["tencent-tokenhub"],
    "stepfun": ["stepfun", "stepfun-ai"],
    "minimax": ["minimax-cn", "minimax"],
    "openai": ["openai"],
    "anthropic": ["anthropic"],
    "google": ["google", "google-vertex"],
    "xai": ["xai"],
}

MODALITY_ORDER = ["text", "image", "audio", "video", "pdf"]
MODALITY_RANK = {name: idx for idx, name in enumerate(MODALITY_ORDER)}


def fetch_catalog(url: str = CATALOG_URL, timeout: int = 30) -> dict:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "models-dev-filter/1.0",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        charset = resp.headers.get_content_charset() or "utf-8"
        data = json.loads(resp.read().decode(charset))

    if not isinstance(data, dict) or "models" not in data or "providers" not in data:
        raise ValueError(f"Expected catalog dict with 'models' and 'providers' from {url}")
    return data


def extract_lab(model_id: str) -> str:
    if "/" not in model_id:
        return ""
    return model_id.split("/", 1)[0].strip()


def parse_release_date(value: object) -> date | None:
    if not isinstance(value, str):
        return None
    text = value.strip()
    if len(text) == 10:
        try:
            return datetime.strptime(text, "%Y-%m-%d").date()
        except ValueError:
            return None
    if len(text) == 7:
        try:
            return datetime.strptime(f"{text}-01", "%Y-%m-%d").date()
        except ValueError:
            return None
    return None


def filter_by_labs(models: dict, target_labs: set[str]) -> dict:
    filtered: dict = {}
    for key, item in models.items():
        if not isinstance(item, dict):
            continue
        model_id = item.get("id")
        if not isinstance(model_id, str):
            continue
        if extract_lab(model_id) in target_labs:
            filtered[key] = item
    return filtered


def filter_by_release_age(
    models: dict,
    reference_date: date,
    max_age_days: int = DEFAULT_MAX_AGE_DAYS,
) -> tuple[dict, Counter]:
    cutoff_date = reference_date - timedelta(days=max_age_days)
    kept: dict = {}
    counts: Counter = Counter()

    for key, item in models.items():
        release_dt = parse_release_date(item.get("release_date"))
        if release_dt is None or release_dt < cutoff_date:
            continue
        kept[key] = item
        counts[extract_lab(item["id"])] += 1

    return kept, counts


def normalize_modalities(values: object) -> list[str]:
    if not isinstance(values, list):
        return []
    deduped = list(dict.fromkeys(str(v) for v in values if v))
    return sorted(deduped, key=lambda m: (MODALITY_RANK.get(m, len(MODALITY_ORDER)), m))


def normalize_limit_value(value: object) -> int | None:
    if isinstance(value, (int, float)) and value > 0:
        return int(value)
    return None


def extract_weights_url(item: dict) -> str | None:
    weights = item.get("weights")
    if isinstance(weights, list) and weights:
        first = weights[0]
        if isinstance(first, dict) and isinstance(first.get("url"), str):
            return first["url"]

    links = item.get("links")
    if isinstance(links, list):
        for link in links:
            if isinstance(link, dict) and link.get("type") == "weights" and isinstance(link.get("url"), str):
                return link["url"]

    return None


def clean_cost(cost: dict) -> dict:
    cleaned = dict(cost)
    if "tiers" in cleaned:
        cleaned.pop("context_over_200k", None)
    return cleaned


def resolve_canonical_id(
    provider_id: str,
    model_id: str,
    model_data: dict,
    models: dict,
) -> str | None:
    cid = model_data.get("canonical_model_id")
    if isinstance(cid, str) and cid in models:
        return cid
    if model_id in models:
        return model_id
    scoped_id = f"{provider_id}/{model_id}"
    if scoped_id in models:
        return scoped_id
    return None


def build_provider_index(catalog: dict) -> tuple[Counter, dict[str, dict]]:
    """Build providers_count and official/OpenRouter pricing index keyed by canonical_id."""
    models = catalog["models"]
    providers = catalog["providers"]
    target_provider_ids = {p for ps in OFFICIAL_PROVIDERS.values() for p in ps} | {"openrouter"}

    providers_count: Counter = Counter()
    raw_prices: dict[str, dict[str, dict]] = {}

    for pid, pdata in providers.items():
        if not isinstance(pdata, dict):
            continue
        for mid, mdata in pdata.get("models", {}).items():
            if not isinstance(mdata, dict) or mdata.get("status") == "alpha":
                continue
            cid = resolve_canonical_id(pid, mid, mdata, models)
            if not cid:
                continue

            providers_count[cid] += 1

            if pid in target_provider_ids and isinstance(mdata.get("cost"), dict):
                raw_prices.setdefault(cid, {})[pid] = clean_cost(mdata["cost"])

    pricing_index: dict[str, dict] = {}
    for cid, pmap in raw_prices.items():
        lab = extract_lab(cid)
        official_entry = None
        for off_pid in OFFICIAL_PROVIDERS.get(lab, []):
            if off_pid in pmap:
                official_entry = {"provider": off_pid, **pmap[off_pid]}
                break

        or_entry = pmap.get("openrouter")
        pricing_index[cid] = {
            "official": official_entry,
            "openrouter": or_entry,
        }

    return providers_count, pricing_index


def process_for_display(
    filtered_models: dict,
    providers_count: Counter,
    pricing_index: dict[str, dict],
) -> list[dict]:
    """Transform filtered models into normalized records matching models.dev web display fields."""
    records: list[dict] = []

    for key, item in filtered_models.items():
        if not isinstance(item, dict):
            continue

        model_id = item.get("id") or key
        lab = extract_lab(model_id)
        limit = item.get("limit") if isinstance(item.get("limit"), dict) else {}
        modalities = item.get("modalities") if isinstance(item.get("modalities"), dict) else {}
        knowledge = item.get("knowledge")
        open_weights = bool(item.get("open_weights", False))

        record = {
            "id": model_id,
            "name": item.get("name", ""),
            "lab": lab,
            "lab_name": LAB_NAMES.get(lab, lab),
            "family": item.get("family"),
            "type": item.get("type") or "chat",
            "description": item.get("description", ""),
            "providers_count": providers_count.get(model_id, 0),
            "limit": {
                "context": normalize_limit_value(limit.get("context")),
                "output": normalize_limit_value(limit.get("output")),
            },
            "modalities": {
                "input": normalize_modalities(modalities.get("input")),
                "output": normalize_modalities(modalities.get("output")),
            },
            "capabilities": {
                "reasoning": bool(item.get("reasoning", False)),
                "tool_call": bool(item.get("tool_call", False)),
                "temperature": bool(item.get("temperature", False)),
            },
            "weights": {
                "open": open_weights,
                "url": extract_weights_url(item) if open_weights else None,
            },
            "pricing": pricing_index.get(
                model_id,
                {"official": None, "openrouter": None},
            ),
            "knowledge": knowledge[:7] if isinstance(knowledge, str) and knowledge else None,
            "release_date": item.get("release_date"),
            "last_updated": item.get("last_updated"),
        }
        records.append(record)

    records.sort(
        key=lambda r: (
            r.get("last_updated") or "",
            r.get("release_date") or "",
            r.get("name") or "",
        ),
        reverse=True,
    )
    return records


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Download models.dev/catalog.json, filter by labs and release age (<=180 days), attach pricing, and save final JSON."
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("."),
        help="Directory to save the output JSON file (default: current directory).",
    )
    parser.add_argument(
        "--date",
        default=datetime.now().strftime("%Y%m%d"),
        help="Reference date in YYYYMMDD format (default: today).",
    )
    parser.add_argument(
        "--max-age-days",
        type=int,
        default=DEFAULT_MAX_AGE_DAYS,
        help="Exclude models released more than N days ago (default: 180).",
    )
    args = parser.parse_args()

    reference_date = datetime.strptime(args.date, "%Y%m%d").date()
    cutoff_date = reference_date - timedelta(days=args.max_age_days)

    out_dir: Path = args.output_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    output_path = out_dir / f"models_models-dev_{args.date}.json"

    print(f"Fetching {CATALOG_URL} ...")
    catalog = fetch_catalog()
    raw_models = catalog["models"]

    lab_filtered = filter_by_labs(raw_models, set(TARGET_LABS))
    recent_models, counts = filter_by_release_age(
        lab_filtered,
        reference_date=reference_date,
        max_age_days=args.max_age_days,
    )

    providers_count, pricing_index = build_provider_index(catalog)
    processed_models = process_for_display(recent_models, providers_count, pricing_index)

    with output_path.open("w", encoding="utf-8") as f:
        json.dump(processed_models, f, ensure_ascii=False, indent=2)

    official_hits = sum(1 for r in processed_models if r["pricing"]["official"] is not None)
    openrouter_hits = sum(1 for r in processed_models if r["pricing"]["openrouter"] is not None)
    either_hits = sum(
        1 for r in processed_models
        if r["pricing"]["official"] is not None or r["pricing"]["openrouter"] is not None
    )

    print(
        f"Fetched {len(raw_models)} models -> labs={len(lab_filtered)} -> "
        f"within {args.max_age_days}d (>= {cutoff_date}): {len(processed_models)} -> {output_path}"
    )
    print(
        f"Pricing coverage: official={official_hits}, openrouter={openrouter_hits}, either={either_hits}/{len(processed_models)}"
    )
    print("Breakdown by lab:")
    for lab in TARGET_LABS:
        print(f"  {lab:12s}: {counts.get(lab, 0)}")


if __name__ == "__main__":
    main()
