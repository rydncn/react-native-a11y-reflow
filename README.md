# react-native-a11y-reflow

React Native layouts that stack when the text gets large or the screen gets narrow.

> **An early release.** 0.1 has unit tests and has been seen working by hand on one Android phone and one iPhone. Some checks on real phones have not been run yet, and the list says which (see [what has been checked](docs/device-checks.md)).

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

| Prop                    | Default | Meaning                                                                                                                                                                                                      |
| ----------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `largeText`             | `1.2`   | stack at this text scale or above                                                                                                                                                                            |
| `smallWidth`            | `360`   | stack when the window is narrower than this many points                                                                                                                                                      |
| `reloadOnStaleScale`    | `false` | on iOS, restart the JavaScript after a text size change in the background                                                                                                                                    |
| `onStaleScale`          | none    | called with `{ from, to }` when that change is found, before any reload                                                                                                                                      |
| `onReloadError`         | none    | called with the error when a reload that was asked for fails or cannot be tried                                                                                                                              |
| `relayoutOnScaleChange` | `false` | lay out again shortly after the text size changes while the app is open ([iOS](#a-text-size-changed-while-the-app-was-in-the-background-ios), [Android](#a-text-size-changed-while-the-app-is-open-android)) |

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

## A text size changed while the app was in the background (iOS)

React Native on iOS has long-standing reports of an app not picking up a text size that was changed in Settings while it was in the background. The app this library came from works around it by restarting its JavaScript on return.

Whether current React Native still needs that is not settled. In React Native 0.88 the value this library reads and the value React Native itself reports come from the same place, so a component using `useStackedLayout()` re-renders as soon as the new size arrives. Nobody has yet checked on a real iPhone whether anything else is left behind. So the library tells you, and leaves the rest to you:

```tsx
<TextSizeProvider onStaleScale={({ from, to }) => track('text size changed', { from, to })}>
```

`onStaleScale` is called once when the scale has moved by more than 5% between the app going to the background and coming back. It is read 6 times, 125 ms apart, after the return.

If you find your app does need a restart, ask for one:

```tsx
<TextSizeProvider reloadOnStaleScale>
```

- It uses Expo's `reloadAppAsync`, so it needs an `expo` that has it in the app. Without one nothing reloads.
- A reload that fails, or that cannot be tried because there is no `reloadAppAsync`, leaves the app as it was. Pass `onReloadError` to hear about either, for your error tracking.
- A reload loses whatever the app holds only in memory, such as a half-filled form. That is why it is off by default. Save what matters in `onStaleScale`, which is called first.
- On Android the callback is called too, in an app that stays open through a font size change (the plugin below); the reload never happens there.
- Neither the callback nor the reload happens in development builds, before the app has been in the background once, or for a change made in Control Centre, where the app never leaves the screen.

### Try a layout pass first

There is a second, gentler thing to try first. It has been seen putting an iPhone right on React Native 0.88, after a text size change with the app open and after one made in the background, though on one phone and a handful of runs.

```tsx
<TextSizeProvider relayoutOnScaleChange>
  <App />
</TextSizeProvider>
```

When the text size changes, React Native (seen on 0.88) gives its layout the new size but does not lay out again, so text and controls that nothing else changed can keep their old size and be cut off until something else causes a layout. With `relayoutOnScaleChange` the provider causes one: it changes the width of an empty, invisible view 50, 300 and 1,000 ms after the change. Unlike a reload, this loses nothing the app holds in memory. The fault came in between React Native 0.86 and 0.88; on 0.86 React Native lays out again by itself and the prop is harmless. On a much older React Native that never measures text again, only the reload above helps.

## A text size changed while the app is open (Android)

On Android, an Expo app starts again from its splash screen when the font size changes, because the Expo template does not list `fontScale` in the main activity's `android:configChanges`. After that restart every decision is right, and if that suits your app there is nothing to do.

To keep the app open instead, so the person stays on the screen they were on, do two things together. Add the library's config plugin to `app.json` and make a new build:

```json
{
  "expo": {
    "plugins": ["react-native-a11y-reflow"]
  }
}
```

And ask the provider for a layout pass when the scale changes:

```tsx
<TextSizeProvider relayoutOnScaleChange>
  <App />
</TextSizeProvider>
```

The plugin adds `fontScale` to `android:configChanges`, so Android leaves the app running and React Native reports the new scale. The prop is the same workaround as on iOS, for a fault in React Native (seen on 0.88): it gives its layout the new scale but does not lay out again, so any text that nothing else changed keeps its old height and is cut off. With `relayoutOnScaleChange` the provider adds one empty, invisible view and changes its width 50, 300 and 1,000 ms after the scale changes, which makes React Native measure every text again. Text may be cut off for a moment before the first pass lands.

- Use both or neither. The plugin alone leaves text cut off; the prop alone does nothing, because the app restarts.
- Read the text scale through `useStackedLayout()` or `useWindowDimensions()`. A value read once when the app starts will be stale.
- It changes nothing on iOS, and nothing in Expo Go, which has its own manifest. In a bare React Native app, add `fontScale` to that attribute in `AndroidManifest.xml` by hand.
- A display size change still restarts the app.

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
- [What has been checked on real phones](docs/device-checks.md)

## Development

```bash
npm ci && npm ci --prefix example   # needs npm 11.10 or later
npm run check                       # types, lint, rules and tests
npm run example:bundle              # bundle the fixture app for iOS and Android
```

The app in `example/` has realistic example screens (an account menu, notifications, a leaderboard, a card with figures and buttons) with a switch to force either layout, and the plain screens the acceptance tests drive. Run it with `npm start --prefix example`.

## Licence

MIT
