# 003. The app-wide stacked decision

**Status:** active · **Satisfies:** AC1, AC2, AC3, AC4, AC5, AC6, AC10, AC11, AC12, AC13 · **Depends on:** 002

Read the design's Goal, Where it came from, Shape, Public API and these criteria.

## Tasks

### Task 1: decide, pure

- **Test:** `src/decide.test.ts`: the boundaries at exactly 1.2 and 360, custom numbers, and both conditions together.
- **Code:** `src/decide.ts`.
- **Observed by:** `npm run test:ci`, after the tests were seen failing against a stub that always says "not stacked".

### Task 2: Provider, hook and StackedRow (AC1 to AC6)

- **Test:** Maestro flows `AC1` to `AC6` against fixture screens, asserting positions with `below` and `rightOf`.
- **Code:** `src/TextSizeProvider.tsx`, `src/useStackedLayout.ts`, `src/StackedRow.tsx`.
- **Observed by:** the device job, after the flows were seen failing against a hook that always says "not stacked".

### Task 3: Testing entry point (AC10)

- **Test:** `test/consumer.test.tsx`, written the way an app's test would be.
- **Code:** `react-native-a11y-reflow/testing` with `TextSizeTestProvider`.
- **Observed by:** `npm run test:ci`.

### Task 4: Order, direction, targets (AC11 to AC13)

- **Test:** AC11 compares the accessibility tree order side by side and stacked; AC12 forces right-to-left; AC13 checks the button's size and that touch areas don't overlap.
- **Code:** whatever those need in `StackedRow`.
- **Observed by:** the device job, and a VoiceOver and TalkBack pass recorded in `docs/device-checks.md`.

## Done when

- [ ] Every criterion above has a test that names it, seen failing before the code and passing after
- [ ] The quick checks and the device job pass in CI, with the pull request out of draft
