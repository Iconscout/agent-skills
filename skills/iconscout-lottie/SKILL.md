---
name: iconscout-lottie
description: Find, choose and embed IconScout Lottie Animations so motion helps a screen instead of cluttering it. Decides whether a slot should move at all, keeps one Lottie Animation set per project, picks the right format (dotLottie, JSON, GIF or MP4) for where it plays, and wires playback that respects reduced motion. Use when a page needs a loader, success, empty-state, onboarding or hero animation, when the user mentions Lottie Animations, dotLottie or an animated icon or illustration, or when converting a Lottie Animation to GIF or MP4.
---

# IconScout Lottie Animations

Read the `iconscout` skill's lock first: this skill writes the `lottie` part of the same
`iconscout.json`, and follows the same loop (list, lock, filtered search, look, download the
approved set). What's different here is deciding *whether* something should move, and how it plays.

## Should it move?

Animation earns its place when it explains a change of state. Default to **no motion**.

| Slot | Motion | Playback |
|---|---|---|
| Loading, processing | Yes | Loop while waiting, stop as soon as it's done |
| Success, payment done, upload complete | Yes | Play once, hold the last frame |
| Empty state, first run | Optional | Play once on view, or a slow, quiet loop |
| Error, 404 | Optional | Play once |
| Hero, landing section | One per page at most | Loop only if it's slow and quiet |
| Icons in nav, buttons, lists | No | Static. Animate one only on a click or hover, once |
| Several Lottie Animations in view at once | No | Pick one; make the others static |

Never loop something the user has to read beside. Always respect `prefers-reduced-motion`: show
the first (or last) frame and don't play.

## The loop

1. **List the slots** that should move, using the table. Usually one to three per product.
2. **Lock one set.** Lottie Animation results have no `style`, so the lock is a **contributor + packs**:
   `search_assets(query="<theme>", asset="lottie", product_type="pack")`, open the best with
   `list_pack_assets(identifier=...)`, and check it covers your slots. Colours, line weight and
   timing differ a lot between contributors. Two contributors on one page look like two products.
3. **Search per slot inside the lock:**
   `search_assets(query="loading", asset="lottie", contributors=["<username>"], limit=10)`.
4. **Look at them moving.** Each result has a `preview_video` (MP4). Put them on a contact sheet
   with `<video src="{preview_video}" autoplay muted loop playsinline width="160">` and open it.
   Judge: does it read at the size it'll be shown? Is the loop seamless? Is it too busy?
5. **Write the lock** under `lottie` in `iconscout.json`: `contributor`, `packs`, and `items`
   (slug, file and playback per slot).
6. **Download the approved set** after the user says yes to it: each file counts as a download, so say how many files first.

## Which format

| Where it plays | Format | Notes |
|---|---|---|
| Web app or site | `lottie` (dotLottie) | Smallest file. Play it with `@lottiefiles/dotlottie-web` (or its React/Vue wrapper) |
| Web, existing `lottie-web` setup | `json` | Bigger file, same player the project already has |
| iOS / Android | `json` or `lottie` | Lottie iOS and Lottie Android read both |
| Email, README, Slack, docs | `gif` | No player needed. Pass a size only if the user asked for one: 150, 500 or 1200 |
| Social, slides, video editors | `mp4` | Same preset sizes |

GIF and MP4 are rendered when you ask, so they take longer. Tell the user it's processing and
don't retry on a slow response. To convert a Lottie Animation the user already has, use `convert_file`
(Lottie JSON → gif, mp4, webp, webm or svg).

## Embedding (web)

```html
<canvas id="done" width="160" height="160" aria-label="Payment complete" role="img"></canvas>
<script type="module">
  import { DotLottie } from 'https://esm.sh/@lottiefiles/dotlottie-web'
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  new DotLottie({
    canvas: document.getElementById('done'),
    src: '/assets/lottie/payment-done.lottie',
    autoplay: !reduce,
    loop: false
  })
</script>
```

- Serve the downloaded file from the project. Never point the player at a preview URL.
- Give it a size in CSS so the layout doesn't jump while it loads.
- A meaningful animation gets an `aria-label`. A decorative one gets `aria-hidden="true"`.
- Loaders: stop the animation and remove it when the work finishes. Don't let it keep spinning
  out of sight.
- Recolouring to brand colours: see the `iconscout-brand` skill. Palettes work on Lottie Animations.

## Reject these

- Busy, full-colour scenes at loader size: they turn into noise below about 96px.
- Loops with a visible jump at the restart (watch the preview twice).
- Lottie Animations with text baked in: they can't be translated.
- A different contributor's style for one slot because it "looked nicer" on its own.
