"""
MCP Server for InstaCarousel bulk post creation & scheduling.

Wraps the Rails API into high-level tools for Claude Code.
Runs via STDIO transport inside Docker.
"""

import os
import re
import sys
from datetime import datetime, timedelta
from pathlib import Path

import httpx
from mcp.server.fastmcp import FastMCP

from caption_parser import parse_caption_file, title_from_folder_name

# Rails API base URL (inside Docker network)
API_BASE = os.environ.get("API_BASE_URL", "http://web:3000/api/v1")

# Project root inside the container (bind-mounted)
RAILS_ROOT = Path("/rails")

# Image extensions to look for
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

# HTTP client with reasonable timeouts
client = httpx.Client(base_url=API_BASE, timeout=30.0)

mcp = FastMCP("insta-carousel")


def _api_get(path: str, params: dict | None = None) -> dict | list:
    """GET request to Rails API."""
    resp = client.get(path, params=params)
    resp.raise_for_status()
    return resp.json()


def _api_post(path: str, json: dict | None = None) -> dict:
    """POST request to Rails API with JSON body."""
    resp = client.post(path, json=json)
    resp.raise_for_status()
    return resp.json()


def _api_post_file(path: str, file_path: Path) -> dict:
    """POST multipart file upload to Rails API."""
    content_type = "image/png"
    suffix = file_path.suffix.lower()
    if suffix in (".jpg", ".jpeg"):
        content_type = "image/jpeg"
    elif suffix == ".webp":
        content_type = "image/webp"

    with open(file_path, "rb") as f:
        files = {"image": (file_path.name, f, content_type)}
        resp = client.post(path, files=files)
    resp.raise_for_status()
    return resp.json()


def _resolve_folder(folder_path: str) -> Path:
    """Resolve a folder path relative to project root inside the container."""
    p = Path(folder_path)
    if p.is_absolute():
        return p
    return RAILS_ROOT / folder_path


def _find_images(folder: Path) -> list[Path]:
    """Find and sort image files in a folder."""
    images = [f for f in folder.iterdir() if f.is_file() and f.suffix.lower() in IMAGE_EXTENSIONS]
    images.sort(key=lambda f: f.name)
    return images


# ---------------------------------------------------------------------------
# MCP Tools
# ---------------------------------------------------------------------------


@mcp.tool()
def list_accounts() -> str:
    """List all Instagram accounts with their IDs, usernames, and connection status."""
    data = _api_get("/instagram_accounts")
    lines = []

    for group in data.get("groups", []):
        lines.append(f"--- Group: {group['name']} ---")
        for acct in group.get("accounts", []):
            lines.append(
                f"  ID: {acct['id']} | @{acct['username']} | "
                f"Status: {acct['connection_status']} | Posts: {acct.get('post_count', 0)}"
            )

    for acct in data.get("ungrouped", []):
        lines.append(
            f"ID: {acct['id']} | @{acct['username']} | "
            f"Status: {acct['connection_status']} | Posts: {acct.get('post_count', 0)}"
        )

    if not lines:
        return "No Instagram accounts found."
    return "\n".join(lines)


@mcp.tool()
def list_posts(account_id: int, status: str | None = None) -> str:
    """List posts for an Instagram account, optionally filtered by status (draft/scheduled/published/failed).

    Args:
        account_id: The Instagram account ID to list posts for.
        status: Optional filter - one of: draft, scheduled, published, failed.
    """
    params = {"account_id": account_id}
    if status:
        params["status"] = status

    posts = _api_get("/posts", params=params)
    if not posts:
        return f"No posts found for account {account_id}" + (f" with status '{status}'" if status else "") + "."

    lines = []
    for post in posts:
        slide_count = len(post.get("slides", []))
        sched = post.get("scheduled_at", "")
        sched_str = f" | Scheduled: {sched}" if sched else ""
        lines.append(
            f"ID: {post['id']} | {post.get('title', 'Untitled')} | "
            f"Status: {post['status']} | Slides: {slide_count}{sched_str}"
        )
    return "\n".join(lines)


