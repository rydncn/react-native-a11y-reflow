# 9. An opt-in config plugin and layout pass keep an Android app open through a font size change

**Status:** accepted by the maintainer on 2026-12-07, after six clean runs on a phone · **Date:** 2026-12-07 · **Replaces:** 0008 · **Adds to:** 0003 (still no native module; the plugin is build-time configuration)

## Context

ADR 8 left Android's restart alone, because keeping the app open (`fontScale` in `android:configChanges`) left unchanged text cut off at its old height. The same day the cause was found and a way round it was seen working.

The cause, in React Native 0.88.1 and on its main branch: a font scale change reaches the layout as a new `layoutContext.fontSizeMultiplier` on the root, but `RootShadowNode::clone` marks the root as needing layout only when the layout constraints changed. The code that marks every text for measuring again (`configureYogaTree`) therefore waits for the next layout pass, whatever causes it. On the maintainer's phone, tapping a control that changed the layout put every cut-off text right at once.

The way round: cause that pass. A build of the fixture app that changed the width of an empty view 50, 300 and 1,000 ms after the scale changed laid everything out at the new size without a tap (`docs/device-checks.md`).

## Decision

- The package ships `app.plugin.js`, an Expo config plugin that adds `fontScale` to the main activity's `android:configChanges` and does nothing else. It takes no options. An app opts in by naming the package in `plugins`.
- `TextSizeProvider` takes `relayoutOnScaleChange`, off by default. On Android, when on, the provider renders one empty view after its children and changes that view's width 50, 300 and 1,000 ms after the font scale changes. The view is absolutely placed, has no height, takes no touches and is hidden from the screen reader.
- The two are for use together and the README says so. Neither is on by default: an app that does nothing still restarts, which is always right.
- The plugin is plain CommonJS at the package root and looks up `expo/config-plugins` from the app's own folder. `expo` stays an optional peer dependency. A bare React Native app edits its manifest by hand.
- The watcher stays iOS only.
- The fault is reported to React Native. When a release has the fix, `relayoutOnScaleChange` becomes unnecessary and can be deprecated; the plugin stays useful.

## Options rejected

- **Turn the layout pass on for every Android app.** A font scale change with the app open only happens in an app that handles `fontScale`, so it would be idle elsewhere. But it adds a view to the tree, and 0.1 changes nothing for an app that did not ask.
- **Have the plugin imply the layout pass.** JavaScript cannot read the manifest. An explicit prop is plain about what it does.
- **Ask for the pass at the exact moment from native code.** No guessing at timing, but it needs native code reaching into React Native's internals (ADR 3).
- **One pass, not three.** The layout learns the new scale on its own schedule, and in an Expo app the configuration change is passed on asynchronously. A pass before that does nothing; a spare pass costs a layout with nothing to do.
- **Wait for React Native.** The fix is one condition, but it reaches apps only with a release, and the people who change the font size mid-task lose their place until then.

## Consequences

- The timings are a guess that held on one phone. On a slow phone the last pass, at one second, may still come too early, and until a pass lands the person sees cut-off text for a moment.
- `app.plugin.js` and `relayoutOnScaleChange` are public API and a one-way door.
- The packed-install test runs `expo prebuild` with the plugin named as an app names it and looks for `fontScale` in the manifest. Jest proves when the provider asks for a pass, not what the pass does (ADR 4).
- An app that turns this on has to read the font scale through hooks everywhere; a value read once at start stays as it was.
- It is a native change for the app: it arrives in a new build, never in an over-the-air update.
- A display size change still restarts the app (`density` is not declared), and this does not change that.
