/** Test helpers for apps that use the library. Import from `react-native-a11y-reflow/testing`. */
import { createElement, useContext, useMemo, type ReactNode } from 'react'
import { TextSizeContext } from './context'

export interface TextSizeTestProviderProps {
  /** The layout every `useStackedLayout` inside reports. Default true. */
  stacked?: boolean
  children?: ReactNode
}

/**
 * Forces the stacked decision in a test, whatever text size the test
 * environment reports. Jest has no layout, so this is how an app's test
 * sees its stacked screens.
 */
export function TextSizeTestProvider({ stacked = true, children }: TextSizeTestProviderProps) {
  const outer = useContext(TextSizeContext)
  const value = useMemo(() => ({ ...outer, forced: stacked }), [outer, stacked])
  return createElement(TextSizeContext.Provider, { value }, children)
}
