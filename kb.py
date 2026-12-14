"""Kavach knowledge base retrieval — simple keyword search over kb/*.md.

The Gemini brain must answer facts (1930, filing steps, 112/181, Zero
FIR...) from these verified chunks, not from free imagination. Offline
mode retrieves from the same files. No embeddings, no network, no
logging of the story.
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).parent
KB_DIR = ROOT / "kb"

_STOP = {
    "the", "a", "an", "is", "are", "was", "were", "i", "me", "my", "to",
    "of", "in", "on", "and", "or", "hai", "hain", "mera", "meri", "mujhe",
    "kya", "ka", "ki", "ke", "se", "par", "ne", "ko", "ek", "yeh", "ye",
    "है", "हैं", "मेरा", "मेरी", "मुझे", "क्या", "का", "की", "के", "से",
    "पर", "ने", "को", "एक", "यह",
}
_TOKEN = re.compile(r"[a-z0-9]+|[\u0900-\u097F]+")

_chunks: list[dict] | None = None


def _tokens(text: str) -> set[str]:
    return {t for t in _TOKEN.findall(str(text).lower())
            if len(t) > 2 and t not in _STOP}


def load_chunks() -> list[dict]:
    """Each ## section of each kb/*.md (except README) is one chunk."""
    global _chunks
    if _chunks is not None:
        return _chunks
    chunks = []
    if KB_DIR.is_dir():
        for path in sorted(KB_DIR.glob("*.md")):
            if path.name == "README.md":
                continue
            title = path.stem
            section, body = None, []
            for line in path.read_text(encoding="utf-8").splitlines():
                if line.startswith("# "):
                    title = line[2:].strip()
                elif line.startswith("## "):
                    if section:
                        chunks.append(_chunk(path.name, title, section, body))
                    section, body = line[3:].strip(), []
                elif section:
                    body.append(line)
            if section:
                chunks.append(_chunk(path.name, title, section, body))
    _chunks = chunks
    return chunks


def _chunk(file: str, title: str, section: str, body: list[str]) -> dict:
    text = "\n".join(body).strip()
    return {"source": f"kb/{file}", "title": title, "section": section,
            "text": text, "tokens": _tokens(section + " " + text)}


def retrieve(query: str, limit: int = 3) -> list[dict]:
    """Top chunks by keyword overlap. Deterministic; ties keep file order."""
    q = _tokens(query)
    if not q:
        return []
    scored = []
    for i, chunk in enumerate(load_chunks()):
        score = len(q & chunk["tokens"])
        if score:
            scored.append((-score, i, chunk))
    scored.sort(key=lambda x: (x[0], x[1]))
    return [{"source": c["source"], "section": c["section"],
             "text": c["text"]} for _, _, c in scored[:limit]]


def grounding_block(chunks: list[dict]) -> str:
    if not chunks:
        return ""
    parts = ["VERIFIED KNOWLEDGE BASE (answer facts ONLY from this; "
             "if it does not cover something, say you do not know):"]
    for c in chunks:
        parts.append(f"[{c['source']} — {c['section']}]\n{c['text']}")
    return "\n\n".join(parts)