@mcp.tool()
def create_post(
    account_id: int,
    folder_path: str,
    title: str | None = None,
    caption: str | None = None,
    hashtags: str | None = None,
    scheduled_at: str | None = None,
) -> str:
    """Create a single post from a local folder containing images.

    Reads caption.md for metadata if title/caption/hashtags not provided.
    Uploads all image files (jpg, jpeg, png, webp) sorted by filename.

    Args:
        account_id: The Instagram account ID to create the post for.
        folder_path: Path to folder with images, relative to project root (e.g. "JapanesePhrasesCropped/My Post").
        title: Post title. Falls back to caption.md or folder name.
        caption: Instagram caption text. Falls back to caption.md.
        hashtags: Hashtags string. Falls back to caption.md.
        scheduled_at: Optional datetime string to schedule the post (e.g. "2025-01-15 10:00").
    """
    folder = _resolve_folder(folder_path)
    if not folder.exists():
        return f"Error: Folder not found: {folder}"
    if not folder.is_dir():
        return f"Error: Not a directory: {folder}"

    images = _find_images(folder)
    if not images:
        return f"Error: No images found in {folder}"

    # Parse caption.md if present
    caption_file = folder / "caption.md"
    parsed = parse_caption_file(str(caption_file))

    post_title = title or parsed["title"] or title_from_folder_name(folder.name)
    post_caption = caption or parsed["caption"] or ""
    post_hashtags = hashtags or parsed["hashtags"] or ""

    # Create the post
    post_data = {
        "instagram_account_id": account_id,
        "title": post_title,
        "caption": post_caption,
        "hashtags": post_hashtags,
        "folder_name": folder.name,
    }
    if scheduled_at:
        post_data["scheduled_at"] = scheduled_at

    post = _api_post("/posts", json=post_data)
    post_id = post["id"]

    # Upload slides
    uploaded = 0
    for img_path in images:
        try:
            _api_post_file(f"/posts/{post_id}/slides", img_path)
            uploaded += 1
        except httpx.HTTPStatusError as e:
            return (
                f"Error uploading slide {img_path.name} for post {post_id}: "
                f"{e.response.status_code} {e.response.text}\n"
                f"({uploaded}/{len(images)} slides uploaded before failure)"
            )

    status_str = post.get("status", "draft")
    return (
        f"Created post ID {post_id}: \"{post_title}\" | "
        f"{uploaded} slides uploaded | Status: {status_str}"
    )


