# Templates σκηνών για τον renderer

Κάθε σκηνή στο `04-scenes.json` πρέπει να έχει πεδίο `template` και `props`. Όλα τα κείμενα (μέσα και στα `props`) μπορούν να είναι string ή αντικείμενο ανά γλώσσα `{"el": "…", "en": "…"}`.

Χρώματα: `accent`, `groupA`, `groupB`, `alert`, `text`, `muted` (ή hex).
Εικονίδια: `gps`, `brain`, `clipboard`, `stopwatch`, `heart`, `ball`, `chart`, `dumbbell`, `calendar`, `tablet`, `battery`, `run`, `pitch`, `question`.
SFX (`sfx`): `whoosh`, `pop`, `ding`, `heartbeat`, `riser`, `drop`.

Η διάρκεια κάθε σκηνής ορίζεται αυτόματα από τη φωνή (`voiceover`). Προαιρετικά, το `tts` (ανά γλώσσα) δίνει εναλλακτικό κείμενο μόνο για τη φωνή (π.χ. αριθμοί ολογράφως), ενώ οι υπότιτλοι δείχνουν το `voiceover`.

| template | props |
|---|---|
| `hook` | `kicker` (μικρή ετικέτα), `big` (τεράστιο κείμενο/αριθμός), `bigSize` (προεπ. 200), `text`, `color` |
| `title` | `kicker` (π.χ. «ΝΕΑ ΕΡΕΥΝΑ»), `title`, `journal`, `icon` |
| `athletes` | `count` (αριθμός για count-up), `label`, `groups: [{name, count, color}]` (προαιρετικό), `prefix`, `suffix` |
| `tools` | `title`, `items: [{icon, label, color}]` (2–4 items) |
| `timeline` | `title`, `steps: [{label, sub, icon, color}]` (2–4 βήματα) |
| `suspense` | `text` |
| `bars` | `title`, `unit`, `note`, `bars: [{label, value, decimals, unit, prefix, color}]` (2–3 μπάρες, αναλογικές, από 0) |
| `stat` | `value`, `decimals`, `prefix`, `suffix`, `label`, `icon`, `color`, `size` |
| `checklist` | `title`, `items: [string]` (2–4) |
| `caveat` | `text` |
| `cta` | `text`, `handle` |

Σε κάθε σκηνή το `on_screen_text` εμφανίζεται ως ετικέτα στο πάνω μέρος (≤ 6 λέξεις). Οι υπότιτλοι karaoke προκύπτουν από το `voiceover`.

Απόδοση: `cd render && node render.mjs ../videos/<φάκελος> el en`
