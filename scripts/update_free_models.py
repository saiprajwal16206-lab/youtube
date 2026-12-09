#!/usr/bin/env python3
"""Fetch OpenCode's current free chat models and refresh the workflow dropdown.

Source of truth: https://opencode.ai/inference/v1/models (the same catalog OpenCode uses).
A model is treated as a usable free model when it is a chat model, supports tools,
and both input and output text prices are 0. Decision-only models are skipped.

Run locally:   python3 scripts/update_free_models.py
Runs daily in: .github/workflows/update-free-models.yml
"""
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://opencode.ai/inference/v1/models"
ROOT = Path(__file__).resolve().parent.parent
WORKFLOW = ROOT / ".github" / "workflows" / "faceless-shorts.yml"
SNAPSHOT = ROOT / ".github" / "opencode-free-models.json"


def fetch_models():
    request = urllib.request.Request(
        API, headers={"User-Agent": "faceless-shorts-model-refresh/1.0"}
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.load(response)
    return payload if isinstance(payload, list) else payload.get("data", [])


def is_free_chat(model):
    cost = model.get("cost", {}).get("text", {})
    return (
        model.get("type") == "chat"
        and model.get("capabilities", {}).get("tools", {}).get("supported") is True
        and cost.get("input", {}).get("price") == 0
        and cost.get("output", {}).get("price") == 0
    )


def main():
    models = [m for m in fetch_models() if is_free_chat(m)]
    if not models:
        raise SystemExit("No free chat models returned by the API - refusing to update the dropdown.")

    options = [f"opencode/{m['id']}" for m in models]

    text = WORKFLOW.read_text(encoding="utf-8")
    block = re.compile(
        r"(        options:\n)"
        r"(          # BEGIN FREE MODELS[^\n]*\n)"
        r"(.*?)"
        r"(          # END FREE MODELS\n)",
        re.S,
    )
    if not block.search(text):
        raise SystemExit(f"Could not find the free-model markers in {WORKFLOW}")
    replacement = (
        r"\1\2" + "".join(f"          - {option}\n" for option in options) + r"\4"
    )
    text = block.sub(replacement, text)

    # Keep the current default if it is still free; otherwise use the first option.
    current = re.search(r'        default: "([^"]+)"\n        type: choice', text)
    if current and current.group(1) not in options:
        old = current.group(1)
        text = text.replace(
            f'        default: "{old}"\n        type: choice',
            f'        default: "{options[0]}"\n        type: choice',
            1,
        )
        print(f"Default {old} is retired; switched to {options[0]}")

    WORKFLOW.write_text(text, encoding="utf-8")

    snapshot = {
        "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": API,
        "models": [
            {
                "selector": f"opencode/{m['id']}",
                "id": m["id"],
                "name": m.get("name", m["id"]),
                "description": m.get("description", ""),
                "context": m.get("limit", {}).get("context"),
            }
            for m in models
        ],
    }
    SNAPSHOT.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"Wrote {len(options)} free model options to {WORKFLOW.relative_to(ROOT)}")
    for option in options:
        print(f"  {option}")


if __name__ == "__main__":
    main()
