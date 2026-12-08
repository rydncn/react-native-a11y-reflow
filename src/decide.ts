/** Text at this scale or larger counts as large. */
export const DEFAULT_LARGE_TEXT = 1.2
/** A window narrower than this many points counts as small. */
export const DEFAULT_SMALL_WIDTH = 360

/**
 * Android reports the text scale as a 32-bit float, so its 1.3 step arrives as 1.2999999523
 * and would miss a threshold of 1.3. This is far smaller than any step between text sizes.
 */
const FLOAT_ALLOWANCE = 0.0005

export interface Thresholds {
  /** Font scale at or above which text counts as large. Default 1.2. */
  largeText?: number | undefined
  /** Window width, in points, below which the screen counts as small. Default 360. */
  smallWidth?: number | undefined
}

export interface Decision {
  /** Side-by-side content should stack: the text is large or the screen is small. */
  stacked: boolean
  isLargeText: boolean
  isSmallScreen: boolean
}

/**
 * The one definition of "stacked". Pure: the font scale and the window width
 * are passed in, never read from the phone here.
 */
export function decide(
  size: { fontScale: number; width: number },
  thresholds: Thresholds = {},
): Decision {
  const isLargeText =
    size.fontScale + FLOAT_ALLOWANCE >= (thresholds.largeText ?? DEFAULT_LARGE_TEXT)
  const isSmallScreen = size.width < (thresholds.smallWidth ?? DEFAULT_SMALL_WIDTH)
  return { stacked: isLargeText || isSmallScreen, isLargeText, isSmallScreen }
}
