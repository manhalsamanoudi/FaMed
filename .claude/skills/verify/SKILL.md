---
name: verify
description: Run FitFürFaMed locally and check a change in the browser pane (no access code needed).
---

# FitFürFaMed prüfen

**Start:** `preview_start` with `{name: "dev-offen"}` (from `.claude/launch.json`) → http://localhost:3002, no access code required. Never start the dev server through the shell.

**Pages worth opening**
- `/` – animated illustration. The clock in the chat window ticks every second; read it twice, 3 s apart.
- `/pruefungssituationen`, `/so-funktionierts`, `/bewertung` – the three info pages.
- `/station/<typ>` – case cards. `typ` is one of `anamnese`, `aufklaerung`, `vorstellung`, `arztbrief`.
- `/training/<id>` – a training run. Take the ids from the links on the station page.
- `/zugang` – login page. The dark panel only shows from 768 px wide (`resize_window` 1100×760).

**Checks that have proven useful**
- **Horizontal scroll:** open each page in a hidden iframe at 390 and 1280 px and compare `scrollWidth` with `innerWidth`.
- **Dark mode:** `resize_window` with `colorScheme: "dark"`. Afterwards reset with `preset: "desktop"`.
- **Fonts:** list the `@font-face` rules and `document.fonts` and look at `unicodeRange` and `status`.

**Gotchas**
- Screenshots often catch fade-in animations halfway; wait 2–3 s or take a second screenshot.
- Scrolling with `coordinate` needs a screenshot first.
- **Do not press „Station starten“.** It uses the microphone and a paid AI session.
- Never enter access codes yourself.
