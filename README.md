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
   - **voice**, **length**, **model** — optional overrides
   - **run_selftest** — run the six-style selftest (default on)
   - **publish** — privately upload the result to YouTube via Zapier (off by default)
3. When the run finishes, download the **faceless-shorts-output** artifact for the contact sheets and MP4.

### Secrets for video generation

Generating a video runs an OpenCode agent, so add the API key for whatever `model` you select as a repository secret (**Settings → Secrets and variables → Actions**):

| Secret | For |
| --- | --- |
| `ANTHROPIC_API_KEY` | default model `anthropic/claude-sonnet-5-5` |
| `OPENAI_API_KEY` | OpenAI models |
| `OPENROUTER_API_KEY` | OpenRouter models |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` | Google models |
| `OPENCODE_API_KEY` | OpenCode Go subscription |

The setup + selftest portion needs no secrets. The optional Zapier upload also requires the Zapier YouTube connection to be configured for the agent.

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
