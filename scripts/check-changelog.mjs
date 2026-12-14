#!/usr/bin/env node
// Checks that CHANGELOG.md matches the version being shipped.
//
//   node scripts/check-changelog.mjs pr --base <base-sha>
//   node scripts/check-changelog.mjs tag --tag v0.2.0
//   node scripts/check-changelog.mjs notes --tag v0.2.0      # prints the entry, for the release notes
//
// pr:    if the PR changes the version in the manifests, the top dated entry must be that version
//        and carry today's date (UTC). A PR that leaves the version alone passes without a look.
// tag:   the tag must be v<version> of the manifests, and the top dated entry must be that version,
//        dated today (UTC).
// notes: prints the body of the entry for the tag (everything under its heading, up to the next one).
//
// `--today YYYY-MM-DD` replaces the clock, so the checks can be tested. No dependencies.

import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const MANIFESTS = ['plugin.json', '.claude-plugin/plugin.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json']
// `## [0.2.0] — 2026-12-14`. An em dash in our own entries; an en dash or hyphen is read too.
const HEADING = /^## \[(?<version>[^\]]+)\]\s*[—–-]\s*(?<date>\S+)\s*$/gm

const args = process.argv.slice(2)
const mode = args[0]
const opt = (name) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? undefined : args[i + 1]
}
const today = opt('today') ?? new Date().toISOString().slice(0, 10)

function die(problems) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'))
  process.exit(1)
}

function entries(changelog) {
  return [...changelog.matchAll(HEADING)].map((m) => ({ ...m.groups, index: m.index, length: m[0].length }))
}

function manifestVersion(read) {
  const versions = MANIFESTS.map((p) => {
    try {
      return JSON.parse(read(p)).version
    } catch {
      return undefined
    }
  })
  const unique = [...new Set(versions)]
  if (unique.length !== 1 || !unique[0]) die([`The manifests disagree on the version: ${MANIFESTS.map((p, i) => `${p}=${versions[i]}`).join(', ')}`])
  return unique[0]
}

function checkTop(changelog, version) {
  const top = entries(changelog)[0]
  if (!top) return ['CHANGELOG.md has no entry of the form `## [X.Y.Z] — YYYY-MM-DD`.']
  const problems = []
  if (top.version !== version) problems.push(`The top CHANGELOG.md entry is [${top.version}], but the version is ${version}. Put the entry for ${version} first.`)
  if (top.date !== today) problems.push(`The entry for [${top.version}] is dated ${top.date}; it must carry the release day, ${today} (UTC).`)
  return problems
}

// GitHub shows a single newline in release notes as a line break, so join the lines the CHANGELOG
// wraps at 100 columns: a line continues the one before it unless it starts a heading, a list item
// or a code fence, or follows a blank line. Code blocks are left as they are.
function unwrap(text) {
  const out = []
  let fenced = false
  for (const line of text.split('\n')) {
    const starts = /^\s*(#|[-*] |\d+\. |```|>|\|)/.test(line)
    if (line.trimStart().startsWith('```')) fenced = !fenced
    const prev = out[out.length - 1]
    if (!fenced && !starts && line.trim() && prev && prev.trim() && !/^\s*(#|```|\|)/.test(prev)) {
      out[out.length - 1] = `${prev} ${line.trim()}`
    } else {
      out.push(line)
    }
  }
  return out.join('\n')
}

const readHead = (p) => readFileSync(join(root, p), 'utf8')
const changelog = readHead('CHANGELOG.md')

if (mode === 'pr') {
  const base = opt('base')
  if (!base) die(['pr mode needs --base <sha>'])
  const readBase = (p) => execFileSync('git', ['show', `${base}:${p}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  let before
  try {
    before = manifestVersion(readBase)
  } catch {
    before = undefined // the base has no manifests yet
  }
  const after = manifestVersion(readHead)
  if (before === after) {
    console.log(`✓ version unchanged (${after}): no release entry needed`)
    process.exit(0)
  }
  const problems = checkTop(changelog, after)
  if (problems.length) die(problems)
  console.log(`✓ ${before ?? 'none'} → ${after}: CHANGELOG entry present and dated ${today}`)
} else if (mode === 'tag' || mode === 'notes') {
  const tag = opt('tag')
  if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag)) die([`--tag must look like v1.2.3 (got ${tag ?? 'nothing'})`])
  const version = tag.slice(1)
  if (mode === 'tag') {
    const problems = []
    const manifests = manifestVersion(readHead)
    if (manifests !== version) problems.push(`The tag is ${tag}, but the manifests say ${manifests}.`)
    problems.push(...checkTop(changelog, version))
    if (problems.length) die(problems)
    console.log(`✓ ${tag}: manifests and CHANGELOG agree, dated ${today}`)
  } else {
    const all = entries(changelog)
    const i = all.findIndex((e) => e.version === version)
    if (i === -1) die([`CHANGELOG.md has no entry for [${version}].`])
    const start = all[i].index + all[i].length
    const end = i + 1 < all.length ? all[i + 1].index : changelog.length
    process.stdout.write(unwrap(changelog.slice(start, end).trim()) + '\n')
  }
} else {
  die(['usage: check-changelog.mjs pr --base <sha> | tag --tag vX.Y.Z | notes --tag vX.Y.Z  [--today YYYY-MM-DD]'])
}
