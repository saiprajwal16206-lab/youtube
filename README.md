# youtube

Faceless YouTube Shorts automation, powered by the [`faceless-shorts`](faceless-shorts/) skill.

The skill makes narrated vertical shorts (YouTube Shorts / TikTok / Reels) **fully in code** — script, local Kokoro voice, word-synced captions, animation, sound and music, rendered to MP4. No AI video, no API keys or credits for the video itself.

## What's in this repo

- `faceless-shorts/` — the skill (SKILL.md, scripts, six visual styles with complete example projects)
- `.github/workflows/faceless-shorts.yml` — the GitHub Action you can trigger manually

## Installed globally (this machine)

The skill was installed to:

- `~/.config/opencode/skills/faceless-shorts` (OpenCode global skills)
- `~/.claude/skills/faceless-shorts` (Claude Code compatibility)

OpenCode discovers it automatically. To use it locally, just ask for a short:

> Make a Deep Dive 3D short about what happens if you crack your knuckles.

First run on a machine:

```bash
bash ~/.config/opencode/skills/faceless-shorts/scripts/setup.sh     # prints "All set"
bash ~/.config/opencode/skills/faceless-shorts/scripts/selftest.sh  # prints "SELFTEST PASSED"
```

On Windows, run the `.sh` scripts in Git Bash.

## Run the automation from GitHub

1. Go to **Actions → Faceless Shorts → Run workflow**.
2. Fill in the inputs:
   - **topic** — leave blank to only verify the pipeline (setup + selftest)
   - **style** — one of `deep-dive`, `night-file`, `inside-out`, `stick-story`, `paper-atlas`, `tall-tale`
   - **voice**, **length** — optional overrides
   - **model** — a **dropdown of OpenCode's current free models** (`opencode/...`), so you can just pick one; no API key needed. The list is fetched from `https://opencode.ai/inference/v1/models` and refreshed daily (see below). If a model is retired before the next refresh, the run automatically falls back to a still-free one.
   - **custom_model** — optional override for any other model (e.g. `anthropic/claude-sonnet-5-5`); may need an API key
   - **run_selftest** — slow full six-style check (~10-15 min), off by default; a fast Chrome smoke test always runs
   - **publish** — privately upload the result to YouTube via Zapier (off by default)
3. When the run finishes, download the **faceless-shorts-output** artifact for the contact sheets and MP4.

### Free model list refresh

`.github/workflows/update-free-models.yml` runs daily and on demand. It fetches the live OpenCode model catalog, keeps the chat models with tool support whose input/output price is `0`, rewrites the `model` dropdown in `faceless-shorts.yml`, and commits the result together with a snapshot at `.github/opencode-free-models.json`. To refresh immediately: **Actions → Refresh free OpenCode models → Run workflow**. You can also run it locally with `python3 scripts/update_free_models.py`.

### API key secrets (only for `custom_model` or paid models)

| Secret | For |
| --- | --- |
| `ANTHROPIC_API_KEY` | `anthropic/...` models |
| `OPENAI_API_KEY` | `openai/...` models |
| `OPENROUTER_API_KEY` | `openrouter/...` models |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` | Google models |
| `OPENCODE_API_KEY` | OpenCode Console / Go |

Free `opencode/...` models and the setup + selftest portion need no secrets. The optional Zapier upload also requires the Zapier YouTube connection to be configured for the agent. Note that some free models retain or train on prompts — check OpenCode's free-model privacy notes before sending anything sensitive.

## Styles

| Style | Use for |
| --- | --- |
| `deep-dive` | 3D "what happens if" body/science explainers (flagship) |
| `night-file` | unsolved mysteries, true crime in dark 3D |
| `inside-out` | flat 2D x-ray explainers |
| `stick-story` | stick-figure survival "what would you do if" |
| `paper-atlas` | history in cut paper and maps |
| `tall-tale` | funny true stories with cartoon people |

Licenses: the skill's code, stories, drawings and sound are original and free to use in your videos. See `faceless-shorts/README.md` for details.
