# 6. A stale iOS text size is fixed by reloading, on by default

**Status:** replaced by [0007](0007-the-ios-reload-is-opt-in-and-only-reloads.md) on 2026-12-04 · **Date:** 2026-12-04 · **Replaces:** none

## Context

On iOS, after the text size is changed in Settings while the app is in the background, React Native keeps reporting the old scale, so nothing stacks. Close to the Door works around it: it snapshots the scale on leaving the foreground, polls for about 750 ms on return, and reloads the JavaScript through `expo-updates` when the scale moved by more than 5%.

## Decision

Ship the same watcher, on by default when `expo-updates` is installed, never in development builds or on Android. It can be turned off with `reloadOnStaleScale={false}`, and the app always hears about it through `onStaleScale`. Plan 001 first checks that React Native 0.88 (Expo SDK 58) still has the bug; if it doesn't, the watcher isn't shipped and AC7 to AC9 are withdrawn.

## Rejected options

- **Ignore it:** iOS users who change the size in Settings see no change until they force-quit the app.
- **Off by default:** most apps would never learn they need it.

## Consequences

An app can reload once on return from the background, behind its splash screen. The 5% threshold, 125 ms interval and 6 polls are the app's numbers, kept until a device check gives a reason to change them.
