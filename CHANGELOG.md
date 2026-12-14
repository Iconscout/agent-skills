# Changelog

All notable changes to the **iconscout** plugin are documented here.
Format: [Keep a Changelog](https://keepachangelog.com); versioning: [SemVer](https://semver.org).
The plugin version lives in four manifests that have to agree: `plugin.json`,
`.claude-plugin/plugin.json`, `.codex-plugin/plugin.json` and `.cursor-plugin/plugin.json`.
Write each change under `## [Unreleased]`; `node scripts/bump.mjs X.Y.Z` turns it into a release.

## [Unreleased]

## [0.1.0] — 2026-12-14

First release.

### Added

- **`iconscout`**: locks a project to one contributor and style in `iconscout.json`, filters every
  search by it, rejects app tiles, brand logos and the wrong sense of a word, previews on a contact
  sheet and downloads only the approved set, after the user says yes. Covers Icons, Illustrations
  and 3D Icons.
- **`iconscout-lottie`**: decides whether a slot should move at all, keeps one Lottie Animation set
  per project, picks dotLottie, JSON, GIF or MP4 for where it plays, and embeds it with
  reduced-motion support.
- **`iconscout-brand`**: puts Icons, Illustrations and Lottie Animations in the project's brand
  colours with a saved palette, and fills gaps in a set with IconScout AI.
- **Plugin manifests** for Claude Code, Codex, Cursor, GitHub Copilot CLI and Agent Plugins v1
  clients, all bundling the IconScout MCP server, with a directory icon for Claude.
- **Release versions.** A `v*` tag creates the GitHub Release, with this file's entry as its notes,
  once the manifests and the entry agree on the version and the entry is dated the day of the tag.
  `scripts/bump.mjs` sets the version in all four manifests and dates the entry in one step.
