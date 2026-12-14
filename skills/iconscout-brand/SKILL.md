---
name: iconscout-brand
description: Put IconScout Icons, Illustrations and Lottie Animations in a project's own brand colours with a saved IconScout colour palette, and generate new assets in the style of a pack with IconScout AI, using the pack's own items as the reference. Reads the brand colours from the project (CSS variables, Tailwind config, design tokens), reuses or saves one palette, previews the recoloured set and downloads it recoloured. Use when the user asks for assets "in our colours", "on brand" or in a hex colour, mentions a brand palette or colour palette, or when they want a new asset in the style of a pack or set ("the 2027 icon in this pack's style") or a locked set is missing a concept, so one should be generated to match it.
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

## Making a new asset in a set's style

Use this when the user wants something the set doesn't have ("the 2027 3D Icon in this pack's
style"), or when the locked set has no match for a concept.

**1. The set the user named is the only source.** If the user gave a pack (a link like
`iconscout.com/3d-icon-pack/happy-new-year-3d-icon-pack_103230`, or its identifier), take the
identifier from the end of the URL and call `list_pack_assets(identifier=...)`. Every reference
and every style cue comes from that pack's items. Don't call `list_related_assets`, and don't use
the contributor's other packs or "similar" assets: they can look nothing like this pack. With no
pack named, the set is the lock in `iconscout.json`, and its `packs` are the source.

**2. Check the set first.** If it already has the concept, or something close, show it before
generating anything. A pack of "2022" numerals has no "2027", so say so and offer to make one.

**3. Choose one reference from the set.** Pick the item closest in shape to what's wanted: for
"2027", the pack's "2022" numeral block, not its balloons or characters. Look at its `preview`
yourself (download it and read it, or call `get_asset(slug, ai_metadata=true)`), and name the
reference to the user.

**4. Write the prompt from that reference.** Say what stays and what changes. Name the colours,
material, lighting, camera angle and composition you see, then the one change: "Same 3D block as
the reference: blue rounded frame, pink flip tiles, blue numerals, soft clay material, studio
light, three-quarter view, white background. Change the digits to 2027. Nothing else." A generic
description ("glossy 3D numerals, balloons") gives a generic image that matches nothing in the pack.

**5. Generate with the reference attached.**

```
generate_with_ai(prompt="...", asset="3d", reference_image_url="<the reference's preview URL>")
```

- `asset` matches the set: `icon`, `illustration` or `3d` (for 3D Icons).
- `reference_image_url` is the reference's `preview`. The user gave the pack, so its preview is an
  image they gave. Previews are PNGs of 256px or more, within the tool's limits.
- The user picks the model in the picker; don't choose the model or style for them. A model that
  can't take a reference is refused, with the list of models that can. Relay that list.
- It spends AI credits from the connected account, so ask before generating, and say which
  reference you'll use. Videos cost far more than images. Never re-generate while a job is running.

**6. Compare the result with the reference** before calling it done. If the colours, material or
angle drifted, say what drifted and offer one retry with that named in the prompt. Don't present
an off-style result as a match.

**7. Record it** in the lock's `items` with `"source": "ai"` and `"reference": "<slug>"`, so it's
clear it isn't from the set and can be remade from the same reference.

## Gotchas

- A palette applies to the whole asset, so check that the important colour went where it matters
  (the accent on the main shape, not the background).
- Recoloured downloads are new files. Keep the original slug in the lock, so the asset can be
  re-downloaded with a different palette later.
- Brand colours change. Store the palette **id** and the colours in the lock, and when the project's
  tokens change, update the palette (`save_brand_palette` with its `id`) rather than making another.
