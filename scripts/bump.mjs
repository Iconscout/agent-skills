#!/usr/bin/env node
// Prepares a release: sets the version in all four manifests and turns the `## [Unreleased]`
// heading of CHANGELOG.md into `## [X.Y.Z] — <today, UTC>`.
//
//   node scripts/bump.mjs 0.2.0
//
// Commit the result in a PR, merge it the same day, then push the tag v0.2.0.

import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const MANIFESTS = ['plugin.json', '.claude-plugin/plugin.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json']

const version = process.argv[2]
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
  console.error('usage: node scripts/bump.mjs X.Y.Z')
  process.exit(1)
}
const today = new Date().toISOString().slice(0, 10)

const changelogPath = join(root, 'CHANGELOG.md')
const changelog = readFileSync(changelogPath, 'utf8')
if (!/^## \[Unreleased\][ \t]*$/m.test(changelog)) {
  console.error('CHANGELOG.md has no `## [Unreleased]` heading: write the release notes under it first.')
  process.exit(1)
}
if (new RegExp(`^## \\[${version.replace(/\./g, '\\.')}\\]`, 'm').test(changelog)) {
  console.error(`CHANGELOG.md already has an entry for [${version}].`)
  process.exit(1)
}

for (const p of MANIFESTS) {
  const file = join(root, p)
  const text = readFileSync(file, 'utf8')
  // Replace the value in place so the file's formatting and key order stay as they are.
  const next = text.replace(/("version":\s*")[^"]+(")/, `$1${version}$2`)
  if (next === text && !text.includes(`"version": "${version}"`)) {
    console.error(`${p}: no "version" field to update`)
    process.exit(1)
  }
  writeFileSync(file, next)
}
// A fresh, empty Unreleased section stays on top for the next change.
writeFileSync(changelogPath, changelog.replace(/^## \[Unreleased\][ \t]*$/m, `## [Unreleased]\n\n## [${version}] — ${today}`))
console.log(`✓ ${version}: 4 manifests updated, CHANGELOG entry dated ${today}`)
