# Sport Science Shorts — παραγωγή short videos από έρευνες

## Χρήση
1. Βάλε το PDF της έρευνας στο `papers/`.
2. Τρέξε `/research-video papers/<αρχείο>.pdf` (προαιρετικά `--lang el`, `--lang en` ή `--lang el,en`. Προεπιλογή: `el,en`).
3. Το πακέτο βγαίνει στο `videos/<ημερομηνία>-<slug>/`. Ξεκίνα από το `00-PACKAGE.md`.

## Δομή
- `research-to-short-video.md` — οι κανόνες ύφους, δομής, χρωμάτων και ψυχολογίας. Πηγή αλήθειας για όλους τους agents.
- `.claude/skills/research-video/SKILL.md` — ο orchestrator.
- `.claude/agents/` — sub-agents:
  - `research-extractor` → `01-research-card.md`
  - `story-scriptwriter` → `02-script.<lang>.md`
  - `visual-director` → `03-storyboard.md`, `04-scenes.json`, `04-cover.md`
  - `social-copywriter` → `05-captions.<lang>.md`
  - `science-fact-checker` → `06-qa-report.md`
  - `video-renderer` → `<slug>.<lang>.mp4`, `preview.<lang>.png`
- `render/` — Remotion renderer + Piper TTS (`node render.mjs <φάκελος> el en`). Templates σκηνών: `render/TEMPLATES.md`.

## Κανόνες
- Κανένας αριθμός χωρίς πηγή σελίδας από το PDF.
- Χωρίς εισαγωγή/βιβλιογραφία. Μόνο θέμα, δείγμα, μεθοδολογία, εργαλεία, αποτελέσματα, πρακτική εφαρμογή.
- FOMO μέσα από τη χρησιμότητα της γνώσης, ποτέ με υπερβολή ή ψευδείς ισχυρισμούς.
