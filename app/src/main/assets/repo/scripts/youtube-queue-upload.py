#!/usr/bin/env python3
"""
youtube-queue-upload.py
Safe local YouTube Data API v3 batch uploader.
Reads approved pairs (<slug>.mp4 + <slug>.json) and optional thumbnail (<slug>.jpg/.png < 2 MB).
Logs uploaded video IDs to uploaded_log.json to prevent duplicate uploads.

Install deps (free):
  pip install google-api-python-client google-auth-oauthlib google-auth-httplib2

Usage:
  python scripts/youtube-queue-upload.py --queue ./queue --dry-run
  python scripts/youtube-queue-upload.py --queue ./queue
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
MAX_THUMB_BYTES = 2 * 1024 * 1024  # 2 MB YouTube limit
RFC3339_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$")
REQUIRED_FIELDS = [
    "title",
    "description",
    "tags",
    "categoryId",
    "privacyStatus",
    "containsSyntheticMedia",
    "defaultLanguage",
]


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, data: Any) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def validate_publish_at(value: str) -> str | None:
    if not RFC3339_RE.match(value):
        return f"publishAt '{value}' must be RFC 3339 (e.g. 2027-01-15T14:30:00Z)"
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return f"publishAt '{value}' is not a valid calendar timestamp"
    if parsed.tzinfo is None:
        return f"publishAt '{value}' must include timezone offset or 'Z'"
    return None


def validate_sidecar(meta: dict[str, Any], slug: str) -> list[str]:
    errs: list[str] = []
    for key in REQUIRED_FIELDS:
        if key not in meta:
            errs.append(f"Missing required field '{key}'")
    title = str(meta.get("title", ""))
    if not (5 <= len(title) <= 100):
        errs.append(f"title length {len(title)} must be 5..100 chars")
    publish_at = meta.get("publishAt")
    if publish_at:
        if meta.get("privacyStatus") != "private":
            errs.append("publishAt requires privacyStatus='private'")
        ts_err = validate_publish_at(str(publish_at))
        if ts_err:
            errs.append(ts_err)
    if not isinstance(meta.get("containsSyntheticMedia"), bool):
        errs.append("containsSyntheticMedia must be boolean true/false")
    if not meta.get("humanReviewed", False):
        errs.append(f"{slug}: humanReviewed is not true (required for policy compliance)")
    return errs


def find_thumbnail(queue_dir: Path, slug: str) -> Path | None:
    for ext in (".jpg", ".jpeg", ".png"):
        p = queue_dir / f"{slug}{ext}"
        if p.exists():
            if p.stat().st_size > MAX_THUMB_BYTES:
                raise ValueError(f"Thumbnail {p.name} exceeds 2 MB limit ({p.stat().st_size} bytes)")
            return p
    return None


def get_authenticated_service(client_secret_path: Path, token_path: Path):
    try:
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from googleapiclient.discovery import build
    except ImportError as exc:
        raise RuntimeError(
            "Missing Google API libraries. Run: pip install google-api-python-client google-auth-oauthlib google-auth-httplib2"
        ) from exc

    if not client_secret_path.exists():
        raise FileNotFoundError(
            f"OAuth client secret not found at {client_secret_path}. "
            "Download Desktop OAuth credentials from Google Cloud Console and keep it gitignored. "
            "Tip: Set OAuth consent screen to 'In production' so refresh tokens do not expire every 7 days."
        )

    creds = None
    if token_path.exists():
        creds = Credentials.from_authorized_user_file(str(token_path), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(str(client_secret_path), SCOPES)
            creds = flow.run_local_server(port=0)
        token_path.write_text(creds.to_json(), encoding="utf-8")

    return build("youtube", "v3", credentials=creds)


def main() -> int:
    parser = argparse.ArgumentParser(description="Safe local YouTube queue uploader")
    parser.add_argument("--queue", default="./queue", help="Folder containing <slug>.mp4 + <slug>.json pairs")
    parser.add_argument("--client-secret", default=os.getenv("YOUTUBE_CLIENT_SECRET_PATH", "./client_secret.json"))
    parser.add_argument("--token", default=os.getenv("YOUTUBE_TOKEN_PATH", "./token.json"))
    parser.add_argument("--log", default="./uploaded_log.json")
    parser.add_argument("--dry-run", action="store_true", help="Validate pairs without uploading")
    args = parser.parse_args()

    queue_dir = Path(args.queue)
    if not queue_dir.exists():
        print(f"ERROR: Queue folder not found: {queue_dir}")
        return 1

    log_path = Path(args.log)
    uploaded: dict[str, Any] = load_json(log_path, {})

    pairs = sorted(queue_dir.glob("*.mp4"))
    if not pairs:
        print(f"No .mp4 files found in {queue_dir}. Nothing to upload.")
        return 0

    pending = []
    for mp4 in pairs:
        slug = mp4.stem
        if slug in uploaded:
            print(f"[SKIP] {slug} already uploaded as video ID {uploaded[slug].get('videoId')}")
            continue
        sidecar = queue_dir / f"{slug}.json"
        if not sidecar.exists():
            print(f"[ERR]  {slug}: missing sidecar {sidecar.name}")
            return 1
        meta = load_json(sidecar, {})
        errs = validate_sidecar(meta, slug)
        if errs:
            print(f"[ERR]  {slug}: " + "; ".join(errs))
            return 1
        try:
            thumb = find_thumbnail(queue_dir, slug)
        except ValueError as exc:
            print(f"[ERR]  {slug}: {exc}")
            return 1
        pending.append((slug, mp4, meta, thumb))

    if not pending:
        print("All queued files are already uploaded.")
        return 0

    print(f"Quota estimate: {len(pending)} upload(s) x 1,600 units = {len(pending) * 1600} / 10,000 daily free units.")

    if args.dry_run:
        for slug, mp4, meta, thumb in pending:
            print(
                f"[DRY]  {slug} | title='{meta['title']}' | privacy={meta['privacyStatus']} "
                f"| publishAt={meta.get('publishAt')} | synthetic={meta['containsSyntheticMedia']} "
                f"| thumb={thumb.name if thumb else 'none'}"
            )
        return 0

    try:
        youtube = get_authenticated_service(Path(args.client_secret), Path(args.token))
    except (FileNotFoundError, RuntimeError) as exc:
        print(f"ERROR: {exc}")
        return 1
    from googleapiclient.http import MediaFileUpload

    for slug, mp4, meta, thumb in pending:
        body: dict[str, Any] = {
            "snippet": {
                "title": meta["title"],
                "description": meta["description"],
                "tags": meta["tags"],
                "categoryId": str(meta["categoryId"]),
                "defaultLanguage": meta["defaultLanguage"],
            },
            "status": {
                "privacyStatus": meta["privacyStatus"],
                "selfDeclaredMadeForKids": False,
                "containsSyntheticMedia": bool(meta["containsSyntheticMedia"]),
            },
        }
        if meta.get("publishAt"):
            body["status"]["publishAt"] = meta["publishAt"]

        print(f"[UP]   Uploading {mp4.name}...")
        req = youtube.videos().insert(
            part="snippet,status",
            body=body,
            media_body=MediaFileUpload(str(mp4), chunksize=-1, resumable=True),
        )
        response = None
        while response is None:
            _, response = req.next_chunk()

        video_id = response["id"]
        print(f"[OK]   {slug} -> https://youtu.be/{video_id}")

        if thumb:
            youtube.thumbnails().set(
                videoId=video_id,
                media_body=MediaFileUpload(str(thumb)),
            ).execute()
            print(f"[OK]   Thumbnail attached: {thumb.name}")

        uploaded[slug] = {
            "videoId": video_id,
            "title": meta["title"],
            "publishAt": meta.get("publishAt"),
            "containsSyntheticMedia": bool(meta["containsSyntheticMedia"]),
        }
        save_json(log_path, uploaded)

    return 0


if __name__ == "__main__":
    sys.exit(main())
