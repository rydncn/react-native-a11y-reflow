# 2. Measuring needs the new architecture and decides before paint

**Status:** accepted for 0.2, pending the spike in plan 006 · **Date:** 2026-12-04 · **Replaces:** none

## Context

A layout drawn as a row and then switched to stacked flickers at exactly the sizes the library exists for. React Native's docs say measuring in `useLayoutEffect` lets a change apply "in the same frame". Reports from 0.73 to 0.75 disagree on whether it blocks paint. React Native 0.82 and later run only the new architecture.

## Decision

0.1 has no measuring and works on any supported React Native version. `FitRow` (0.2) needs React Native 0.82 or later. It measures in `useLayoutEffect` and sets its stacked state there. A spike checks on real phones that no frame shows the wrong layout before any 0.2 code is written.

## Rejected options

- **`onLayout` and state:** asynchronous, so the row is drawn first, then replaced.
- **Hiding until measured (opacity 0):** a blank frame and a jump in screen-reader focus, paid by every row.

## Consequences

`FitRow` won't work on React Native before 0.82. If the spike fails, this ADR is replaced before 0.2 starts.
