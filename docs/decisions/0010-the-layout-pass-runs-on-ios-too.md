# 10. The layout pass behind `relayoutOnScaleChange` runs on iOS too

**Status:** proposed; seen once to fix the fault on an iPhone, plan 001 still to run · **Date:** 2026-12-08 · **Adds to:** 0009 · **May replace:** 0007, once plan 001 is run

## Context

ADR 9 added `relayoutOnScaleChange` for Android only, because that is where the fault was found: React Native gives its layout the new text scale but `RootShadowNode::clone` marks the root for layout only when the layout constraints changed, so unchanged text is not measured again until another layout pass.

On 8 December 2026 the maintainer ran a release build of the fixture app on an iPhone. Moving between text sizes, the switches on the account menu example were cut off until a tap on one of the layout chips, which is the same cure that confirmed the cause on Android.

`RootShadowNode::clone` is C++ that both platforms share. On iOS, `RCTFabricSurface` answers `UIContentSizeCategoryDidChangeNotification` by calling `SurfaceHandler::constraintLayout` with the new `fontSizeMultiplier` and the same constraints, which is the case that function does not mark for layout. So the reading of the source and what was seen on the phone agree.

This may also be what lies behind the long-standing reports of a stale text size on iOS that the reload (ADR 7) works around: the values an app reads are current, and it is the layout already on screen that is stale. Plan 001 exists to find that out.

## A regression, found the same day

React Native 0.86.3 did this differently and correctly. Its `SurfaceHandler::constraintLayout` compared the old and new `fontSizeMultiplier` and, when they differed, called `dirtyMeasurableNodes` on the new root, which marks every text for measuring and with it the root for layout. By 0.88.1 that had moved into `configureYogaTree`, which only runs once the root is already marked. So the fault is a regression between 0.86 and 0.88, and an app on 0.86 needs no layout pass from this library, though one does no harm. Versions older than that flag (`enableFontScaleChangesUpdatingLayout`) were not read.

## Decision

- `relayoutOnScaleChange` does the same on iOS as on Android: three layout passes, 50, 300 and 1,000 ms after the text scale changes. On iOS it needs no plugin, since an iOS app is never restarted for a text size change.
- It stays off by default.
- The reload (`reloadOnStaleScale`) stays. On 8 December the layout pass alone put an iPhone right after a change made in the background (two runs, React Native 0.88.1), so on current React Native the reload has nothing left to do. But the library says it supports React Native from 0.72, and on a version that never marks text for measuring again a layout pass cannot help; there the reload is still the only cure. The README says to try the layout pass first.

- `onStaleScale` is called on Android as well, so the two platforms tell an app the same thing; it only has something to say there in an app that stays open (ADR 9). The reload stays iOS only: AC8 still holds that Android never reloads.

## Options rejected

- **Leave it Android only and tell iOS apps to reload.** A reload throws away state to fix what one layout pass fixes.
- **Turn it on by default on iOS.** Not before it has been seen on a phone, and 0.1 changes nothing for an app that did not ask.

## Consequences

- One prop covers both platforms; the README explains what each needs beside it (Android: the plugin; iOS: nothing).
- The timings were chosen on an Android phone. Whether they suit iOS is part of what the next iPhone run shows.
- The React Native report now covers both platforms, with one fix.
