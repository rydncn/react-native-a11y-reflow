import { createStaleScaleWatcher, type StaleScaleChange } from './staleScale'

/** A phone the test controls: its scale, its clock and what the watcher reported. */
function phone(overrides: { platform?: string; isDev?: boolean } = {}) {
  let scale = 1
  let now = 0
  let timers: { at: number; run: () => void }[] = []
  const reported: StaleScaleChange[] = []

  const watcher = createStaleScaleWatcher({
    platform: overrides.platform ?? 'ios',
    isDev: overrides.isDev ?? false,
    readScale: () => scale,
    schedule: (run, ms) => {
      const timer = { at: now + ms, run }
      timers.push(timer)
      return () => {
        timers = timers.filter((t) => t !== timer)
      }
    },
    onStale: (change) => reported.push(change),
  })

  return {
    watcher,
    reported,
    setScale(next: number) {
      scale = next
    },
    pending: () => timers.length,
    /** Moves the clock on, running each timer that falls due, in order. */
    wait(ms: number) {
      const end = now + ms
      for (;;) {
        const due = timers.filter((t) => t.at <= end).sort((a, b) => a.at - b.at)[0]
        if (!due) break
        timers = timers.filter((t) => t !== due)
        now = due.at
        due.run()
      }
      now = end
    },
  }
}

/** The control for a test of a refusal: the same return, stale, on a release iPhone. */
function staleReturnReports(): number {
  const p = phone()
  p.watcher.appStateChanged('background')
  p.setScale(2.643)
  p.watcher.appStateChanged('active')
  p.wait(1000)
  return p.reported.length
}

describe('the stale-scale watcher', () => {
  test('criterion 7: a scale that moved while the app was away is reported once, with both values', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 1, to: 2.643 }])
  })

  test('criterion 6: a change made in Control Centre, where the app is only inactive, reports nothing', () => {
    expect(staleReturnReports()).toBe(1)
    const p = phone()
    p.watcher.appStateChanged('inactive')
    p.setScale(1.353)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
    expect(p.pending()).toBe(0)
  })

  test('criterion 6: a Control Centre change after an earlier trip to the background reports nothing', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(1000)
    p.watcher.appStateChanged('inactive')
    p.setScale(1.353)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
    expect(p.pending()).toBe(0)

    // The control: the same phone still reports a real change in the background.
    p.watcher.appStateChanged('background')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 1.353, to: 2.643 }])
  })

  test('criterion 6: a Control Centre change after a reported change reports nothing more', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.setScale(1.353)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    p.watcher.appStateChanged('inactive')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 1, to: 1.353 }])
  })

  test('criterion 7: passing through inactive on the way back keeps the snapshot from the background', () => {
    const p = phone()
    p.watcher.appStateChanged('inactive')
    p.watcher.appStateChanged('background')
    p.setScale(1.353)
    p.watcher.appStateChanged('inactive')
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 1, to: 1.353 }])
  })

  test('criterion 7: a scale that only catches up 600 ms after the return is still seen', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(600)
    expect(p.reported).toStrictEqual([])
    p.setScale(1.786)
    p.wait(100)
    expect(p.reported).toStrictEqual([{ from: 1, to: 1.786 }])
  })

  test('criterion 7: a system alert in the middle of the check does not abandon it', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(200)
    p.watcher.appStateChanged('inactive')
    p.watcher.appStateChanged('active')
    p.setScale(1.786)
    p.wait(500)
    expect(p.reported).toStrictEqual([{ from: 1, to: 1.786 }])
  })

  test('criterion 7: a smaller scale is reported as well as a larger one', () => {
    const p = phone()
    p.setScale(2)
    p.watcher.appStateChanged('background')
    p.setScale(1)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 2, to: 1 }])
  })

  test('criterion 8: it checks six times, 125 ms apart, then stops', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(624)
    expect(p.pending()).toBe(1)
    p.wait(1)
    expect(p.pending()).toBe(0)
    p.setScale(3)
    p.wait(5000)
    expect(p.reported).toStrictEqual([])
  })

  test('criterion 8: coming back with no change reports nothing', () => {
    expect(staleReturnReports()).toBe(1)
    const p = phone()
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
  })

  test('criterion 8: a change under 5% reports nothing, and one over 5% does', () => {
    const under = phone()
    under.watcher.appStateChanged('background')
    under.setScale(1.04)
    under.watcher.appStateChanged('active')
    under.wait(1000)
    expect(under.reported).toStrictEqual([])

    const over = phone()
    over.watcher.appStateChanged('background')
    over.setScale(1.06)
    over.watcher.appStateChanged('active')
    over.wait(1000)
    expect(over.reported).toStrictEqual([{ from: 1, to: 1.06 }])
  })

  test('criterion 8: the first launch, before the app has ever been away, reports nothing', () => {
    expect(staleReturnReports()).toBe(1)
    const p = phone()
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
    expect(p.pending()).toBe(0)
  })

  test('criterion 8: a development build never reports', () => {
    expect(staleReturnReports()).toBe(1)
    const p = phone({ isDev: true })
    p.watcher.appStateChanged('background')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
    expect(p.pending()).toBe(0)
  })

  test('Android reports a change made in the background, as iOS does', () => {
    const p = phone({ platform: 'android' })
    p.watcher.appStateChanged('background')
    p.setScale(2)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 1, to: 2 }])
    expect(p.pending()).toBe(0)
  })

  test('criterion 8: a platform that is neither iOS nor Android never reports', () => {
    expect(staleReturnReports()).toBe(1)
    const p = phone({ platform: 'web' })
    p.watcher.appStateChanged('background')
    p.setScale(2)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
    expect(p.pending()).toBe(0)
  })

  test('criterion 8: one change is reported once, however many times the app says it is active', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.watcher.appStateChanged('active')
    p.wait(1000)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toStrictEqual([{ from: 1, to: 2.643 }])
  })

  test('criterion 8: after a report, going away and back with no further change reports nothing more', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.wait(1000)
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(1000)
    expect(p.reported).toHaveLength(1)
  })

  test('criterion 8: leaving again in the middle of a check abandons that check', () => {
    const p = phone()
    p.watcher.appStateChanged('background')
    p.watcher.appStateChanged('active')
    p.wait(200)
    expect(p.pending()).toBe(1)
    p.watcher.appStateChanged('background')
    expect(p.pending()).toBe(0)
  })

  test('criterion 8: a stopped watcher reports nothing and leaves no timer behind', () => {
    expect(staleReturnReports()).toBe(1)
    const p = phone()
    p.watcher.appStateChanged('background')
    p.setScale(2.643)
    p.watcher.appStateChanged('active')
    p.watcher.stop()
    p.wait(1000)
    expect(p.reported).toStrictEqual([])
    expect(p.pending()).toBe(0)
  })
})
