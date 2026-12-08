# 5. One app-wide decision in 0.1; a group is opt-in in 0.2

**Status:** accepted · **Date:** 2026-12-04 · **Replaces:** none

## Context

Rows in a list that decide one by one can alternate between layouts, which reads as broken. Close to the Door avoids this because every component reads the same app-wide values.

## Decision

In 0.1 the decision is app-wide, from one provider, as in the app (AC5). In 0.2 each `FitRow` decides alone by default. Inside a `FitGroup`, the group is stacked when any row in it overflows, and every row follows.

## Rejected options

- **Per-component thresholds in 0.1:** this is not what the app does, and it lets a screen disagree with itself.
- **Grouping lists automatically in 0.2:** a row can't reliably tell that it is in a list.

## Consequences

In 0.2, one long row stacks its whole group, as AC19 states.
