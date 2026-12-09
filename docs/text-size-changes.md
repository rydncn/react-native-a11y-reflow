# Text size changes while the app is running

The parts of `TextSizeProvider` that deal with a text size changed after the app started, and the platform faults behind them. The [README](../README.md) covers everything else.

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
