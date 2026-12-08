# 006. Measuring, 0.2 (outline)

**Status:** outline, to be planned in full once 0.1 ships and AC16 to AC21 are agreed · **Satisfies:** AC16 to AC21 · **Depends on:** 005

## Tasks

### Task 1: Spike: measure and restack before paint

- **Measure:** 20 rows that measure in `useLayoutEffect`, opened at AX3 on an iPhone simulator, a real iPhone, an Android emulator and a real Android phone, recorded at 60 frames a second. Compare three ways of detecting a wrap (`onTextLayout` line counts, child heights, child widths against the row), and the frame rate of a 500-row list with and without a cached group decision.
- **Record:** `docs/spikes/006-measure-before-paint.md`.
- **Decides:** ADR 0002, how `FitRow` measures, and AC20's frame-rate floor.

### Task 2: FitRow, FitGroup, useFit

- **Test:** flows `AC16` to `AC20`, and a Jest test for AC21.
- **Code:** `src/FitRow.tsx`, `src/FitGroup.tsx`, `src/useFit.ts`.
- **Observed by:** the device job, and AC18 and AC20 on real phones.
