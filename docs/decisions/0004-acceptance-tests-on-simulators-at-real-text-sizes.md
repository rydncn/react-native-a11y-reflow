# 4. Acceptance tests run on simulators and emulators at real text sizes

**Status:** accepted · **Date:** 2026-12-04 · **Replaces:** none

## Context

Every criterion depends on real layout, real fonts, the system text size or a real reload. Jest has no layout, so a test there would only check the code against itself (rule 6).

## Decision

The acceptance tests drive a fixture Expo app (`example/`) on an iOS simulator and an Android emulator in CI. The text size is set at the system level (`xcrun simctl ui … content_size`, `adb shell settings put system font_scale`) and the width with `adb shell wm size`. Maestro asserts positions with relational selectors. Jest covers the pure parts and consumer tests (AC10). What only a real phone shows goes in `docs/device-checks.md`.

## Rejected options

- **Jest with mocked dimensions:** tests the mock, not the layout.
- **Detox:** heavier and slower than Maestro, which Close to the Door already runs.
- **Screenshot comparison:** brittle across simulator versions, and it can't say what is wrong.

## Consequences

CI needs macOS runners, which are free for a public repository, and runs slower than a Jest-only library.
