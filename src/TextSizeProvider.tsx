import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { AppState, PixelRatio, Platform } from 'react-native'
import { TextSizeContext } from './context'
import type { Thresholds } from './decide'
import { Relayout } from './Relayout'
import { findReload } from './reload'
import { createStaleScaleWatcher, type StaleScaleChange } from './staleScale'

const NOTHING_TO_RELOAD_WITH =
  'react-native-a11y-reflow: reloadOnStaleScale is set, but there is nothing to reload with. The app has no expo, or its expo has no reloadAppAsync.'

export interface TextSizeProviderProps extends Thresholds {
  /**
   * On iOS, restart the JavaScript (Expo's `reloadAppAsync`) when the text size changed while
   * the app was in the background. Off by default: a reload loses whatever the app holds only
   * in memory. It does nothing in development builds, and never reloads on Android. In an app without `expo`,
   * or with one too old to have `reloadAppAsync`, nothing reloads and `onReloadError` is called.
   */
  reloadOnStaleScale?: boolean
  /**
   * Called once when the text size changed while the app was in the background, with the old
   * and new scale. On iOS it is called before any reload, and whether or not one follows. On
   * Android it is only ever called in an app that stays open through a font size change.
   */
  onStaleScale?: (change: StaleScaleChange) => void
  /**
   * Called when the reload was asked for and failed, or could not be tried because the app has
   * no `expo` with `reloadAppAsync`. Without it a failed reload is silent:
   * the app carries on as it was, and `onStaleScale` has already been called.
   */
  onReloadError?: (error: unknown) => void
  /**
   * Ask for a layout pass shortly after the text scale changes while the app is open. React
   * Native gives its layout the new scale but does not lay out again, so text that nothing else
   * changed keeps its old height, cut off, until the next layout pass. On iOS that is any text
   * size change. On Android it only arises in an app that stays open through one (this package's
   * config plugin, or `fontScale` in the activity's `android:configChanges`). Off by default.
   * It adds one empty view after the children.
   */
  relayoutOnScaleChange?: boolean
  children?: ReactNode
}

/**
 * Sets the thresholds for every `useStackedLayout` and `StackedRow` inside it, and watches
 * for a text size changed in the background. Put one at the root of the app.
 */
export function TextSizeProvider({
  largeText,
  smallWidth,
  reloadOnStaleScale = false,
  onStaleScale,
  onReloadError,
  relayoutOnScaleChange = false,
  children,
}: TextSizeProviderProps) {
  const value = useMemo(() => ({ largeText, smallWidth }), [largeText, smallWidth])

  const latest = useRef({ reloadOnStaleScale, onStaleScale, onReloadError })
  useEffect(() => {
    latest.current = { reloadOnStaleScale, onStaleScale, onReloadError }
  })

  useEffect(() => {
    const watcher = createStaleScaleWatcher({
      platform: Platform.OS,
      isDev: __DEV__,
      readScale: () => PixelRatio.getFontScale(),
      schedule: (run, ms) => {
        const timer = setTimeout(run, ms)
        return () => {
          clearTimeout(timer)
        }
      },
      onStale: (change) => {
        latest.current.onStaleScale?.(change)
        // The reload is for iOS only: Android is told of the change and nothing more.
        if (!latest.current.reloadOnStaleScale || Platform.OS !== 'ios') return
        // A reload that fails leaves the app as it was, and it has already been told of the change.
        const reload = findReload()
        if (!reload) {
          latest.current.onReloadError?.(new Error(NOTHING_TO_RELOAD_WITH))
          return
        }
        reload('The text size changed').catch((error: unknown) => {
          latest.current.onReloadError?.(error)
        })
      },
    })
    const subscription = AppState.addEventListener('change', (state) => {
      watcher.appStateChanged(state)
    })
    return () => {
      subscription.remove()
      watcher.stop()
    }
  }, [])

  return (
    <TextSizeContext.Provider value={value}>
      {children}
      {relayoutOnScaleChange && <Relayout />}
    </TextSizeContext.Provider>
  )
}
