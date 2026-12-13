#!/usr/bin/env python3
"""Upload a rendered short to YouTube with the Data API v3.

Credentials come from the repo secrets YOUTUBE_CLIENT_ID,
YOUTUBE_CLIENT_SECRET and YOUTUBE_REFRESH_TOKEN (see youtube_auth.py).

    python3 scripts/youtube_upload.py --file renders/short.mp4 \
        --topic "What if you swallow gum?" --style inside-out --privacy private
"""
import argparse
import os
import sys

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def make_credentials():
    client_id = os.environ.get("YOUTUBE_CLIENT_ID")
    client_secret = os.environ.get("YOUTUBE_CLIENT_SECRET")
    refresh_token = os.environ.get("YOUTUBE_REFRESH_TOKEN")
    missing = [name for name, value in (
        ("YOUTUBE_CLIENT_ID", client_id),
        ("YOUTUBE_CLIENT_SECRET", client_secret),
        ("YOUTUBE_REFRESH_TOKEN", refresh_token),
    ) if not value]
    if missing:
        raise SystemExit("Missing secrets: " + ", ".join(missing))
    return Credentials(
        token=None,
        refresh_token=refresh_token,
        client_id=client_id,
        client_secret=client_secret,
        token_uri="https://oauth2.googleapis.com/token",
        scopes=SCOPES,
    )


def metadata(topic, style, privacy):
    clean_topic = topic.strip().rstrip("?.")
    tag = "".join(ch for ch in style if ch.isalnum())
    title = clean_topic if clean_topic.lower().endswith("#shorts") else f"{clean_topic} #shorts"
    description = (
        f"{topic}\n\n"
        "A narrated faceless short made entirely in code: local AI voice, "
        "word-synced captions and original animation.\n\n"
        f"#shorts #{tag} #faceless"
    )
    tags = ["shorts", "faceless", tag] + [w for w in clean_topic.lower().split() if len(w) > 3][:5]
    body = {
        "snippet": {
            "title": title[:100],
            "description": description[:5000],
            "tags": tags[:8],
            "categoryId": "27",  # Education
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
            "embeddable": True,
        },
    }
    return body, title


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--file", required=True, help="path to the rendered MP4")
    p.add_argument("--topic", required=True)
    p.add_argument("--style", default="deep-dive")
    p.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    p.add_argument("--description", default=None, help="override the generated description (credits go here)")
    p.add_argument("--thumbnail", default=None)
    args = p.parse_args()

    if not os.path.isfile(args.file):
        raise SystemExit(f"Video not found: {args.file}")

    creds = make_credentials()
    youtube = build("youtube", "v3", credentials=creds, cache_discovery=False)
    body, title = metadata(args.topic, args.style, args.privacy)
    if args.description:
        body["snippet"]["description"] = args.description[:5000]

    media = MediaFileUpload(args.file, mimetype="video/mp4", resumable=True, chunksize=4 * 1024 * 1024)
    request = youtube.videos().insert(
        part="snippet,status",
        body=body,
        media_body=media,
        notifySubscribers=False,
    )
    response = None
    while response is None:
        try:
            status, response = request.next_chunk()
        except Exception as exc:
            message = str(exc)
            if "uploadLimitExceeded" in message or "exceeded the number of videos" in message:
                print("::warning::YouTube daily upload limit reached. The MP4 is kept in the artifact "
                      "and a later scheduled run will try again.", file=sys.stderr)
                return
            raise
        if status:
            print(f"Uploaded {int(status.progress() * 100)}%", flush=True)

    video_id = response["id"]
    print(f"Uploaded: {title}")
    print(f"https://www.youtube.com/watch?v={video_id}")
    print(f"Privacy: {args.privacy}")

    if args.thumbnail and os.path.isfile(args.thumbnail):
        try:
            youtube.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(args.thumbnail)).execute()
            print("Thumbnail set")
        except Exception as exc:  # a failed thumbnail must not fail the upload
            print(f"::warning::Thumbnail upload failed: {exc}", file=sys.stderr)


if __name__ == "__main__":
    main()
