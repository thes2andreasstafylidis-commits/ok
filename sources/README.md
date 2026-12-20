# Sources: turning books and PDFs into readable Markdown

Long files are often read only at the start and end, and the middle gets skipped. To prevent that, every source is converted to Markdown, split into parts small enough to read in full, and listed on a checklist. A presentation is not outlined until every part is ticked.

## Folder layout

```
sources/
  <presentation-name>/
    raw/              originals: PDF, EPUB, DOCX, PPTX, data files
    md/
      <source-name>/
        part-01.md    about 15 pages each
        part-02.md
        ...
        CHECKLIST.md  every part, with pages, word count, read tick and summary
```

## Converting

```bash
python3 tools/source_to_md.py sources/<presentation-name>/raw/<file>.pdf
```

- **PDF:** converted page by page and split into parts of 15 pages (change with `--pages 10`). Each page is marked `<!-- page 37 -->`, so quotes can be cited with a page number.
- **EPUB and DOCX:** converted with pandoc and split into parts of about 6,000 words, at headings where possible.
- **PPTX (old slides):** not converted by the script. Give it to Claude directly; the slide text is extracted with the slides skill.
- **Scanned PDFs (images, no text):** the script warns when a page has almost no text. Those pages need OCR first.
- **Data (Excel, CSV, JASP or SPSS output):** keep in `raw/` and do not convert. Claude reads it directly.

## The reading rule (for Claude)

1. Open `CHECKLIST.md` and read **every** part, in order. Do not skip any.
2. After each part, tick it and write 2–3 lines: the main points, useful numbers and quotes **with page numbers**, and anything usable as a big-number or story slide.
3. Pages flagged as possibly scanned are listed. Say so instead of guessing their content.
4. Only when every box is ticked, write the outline in the brief.
