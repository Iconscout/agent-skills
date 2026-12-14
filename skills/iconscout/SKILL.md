---
name: iconscout
description: Pick and fetch Icons, Illustrations and 3D Icons through the IconScout MCP so a project ends up with one consistent set instead of a pile of mismatched styles. Locks the project to one contributor and style in iconscout.json, filters every search by that lock, rejects the wrong metaphors search ranks first (an iOS app tile for "settings", a speedometer for a "dashboard" nav item), previews on a contact sheet and downloads only the approved set. Use whenever a UI, prototype, landing page, slide deck or doc needs icons, illustrations or 3D Icons, when the user mentions IconScout, Unicons, an icon set or a specific icon, and when replacing or auditing icons already in a project.
---

# IconScout Icons, Illustrations and 3D Icons

The IconScout MCP gives you the catalogue and no taste. The tools that matter here:
`search_assets`, `list_pack_assets`, `list_related_assets`, `get_asset`, `list_styles`,
`list_categories` and `download_asset`. Left to itself an agent goes wrong in four ways, and this
skill exists to fix them.

**1. Unfiltered search returns one idea in many styles.** `search_assets(query="settings",
asset="icon")` returns a gradient iOS app tile, then line, flat and glyph gears from six different
contributors. Whatever you pick won't match the icon you picked five minutes ago.

**2. Ranking is not taste-ranking.** "settings" puts an iOS *app icon* first (a rounded tile, which
also needs attribution). In Unicons, "dashboard" is a speedometer, which is fine for "performance"
but wrong for a nav item that opens a dashboard. "delete" returns "Delete User", "Delete File" and
"Delete Photo" before the plain trash can. Search matches names and tags. It doesn't know you're
building a sidebar.

**3. Downloads cost quota.** Every `download_asset` call counts against the user's daily download
limit, or the API app's credits when connected with API keys. Previews cost nothing.

**4. Free doesn't always mean "no strings".** Some free assets have `attribution_required: true`.
Used under the free licence, they need a credit line. A download covered by a subscription needs
none.

## The loop

**0. Read the lock.** Look for `iconscout.json` at the project root. If it exists, the lock for that
asset type is binding, even for one extra icon. If it doesn't exist yet, you'll write it in step 5.

```json
{
  "version": 1,
  "icons": {
    "contributor": "unicons",
    "style": "line",
    "price": "free",
    "packs": [25625],
    "sizes": [16, 20, 24],
    "color": "currentColor",
    "items": {
      "settings": { "slug": "setting-1439720", "file": "src/assets/icons/settings.svg" }
    }
  },
  "illustrations": { "contributor": null, "style": null, "packs": [], "items": {} },
  "3d": { "contributor": null, "packs": [], "items": {} },
  "lottie": { "contributor": null, "packs": [], "items": {} },
  "palette": null
}
```

- `contributor` + `style` are the lock. They are what `search_assets` filters by (`contributors`,
  `styles`), so every result already belongs to the set.
- `packs` lists the `pack_id`s the picks came from. A contributor can publish the same concept in
  more than one drawing generation (Unicons has `25625`-series packs and a newer `79099`). Prefer
  ids already in this list; adding a new one is a decision, so say so.
- `price: "free"` means the project must not depend on a plan. Search with `price: "free"`.
- `lottie` is written by the `iconscout-lottie` skill and `palette` by `iconscout-brand`. Read
  them; leave them alone.
- Never drop a field you don't understand. Carry it over when you rewrite the file.

**1. List every concept before searching.** Write down the full list the screen needs: nav, actions,
states, empty states. The lock is chosen for coverage of the whole list, not the first icon.
`references/KITS.md` has ready lists for common screens.

**2. Choose the lock once.** See `references/STYLES.md`. If the user named a contributor or a pack,
use it. Otherwise:

- No plan, or unknown → **Unicons line** (`contributors: ["unicons"]`, `styles: ["line"]`,
  `price: "free"`). IconScout's own set: thousands of UI icons on a 24px grid, free, with no
  attribution required.
- To compare sets, search packs: `search_assets(query="user interface", asset="icon",
  product_type="pack", styles=["line"])`, open the best two or three with
  `list_pack_assets(identifier=...)` and check how many concepts from step 1 they cover. Pick the
  pack's contributor.

The `contributors` filter takes the IconScout **username**, the last part of the contributor's
profile URL (`iconscout.com/contributors/unicons`). Results show the display name ("Unicons Font"),
which is not the username. When you only have the display name, try it lowercased with spaces
turned into dashes, then check that every result's `contributor` matches before you lock it.

**3. One search per concept, always filtered.**

```
search_assets(query="trash", asset="icon",
              contributors=["unicons"], styles=["line"], price="free", limit=10)
```

With the filter, those ten results are ten different metaphors from one set, not ten styles of one
metaphor. Use the plain noun for the thing drawn (`references/VOCABULARY.md`), not the action label
on the button. Don't search the same concept twice to double-check a pick. If the lock has no good
match, try one synonym; then see "When the set has a gap".

**4. Score the candidates, then look at them.** Apply "Reject these" below, then build one contact
sheet from the `preview` URLs and open it for the user:

