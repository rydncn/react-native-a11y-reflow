#!/usr/bin/env node
// Only AC10 is proved in Jest. Every other criterion is proved on a simulator
// or a phone (ADR 0004), and the criteria check counts any passing test whose
// name carries the number. So a Jest test file never contains another
// criterion's number in capitals: a test of the logic behind one says
// "criterion 7". The rule checker skips test files, hence this script.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const JEST_CRITERIA = new Set(['AC10'])

function testFiles(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = join(dir, entry.name)
    if (entry.isDirectory()) return testFiles(rel)
    return /\.test\.tsx?$/.test(entry.name) ? [rel] : []
  })
}

const files = ['src', 'test'].flatMap(testFiles)
if (files.length === 0) {
  console.error('No Jest test files found in src/ or test/: this check proved nothing.')
  process.exit(1)
}

let found = 0
for (const file of files) {
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      for (const [name] of line.matchAll(/\bAC\d+\b/g)) {
        if (JEST_CRITERIA.has(name)) continue
        found += 1
        console.error(
          `${file}:${index + 1} names ${name}, which Jest cannot prove. Write "criterion ${name.slice(2)}" instead (CLAUDE.md § Conventions).`,
        )
      }
    })
}
if (found > 0) process.exit(1)
console.log(`✓ ${files.length} Jest test files name no device criterion.`)
