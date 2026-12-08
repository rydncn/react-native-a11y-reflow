#!/usr/bin/env node
// The root's react and react-native must be the fixture app's, exactly: the
// unit tests and the bundle have to run the same versions, and Dependabot
// updates the two package.json files separately.
import { readFileSync } from 'node:fs'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const root = read('../package.json').devDependencies
const fixture = read('../example/package.json').dependencies

const wrong = ['react', 'react-native'].filter((name) => root[name] !== fixture[name])
for (const name of wrong) {
  console.error(
    `${name} is ${root[name]} at the root and ${fixture[name]} in example/. Keep them the same (.claude/rules/react-native.md).`,
  )
}
if (wrong.length > 0) process.exit(1)
console.log(
  `✓ react ${root.react} and react-native ${root['react-native']} match in the root and example/.`,
)
