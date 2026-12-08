# 8. On Android the app restarts when the font size changes, and the library leaves that alone

**Status:** replaced by 0009 the day it was written · **Date:** 2026-12-07 · **Adds to:** 0003 (still no native module, and no build-time configuration either)

## Context

On 7 December 2026 the maintainer changed the font size in Android's Settings with the fixture app open in Expo Go, and with Close to the Door's built app. Both started again from the splash screen and opened at the home screen. Another app on the same phone followed the change in place.

Android recreates an activity for any configuration change the activity has not declared in `android:configChanges`. Expo's template (SDK 58) declares `keyboard|keyboardHidden|orientation|screenSize|screenLayout|uiMode|smallestScreenSize` and not `fontScale`. A React Native app starts its JavaScript again, so the person loses their place.

We tried the obvious cure: an Expo config plugin shipped with the package that added `fontScale` to that list. A release build of the fixture app with it, on the maintainer's Android phone (React Native 0.88, new architecture), stayed open, and `useStackedLayout()` followed the new scale. But text that React had no reason to touch was drawn at the new size in a box measured at the old one: at scale 2.00 the Back link, the screen title, the chips, each card's heading and a button's label were cut off, while text whose words changed, and text directly inside a row that had just turned from side by side to stacked, was laid out correctly. Opening the screen afresh put it right. The record is in `docs/device-checks.md`.

React Native 0.88 has code meant to prevent this (`enableFontScaleChangesUpdatingLayout`, on by default), but it does not run: `RootShadowNode::clone` marks the root as needing layout only when the screen size changed, not when the font scale did. Any later layout pass puts the text right, which the maintainer confirmed by tapping a control on the cut-off screen. It is a fault in React Native, not something an app or this library gets wrong.

## Decision

- The library ships no config plugin and does not recommend adding `fontScale` to `configChanges`. On Android a font size change restarts the app, and after the restart every decision is right.
- The README says so, and says why the manifest change is not a cure yet.
- The watcher stays iOS only. On Android there is nothing stale to find after a restart.
- The fault goes to React Native as a bug report, with the fixture app as the reproduction.

## Options rejected

- **Ship the plugin anyway.** Cut-off headings and buttons at the largest sizes are worse for the people this library is for than a restart that ends with everything readable.
- **Ship the plugin and remount everything when the scale changes.** A remount throws away the screen's state, which is most of what a restart costs, and it would be the library doing so behind the app's back.
- **Ship the plugin and force each text to be measured again.** There is no public way to do that for text the library does not render.

## Consequences

- A person who changes the font size in the middle of a task on Android loses their place, as in any Expo app today.
- The fixture app is trying a workaround (an empty view whose width changes shortly after the scale does, to ask for the layout pass). If it holds on a phone, a new ADR can replace this one with the plugin and the workaround together.
- This is worth looking at again when React Native lays unchanged text out again after a live font scale change. The plugin was ten lines and is in this repository's history (pull request 13).