```html
<!-- sheet.html: one cell per candidate -->
<figure><img src="{preview}" width="48" height="48"><figcaption>{concept} · {name} · {slug}</figcaption></figure>
```

Previews are for choosing only. Premium previews are `-thumb` renders, and none of them are licensed
for shipping. For any pick you're unsure about, call `get_asset(slug, ai_metadata=true)`: the AI
description says what the asset actually shows, and its alt text is ready to use.

*When nobody is watching* (a subagent, a batch job): build the sheet anyway, read the images
yourself, and name in your report the picks you were unsure of.

**5. Write the lock.** Save `iconscout.json` with `contributor`, `style`, `price`, `packs`, `sizes`,
`color` and the chosen `items` (slug per concept). Do this before downloading, so the next session
and the next agent stay on the same set even if this one stops halfway.

**6. Download only the approved set, after a yes.** Every download counts against the user's
daily limit, or spends API credits. Ask once for the whole set ("Download these 18 icons? That's 18
of today's downloads.") and wait for the user to say yes in their own message. Listing your picks
is not a yes. In a run with no human to ask, stop at the lock and the contact sheet and report what
is ready to download. Then call `download_asset` once per item:

- Icons and Illustrations: `format: "svg"`. Inline it or save it to the project's icon folder.
  For monochrome icons, set `fill="currentColor"` (or `stroke`, for line icons drawn with strokes) so
  CSS controls the colour. Strip fixed `width`/`height`, keep `viewBox`.
- 3D Icons: `format: "png"`, no size, for the web; `glb` only when the page renders them in 3D.
- Omit `width`/`height` unless the user asked for a size. Source formats never take one.

Relay a refusal as it is worded (a premium asset not covered by the plan, or the daily limit) and
don't retry. Offer a free asset from the same lock instead.

**7. Credit what needs it.** For every free item with `attribution_required: true` that the user
downloaded without a subscription, credit the creator (`get_asset` shows the terms) next to where
it's used, or in the project's credits file. Better still, pick an item that doesn't need one.

## Reject these

- **App tiles and platform badges** where a plain glyph belongs: rounded-square "iOS" or "Android"
  icons, tags like `ios`, `ios14`, `iphone os`.
- **Brand logos** unless the user asked for that brand.
- **The wrong sense of a word**: a speedometer for "dashboard" (navigation), a house with a person
  for "home" (navigation), a car gauge for "performance" in a finance app.
- **Compound icons for a simple action**: "Delete User" for a delete button, "Add Folder" for a
  generic add. Use the simple version, and the compound one only where the screen means exactly that.
- **Off-lock results**, which shouldn't appear when you filter. If one does, it's a filter mistake.
- **Mismatched grids.** Within one set, keep icons whose `dimensions` match the lock's grid
  (Unicons is 24×24). A 16px Chameleon icon next to a 24px Unicons one looks wrong at every size.
- **Premium in a free lock.** With `price: "free"`, never fall back to a premium item silently.

## When the set has a gap

Two or three concepts out of forty are often missing from any one set. In order:

1. Try one synonym from `references/VOCABULARY.md`.
2. `list_related_assets(slug)` on the nearest match, keeping only results from the same
   contributor. If the lock is a pack, or the user named one, skip this: stay inside the pack.
3. Generate one in the set's style. Follow "Making a new asset in a set's style" in the
   `iconscout-brand` skill: one item from the set as `reference_image_url`, a prompt that names
   what the reference looks like, and the user picks the model. It costs AI credits, so ask first.
4. Only then, and only with the user's agreement, take one icon from another contributor with the
   same style and grid, and record it in `items` with its own `contributor`.

## Illustrations and 3D Icons

Same loop, different lock:

- **Illustrations**: lock `contributor` and `style` (`flat`, `isometric`, `doodle`, …). Illustration
  sets vary far more between contributors than icons do, so choose from a pack
  (`product_type: "pack"`) and stay inside it: `packs` is binding here, not just a preference.
- **3D Icons**: results have no `style`. Lock `contributor` and one pack. Lighting, camera angle and
  materials differ between packs even from one contributor.
- One Illustration style and one 3D Icon pack per project. Mixing flat Illustrations with 3D Icons
  on one page is a choice the user makes, not one you make.
- Empty states, onboarding and errors each need one illustration, not one per paragraph.

## Gotchas

- Put only the subject in `query`. Type, price and style are filters. "free line home icon" in
  `query` matches worse than `query: "home"` plus filters.
- Search one asset type per call. Leaving `asset` out returns sections for every type.
- Packs are addressed by `identifier` (`user-interface-icon-pack_25625`), items by `slug`.
- `limit` maxes out at 24. Use `page` rather than a second, broader query.
- The palette (`brand_palette_id`) recolours Icons, Illustrations and Lottie Animations, not 3D Icons. Use the
  `iconscout-brand` skill for it.
- The server asks the user to sign in (or to send API keys) before any tool runs. If the tools
  aren't there, say the IconScout MCP isn't connected and how to connect it (see the README).
  Don't guess slugs, and never ship a preview URL in place of a download.
