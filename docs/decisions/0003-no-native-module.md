# 3. No native module; expo-updates is an optional peer for the iOS reload

**Status:** accepted · **Date:** 2026-12-04 · **Replaces:** none

## Context

The stale iOS text size could be fixed natively, by listening for `UIContentSizeCategoryDidChangeNotification`, and text could be measured natively. Both mean native code, a rebuild and no Expo Go.

## Decision

The package is TypeScript only. The iOS reload uses `expo-updates` when it is installed (an optional peer dependency). Without it, the app is told through `onStaleScale` and decides for itself.

## Rejected options

- **A native module for the text size notification:** a cleaner fix than a reload, but native code to maintain on two platforms, a config plugin, and no Expo Go. Worth revisiting if the reload proves disruptive.
- **`DevSettings.reload`:** works only in development builds.

## Consequences

It installs anywhere. On bare React Native without `expo-updates`, the app supplies its own reaction.

**Changed by [0007](0007-the-ios-reload-is-opt-in-and-only-reloads.md):** the optional peer is `expo` (its `reloadAppAsync`), not `expo-updates`.
