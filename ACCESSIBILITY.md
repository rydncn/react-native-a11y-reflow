# Accessibility

This library exists so that apps keep working when someone turns their text size up (WCAG 1.4.4, Resize Text, and Apple's Larger Text). Its own changes to a layout must never make the app harder to use.

## What it promises

When a row stacks:

- **Reading order stays the same.** Children keep the order they were written in, so a screen reader meets them in the same order either way.
- **Touch targets keep their size.** Stacking changes direction, never the size of a control, and never takes one below 48 points.
- **Right-to-left is followed.** A row side by side is mirrored, and a stacked one aligns to the start of the line.

## What has been checked, and what hasn't

These promises are checked by hand on real phones until the automated acceptance tests on simulators are written. Each check, with its phone, date and result, is in [device checks](docs/device-checks.md). In short, on 8 December 2026:

- TalkBack reads a row in the same order side by side and stacked (Pixel). **VoiceOver has not been checked yet.**
- Right-to-left has been seen on Android, not yet on an iPhone.
- Touch targets were seen keeping their height by eye, not measured.

## The documentation

The README and the docs are written in plain English, and every picture has a text alternative. If any of them doesn't work with how you read, that is a bug too.

## Reporting a problem

Open an [issue](https://github.com/rydncn/react-native-a11y-reflow/issues) and say what you used (screen reader, text size, phone) and what happened. You should get a reply within a week. A problem that breaks one of the promises above is treated as a bug in the library and fixed first.

The library is maintained by Ryan Duncan.
