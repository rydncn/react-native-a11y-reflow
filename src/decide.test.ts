import { decide, DEFAULT_LARGE_TEXT, DEFAULT_SMALL_WIDTH } from './decide'

const at = (fontScale: number, width: number, thresholds = {}) =>
  decide({ fontScale, width }, thresholds)

describe('decide', () => {
  test('the defaults are 1.2 and 360', () => {
    expect(DEFAULT_LARGE_TEXT).toBe(1.2)
    expect(DEFAULT_SMALL_WIDTH).toBe(360)
  })

  test('default text on an ordinary phone is not stacked', () => {
    expect(at(1, 390)).toStrictEqual({ stacked: false, isLargeText: false, isSmallScreen: false })
  })

  test('criterion 1: text at exactly 1.2 is large, and just under is not', () => {
    expect(at(1.2, 390).stacked).toBe(true)
    expect(at(1.2, 390).isLargeText).toBe(true)
    expect(at(1.199, 390).stacked).toBe(false)
  })

  test('criterion 1: iOS xLarge (1.118) stays side by side and xxLarge (1.235) stacks', () => {
    expect(at(1.118, 390).stacked).toBe(false)
    expect(at(1.235, 390).stacked).toBe(true)
  })

  test('criterion 2: a window of 359 is small and stacks at default text; 360 does not', () => {
    expect(at(1, 359)).toStrictEqual({ stacked: true, isLargeText: false, isSmallScreen: true })
    expect(at(1, 360).stacked).toBe(false)
  })

  test('criterion 3: another app can set its own text threshold', () => {
    expect(at(1.235, 390, { largeText: 1.3 }).stacked).toBe(false)
    expect(at(1.353, 390, { largeText: 1.3 }).stacked).toBe(true)
  })

  test('criterion 3: Android reports its 1.3 step as a 32-bit float just under 1.3, and that still meets a threshold of 1.3', () => {
    const android = Math.fround(1.3)
    expect(android).toBeLessThan(1.3)
    expect(at(android, 411, { largeText: 1.3 })).toStrictEqual({
      stacked: true,
      isLargeText: true,
      isSmallScreen: false,
    })
    expect(at(Math.fround(1.15), 411, { largeText: 1.15 }).stacked).toBe(true)
  })

  test('criterion 3: the allowance is too small to reach the step below', () => {
    expect(at(1.299, 411, { largeText: 1.3 }).stacked).toBe(false)
    expect(at(Math.fround(1.15), 411, { largeText: 1.3 }).stacked).toBe(false)
  })

  test('another app can set its own width threshold', () => {
    expect(at(1, 390, { smallWidth: 400 }).stacked).toBe(true)
    expect(at(1, 340, { smallWidth: 320 }).stacked).toBe(false)
  })

  test('large text on a small screen reports both reasons', () => {
    expect(at(2, 320)).toStrictEqual({ stacked: true, isLargeText: true, isSmallScreen: true })
  })

  test('an undefined threshold falls back to the default', () => {
    expect(at(1.2, 390, { largeText: undefined }).stacked).toBe(true)
  })

  describe('criterion 14: the same answer as the rule in Close to the Door', () => {
    /** The app's rule, written out separately from the library. */
    const appRule = (fontScale: number, width: number) => width < 360 || fontScale >= 1.2

    const sizes: [string, number, boolean][] = [
      ['iOS default', 1, false],
      ['iOS xLarge', 1.118, false],
      ['iOS xxLarge', 1.235, true],
      ['iOS xxxLarge', 1.353, true],
      ['iOS AX1', 1.786, true],
      ['iOS AX3', 2.643, true],
      ['Android 1.0', 1, false],
      ['Android 1.15', 1.15, false],
      ['Android 1.3', 1.3, true],
      ['Android 2.0', 2, true],
    ]

    test.each(sizes)('criterion 14: %s on a 390-point screen', (_name, fontScale, stacked) => {
      expect(appRule(fontScale, 390)).toBe(stacked)
      expect(at(fontScale, 390).stacked).toBe(stacked)
    })

    test.each(sizes)(
      'criterion 14: %s on a 359-point screen is always stacked',
      (_name, fontScale) => {
        expect(appRule(fontScale, 359)).toBe(true)
        expect(at(fontScale, 359).stacked).toBe(true)
      },
    )
  })
})
