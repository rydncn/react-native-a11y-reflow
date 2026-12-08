# 1. 0.1 is the production threshold approach; measuring is opt-in in 0.2

**Status:** accepted · **Date:** 2026-12-04 · **Replaces:** none

## Context

Close to the Door stacks layouts from one app-wide decision: text size 1.2 or larger, or a window narrower than 360 points. It runs in production across 50 components, alongside an iOS fix for stale text sizes. A fixed number doesn't know the content, though. Long words wrap at the default size, and short content fits at the largest sizes. The maintainer chose, on 4 December 2026, to package the working approach first.

## Decision

0.1 reproduces the app's behaviour exactly, with the app's numbers as defaults, so the app can replace its own code and nothing on screen changes (AC14). 0.2 adds measuring as an opt-in `FitRow`, falling back to the 0.1 decision.

## Rejected options

- **Measuring first:** a stronger differentiator, but it changes what the app does today, and it rests on an unproven no-flicker assumption (ADR 0002).
- **The threshold alone, with no plan to measure:** a one-line idea, too thin to stand as public tooling, and wrong for long words and short content.

## Consequences

0.1 is small and proven. Its API must leave room for 0.2 without breaking changes.
