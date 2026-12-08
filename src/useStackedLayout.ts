import { useContext } from 'react'
import { useWindowDimensions } from 'react-native'
import { TextSizeContext } from './context'
import { decide, type Decision } from './decide'

export interface StackedLayout extends Decision {
  /** The phone's text scale: 1 is the default size. */
  fontScale: number
  /** The window's width in points. */
  width: number
}

/**
 * Whether side-by-side content should stack, from the text size and the
 * window width. Works without a provider, with the default thresholds.
 */
export function useStackedLayout(): StackedLayout {
  const { fontScale, width } = useWindowDimensions()
  const { forced, largeText, smallWidth } = useContext(TextSizeContext)
  const decision = decide({ fontScale, width }, { largeText, smallWidth })
  return { ...decision, stacked: forced ?? decision.stacked, fontScale, width }
}
