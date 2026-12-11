#!/usr/bin/env python3
"""Update the title/description of an existing YouTube video.

    python3 scripts/youtube_update.py --id VIDEO_ID --title "New title" [--description "..."]
Uses the same YOUTUBE_* secrets as youtube_upload.py.
"""
import argparse
import os

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--id", required=True)
    p.add_argument("--title", required=True)
    p.add_argument("--description", default="A faceless short made in code. #shorts")
    args = p.parse_args()
    creds = Credentials(
        token=None,
        refresh_token=os.environ["YOUTUBE_REFRESH_TOKEN"],
        client_id=os.environ["YOUTUBE_CLIENT_ID"],
        client_secret=os.environ["YOUTUBE_CLIENT_SECRET"],
        token_uri="https://oauth2.googleapis.com/token",
        scopes=SCOPES,
    )
    youtube = build("youtube", "v3", credentials=creds, cache_discovery=False)
    youtube.videos().update(
        part="snippet",
        body={
            "id": args.id,
            "snippet": {
                "title": args.title[:100],
                "description": args.description[:5000],
                "categoryId": "27",
            },
        },
    ).execute()
    print(f"Updated https://www.youtube.com/watch?v={args.id}")
    print(f"Title: {args.title}")


if __name__ == "__main__":
    main()
