---
name: iconscout-brand
description: Put IconScout Icons, Illustrations and Lottie Animations in a project's own brand colours with a saved IconScout colour palette. Reads the brand colours from the project (CSS variables, Tailwind config, design tokens), reuses or saves one palette, previews the recoloured set and downloads it recoloured. Use when the user asks for assets "in our colours", "on brand" or in a hex colour, or mentions a brand palette or colour palette.
---

# IconScout in brand colours

Read the `iconscout` skill's lock first. This skill writes `palette` in `iconscout.json` and
works on assets chosen with that loop.

## When to use a palette, and when not to

- **Monochrome line or glyph icons in a web app**: no palette. Set `fill`/`stroke` to
  `currentColor` and let CSS colour them. That follows themes and dark mode; a recoloured file doesn't.
- **Multi-colour Icons, Illustrations and Lottie Animations**: use a palette. That's what it's for.
- **3D Icons**: palettes don't apply. Choose a 3D Icon pack whose colours already suit the brand.

Recolouring needs a connected account with palette access (a premium plan or the palette trial).
If the tool says access is missing, relay its message as worded.

## The loop

1. **Find the brand colours in the project**, before asking: CSS custom properties (`--primary`,
   `--brand-*`), `tailwind.config.*` theme colours, design-token JSON, or a style guide in the repo.
   Take two to five colours, most important first. Ask the user only if there's nothing to find.
2. **Reuse before creating.** `list_brand_palettes` and look for one whose colours already match.
   Free accounts can save only a few palettes, so don't create a duplicate.
3. **Otherwise save one:** `save_brand_palette(name="<Product> brand", colors=["#2479FF", ...])`.
   To change it later, pass its `id`; default palettes can't be edited.
4. **Write it to the lock**: `"palette": { "id": 123, "name": "Acme brand", "colors": [...] }`.
5. **Preview recoloured.** Run the same filtered searches as the `iconscout` skill with
   `brand_palette_id` added. In clients that show the grid, it opens recoloured. Check contrast
   against the background the assets will sit on, especially for the lightest colour.
6. **Download recoloured:** `download_asset(slug, format, brand_palette_id=<id>)`. It uses download
   quota like any download, so ask first and wait for a yes.

## Gotchas

- A palette applies to the whole asset, so check that the important colour went where it matters
  (the accent on the main shape, not the background).
- Recoloured downloads are new files. Keep the original slug in the lock, so the asset can be
  re-downloaded with a different palette later.
- Brand colours change. Store the palette **id** and the colours in the lock, and when the project's
  tokens change, update the palette (`save_brand_palette` with its `id`) rather than making another.
