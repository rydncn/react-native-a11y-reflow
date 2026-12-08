# 001. Spike: does iOS still hand back a stale text size?

**Status:** active · **Satisfies:** none (decides ADR 0006 and whether AC7 to AC9 stand) · **Depends on:** none

## Tasks

### Task 1: Reproduce on the current React Native

- **Measure:** a throwaway Expo SDK 58 release build that shows `useWindowDimensions().fontScale` and `PixelRatio.getFontScale()`. On a real iPhone and a simulator: background the app, change the size in Settings, return, and read both values at 0, 250, 750 and 2000 ms. Repeat ten times, and once through Control Centre without leaving the app.
- **Also measure:** whether the text already on screen is drawn at the new size when the values are current. In React Native 0.88 `PixelRatio.getFontScale()` and `useWindowDimensions()` read one store, so if the values disagree with the screen, the screen is what is stale.
- **Record:** `docs/spikes/001-stale-ios-text-size.md`, with the device, iOS version, React Native version and each reading. Link the React Native issues and their state.
- **Decides:** whether the watcher ships (ADR 0006), and whether its 750 ms polling window is long enough.

## Done when

- [ ] The readings recorded, and ADR 0006 confirmed or replaced
