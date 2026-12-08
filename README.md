# react-native-a11y-reflow

React Native layouts that stack when the text gets large or the screen gets narrow.

> **An early release.** 0.1 has unit tests and has been seen working by hand on one Android phone and one iPhone. The acceptance tests that will prove the layout on a simulator at real text sizes (Maestro flows, [ADR 0004](docs/decisions/0004-acceptance-tests-on-simulators-at-real-text-sizes.md)) are not written yet. Until they are, the checks on real phones are recorded by hand, including the ones not yet run: see [what has been checked](docs/device-checks.md).

![An example screen side by side, and the same screen stacked: three figures in a row become a column, and two buttons side by side become two full-width buttons.](docs/images/place.png)

_The example app in this repository, with the layout forced side by side (left) and stacked (right)._

## Why

When someone turns their text size up, side-by-side content runs out of room: labels wrap a word at a time, numbers get cut off and buttons overlap. Apple's Larger Text guidance and WCAG 1.4.4 (Resize Text) both expect an app to work at 200% text.

React Native tells you the text scale and leaves the rest to you. This library gives an app one decision, "stacked or not", made from the text size and the screen width. Every component reads the same answer, so the rows of a list always agree with each other.

The approach comes from Close to the Door, a parking app for disabled drivers, where it runs in production.

## Install

```bash
npm install react-native-a11y-reflow
```

It has no native code and works in Expo and bare React Native apps. It asks for React 18.2 and React Native 0.72 or later; it has only been tested on React Native 0.88 (Expo SDK 58).

## Use

Put the provider at the root of the app:

```tsx
import { TextSizeProvider } from 'react-native-a11y-reflow'

export default function App() {
  return (
    <TextSizeProvider>
      <Screens />
    </TextSizeProvider>
  )
}
```

`StackedRow` lays its children side by side, or one above the other when the layout is stacked. The row's own styling can differ between the two through `sideBySideStyle` and `stackedStyle`. What differs inside the children (which one grows, how many lines a title gets, a decoration that goes) comes from the hook:

```tsx
import { Text } from 'react-native'
import { StackedRow, useStackedLayout } from 'react-native-a11y-reflow'

function NotificationItem({ title, time }: { title: string; time: string }) {
  const { stacked } = useStackedLayout()
  return (
    <StackedRow gap={8}>
      <Text numberOfLines={stacked ? 3 : 1}>{title}</Text>
      <Text>{time}</Text>
      {!stacked && <UnreadDot />}
    </StackedRow>
  )
}
```

![Notifications side by side, each title cut to one line with an unread dot, and the same list stacked, each title in full with its time beneath it and no dot.](docs/images/activity.png)

_The same idea in the example app: one line and an unread dot side by side, the whole title and no dot when stacked._

To see it, turn the text size up on the phone (iOS: Settings, Accessibility, Display & Text Size, Larger Text; Android: Settings, Display, Font size) and come back to the app.

### `useStackedLayout()`

Stacking is rarely only a change of direction. The hook gives a component what it needs to allow more lines, hide a decoration or stop shrinking text:

| Value           | Meaning                                               |
| --------------- | ----------------------------------------------------- |
| `stacked`       | `true` when the text is large or the screen is narrow |
| `isLargeText`   | the text scale is at or above `largeText`             |
| `isSmallScreen` | the window is narrower than `smallWidth`              |
| `fontScale`     | the phone's text scale, where 1 is the default size   |
| `width`         | the window's width in points                          |

It works without a provider too, with the default numbers, so one screen can adopt it before the rest of the app.

### `<StackedRow>`

A `View` that takes every `View` prop, plus:

| Prop              | Meaning                                                                  |
| ----------------- | ------------------------------------------------------------------------ |
| `gap`             | the space between children, in points, in either direction               |
| `sideBySideStyle` | added to `style` only while side by side, such as `alignItems: 'center'` |
| `stackedStyle`    | added to `style` only while stacked                                      |

```tsx
<StackedRow gap={12} style={styles.item} sideBySideStyle={{ alignItems: 'center' }}>
  <Icon name="settings" />
  <Text>Accessibility</Text>
</StackedRow>
```

It sets `flexDirection` itself, and no style can override that. The children stay in the order you wrote them, so a screen reader meets them in the same order either way, and a right-to-left language flows the right way.

### `<TextSizeProvider>`

