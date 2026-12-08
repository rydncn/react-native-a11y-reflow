/** The old and new text scale, as React Native reports them. */
export interface StaleScaleChange {
  from: number
  to: number
}

/** Everything the watcher needs from the phone, passed in so it can be tested without one. */
export interface StaleScaleEnv {
  /** React Native's `Platform.OS`. */
  platform: string
  /** React Native's `__DEV__`. */
  isDev: boolean
  /** The current text scale, such as `PixelRatio.getFontScale()`. */
  readScale: () => number
  /** Runs `run` after `ms` milliseconds and returns a function that cancels it. */
  schedule: (run: () => void, ms: number) => () => void
  /** Called once for each change found. */
  onStale: (change: StaleScaleChange) => void
}

export interface StaleScaleWatcher {
  /** Pass every React Native `AppState` change here. */
  appStateChanged: (state: string) => void
  /** Abandons any check in progress. */
  stop: () => void
}

/** A change has to be larger than this share of the old scale to count. */
const STALE_SCALE_MIN_CHANGE = 0.05
const STALE_SCALE_POLLS = 6
const STALE_SCALE_POLL_MS = 125

/**
 * Watches for a text size that changed while the app was in the background, on iOS and Android.
 *
 * It notes the scale when the app goes to the background, reads it again for a short while
 * after the return (6 reads, 125 ms apart), and reports a move of more than 5%. It does
 * nothing in development builds or on any other platform, and nothing until the app has been
 * in the background once. Each trip to the background is checked once, on the return from it;
 * the snapshot is then forgotten. On Android it only has something to report in an app that
 * stays open through a font size change; otherwise the system restarts the app.
 */
export function createStaleScaleWatcher(env: StaleScaleEnv): StaleScaleWatcher {
  let snapshot: number | undefined
  let cancel: (() => void) | undefined

  const stop = () => {
    cancel?.()
    cancel = undefined
  }

  if ((env.platform !== 'ios' && env.platform !== 'android') || env.isDev) {
    return { appStateChanged: () => undefined, stop }
  }

  const check = (from: number, pollsLeft: number) => {
    cancel = undefined
    const to = env.readScale()
    if (Math.abs(to - from) / from > STALE_SCALE_MIN_CHANGE) {
      env.onStale({ from, to })
    } else if (pollsLeft > 1) {
      cancel = env.schedule(() => {
        check(from, pollsLeft - 1)
      }, STALE_SCALE_POLL_MS)
    }
  }

  return {
    appStateChanged(state) {
      // Inactive is Control Centre, the app switcher or a system alert: the app is still on
      // screen and React Native follows a change there by itself, so it is no snapshot.
      if (state === 'background') {
        stop()
        snapshot = env.readScale()
        return
      }
      if (state !== 'active' || snapshot === undefined) return
      // The snapshot is spent here, so each trip to the background is checked once and one
      // change is never reported twice. Until the app is in the background again, a later
      // change (Control Centre, say) is one React Native follows by itself.
      const from = snapshot
      snapshot = undefined
      cancel = env.schedule(() => {
        check(from, STALE_SCALE_POLLS)
      }, 0)
    },
    stop,
  }
}
