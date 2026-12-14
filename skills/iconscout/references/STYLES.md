# Choosing the lock

The lock is a **contributor + style** (and for Illustrations and 3D Icons, a pack). The `styles`
filter takes one of: `line`, `colored-outline`, `dualtone`, `flat`, `glyph`, `gradient`, `rounded`,
`isometric`, `doodle`, `stickers`. Call `list_styles` if unsure.

## Default

| Situation | Lock |
|---|---|
| No plan, or the plan is unknown | `contributors: ["unicons"]`, `styles: ["line"]`, `price: "free"` |
| Dense UI (tables, toolbars, 16–20px) | Unicons `line`, or a `glyph` set if the UI is mostly filled shapes |
| Selected / active states | Same contributor, `glyph` for the active state and `line` for the rest. Check both styles exist in the set first |
| Marketing page, feature grid | `colored-outline`, `dualtone` or `flat`, from one pack |
| Playful or consumer product | `doodle` or `stickers`, one pack |
| Data-heavy or B2B | `line` or `glyph`, one contributor |

## Picking a set by coverage

1. Search packs: `search_assets(query="<domain>", asset="icon", product_type="pack", styles=[...])`.
   Use the product's domain ("user interface", "finance", "ecommerce"), not a single concept.
2. Open the top two or three with `list_pack_assets(identifier=...)`.
3. Count how many concepts from your list each one covers. Prefer the contributor, not just the
   pack: most contributors publish one style across many category packs (Unicons line is spread
   over packs `25612`–`25633`), so the contributor filter covers more than any single pack.
4. Check the grid: the same `dimensions` across the items you'd use.

## What breaks consistency

- **Two contributors in one set**, even with the same style. Stroke width, corner radius and
  perspective all differ.
- **Mixing grids**: 16, 24, 32 and 48px drawings scaled to one size have different stroke weights.
- **Line and glyph mixed at random.** Use glyph only for a deliberate state (active, selected).
- **Free and premium editions of one set.** They can be different drawing generations (Unicons
  `25625` vs `79099`). Keep to the `packs` already in the lock.