| Prop                    | Default | Meaning                                                                                                                                                                                                                                                        |
| ----------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `largeText`             | `1.2`   | stack at this text scale or above                                                                                                                                                                                                                              |
| `smallWidth`            | `360`   | stack when the window is narrower than this many points                                                                                                                                                                                                        |
| `reloadOnStaleScale`    | `false` | on iOS, restart the JavaScript after a text size change in the background                                                                                                                                                                                      |
| `onStaleScale`          | none    | called with `{ from, to }` when that change is found, before any reload                                                                                                                                                                                        |
| `onReloadError`         | none    | called with the error when a reload that was asked for fails or cannot be tried                                                                                                                                                                                |
| `relayoutOnScaleChange` | `false` | lay out again shortly after the text size changes while the app is open ([iOS](docs/text-size-changes.md#a-text-size-changed-while-the-app-was-in-the-background-ios), [Android](docs/text-size-changes.md#a-text-size-changed-while-the-app-is-open-android)) |

For choosing `largeText`, these are the text scales React Native reports:

| iOS text size   | Scale | Android font size | Scale |
| --------------- | ----- | ----------------- | ----- |
| Large (default) | 1.0   | Default           | 1.0   |
| xLarge          | 1.118 | one step up       | 1.15  |
| xxLarge         | 1.235 | two steps up      | 1.3   |
| xxxLarge        | 1.353 |                   |       |
| AX1             | 1.786 |                   |       |
| AX3             | 2.643 | largest           | 2.0   |
| AX5             | 3.571 |                   |       |

A threshold can be one of these numbers itself. Android reports its steps as 32-bit floats (1.3 arrives as 1.2999999523), and the comparison allows for that, so `largeText={1.3}` stacks at Android's 1.3.

Android's steps vary by phone maker; the ones above are stock Android's.

## When the text size changes while the app is running

Changing the text size with the app running exposes faults in React Native and in the Expo template. The library has three opt-in answers. Each is off unless you ask for it, and each is explained, with what has and hasn't been seen on a phone, in [text size changes while the app is running](docs/text-size-changes.md).

- **`relayoutOnScaleChange`** works round a React Native 0.88 fault that leaves text cut off at its old size until something else causes a layout. Try it first, on iOS and Android alike.
- **The config plugin** (`"plugins": ["react-native-a11y-reflow"]` in `app.json`) keeps an Expo app open on Android when the font size changes, where by default it restarts from its splash screen. Use it together with `relayoutOnScaleChange`, never alone.
- **`onStaleScale`** tells you when the text size changed while the app was in the background, and **`reloadOnStaleScale`** restarts the JavaScript on iOS if your app needs it. A reload loses anything held only in memory.

## Testing your screens

Jest has no layout and no real text size, so force the decision:

```tsx
import { render, screen } from '@testing-library/react-native'
import { TextSizeTestProvider } from 'react-native-a11y-reflow/testing'

test('the unread dot is hidden when stacked', async () => {
  await render(
    <TextSizeTestProvider stacked>
      <NotificationItem title="Your space was approved" time="2 min ago" />
    </TextSizeTestProvider>,
  )
  expect(screen.queryByTestId('unread-dot')).toBeNull()
})
```

`stacked` defaults to `true`; pass `stacked={false}` for the side-by-side layout.

**Without the test provider, everything is stacked in Jest.** React Native's Jest setup reports a text scale of 2, which is above the threshold. When you adopt the library, tests that expect the side-by-side layout need `<TextSizeTestProvider stacked={false}>` around them, in each test or once in the wrapper your tests already render with.

The package ships CommonJS, so it loads in Jest on both the `jest-expo` and the bare React Native presets without a `transformIgnorePatterns` entry. This tests what your component does with the decision. Whether the result fits on a screen can only be seen on a simulator or a phone.

## Limits

- The decision comes from two numbers, not from your content. A long place name can still wrap at the default size, and two short numbers stack at large sizes when they would have fitted. Rows that measure themselves are planned for 0.2.
- One decision for the whole app. A row can't opt out, other than by not using `StackedRow`.
- The window width is the app's window, so a split-screen iPad app or a foldable stacks when its window is narrow.

## Other approaches

- React Native Unistyles exposes the content size category to styles and leaves the switch and the threshold to you.
- React Native AMA checks many accessibility rules while you develop; it has no text size handling.
- SwiftUI's `ViewThatFits` and `AnyLayout` solve this natively by measuring. Nothing on npm did the same for React Native when this was checked in December 2026.

## Where to read more

- [The design and its acceptance criteria](docs/design.md)
- [The decisions, and the options rejected](docs/decisions/)
- [Text size changes while the app is running](docs/text-size-changes.md)
- [What has been checked on real phones](docs/device-checks.md)

## Development

```bash
npm ci && npm ci --prefix example   # needs npm 11.10 or later
npm run check                       # types, lint, rules and tests
npm run example:bundle              # bundle the fixture app for iOS and Android
```

The app in `example/` has realistic example screens (an account menu, notifications, a leaderboard, a card with figures and buttons) with a switch to force either layout, and the plain screens the acceptance tests drive. Run it with `npm start --prefix example`.

## How it was built

Written with [Claude Code](https://claude.com/claude-code), working under the rules in [`CLAUDE.md`](CLAUDE.md) and the checks in `.claude/` and CI. The design decisions, and every check on a real phone, are the maintainer's.

## Licence

MIT
