---
name: youtube-auto-publisher
description: "YouTube Shorts SEO, 00:00 chapters, metadata.json sidecars, synthetic media disclosure, and Data API v3 upload queue rules. Trigger for scheduling, thumbnails, tags, or batch publishing."
license: MIT
compatibility: Pairs with Python 3.11+ scripts/youtube-queue-upload.py and Google YouTube Data API v3 free quota. Requires user's own OAuth client_secret.json (gitignored).
metadata:
  author: motion-smart-skills
  version: "1.0.0"
  category: publishing
---

# YouTube Auto-Publisher

Packages approved Gate 5 MP4 renders into policy-compliant, SEO-tuned `<slug>.json` sidecars and queues them safely for **YouTube Data API v3** scheduling.

## Sidecar Metadata Contract (`<slug>.json`)

Every approved video in `./queue/` requires matching `<slug>.mp4` + `<slug>.json` (optional `<slug>.jpg` / `.png` thumbnail **strictly under 2 MB**). See full schema in `references/metadata-schema.json`.

Required fields:
- `title` — `<= 100` chars (aim for **<= 55 chars** so Shorts shelves don't truncate). Zero clickbait lies.
- `description` — 2-line curiosity summary, source link(s), **chapters starting at `00:00`** (for videos > 30 s with distinct beats), **1 pinned comment prompt**, and **8–12 focused hashtags**.
- `tags` — 10–15 natural search phrases (avoid keyword stuffing).
- `categoryId` — e.g., `"27"` (Education), `"28"` (Science & Technology), `"24"` (Entertainment).
- `privacyStatus` — `"private"` or `"unlisted"` during staging; use `"private"` + ISO-8601 `publishAt` (UTC) for scheduled release.
- `containsSyntheticMedia` — **`true`** when depicting realistic altered/synthetic scenes, voices, or fabricated events; **`false`** for obviously stylized 2D/3D cartoons or pure code motion graphics.
- `defaultLanguage` — e.g., `"en"`, `"te"`, `"ta"`.

## YouTube Policy & OAuth Realities (Read Before Batching)

1. **OAuth Consent Screen Production Mode:** If your Google Cloud OAuth app stays in **Testing** mode, refresh tokens expire every **7 days**. Switch to **In production** (desktop app scope `youtube.upload` for your own channel) for stable local automation.
2. **Free API Quota Reality:** A standard `videos.insert` upload costs **1,600 quota units** against the default **10,000 units/day** free quota (~6 uploads/day max unless quota extension is approved). Plan queue batches accordingly.
3. **"Inauthentic Content" Compliance:** Always run a **human review pass** on script originality, fact accuracy, caption readability, and `containsSyntheticMedia` before moving files into `./queue/`. Never mass-spam identical template videos.
4. **Thumbnail Limit:** Custom thumbnails must be `< 2 MB` (`1280×720` or `1080×1920` JPEG/PNG).
5. **Secret Hygiene:** Keep `client_secret.json`, `token.json`, and `uploaded_log.json` strictly **gitignored**. Never commit tokens or hardcode API keys.

## Queue Execution Command

```bash
# Always dry-run first to inspect sidecars and quota impact
python scripts/youtube-queue-upload.py --queue ./queue --dry-run

# Live upload after human Gate 6 sign-off
python scripts/youtube-queue-upload.py --queue ./queue
```

## References

- `references/metadata-schema.json` — Complete JSON Schema & annotated Shorts sidecar example.
