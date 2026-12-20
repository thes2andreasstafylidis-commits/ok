#!/usr/bin/env python3
"""Convert a book or PDF into Markdown parts plus a reading checklist.

Usage:
    python3 tools/source_to_md.py <file> [--pages 15] [--words 6000] [--out DIR]

PDF  -> pdftotext (poppler), one marked page at a time, parts of N pages.
EPUB/DOCX -> pandoc to Markdown, parts of about N words, split at headings.
Output goes to <presentation>/md/<source-name>/ when the file is in a raw/
folder, otherwise next to the file. Needs: pdftotext and/or pandoc.
"""
import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

LOW_TEXT_WORDS = 20  # pages with fewer words are flagged as possibly scanned


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def pdf_pages(path):
    if not shutil.which("pdftotext"):
        sys.exit("pdftotext not found: install poppler-utils")
    text = run(["pdftotext", "-layout", "-enc", "UTF-8", str(path), "-"])
    pages = text.split("\f")
    if pages and not pages[-1].strip():
        pages.pop()
    return pages


def clean(page):
    lines = [ln.rstrip() for ln in page.splitlines()]
    out = "\n".join(lines).strip()
    out = re.sub(r"(\w)-\n(\w)", r"\1\2", out)  # join hyphenated line breaks
    return re.sub(r"\n{3,}", "\n\n", out)


def pdf_parts(path, per_part):
    pages = pdf_pages(path)
    parts, flagged = [], []
    for start in range(0, len(pages), per_part):
        chunk = pages[start:start + per_part]
        body = []
        for i, page in enumerate(chunk, start=start + 1):
            txt = clean(page)
            if len(txt.split()) < LOW_TEXT_WORDS:
                flagged.append(i)
            body.append(f"<!-- page {i} -->\n\n{txt}\n")
        label = f"pages {start + 1}–{start + len(chunk)}"
        parts.append((label, "\n".join(body)))
    return parts, flagged, len(pages)


def pandoc_parts(path, max_words):
    if not shutil.which("pandoc"):
        sys.exit("pandoc not found: install pandoc")
    md = run(["pandoc", str(path), "-t", "gfm", "--wrap=none"])
    blocks = []
    for block in re.split(r"(?m)^(?=#{1,3} )", md):
        if not block.strip():
            continue
        if len(block.split()) <= max_words:
            blocks.append(block)
            continue
        # a section longer than one part: split it at paragraph breaks
        piece, n = [], 0
        for para in re.split(r"(?<=\n)\n", block):
            if piece and n + len(para.split()) > max_words:
                blocks.append("".join(piece))
                piece, n = [], 0
            piece.append(para + "\n")
            n += len(para.split())
        if piece:
            blocks.append("".join(piece))
    parts, cur, words = [], [], 0
    for block in blocks:
        n = len(block.split())
        if cur and words + n > max_words:
            parts.append(cur)
            cur, words = [], 0
        cur.append(block)
        words += n
    if cur:
        parts.append(cur)
    out = []
    for p in parts:
        text = "".join(p).strip()
        head = re.search(r"(?m)^#{1,3} (.+)$", text)
        label = f"from: {head.group(1)[:60]}" if head else "continues: " + " ".join(text[:40].split()).replace("|", "/") + "…"
        out.append((label, text + "\n"))
    return out, [], None


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("file", type=Path)
    ap.add_argument("--pages", type=int, default=15, help="PDF pages per part")
    ap.add_argument("--words", type=int, default=6000, help="words per part (EPUB/DOCX)")
    ap.add_argument("--out", type=Path, help="output folder")
    a = ap.parse_args()

    src = a.file
    if not src.is_file():
        sys.exit(f"not found: {src}")
    ext = src.suffix.lower()
    if ext == ".pdf":
        parts, flagged, total = pdf_parts(src, a.pages)
    elif ext in (".epub", ".docx", ".odt", ".html", ".htm"):
        parts, flagged, total = pandoc_parts(src, a.words)
    else:
        sys.exit(f"unsupported type {ext}: use PDF, EPUB, DOCX, ODT or HTML")

    if a.out:
        out = a.out
    elif src.parent.name == "raw":
        out = src.parent.parent / "md" / src.stem
    else:
        out = src.parent / f"{src.stem}-md"
    out.mkdir(parents=True, exist_ok=True)

    rows = []
    for n, (label, text) in enumerate(parts, start=1):
        name = f"part-{n:02d}.md"
        (out / name).write_text(f"# {src.stem} — part {n} ({label})\n\n{text}", encoding="utf-8")
        rows.append(f"| [ ] | [{name}]({name}) | {label} | {len(text.split()):,} | |")

    pages_line = f"Pages: {total}. " if total else ""
    flag_line = (
        f"\n**Possibly scanned, little or no text (needs OCR):** pages {', '.join(map(str, flagged))}\n"
        if flagged else ""
    )
    checklist = (
        f"# Reading checklist: {src.name}\n\n"
        f"{pages_line}Parts: {len(parts)}. Read every part in order; tick it and summarise it before outlining.\n"
        f"{flag_line}\n"
        "| Read | Part | Covers | Words | Summary (main points, numbers and quotes with page numbers, slide ideas) |\n"
        "|---|---|---|---|---|\n" + "\n".join(rows) + "\n"
    )
    (out / "CHECKLIST.md").write_text(checklist, encoding="utf-8")
    print(f"{len(parts)} parts written to {out}")
    if flagged:
        print(f"warning: {len(flagged)} page(s) with little text, possibly scanned: {flagged[:20]}")


if __name__ == "__main__":
    main()
