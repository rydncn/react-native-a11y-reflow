# Changelog

What changed for people who use the library. Dates are when a version was published.

## 0.1.1, not yet published

No change to the code. The first version built and published from this repository's own workflow, so it carries provenance, and the README on npm catches up with the one here.

## 0.1.0, 8 December 2026

The first version: the approach Close to the Door runs in production, made reusable.

- `useStackedLayout()`: one app-wide decision, stacked or not, from the text scale (1.2 or above) and the window width (under 360 points).
- A `largeText` equal to one of Android's own steps, such as 1.3, stacks at that step, though Android reports it a hair under.
- `StackedRow`: a row that becomes a column when stacked, keeping its children's order. `sideBySideStyle` and `stackedStyle` style each layout.
- `TextSizeProvider`: sets the two numbers for the whole app.
- On iOS, `onStaleScale` tells the app when the text size changed while it was in the background. `reloadOnStaleScale` restarts the JavaScript as well, through Expo's `reloadAppAsync`; it is off unless asked for. `onReloadError` hears a reload that failed, and one that could not be tried because the app has no `expo` with `reloadAppAsync`.
- `TextSizeTestProvider`, from `react-native-a11y-reflow/testing`, forces either layout in a Jest test.
- On Android, an Expo config plugin (`"plugins": ["react-native-a11y-reflow"]`) keeps the app open when the font size changes, where by default it restarts from its splash screen. With it, set `relayoutOnScaleChange` on `TextSizeProvider`, which works round a React Native fault that otherwise leaves text cut off. Both are off unless asked for.
- On iOS, `relayoutOnScaleChange` does the same after a text size change, with no plugin. Seen on one iPhone on React Native 0.88.
- `onStaleScale` is called on Android too, in an app that stays open through a font size change. Android never reloads.
