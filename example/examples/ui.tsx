import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { StackedRow, useStackedLayout } from 'react-native-a11y-reflow'

/** Made-up colours for the example screens. Text on its background is at least 4.5:1. */
export const COLOURS = {
  page: '#f2f4f7',
  card: '#ffffff',
  text: '#16191d',
  muted: '#535b66',
  line: '#d5d9e0',
  primary: '#0b57d0',
  onPrimary: '#ffffff',
  tintBlue: '#dce8fc',
  tintGreen: '#d9f2e3',
  tintAmber: '#fbe9c8',
  tintPink: '#fbdde6',
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  )
}

/** A hairline between the rows of a card. */
export function Divider() {
  return <View style={styles.divider} />
}

/** A coloured square with a symbol: the icon on a menu item or a notification. */
export function IconBadge({ symbol, tint }: { symbol: string; tint: string }) {
  return (
    <View
      style={[styles.badge, { backgroundColor: tint }]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Text style={styles.badgeSymbol} allowFontScaling={false}>
        {symbol}
      </Text>
    </View>
  )
}

/** A circle with someone's initials. */
export function Avatar({ initials, size = 40 }: { initials: string; size?: number }) {
  return (
    <View
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Text style={styles.avatarText} allowFontScaling={false}>
        {initials}
      </Text>
    </View>
  )
}

/** A button at least 48 points high. Side by side it keeps its width; stacked it fills the row. */
export function Button({
  label,
  kind = 'outline',
  grow = false,
}: {
  label: string
  kind?: 'primary' | 'outline'
  grow?: boolean
}) {
  const { stacked } = useStackedLayout()
  return (
    <Pressable
      accessibilityRole="button"
      style={[
        styles.button,
        kind === 'primary' ? styles.buttonPrimary : styles.buttonOutline,
        grow && !stacked && styles.grow,
      ]}
    >
      <Text style={kind === 'primary' ? styles.buttonPrimaryText : styles.buttonOutlineText}>
        {label}
      </Text>
    </Pressable>
  )
}

/**
 * A row inside a card. Side by side its children are centred on one line;
 * stacked they line up on the leading edge, one above the other.
 */
export function Row({ children, gap = 12 }: { children: ReactNode; gap?: number }) {
  return (
    <StackedRow gap={gap} style={styles.row} sideBySideStyle={styles.rowSideBySide}>
      {children}
    </StackedRow>
  )
}

export const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLOURS.muted, paddingBottom: 8 },
  card: {
    backgroundColor: COLOURS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLOURS.line,
    overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: COLOURS.line, marginLeft: 16 },
  row: { paddingHorizontal: 16, paddingVertical: 12, minHeight: 64 },
  rowSideBySide: { alignItems: 'center' },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  text: { fontSize: 16, color: COLOURS.text },
  strong: { fontSize: 16, fontWeight: '600', color: COLOURS.text },
  muted: { fontSize: 14, color: COLOURS.muted },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSymbol: { fontSize: 20 },
  avatar: { backgroundColor: COLOURS.tintBlue, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 15, fontWeight: '700', color: COLOURS.primary },
  button: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: { backgroundColor: COLOURS.primary },
  buttonOutline: { borderWidth: 1, borderColor: COLOURS.muted, backgroundColor: COLOURS.card },
  buttonPrimaryText: { fontSize: 16, fontWeight: '600', color: COLOURS.onPrimary },
  buttonOutlineText: { fontSize: 16, fontWeight: '600', color: COLOURS.primary },
})
