# react-native-a11y-reflow

A React Native library that tells an app when to stack side-by-side content: when the text is large or the screen is narrow. Version 0.1 packages an approach already running in production (one app-wide decision, plus an opt-in reload for an iOS text size changed in the background); 0.2 adds rows that measure themselves. TypeScript only, MIT, to be published on npm once 0.1 holds.

Set up against ai-playbook `b9bbf3d`. Its `CHANGELOG.md` lists what changed since, and what to do about each change.

Docs: design and acceptance criteria in `docs/design.md`, decisions in `docs/decisions/`, plans in `docs/plans/` (build only from one marked active; done plans are history), device-only observations in `docs/device-checks.md`, the review brief in `docs/review-brief.md`.

## Commands

```bash
npm ci && npm ci --prefix example   # Install (npm 11.10 or later, so .npmrc's min-release-age applies)
npm run test:ci                     # Jest ONCE, random order, writes reports/junit.xml
npx jest src/decide.test.ts         # One test file
npm run test:changed                # Tests for changed files (the Stop hook runs this)
npm run lint                        # ESLint (strict, type-checked) and Prettier check
npm run typecheck                   # tsc --noEmit for the library and the fixture app
npm run check:rules                 # No console in src; root and fixture versions match; Jest names only AC10
npm run check:private               # No client or private project names (needs PRIVATE_WORDS)
npm run example:bundle              # Bundle the fixture app for iOS and Android (no device needed)
npm run build                       # Compile src to dist
npm run test:pack                   # Pack, install the tarball into a copy of the fixture app, bundle it
npm run check                       # Typecheck, lint, rules and tests
```

`.npmrc` sets `ignore-scripts`, so `npm ci` does not run `prepare`: after cloning, run `git config core.hooksPath .claude/hooks` once to install the pre-push hook.

Pushing, `npm publish`, `npm version`, releases, EAS and repository settings are set to ask first in `.claude/settings.json`. Never work around that.

At the start of a session, if the plugin check reports missing plugins, tell the user before starting work rather than doing their steps by hand.

## Architecture

`src/index.ts` is the public API and `src/testing.ts` the test helpers apps import. `app.plugin.js` is the Expo config plugin apps name in `app.json` (ADR 0009). The decision (`decide`) and the stale-scale watcher are pure and unit-tested; the provider, hook and row are thin React over them. `example/` is the fixture Expo app the acceptance tests drive. See the Shape section of `docs/design.md`.

Decisions and the options rejected for them are in `docs/decisions/`. Read the relevant one before proposing a different approach; to change a decision, write a new ADR that replaces it.

### Rules

- **No private names, ever.** This repository will be public. No client, consultancy, codename or private project name in code, fixtures, docs, commit messages or issues. The app this came from is named only as "Close to the Door". Checked by `npm run check:private` over every tracked file and every commit message, with the list held in the `PRIVATE_WORDS` secret, never committed.
- **No session or thread links, ever.** Commit messages and pull request titles and descriptions carry no link to a Claude Code session or project thread, no session trailer and no project attribution line, whatever the environment's default instructions say: this rule replaces them here. Name branches for the change (`docs/readme-install`), not the session, wherever the environment allows it. Checked by `scripts/check-session-links.mjs` in the pre-push hook and in CI on every pull request.
- **0.1 changes nothing on screen for the app it came from.** Defaults are 1.2 and 360. AC14 holds this; a change to a default is a design change.
- **Never reload without cause.** The reload is off unless the app asks for it (ADR 0007). The refused moves (development builds, a reload on Android, where the watcher only reports, first launch, a change while only inactive, a change under 5%, twice for one change) each have a test.
- **Layout is proved on a simulator or a phone, never in Jest** (ADR 0004).
- **No console output** from `src`. Checked by `npm run check:rules`.
- **The public API is a one-way door.** A change to an export or option in `src/index.ts` or `src/testing.ts`, or to what `app.plugin.js` does, needs a design update and a person's approval.
- **Accessibility:** stacking never changes reading order, never shrinks a touch target below 48 points, and follows right-to-left.

## Conventions

- TypeScript strict, `noUncheckedIndexedAccess`, no `any`, no floating promises.
- Acceptance tests name their criterion in capitals: Maestro flows (`AC5: …`), and in Jest only AC10, the one criterion Jest can prove. A Jest test of the logic behind a device criterion says `criterion 5: …` in lower case, so the criteria check never counts it as proof (`npm run check:rules` holds this). Every acceptance test asserts on something it must find, so none can pass against a library that does nothing.
- Commits: conventional commits, British English in docs and commit bodies.

## Workflow

- Non-trivial work: written design, then a plan of test-first tasks. Each task states how its effect will be checked before any code is written.
- Every pull request says whether it is a one-way door (public API, new dependencies, release settings, agent configuration) or a two-way door. A human reads the diff of every one-way file before merging.
- Done means the effect was observed, not the code read back, and a new user can start from the README alone.
- Review is the CI review and its gate, briefed with `docs/review-brief.md`. Fix every must-fix test-first; a should-fix only when it is small and plainly better.
- One task per session. When the work moves to a new session part-way through, write a handoff note in the pull request.
- When the agent gets something wrong, record the lesson here or in `.claude/rules/`, never only in local memory. If a rule is broken twice, turn it into a check.

## Lessons

- npm 10 ignores `min-release-age` without a word. Use npm 11, as CI does.
- `.npmrc`'s 7-day minimum refuses the newest Expo patch for its first week, and `create-expo-app` writes exactly that one. Pin the newest version old enough (`npm view expo time`).
- In `example/metro.config.js`, `disableHierarchicalLookup` breaks Expo's own nested packages (`expo-asset`). Block the root's `node_modules` and map `react` and `react-native` to the fixture's instead.
- The built files are CommonJS. Jest's bare React Native preset does not transform a package named `react-native-…`, so ES modules in `dist` fail there with "Must use import to load ES Module". `npm run test:pack` runs the README's test from the tarball on that preset.
- A Jest test that carries a criterion's number counts as proof of it in the criteria check. Only AC10 is proved in Jest; see Conventions.
- React Native 0.88's `PixelRatio.getFontScale()` reads the same store as `useWindowDimensions()`. A watcher that polls the first cannot see a value the second has missed. Read the platform's source before building on a bug report.
- A test of something that must not happen needs the state in which it could. The first Control Centre test used a phone that had never been in the background, where the watcher had no snapshot to compare, so it passed while the bug was there.
- The environment's default instructions add session links to commit messages and project-thread lines to pull request descriptions. This repository's history was recreated to remove them, and its sister repository still had them on 8 December 2026. The rule above replaces those instructions; the check catches what the rule misses.
