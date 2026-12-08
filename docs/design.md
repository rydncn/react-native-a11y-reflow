# react-native-a11y-reflow design

**Status:** agreed for 0.1 by the maintainer on 2026-12-04 (AC1 to AC15); 0.2 criteria still a draft · **Date:** 2026-12-04 · **Templates:** ai-playbook at `b9bbf3d`

## Goal

When text gets bigger, side-by-side content in a React Native app runs out of room. Labels wrap one word per line, numbers get cut off and buttons overlap. Apple's guidance for its Larger Text accessibility label says to stack side-by-side elements. To claim that label, an app has to work at 200% text or more ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria)), and WCAG 1.4.4 asks for the same 200%. SwiftUI has `ViewThatFits` and Compose has `FlowRow`. React Native has neither, so every team writes its own check.

`react-native-a11y-reflow` packages the approach that already works in production in Close to the Door, so any app can use it. It comes in two steps:

- **0.1, the production approach as it is.** One app-wide "stacked" decision, made from the text size and the screen width with the app's own numbers. Components read the decision and adapt. It includes the fix that makes this work on iOS: reloading when iOS hands back a stale text size. Close to the Door can replace its own code with 0.1 and nothing on screen changes.
- **0.2, measuring, opt-in.** A `FitRow` that stays a row while its content fits and stacks when it doesn't, decided by measuring before the first frame is drawn. The threshold from 0.1 stays the default and the fallback.

It is for React Native and Expo teams who support large text.

Out of scope: React Native for Web, wrapping into a grid, reordering children when they stack, and capping text sizes (`maxFontSizeMultiplier` is already one prop in React Native).

## Where it came from

Close to the Door is a parking app for disabled drivers. Its `useA11y()` hook returns `stackedLayout`, true when `fontScale >= 1.2` or the window is narrower than 360 points. 50 components read it. They don't only change `flexDirection`: they allow more lines on a title (`numberOfLines={stackedLayout ? 3 : 1}`), hide a decoration (an unread dot) and turn off `adjustsFontSizeToFit`. Every component reads the same values, so list rows always agree.

On iOS that wasn't enough on its own. When someone changes the text size in Settings while the app is in the background, React Native keeps the old scale (`useWindowDimensions`, `Dimensions` and `PixelRatio` all read the same stale value), so nothing stacks. The app's `useFontScaleReload` takes a snapshot of the scale when the app leaves the foreground. On return it polls for a little over 600 ms, and if the scale moved by more than 5% it reloads the JavaScript through `expo-updates`, behind the splash screen. It does nothing in development builds and on Android, where the system restarts the activity and React Native picks up the change.

A second app by the same author stacks its field pairs at 1.3. React Native's iOS table puts the text sizes at 1.235 (xxLarge) and 1.353 (xxxLarge), so the two apps stack one size apart. Neither number knows how long the words are: a long place name wraps at the default size, and two short numbers fit at AX3 (2.643). That is what 0.2 adds.

## Prior art, checked 3 and 4 December 2026

