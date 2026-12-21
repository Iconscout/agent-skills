#!/usr/bin/env node
// Checks that the plugin's manifests agree with each other and every skill is well formed.
// No dependencies: run with `node scripts/validate.mjs`.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const fail = (msg) => errors.push(msg)
const json = (p) => {
  try {
    return JSON.parse(readFileSync(join(root, p), 'utf8'))
  } catch (e) {
    fail(`${p}: ${e.message}`)
    return {}
  }
}

// 1. Every manifest carries the same name, version and description.
const manifests = {
  'plugin.json': json('plugin.json'),
  '.claude-plugin/plugin.json': json('.claude-plugin/plugin.json'),
  '.codex-plugin/plugin.json': json('.codex-plugin/plugin.json'),
  '.cursor-plugin/plugin.json': json('.cursor-plugin/plugin.json')
}
const base = manifests['plugin.json']
for (const [path, m] of Object.entries(manifests)) {
  for (const key of ['name', 'version', 'description']) {
    if (m[key] !== base[key]) fail(`${path}: "${key}" differs from plugin.json`)
  }
}
if (!/^\d+\.\d+\.\d+$/.test(base.version ?? '')) fail('plugin.json: version must be MAJOR.MINOR.PATCH')

// Marketplace entries describe the same plugin.
for (const path of ['.claude-plugin/marketplace.json', '.cursor-plugin/marketplace.json']) {
  const entry = json(path).plugins?.[0] ?? {}
  if (entry.name !== base.name) fail(`${path}: plugin name differs from plugin.json`)
  if (entry.description !== base.description) fail(`${path}: description differs from plugin.json`)
}
// The Codex marketplace entry carries no description, only the plugin's name.
if (json('.agents/plugins/marketplace.json').plugins?.[0]?.name !== base.name) {
  fail('.agents/plugins/marketplace.json: plugin name differs from plugin.json')
}

// 2. Both MCP files declare the same server at the same URL.
const v1 = json('mcp.json').mcpServers ?? {}
const claude = json('.mcp.json').mcpServers ?? {}
const names = Object.keys(v1)
if (names.join() !== Object.keys(claude).join()) fail('mcp.json and .mcp.json declare different servers')
for (const n of names) {
  if (v1[n]?.url !== claude[n]?.url) fail(`server "${n}": URLs differ between mcp.json and .mcp.json`)
  if (v1[n]?.type !== 'streamable-http') fail(`mcp.json: "${n}" must be type streamable-http (Agent Plugins v1)`)
  if (claude[n]?.type !== 'http') fail(`.mcp.json: "${n}" must be type http (Claude)`)
}

// 3. Every skill has a SKILL.md with name (matching its folder) and description,
//    and every relative link in it resolves.
const skillsDir = join(root, 'skills')
for (const dir of readdirSync(skillsDir)) {
  if (!statSync(join(skillsDir, dir)).isDirectory()) continue
  const file = join(skillsDir, dir, 'SKILL.md')
  if (!existsSync(file)) {
    fail(`skills/${dir}: missing SKILL.md`)
    continue
  }
  const text = readFileSync(file, 'utf8')
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!fm) {
    fail(`skills/${dir}/SKILL.md: missing frontmatter`)
    continue
  }
  const field = (k) => fm[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1]?.trim()
  if (field('name') !== dir) fail(`skills/${dir}/SKILL.md: name must be "${dir}"`)
  const desc = field('description') ?? ''
  if (!desc) fail(`skills/${dir}/SKILL.md: missing description`)
  if (desc.length > 1024) fail(`skills/${dir}/SKILL.md: description over 1024 characters`)
  for (const [, ref] of text.matchAll(/`(references\/[\w.-]+)`/g)) {
    if (!existsSync(join(skillsDir, dir, ref))) fail(`skills/${dir}/SKILL.md: ${ref} does not exist`)
  }
}

// 4. Files the manifests point at exist.
const codex = manifests['.codex-plugin/plugin.json']
for (const p of [codex.interface?.logo, codex.interface?.composerIcon, manifests['.cursor-plugin/plugin.json'].logo]) {
  if (p && !existsSync(join(root, p))) fail(`manifest points at missing file ${p}`)
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'))
  process.exit(1)
}
console.log(`✓ ${base.name} ${base.version}: manifests agree, skills valid`)
