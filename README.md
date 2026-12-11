# youtube

Faceless YouTube Shorts automation, powered by the [`faceless-shorts`](faceless-shorts/) skill.

The skill makes narrated vertical shorts (YouTube Shorts / TikTok / Reels) **fully in code** — script, local Kokoro voice, word-synced captions, animation, sound and music, rendered to MP4. No AI video, no API keys or credits for the video itself.

## What's in this repo

- `faceless-shorts/` — the skill (SKILL.md, scripts, seven visual styles with complete example projects, including `cinematic-romance`)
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

## Automatic runs

`faceless-shorts.yml` has a **schedule** trigger that runs **7 times per day**, evenly spread about **3 hours 26 minutes apart** (00:07, 03:33, 06:59, 10:25, 13:51, 17:17, 20:43 UTC). Off-peak minutes are used because GitHub's scheduler can delay or drop runs at the top of the hour. **It does not need your PC, your Wi-Fi, or you to be logged in** — GitHub's servers run it. Each scheduled run:
- picks the next **style** in rotation: `deep-dive → night-file → inside-out → stick-story → paper-atlas → tall-tale`
- picks the matching **story genre**: `sci-fi → thriller → health → survival → history → funny → romance` (7 genres, so each gets about 3 runs/day)
- builds a curiosity-driven short and uploads it **publicly** to your channel.

That's ~7 public Shorts/day, which stays under YouTube's per-channel upload limits (an upload-limit error is treated as a warning and retried on a later run). The seven cron lines near the top of `.github/workflows/faceless-shorts.yml` control the timing — edit them to change the schedule. GitHub may pause scheduled workflows after 60 days of repo inactivity — a run or push resets that.

If you specifically need it to run **only while your own Windows PC is on and connected**, that requires a self-hosted runner or a local Task Scheduler script instead; the cloud schedule above is the simpler, always-on option.

## Run the automation manually

1. Go to **Actions → Faceless Shorts → Run workflow**.
2. Fill in the inputs:
   - **topic_mode** — **auto** (default): the agent brainstorms 3 fresh, curiosity-driven stories (thriller, funny, romance, sci-fi, space, history, survival, "what if"), picks the most gripping and builds it without asking; **manual**: uses the topic you type below. Auto stories open with a hook that makes viewers need to know what happens next and end on a twist/reveal.
   - **story_genre** — `auto` (default, rotates through all seven) or force one: `sci-fi`, `thriller`, `health`, `survival`, `history`, `funny`, `romance`
   - **topic** — required in manual mode, ignored in auto mode. In auto mode the chosen topic is written to `topic.txt` and shown in the run summary
   - **style** — `auto` (default) picks the best look: `cinematic-romance` romance (rainy 3D street, umbrella, poppy fields), `night-file` thriller/mystery, `tall-tale` funny, `deep-dive` sci-fi/space/body, `paper-atlas` history, `stick-story` survival, `inside-out` health. You can also force one explicitly.
   - **voice**, **length** — optional overrides
   - **model** — a **dropdown of OpenCode's current free models** (`opencode/...`), so you can just pick one; no API key needed. The list is fetched from `https://opencode.ai/inference/v1/models` and refreshed daily (see below). If a model is retired before the next refresh, the run automatically falls back to a still-free one.
   - **custom_model** — optional override for any other model (e.g. `anthropic/claude-sonnet-5-5`); may need an API key
   - **run_selftest** — slow full six-style check (~10-15 min), off by default; a fast Chrome smoke test always runs
   - **end_card** — on by default: every video ends with a 2-3 second **SHARE & SUBSCRIBE / @Dreamnova1607** end card plus a matching narration line
   - **visibility** — `public` (default — uploads straight to your channel) / `private` / `unlisted` / `none` (skip upload) — uses the Data API (see below)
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

Free `opencode/...` models and the setup + selftest portion need no secrets. Note that some free models retain or train on prompts — check OpenCode's free-model privacy notes before sending anything sensitive.

## Publish to YouTube

The **visibility** input controls the upload and defaults to **`public`**: every run uploads straight to your channel unless you change it. `none` skips uploading, `private` and `unlisted` upload with that visibility instead. It uses the YouTube Data API v3 directly, via three repository secrets tied to your Google account.

### 1. Get the credentials (one time, on your computer)

1. Go to **Google Cloud Console → APIs & Services → Library**, search **YouTube Data API v3**, and **Enable** it. Create a project if prompted.
2. Go to **APIs & Services → OAuth consent screen**:
   - Choose **External**, fill in an app name and your email as developer contact.
   - Add the scope **`https://www.googleapis.com/auth/youtube.upload`**.
   - Under **Test users**, add the Google account that owns your YouTube channel. (You can leave the app in "Testing" — test users can still authorize it.)
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Desktop app**. Name it anything, then **Download JSON**. Save it as `client_secret.json` in this folder.
4. Install the helper dependency and run it:

   ```bash
   pip install google-auth-oauthlib
   python3 scripts/youtube_auth.py client_secret.json
   ```

   A browser opens. Sign in with the **channel you want to upload to** and approve. The script prints three values. **Delete `client_secret.json` afterwards** and never commit it.

### 2. Add the three repository secrets

In **Settings → Secrets and variables → Actions → New repository secret**, add exactly:

| Secret | Value from the helper output |
| --- | --- |
| `YOUTUBE_CLIENT_ID` | client id |
| `YOUTUBE_CLIENT_SECRET` | client secret |
| `YOUTUBE_REFRESH_TOKEN` | refresh token |

Treat the refresh token like a password — it grants upload access to your channel. Revoke it at **https://myaccount.google.com/permissions** if it leaks.

### 3. Run with publishing enabled

**Actions → Faceless Shorts → Run workflow** → choose a topic mode → leave **visibility** on `public` (the default) and the video is uploaded publicly to your channel automatically. Pick `private`, `unlisted` or `none` only if you want something different. The log prints `https://www.youtube.com/watch?v=...` and the artifact still contains the local MP4. Missing secrets fail fast at the "Check YouTube credentials" step, before the long render begins.

For speed: the full six-style `run_selftest` is off by default, a fast Chrome smoke test always runs, the agent does a single QA pass with a 15-minute cap, and 3D styles render with software GL at reduced resolution.

Notes: the API allows 100 uploads/day by default (1 quota unit per upload); the upload step needs no Zapier account. `scripts/youtube_upload.py` can also be run locally with the same secrets in your environment.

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
