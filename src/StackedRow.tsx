import { View, type ViewProps } from 'react-native'
import { useStackedLayout } from './useStackedLayout'

export interface StackedRowProps extends ViewProps {
  /** Space between children, in points, in either direction. */
  gap?: number
  /** Added to `style` only while the children are side by side, such as `alignItems: 'center'`. */
  sideBySideStyle?: ViewProps['style']
  /** Added to `style` only while the children are stacked. */
  stackedStyle?: ViewProps['style']
}

/**
 * Children side by side, or one above the other when the layout is stacked.
 * The children stay in the order they were written, so a screen reader meets
 * them in the same order either way.
 */
export function StackedRow({
  style,
  gap,
  sideBySideStyle,
  stackedStyle,
  ...rest
}: StackedRowProps) {
  const { stacked } = useStackedLayout()
  return (
    <View
      {...rest}
      style={[
        gap === undefined ? undefined : { gap },
        style,
        stacked ? stackedStyle : sideBySideStyle,
        { flexDirection: stacked ? 'column' : 'row' },
      ]}
    />
  )
}
