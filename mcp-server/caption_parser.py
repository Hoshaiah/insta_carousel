"""
Python port of Rails CaptionParser service.
Parses caption.md files into title, caption, hashtags, and slide descriptions.
"""

import re
from pathlib import Path


def parse_caption_file(file_path: str) -> dict:
    """Read and parse a caption.md file."""
    path = Path(file_path)
    if not path.exists():
        return {"title": None, "caption": None, "hashtags": None, "slide_descriptions": {}}
    content = path.read_text(encoding="utf-8")
    return parse(content)


def parse(content: str) -> dict:
    """Parse markdown content into structured caption data."""
    return {
        "title": _extract_title(content),
        "slide_descriptions": _extract_slide_descriptions(content),
        "caption": _extract_caption(content),
        "hashtags": _extract_hashtags(content),
    }


def _extract_title(content: str) -> str | None:
    match = re.search(r"^#\s+(.+)", content, re.MULTILINE)
    if match:
        return match.group(1).strip()
    lines = content.strip().splitlines()
    if lines:
        return lines[0].strip()
    return None


def _extract_slide_descriptions(content: str) -> dict:
    descriptions = {}
    for match in re.finditer(r"##\s*Slide\s+(\d+)\s*\n(.*?)(?=##|\Z)", content, re.DOTALL | re.IGNORECASE):
        num = int(match.group(1))
        descriptions[num] = match.group(2).strip()
    return descriptions


def _extract_caption(content: str) -> str | None:
    section = _extract_section(content, "Caption") or _extract_section(content, "Instagram Caption")
    if not section:
        return None
    # Remove trailing hashtag block
    return re.sub(r"\n*#[\w#\s]+\Z", "", section).strip()


def _extract_hashtags(content: str) -> str | None:
    section = _extract_section(content, "Hashtags") or _extract_section(content, "Tags")
    if section:
        return section.strip()
    # Fall back to extracting hashtags from caption section
    caption_section = _extract_section(content, "Caption") or _extract_section(content, "Instagram Caption")
    if not caption_section:
        return None
    match = re.search(r"((?:#\w+\s*)+)\Z", caption_section)
    if match:
        return match.group(1).strip()
    return None


def _extract_section(content: str, heading: str) -> str | None:
    pattern = rf"##\s*{re.escape(heading)}\s*\n(.*?)(?=\n##|\Z)"
    match = re.search(pattern, content, re.DOTALL | re.IGNORECASE)
    if match:
        return match.group(1).strip()
    return None


def title_from_folder_name(folder_name: str) -> str:
    """Convert folder name to a title (like Rails titleize)."""
    # Replace hyphens and underscores with spaces
    name = re.sub(r"[-_]", " ", folder_name)
    # Title case each word
    return name.title()
