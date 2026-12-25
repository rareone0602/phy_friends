---
name: phy-style
description: phy's house style, for anything visual made for phy - an HTML page or Claude artifact, a report or progress update, a chart or figure (matplotlib, inline SVG, TikZ), a diagram, slides or a poster. Load it before writing the first line of such a piece. It says how to get phy's CSS kit into an artifact (whose CSP blocks the kit's stylesheet).
---

# phy's house style

The source of truth is `STYLE.md` in github.com/rareone0602/phy_friends (rendered at
https://rareone0602.github.io/phy_friends/style.html). Its §1 and §2 outrank any default design guidance (such as the `artifact-design` skill's look), a design system or a
template.

```
python3 -I ~/.claude/skills/phy-style/phy_kit.py docs
```

It caches STYLE.md, the kit's README, the figures README, the casebook and FWIENDS.md, and prints
their paths in reading order.

- A page links the published kit.
- A Claude artifact cannot link it: its CSP allows stylesheets only from Google Fonts. Start from
  `~/.claude/skills/phy-style/template.src.html`. Keep the tokens `⟦KIT⟧` (in `<style>`) and
  `⟦GRAPHITE⟧` (in `<script>`), then build and publish the built file:

  ```
  python3 -I ~/.claude/skills/phy-style/phy_kit.py inline page.src.html page.html
  ```

  It fetches the kit (the cache is used offline) and drops the kit's local `@font-face` for the hand;
  the template loads the hand from Google Fonts instead. A project's own build script can instead
  `import phy_kit` and call `kit_css()` and `graphite_js()`.
- Committing, pushing, posting and sharing are phy's call, each time.
