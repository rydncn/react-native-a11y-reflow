# 004. The iOS stale text-size reload

**Status:** active, if plan 001 shows the bug still happens · **Satisfies:** AC7, AC8, AC9 · **Depends on:** 001, 003

## Tasks

### Task 1: The watcher, pure

- **Test:** `src/staleScale.test.ts` drives the lifecycle table in the design with a fake clock and fake app-state events. It includes every refused move: development build, Android, first launch, a change under 5%, and a second reload for one change.
- **Code:** `src/staleScale.ts`, ported from the app's hook, with the clock and the reload injected.
- **Observed by:** `npm run test:ci`.

### Task 2: Wired to expo-updates, or to onStaleScale (AC7 to AC9)

- **Test:** flows `AC7` to `AC9` against a release build of the fixture on the iOS simulator. Each changes the size with `simctl` while the app is in the background and reads a launch counter the fixture shows.
- **Code:** the provider loads `expo-updates` when present and calls `onStaleScale` either way.
- **Observed by:** the device job, and AC7 on a real iPhone recorded in `docs/device-checks.md`.

## Progress, 4 December 2026

The maintainer asked for this to go ahead before plan 001 has been run, since no iPhone or simulator is to hand. Built and unit-tested:

- Task 1: `src/staleScale.ts` and its 14 tests, each seen failing first.
- Task 2, the code: `TextSizeProvider` takes `reloadOnStaleScale` and `onStaleScale`, and `src/reload.ts` finds `expo-updates` when it is installed. `test/staleReload.test.tsx` holds the wiring in Jest with a stand-in for `expo-updates`. The fixture app bundles for iOS and Android without `expo-updates`.

Still owed: plan 001's readings, the three flows on an iOS simulator, and AC7 on a real iPhone. Until then nothing shows that the reload fixes the stale size on React Native 0.88, or that it is still needed.

## Changed after review, 4 December 2026

An independent review found the watcher reloads when nothing is stale, and through Control Centre. ADR 0007 replaces 0006: the reload is off by default, the snapshot is taken only in the background, and the reload is Expo's `reloadAppAsync`. Plan 001 now has to record which thing is stale, not only whether a value is.

## Done when

- [ ] Every criterion above has a test that names it, seen failing before the code and passing after
- [ ] AC7's real-iPhone check recorded