@mcp.tool()
def bulk_create_posts(
    account_id: int,
    parent_folder: str,
    start_schedule: str | None = None,
    interval_minutes: int = 1440,
) -> str:
    """Create posts from all subfolders in a parent directory.

    Each subfolder becomes a post. If start_schedule is provided, posts are
    scheduled with even spacing.

    Args:
        account_id: The Instagram account ID.
        parent_folder: Path to parent folder containing post subfolders, relative to project root.
        start_schedule: Optional start datetime for scheduling (e.g. "2025-01-15 10:00"). If provided, posts are auto-scheduled.
        interval_minutes: Minutes between scheduled posts (default 1440 = daily).
    """
    parent = _resolve_folder(parent_folder)
    if not parent.exists():
        return f"Error: Parent folder not found: {parent}"
    if not parent.is_dir():
        return f"Error: Not a directory: {parent}"

    # Find subfolders that contain images
    subfolders = sorted(
        [d for d in parent.iterdir() if d.is_dir() and _find_images(d)],
        key=lambda d: d.name,
    )

    if not subfolders:
        return f"No subfolders with images found in {parent}"

    # Parse start schedule if provided
    schedule_time = None
    if start_schedule:
        try:
            schedule_time = datetime.strptime(start_schedule, "%Y-%m-%d %H:%M")
        except ValueError:
            try:
                schedule_time = datetime.fromisoformat(start_schedule)
            except ValueError:
                return f"Error: Invalid date format '{start_schedule}'. Use 'YYYY-MM-DD HH:MM'."

    results = []
    created = 0
    failed = 0

    for i, subfolder in enumerate(subfolders):
        sched_str = None
        if schedule_time:
            post_time = schedule_time + timedelta(minutes=interval_minutes * i)
            sched_str = post_time.strftime("%Y-%m-%d %H:%M")

        # Use relative path from project root for the subfolder
        relative_path = str(subfolder.relative_to(RAILS_ROOT))
        result = create_post(
            account_id=account_id,
            folder_path=relative_path,
            scheduled_at=sched_str,
        )
        results.append(f"[{i + 1}/{len(subfolders)}] {subfolder.name}: {result}")

        if result.startswith("Error"):
            failed += 1
        else:
            created += 1

    summary = f"\nBulk create complete: {created} created, {failed} failed out of {len(subfolders)} folders."
    if schedule_time:
        end_time = schedule_time + timedelta(minutes=interval_minutes * (len(subfolders) - 1))
        summary += f"\nScheduled from {start_schedule} to {end_time.strftime('%Y-%m-%d %H:%M')} ({interval_minutes}min intervals)."

    return "\n".join(results) + "\n" + summary


@mcp.tool()
def schedule_post(post_id: int, scheduled_at: str) -> str:
    """Schedule a post for publishing at a specific time.

    Args:
        post_id: The post ID to schedule.
        scheduled_at: Datetime string (e.g. "2025-01-15 10:00").
    """
    result = _api_post(f"/posts/{post_id}/schedule", json={"scheduled_at": scheduled_at})
    return f"Post {post_id} scheduled for {scheduled_at}. Status: {result.get('status', 'scheduled')}"


@mcp.tool()
def bulk_schedule_posts(
    post_ids: list[int],
    start_at: str,
    interval_minutes: int = 1440,
) -> str:
    """Schedule multiple posts with even spacing between them.

    Args:
        post_ids: List of post IDs to schedule.
        start_at: Start datetime for the first post (e.g. "2025-01-15 10:00").
        interval_minutes: Minutes between each post (default 1440 = daily).
    """
    try:
        start_time = datetime.strptime(start_at, "%Y-%m-%d %H:%M")
    except ValueError:
        try:
            start_time = datetime.fromisoformat(start_at)
        except ValueError:
            return f"Error: Invalid date format '{start_at}'. Use 'YYYY-MM-DD HH:MM'."

    results = []
    scheduled = 0

    for i, pid in enumerate(post_ids):
        post_time = start_time + timedelta(minutes=interval_minutes * i)
        time_str = post_time.strftime("%Y-%m-%d %H:%M")
        try:
            result = schedule_post(post_id=pid, scheduled_at=time_str)
            results.append(f"Post {pid}: {result}")
            scheduled += 1
        except httpx.HTTPStatusError as e:
            results.append(f"Post {pid}: Error {e.response.status_code} - {e.response.text}")

    end_time = start_time + timedelta(minutes=interval_minutes * (len(post_ids) - 1))
    summary = (
        f"\nScheduled {scheduled}/{len(post_ids)} posts "
        f"from {start_at} to {end_time.strftime('%Y-%m-%d %H:%M')} "
        f"({interval_minutes}min intervals)."
    )
    return "\n".join(results) + "\n" + summary


@mcp.tool()
def publish_post_now(post_id: int) -> str:
    """Publish a post immediately (queues it for publishing via Sidekiq).

    Args:
        post_id: The post ID to publish.
    """
    result = _api_post(f"/posts/{post_id}/publish_now")
    return f"Post {post_id} queued for immediate publishing. {result.get('message', '')}"


if __name__ == "__main__":
    mcp.run(transport="stdio")
