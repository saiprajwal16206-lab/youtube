#!/usr/bin/env python3
"""One-time helper: turn a Google OAuth client JSON into GitHub Action secrets.

Run this on YOUR computer (not in CI):

    pip install google-auth-oauthlib
    python3 scripts/youtube_auth.py path/to/client_secret.json

A browser window opens for the Google consent screen. Sign in with the
YouTube channel you want to upload to and approve access. The script prints
three values; copy them into repo secrets:

    YOUTUBE_CLIENT_ID
    YOUTUBE_CLIENT_SECRET
    YOUTUBE_REFRESH_TOKEN

The refresh token is a password for your channel - treat it like one. Never
commit it. It stays valid until you revoke access in your Google account.
"""
import json
import sys

from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",   # upload new videos
    "https://www.googleapis.com/auth/youtube.force-ssl", # edit titles/descriptions of existing videos
]


def main():
    if len(sys.argv) != 2:
        raise SystemExit("usage: python3 scripts/youtube_auth.py <client_secret.json>")
    flow = InstalledAppFlow.from_client_secrets_file(sys.argv[1], SCOPES)
    creds = flow.run_local_server(port=0, prompt="consent")
    if not creds.refresh_token:
        raise SystemExit("No refresh token returned. Revoke access in your Google account and try again.")
    print("\nAdd these as repository secrets (Settings -> Secrets and variables -> Actions):\n")
    print(json.dumps({
        "YOUTUBE_CLIENT_ID": creds.client_id,
        "YOUTUBE_CLIENT_SECRET": creds.client_secret,
        "YOUTUBE_REFRESH_TOKEN": creds.refresh_token,
    }, indent=2))
    print("\nKeep these values private. They allow uploads to your YouTube channel.\n")


if __name__ == "__main__":
    main()
