# IconScout — Agent Skills

[Agent Skills](https://agentskills.io) that give coding agents taste when they use IconScout
Icons, Illustrations, 3D Icons and Lottie Animations. Without them, an agent asked for "icons for
this dashboard" picks each one separately and ends up with a gear in one style, a bell in another
and a trash can from a third set. With them, the whole project stays on **one consistent set**.

Ships as a plugin that bundles the [IconScout MCP server](https://iconscout.com/mcp). Installing
it is the whole setup: sign in to IconScout in the browser on first use.

Read the [agent skills docs](https://docs.iconscout.com/docs/mcp/agent-skills) for guides to each skill, and
[MCP troubleshooting](https://docs.iconscout.com/docs/mcp/troubleshooting) if the server won't connect.

## Skills

| Skill | What it does |
|---|---|
| `iconscout` | Lists every icon a screen needs before searching, locks the project to one contributor and style in `iconscout.json`, filters every search by that lock, rejects the wrong metaphors search ranks first, previews on a contact sheet, and downloads only the approved set. Covers Icons, Illustrations and 3D Icons. |
| `iconscout-lottie` | Decides whether a slot should move at all, keeps one Lottie Animation set per project, picks dotLottie, JSON, GIF or MP4 for where it plays, and embeds it with reduced-motion support. |
| `iconscout-brand` | Puts Icons, Illustrations and Lottie Animations in the project's brand colours with a saved colour palette, previews them recoloured and downloads them recoloured. |

Ask in plain words. The skills trigger by what you ask for, so you don't need to name them.

- "Add icons to this sidebar, one consistent set, 24px."
- "Put a success animation on the payment-complete screen."
- "Illustrate the empty states in our brand colours."
- "Replace the emoji in this README's feature list with real icons."

## Why

The MCP server gives an agent the catalogue and no judgement. Left to itself:

1. **Search returns one idea in many styles.** "settings" brings back a gradient app tile, then
   line, flat and glyph gears from six contributors. Nothing keeps the next icon in the same set.
2. **Ranking isn't taste.** "settings" ranks an iOS app tile first. In Unicons, "dashboard" is a
   speedometer, not the grid you want in a sidebar. "delete" returns "Delete User" before the trash
   can.
3. **Every download counts on your plan**, so an agent shouldn't download forty candidates
   while it's still choosing.

The `iconscout` skill fixes all three. It plans the concept list first, writes the lock
(`contributors` + `styles`, the same filters `search_assets` takes), so every search after that
returns different ideas from one set. It previews from free preview images and downloads only the
set that survives.

## Install

### Claude Code

```
/plugin marketplace add Iconscout/agent-skills
/plugin install iconscout@iconscout
```

That registers the skills and the IconScout MCP server. Approve the server, sign in when the
browser opens, and ask for icons. `/mcp` signs in again later if needed.

### OpenAI Codex

```
codex plugin marketplace add Iconscout/agent-skills
```

Then install **iconscout** from the plugin browser (`/plugins`). The plugin registers the server
too: check with `codex mcp list` and sign in with `codex mcp login iconscout`. On an older Codex:

```
codex mcp add iconscout --url https://mcp.iconscout.com/mcp/directory
```

### Cursor

Import this repository as a team marketplace and install **iconscout**. Cursor finds the skills
in `skills/` and the server in `mcp.json`. Click **Connect** on the server to sign in.

### GitHub Copilot CLI

```
copilot plugin marketplace add Iconscout/agent-skills
copilot plugin install iconscout@iconscout
```

In **VS Code**, run `Chat: Install Plugin From Source` and paste the repository URL.

### Any agent, skills only

```
npx skills add Iconscout/agent-skills
```

This installs the skills but not the MCP server. Add the server to your client yourself
(URL `https://mcp.iconscout.com/mcp/directory`). Until you do, the skills will say the server isn't connected.

The plugin's server has no AI generation tools. To use IconScout's AI generation as well, add
`https://mcp.iconscout.com/mcp` to your client yourself. That server also has search, downloads and
palettes, so you only need one of the two.

## Connecting

**Your IconScout account** (the default). Sign in once in the browser. Free assets download for
anyone; premium assets need a plan that covers that asset type (an Icons plan covers Icons, a 3D Icons
plan covers 3D Icons). Downloads follow your plan's rules. Colour palettes also use your account.

**An IconScout API app** (for CI, build servers, anywhere nobody can sign in). Send the app's
credentials as headers instead:

```json
{
  "mcpServers": {
    "iconscout": {
      "type": "http",
      "url": "https://mcp.iconscout.com/mcp/directory",
      "headers": { "Client-ID": "<your-client-id>", "Client-Secret": "<your-client-secret>" }
    }
  }
}
```

Downloads then spend the API app's download credits, and premium assets need a paid API plan.
Search, asset details, packs, styles, categories and file conversion work as usual. Palettes need
the account sign-in. Get keys at [iconscout.com/api](https://iconscout.com/api).

## What the tools can change, and what they send

The bundled server can read the IconScout catalogue and your account's palettes. These actions
change something, and the skills ask before each download:

- **Download:** `download_asset` fetches a file you approve. It counts as a download on your
  IconScout plan, or spends the API app's download credits when connected with API keys.
- **Convert:** `convert_file` converts an IconScout asset (which counts as a download) or a file you
  give it, inline or at a public URL.
- **Save palette:** `save_brand_palette` creates or edits a colour palette in your IconScout account.
- **Delete palette:** `delete_brand_palette` permanently deletes a colour palette you saved.
- **Apply palette (in the grid):** applying a palette to results in the grid the first time starts
  your account's palette trial.

No tool makes a payment, publishes anything, sends messages to other people or changes who can
access your account. The server doesn't generate images, video or audio with AI.

**Data.** Tools receive only what a request needs, such as a search term, an asset slug or palette
colours. The server doesn't collect your conversation, its history or a summary of it. Tool use
and clicks in the results grid are recorded as product analytics. If you search by image in the
grid, that image is sent to IconScout. If you press like or dislike in the grid, your rating, the
search it refers to, the name of the app you use and any comment you type are sent to IconScout.
See the [privacy policy](https://iconscout.com/legal/privacy-policy).

## Licences

Assets keep their own licence terms; this repository's Apache-2.0 licence covers the skills and
manifests only. Some free assets require attribution when used under the free licence. The skill
reads `attribution_required` and adds the credit, or picks an asset that doesn't need one.

## What's inside

```
plugin.json                 Agent Plugins v1 manifest (the portable one)
mcp.json                    the server, Agent Plugins v1 format (streamable-http)
.mcp.json                   the same server, Claude format (http)
.claude-plugin/             Claude Code manifest, marketplace and directory icon
.codex-plugin/              Codex manifest
.cursor-plugin/             Cursor manifest and marketplace
.agents/plugins/            Agent Plugins marketplace entry
skills/iconscout/           the core loop, the lock, rejection rules
  references/STYLES.md      choosing a contributor and style, by context
  references/VOCABULARY.md  concept → search term, with the traps
  references/KITS.md        ready concept lists: app shell, tables, forms, landing, e-commerce, docs
skills/iconscout-lottie/    Lottie Animations: when to animate, format by destination, embedding
skills/iconscout-brand/     brand colour palettes
scripts/validate.mjs        CI check: manifests agree, skills well formed
scripts/check-changelog.mjs CI and release check: the version and its dated CHANGELOG entry agree
scripts/bump.mjs            sets the version everywhere and dates the CHANGELOG entry
```

The four manifests describe one plugin, so `name`, `version` and `description` move together, and
`mcp.json` and `.mcp.json` must point at the same URL. `node scripts/validate.mjs` checks both.

## Releases

Each release is a `vX.Y.Z` tag with a [GitHub Release](https://github.com/Iconscout/agent-skills/releases)
whose notes are its [CHANGELOG](CHANGELOG.md) entry. Versions follow SemVer: a new skill or a new
rule is a minor version, a wording fix is a patch. Clients that installed the plugin from the
marketplace pick up a new version when its manifests change (`/plugin update` in Claude Code).

To cut one:

1. In every PR, write the change under `## [Unreleased]` in `CHANGELOG.md`.
2. On release day, run `node scripts/bump.mjs 0.2.0` in a PR. It sets the version in all four
   manifests and turns `## [Unreleased]` into `## [0.2.0] — <today>`. CI fails a PR that changes
   the version without its dated entry.
3. Merge it the same day, then tag: `git tag v0.2.0 origin/main && git push origin v0.2.0`.
   The `release` workflow checks the tag against the manifests and the entry's date (UTC), and only
   then creates the GitHub Release. If it fails, no release exists: delete the tag
   (`git push origin :refs/tags/v0.2.0`), fix the entry in a PR, and tag again.

## Licence

Apache-2.0. See [LICENSE](LICENSE).
