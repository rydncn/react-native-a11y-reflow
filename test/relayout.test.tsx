/**
 * The workaround for a text size changed while the app is open (ADR 0009, ADR 0010). Jest has no
 * layout, so these check when the provider asks for a layout pass, by the
 * width of its empty view, never what the pass does on screen (ADR 0004).
 */
import { act, render, screen } from '@testing-library/react-native'
import { Dimensions, Platform, StyleSheet, Text, type ViewProps } from 'react-native'
import { TextSizeProvider } from '../src'

const NUDGE = 'a11y-reflow-relayout'

async function setFontScale(fontScale: number) {
  await act(() => {
    Dimensions.set({ window: { width: 411, height: 890, scale: 2.6, fontScale } })
  })
}

async function wait(ms: number) {
  await act(() => {
    jest.advanceTimersByTime(ms)
  })
}

const width = () =>
  StyleSheet.flatten(
    (screen.getByTestId(NUDGE, { includeHiddenElements: true }).props as ViewProps).style,
  )?.width

function on(platform: typeof Platform.OS) {
  jest.replaceProperty(Platform, 'OS', platform)
}

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(async () => {
  await setFontScale(1)
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('relayoutOnScaleChange', () => {
  test('on Android, a font scale change is followed by three layout passes, a little apart', async () => {
    on('android')
    await setFontScale(1)
    await render(
      <TextSizeProvider relayoutOnScaleChange>
        <Text>app</Text>
      </TextSizeProvider>,
    )
    const widths = [width()]
    await setFontScale(2)
    widths.push(width())
    await wait(50)
    widths.push(width())
    await wait(250)
    widths.push(width())
    await wait(700)
    widths.push(width())
    await wait(5000)
    widths.push(width())
    expect(widths).toStrictEqual([0, 0, 1, 0, 1, 1])
  })

  test('nothing is asked for when the app starts', async () => {
    on('android')
    await setFontScale(2)
    await render(<TextSizeProvider relayoutOnScaleChange />)
    await wait(5000)
    expect(width()).toBe(0)
  })

  test('a change in width alone asks for nothing', async () => {
    on('android')
    await setFontScale(1)
    await render(<TextSizeProvider relayoutOnScaleChange />)
    await act(() => {
      Dimensions.set({ window: { width: 890, height: 411, scale: 2.6, fontScale: 1 } })
    })
    await wait(5000)
    expect(width()).toBe(0)
  })

  test('it is off unless asked for: the provider adds no view', async () => {
    on('android')
    await render(<TextSizeProvider />)
    await setFontScale(2)
    await wait(5000)
    expect(screen.queryByTestId(NUDGE, { includeHiddenElements: true })).toBeNull()
  })

  test('on iOS too, a text size change is followed by the layout passes', async () => {
    on('ios')
    await setFontScale(1)
    await render(<TextSizeProvider relayoutOnScaleChange />)
    await setFontScale(2.643)
    await wait(50)
    expect(width()).toBe(1)
    await wait(950)
    expect(width()).toBe(1)
    await wait(5000)
    expect(width()).toBe(1)
  })

  test('the view takes no touches and is hidden from the screen reader', async () => {
    on('android')
    await render(<TextSizeProvider relayoutOnScaleChange />)
    const view = screen.getByTestId(NUDGE, { includeHiddenElements: true })
    const props = view.props as ViewProps
    expect(props.pointerEvents).toBe('none')
    expect(props.importantForAccessibility).toBe('no-hide-descendants')
    expect(props.accessibilityElementsHidden).toBe(true)
    expect(StyleSheet.flatten(props.style)).toMatchObject({ position: 'absolute', height: 0 })
  })
})