- No npm package makes a stacked decision from the text size, and none measures. Searches covered `fontScale`, `ViewThatFits`, adaptive stack and reflow.
- AMA (Nearform's accessibility library) has no font-scale handling. Its source was cloned and searched.
- Unistyles exposes `contentSizeCategory` for styles to read. The switch and the threshold are left to the app.
- UnitedHealth's Abyss design system has a `FontScale` component that shows or hides children above or below a scale. It is tied to that design system.
- Expo UI's SwiftUI components (SDK 58) don't include `ViewThatFits` and are iOS only.
- No package ships a fix for the stale iOS text size. Whether React Native 0.88 (Expo SDK 58) still has the bug is checked first (plan 001).

## Decisions

| Decision                                                                           | ADR                                                                         |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 0.1 is the production threshold approach; measuring is opt-in in 0.2               | [0001](decisions/0001-start-from-the-production-approach.md)                |
| Measuring needs the new architecture and decides before paint                      | [0002](decisions/0002-measuring-needs-the-new-architecture.md)              |
| No native module; `expo-updates` is an optional peer for the iOS reload            | [0003](decisions/0003-no-native-module.md)                                  |
| Acceptance tests run on simulators and emulators at real text sizes                | [0004](decisions/0004-acceptance-tests-on-simulators-at-real-text-sizes.md) |
| One app-wide decision in 0.1; a group is opt-in in 0.2                             | [0005](decisions/0005-one-decision-app-wide-groups-opt-in.md)               |
| The iOS reload is opt-in, background-only, and only reloads (replaces 0006)        | [0007](decisions/0007-the-ios-reload-is-opt-in-and-only-reloads.md)         |
| Android: an opt-in config plugin and layout pass keep the app open (replaces 0008) | [0009](decisions/0009-an-opt-in-plugin-and-layout-pass-for-android.md)      |
| The layout pass runs on iOS too (on trial)                                         | [0010](decisions/0010-the-layout-pass-runs-on-ios-too.md)                   |

## Shape

```
<TextSizeProvider largeText={1.2} smallWidth={360}>                      app root
  ├─ decision: stacked = fontScale >= largeText || width < smallWidth      src/decide.ts (pure)
  ├─ iOS watcher → onStaleScale, and a reload when asked for               src/staleScale.ts
  └─ any component
       ├─ useStackedLayout() → { stacked, isLargeText, isSmallScreen, fontScale, width }
       └─ <StackedRow>       row, or column when stacked                   src/StackedRow.tsx
0.2:
  <FitRow> / <FitGroup>      measure in a layout effect; useFit() → { stacked, reason }
```

`decide` and the stale-scale logic are pure TypeScript with unit tests. Everything that depends on real layout, real text sizes or a real reload is tested through the acceptance tests. Those drive a fixture Expo app on an iOS simulator and an Android emulator with the system text size set (ADR 0004).

### Public API (one-way door)

```tsx
import { TextSizeProvider, useStackedLayout, StackedRow } from 'react-native-a11y-reflow'

// app root: the defaults are Close to the Door's numbers
;<TextSizeProvider
  largeText={1.2}
  smallWidth={360}
  reloadOnStaleScale={false}
  onStaleScale={undefined}
>
  <App />
</TextSizeProvider>

function NotificationItem() {
  const { stacked } = useStackedLayout()
  return (
    <StackedRow gap={8}>
      <Text numberOfLines={stacked ? 3 : 1}>…</Text>
      {!stacked && <UnreadDot />}
    </StackedRow>
  )
}

// tests
import { TextSizeTestProvider } from 'react-native-a11y-reflow/testing'
;<TextSizeTestProvider stacked>…</TextSizeTestProvider>
```

- `useStackedLayout()` works without a provider too, with the default numbers and no reload, so a single screen can adopt it.
- `onStaleScale({ from, to })` is called once, on iOS, when the text size changed while the app was in the background. `reloadOnStaleScale` is off by default; when it is on and the app has `expo`, the JavaScript is then restarted with Expo's `reloadAppAsync` (ADR 0007). `onReloadError(error)` is called if that restart fails, or if it was asked for and the app has no `expo` or one without `reloadAppAsync`; the first app to adopt the library logged such failures and had no way to.
- On Android an app restarts when the font size changes unless it handles `fontScale` itself. The package is also an Expo config plugin (`"plugins": ["react-native-a11y-reflow"]`) that adds `fontScale` to the main activity's `android:configChanges`, and `relayoutOnScaleChange` on the provider then asks for a layout pass shortly after the scale changes, because React Native otherwise leaves unchanged text at its old height (ADR 0009). Both are off unless asked for. `app.plugin.js` is part of the public API.
- `relayoutOnScaleChange` does the same on iOS, where no plugin is needed: the fault is in layout code the two platforms share (ADR 0010, on trial).

- `StackedRow` takes `gap`, and `sideBySideStyle` and `stackedStyle`, each added to `style` only in its own layout. No style can change the direction.

0.2 adds `FitRow` (props `gap`, `lines`, `stackAt`, `onDecision`), `FitGroup` and `useFit()`, and leaves the 0.1 API unchanged.

## Lifecycles

The stale-scale watcher (iOS, and Android for the notice only):

| From       | Action                                                 | To                                             |
| ---------- | ------------------------------------------------------ | ---------------------------------------------- |
| foreground | app goes to the background (inactive alone is ignored) | away, with a snapshot of the scale             |
| away       | app comes back                                         | checking: poll the scale every 125 ms, 6 times |
| checking   | the scale moved by more than 5%                        | `onStaleScale`, then a reload if asked for     |
| checking   | 6 polls without a change of more than 5%               | foreground, snapshot forgotten                 |
| checking   | the scale moved by more than 5%, on Android            | `onStaleScale` only: never a reload            |
| any        | development build, or not yet in the background once   | refused: reports nothing and never reloads     |

"Stacked" is defined once, in `decide`.

## Acceptance criteria, 0.1

Each criterion has a screen in the fixture app (`example/`) and an acceptance test in `test/acceptance/` that names it. Text sizes are given as the iOS category with React Native's scale in brackets, and as the Android scale.

### AC1. Large text stacks

- **Given** the notification row and the defaults, on a 390-point-wide screen
- **When** the text size is xLarge (1.118), then xxLarge (1.235); on Android 1.15, then 1.3
- **Then** at xLarge or 1.15 the row is side by side; at xxLarge or 1.3, the time is below the title and `stacked` is true

### AC2. A narrow screen stacks at the default text size

- **Given** the same row at the default text size
- **When** the window is 359 points wide (Android emulator resized with `adb shell wm size`), then 360
- **Then** stacked at 359, side by side at 360

### AC3. Another app's numbers work

- **Given** `TextSizeProvider largeText={1.3}`
- **When** the text size is xxLarge (1.235), then xxxLarge (1.353)
- **Then** side by side, then stacked, as in the second app
- **And** on Android at 1.15, then 1.3: side by side, then stacked. Android reports its steps as 32-bit floats, so 1.3 arrives as 1.2999999523; the comparison allows 0.0005 for that, far less than any step between sizes (found on a phone, 7 December 2026)

### AC4. Components adapt, not only the row

- **Given** a notification whose title uses `numberOfLines={stacked ? 3 : 1}` and whose unread dot shows only when `!stacked`
- **When** it stacks
- **Then** the title shows up to three lines and the dot is gone; at the default size, one line and the dot

### AC5. Everything on screen agrees

- **Given** a list of 20 saved searches, a header and a button bar, each reading `useStackedLayout()`
- **When** the text size crosses the threshold
- **Then** every one of them is stacked, or none is

### AC6. Changes while the app is open are followed

- **Given** the AC1 row on screen
- **When** the phone is turned to landscape, or the text size changes while the app stays in the foreground (Android, or iOS through Control Centre)
- **Then** the row updates without a restart

### AC7. An app that asks for it reloads after a text size change in the background

- **Given** a release build on iOS with `expo` and `reloadOnStaleScale`, at the default text size
- **When** the app goes to the background, the text size is set to AX3 in Settings, and the app is brought back
- **Then** `onStaleScale` is called once, the app reloads once, and the row is stacked. Plan 001 first records what, if anything, is stale without the reload; if nothing is, this criterion and the watcher are withdrawn.

### AC8. The reload never fires without cause

- **Given** the same build
- **When** the app is backgrounded and brought back with no change, with a change under 5%, when launched for the first time, as a development build, on Android, and when the size is changed through Control Centre (the app only inactive)
- **Then** it never reloads, and never reloads twice for one change

### AC9. Without the prop, the app chooses

- **Given** an app without `reloadOnStaleScale`, or without `expo`
- **When** the AC7 steps happen
- **Then** nothing reloads, and `onStaleScale` is called once with the old and new scale

### AC10. Tests can force either layout

- **Given** a component using `useStackedLayout`, rendered in Jest with React Native Testing Library
- **When** it is rendered at font scale 1.0, at 1.4, and inside `<TextSizeTestProvider stacked>`
- **Then** it renders side by side, stacked, and stacked, and never throws

### AC11. Stacking doesn't change the reading order

- **Given** a `StackedRow` with a label, a value and a button
- **When** it is shown side by side and stacked
- **Then** VoiceOver and TalkBack reach them in the same order both times

### AC12. Right-to-left layouts flow the right way

- **Given** the AC1 row in a right-to-left language
- **When** shown side by side and stacked
- **Then** side by side, the title is on the right; stacked, both start at the right edge

### AC13. Stacking never shrinks a touch target

- **Given** a saved-search row with a 48-by-48-point delete button
- **When** it stacks
- **Then** the button is still at least 48 by 48 points, and no two children's touch areas overlap

### AC14. Close to the Door's rows behave exactly as they do today

- **Given** four rows rebuilt in the fixture app as written in the app: a leaderboard row (rank, name, points), a saved search (pin icon, place name, delete button), a notification (icon, title, time, unread dot) and the arrival card's figures (shrink-to-fit off when stacked)
- **When** each is shown at the default size, xLarge, xxLarge, xxxLarge, AX1 and AX3, and on Android at 1.0, 1.15, 1.3 and 2.0, on a 390-point and a 359-point-wide screen
- **Then** each is stacked exactly where the app's `useA11y().stackedLayout` would be, at every one of those sizes and widths

### AC15. A new user can start from the README alone

- **Given** an empty Expo app on the current SDK
- **When** someone follows the README
- **Then** they can install the package, add the provider, use `useStackedLayout` and `StackedRow`, see a row stack at a large text size, and test it with `TextSizeTestProvider`, using only the README's examples

## Acceptance criteria, 0.2 (measuring, opt-in)

Drafted now so 0.1's API leaves room for them; agreed in detail before 0.2 starts.

### AC16. A row that fits stays a row, even at large text

- **Given** a `FitRow` holding "1" and "OK" on a 390-point-wide screen
- **When** the text size is AX5 (3.571)
- **Then** it stays a row, with `reason: fits`

### AC17. A row with long words stacks at the default size

- **Given** a `FitRow` holding "Llanfairpwllgwyngyll Railway Station car park" and a 48-point delete button, at the default size on a 360-point-wide screen
- **When** shown
- **Then** the button is below the name, with `reason: overflow`

### AC18. The wrong layout is never drawn

- **Given** the AC17 row
- **When** the screen opens
- **Then** a 60 frames-a-second recording shows no frame with the row layout (device check)

### AC19. A group decides once for every row

- **Given** a `FitGroup` of 20 saved searches where one name overflows
- **When** shown
- **Then** every row is stacked; without the group, only that one is

### AC20. A long list doesn't measure itself to death

- **Given** a `FitGroup` holding a `FlatList` of 500 leaderboard rows at AX3
- **When** it is scrolled from top to bottom
- **Then** it stays above 55 frames a second on the CI emulator, and no row whose width, text size and content are unchanged is measured again

### AC21. Without layout, it falls back to 0.1's decision

- **Given** a `FitRow` rendered in Jest
- **When** rendered at 1.0 and at 1.4
- **Then** a row, then stacked, with `reason: unmeasured`

## Test tiers

- **Unit (Jest):** `decide`, the stale-scale watcher's state table (with a fake clock and a fake app state), and the category mapping.
- **Acceptance:** a fixture Expo app in `example/` on an iOS simulator and an Android emulator (in CI once the repository is public; by hand until then). The text size is set with `xcrun simctl ui <device> content_size <category>` and `adb shell settings put system font_scale <n>`, and the width with `adb shell wm size`. Maestro asserts positions with relational selectors (`below`, `rightOf`). AC7 to AC9 run against a release build of the fixture. AC10 runs in Jest, as a consumer's test would. Jest tests of the logic behind a device criterion never carry its number, so the criteria check can't count them as proof.
- **Device checks** (`docs/device-checks.md`): AC6 through Control Centre on a real iPhone, AC7 on a real iPhone, and AC18 and AC20 on real phones.

## Choices made

- **Name:** `react-native-a11y-reflow`, chosen by the maintainer on 2026-12-08, after WCAG 1.4.10 (Reflow), the success criterion the library helps an app meet. Until then it was built as `react-native-a11y-fits`.
- **0.1 is the app's approach; measuring follows in 0.2:** chosen by the maintainer on 2026-12-04 (ADR 0001).
- **The iOS reload is off by default:** chosen by the maintainer on 2026-12-04 (ADR 0007).
- **`StackedRow` takes `sideBySideStyle` and `stackedStyle`**, and the reload is Expo's `reloadAppAsync`: the maintainer asked on 2026-12-04 for whatever makes the library solid and reusable, after an independent review raised both.

## Open choices for the maintainer

1. **Naming the second app publicly:** the docs say "a second app".

The default numbers (1.2 and 360) are settled: AC1 to AC15 were agreed with them on 2026-12-04.
