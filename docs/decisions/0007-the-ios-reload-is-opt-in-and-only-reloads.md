# 7. The iOS reload is opt-in, snapshots only in the background, and only reloads

**Status:** accepted; the default was chosen by the maintainer on 2026-12-04. Plan 001 still decides whether the watcher stays · **Date:** 2026-12-04 · **Replaces:** 0006 · **Changes:** 0003 (the optional peer is `expo`, not `expo-updates`)

## Context

ADR 0006 shipped the app's watcher on by default. An independent review of the merged code on 2026-12-04 found three things, each checked against the source afterwards:

- In React Native 0.88, `PixelRatio.getFontScale()` returns `Dimensions.get('window').fontScale`, the store `useWindowDimensions()` subscribes to. The watcher detects a change by polling the first. So whenever it sees a change, every `useStackedLayout()` has already re-rendered with the new scale. If the bug is as first described (all three values stale), the watcher can never see it. It either reloads when nothing is wrong or does nothing. It can only be useful if something else is stale, such as text already drawn, and nobody has seen that on this version.
- The snapshot was taken on `inactive` as well as `background`. Opening Control Centre makes an app inactive, so changing the size there and closing it would reload, which contradicts AC6.
- `Updates.reloadAsync()` also switches the app to the most recently downloaded update, and rejects when `expo-updates` is installed but not enabled. `expo` exports `reloadAppAsync()`, which restarts the JavaScript and nothing else, in release and development, and needs no `expo-updates`.

A reload loses whatever the app holds only in memory. By default, that cost fell on anyone who changed their text size mid-task, for a benefit nobody has observed.

## Decision

- `reloadOnStaleScale` is **off by default**. `onStaleScale` is still called, so an app can learn that the size changed in the background and decide for itself.
- The snapshot is taken only when the app goes to the **background**. Inactive is ignored. It is forgotten once the return from that trip has been checked, so a later change through Control Centre is never compared with an old snapshot (a second review found that it was).
- When the reload is asked for, it uses `expo`'s `reloadAppAsync`. `expo` is the optional peer dependency; `expo-updates` is no longer used.
- Plan 001 runs before the default is revisited. It records which thing is stale on a real iPhone: the values JavaScript reads, or the text on screen.

## Rejected options

- **Keep it on by default:** reloads people's apps for an unobserved benefit, and through Control Centre against AC6.
- **Remove the watcher from 0.1:** the app this came from relies on it, and `onStaleScale` costs nothing when unused. It can still be withdrawn if plan 001 finds nothing stale.
- **Keep `Updates.reloadAsync`:** a text size change is no reason to switch the app to a new update.

## Consequences

An app that wants the old behaviour passes `reloadOnStaleScale`. Close to the Door will need that prop when it switches over, and its reload will no longer apply a downloaded update as a side effect. AC7 to AC9 are reworded in the design. The polling numbers are unchanged: 6 reads, 125 ms apart, the last one 625 ms after the return.
