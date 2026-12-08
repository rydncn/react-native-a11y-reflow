import { useEffect, useRef, useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

/**
 * How long after a font scale change to ask for a layout pass. More than once, because the
 * layout is told of the new scale on its own schedule, and a pass before that does nothing.
 */
const RELAYOUT_AFTER_MS = [50, 300, 1000]

/**
 * The workaround behind `relayoutOnScaleChange` (ADR 0009, ADR 0010).
 *
 * When the text scale changes with the app open, React Native gives its layout the new scale,
 * but marks the root for layout only when the window's size changed. Text nothing else touched
 * keeps the height measured at the old scale and is cut off until the next layout pass, whatever
 * causes it. This causes one: an empty view whose width changes. It draws nothing, takes no
 * touches and is hidden from the screen reader. The fault is in code iOS and Android share.
 */
export function Relayout() {
  const { fontScale } = useWindowDimensions()
  const [passes, setPasses] = useState(0)
  const lastScale = useRef(fontScale)

  useEffect(() => {
    if (lastScale.current === fontScale) return
    lastScale.current = fontScale
    const timers = RELAYOUT_AFTER_MS.map((ms) =>
      setTimeout(() => {
        setPasses((n) => n + 1)
      }, ms),
    )
    return () => {
      timers.forEach(clearTimeout)
    }
  }, [fontScale])

  return (
    <View
      testID="a11y-reflow-relayout"
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.empty, { width: passes % 2 }]}
    />
  )
}

const styles = StyleSheet.create({
  empty: { position: 'absolute', top: 0, left: 0, height: 0 },
})
