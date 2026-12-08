import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { StackedRow, useStackedLayout } from 'react-native-a11y-reflow'

/** What the library decided, as text an acceptance test can read. */
export function DecisionReadout() {
  const { stacked, isLargeText, isSmallScreen, fontScale, width } = useStackedLayout()
  return (
    <View testID="readout" style={styles.readout}>
      <Text testID="stacked">{`stacked: ${String(stacked)}`}</Text>
      <Text testID="large-text">{`large text: ${String(isLargeText)}`}</Text>
      <Text testID="small-screen">{`small screen: ${String(isSmallScreen)}`}</Text>
      <Text testID="font-scale">{`font scale: ${fontScale.toFixed(3)}`}</Text>
      <Text testID="width">{`width: ${String(Math.round(width))}`}</Text>
    </View>
  )
}

/** A notification: more title lines and no unread dot when stacked (AC1, AC4). */
export function NotificationRow({ title, time }: { title: string; time: string }) {
  const { stacked } = useStackedLayout()
  return (
    <StackedRow testID="notification" gap={8} style={styles.card}>
      <Text testID="notification-title" style={styles.grow} numberOfLines={stacked ? 3 : 1}>
        {title}
      </Text>
      <Text testID="notification-time">{time}</Text>
      {!stacked && <View testID="unread-dot" style={styles.dot} />}
    </StackedRow>
  )
}

/** A saved search with a 48-point delete button (AC5, AC13). */
export function SavedSearchRow({ name }: { name: string }) {
  return (
    <StackedRow testID={`saved-${name}`} gap={8} style={styles.card}>
      <Text style={styles.grow}>{name}</Text>
      <Pressable
        testID={`delete-${name}`}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${name}`}
        style={styles.target}
      >
        <Text>Delete</Text>
      </Pressable>
    </StackedRow>
  )
}

/** A label, a value and a button, in that order (AC11). */
export function FieldRow() {
  return (
    <StackedRow testID="field" gap={8} style={styles.card}>
      <Text testID="field-label">Seat width</Text>
      <Text testID="field-value">46 cm</Text>
      <Pressable
        testID="field-button"
        accessibilityRole="button"
        accessibilityLabel="Change seat width"
        style={styles.target}
      >
        <Text>Change</Text>
      </Pressable>
    </StackedRow>
  )
}

/**
 * What the rule in Close to the Door gives, worked out here without the library,
 * next to what the library decided. A mismatch is a bug in the library (AC14).
 */
export function AppRuleReadout() {
  const { fontScale, width } = useWindowDimensions()
  const { stacked } = useStackedLayout()
  const appRule = width < 360 || fontScale >= 1.2
  return (
    <View testID="app-rule-readout" style={styles.readout}>
      <Text testID="app-rule">{`app's rule: ${String(appRule)}`}</Text>
      <Text testID="library">{`library: ${String(stacked)}`}</Text>
      <Text testID="match">{`match: ${String(appRule === stacked)}`}</Text>
    </View>
  )
}

/** A leaderboard row: rank, name, points (AC14). */
export function LeaderboardRow({
  rank,
  name,
  points,
}: {
  rank: number
  name: string
  points: number
}) {
  return (
    <StackedRow testID="leaderboard" gap={8} style={styles.card}>
      <Text testID="leaderboard-rank">{`#${String(rank)}`}</Text>
      <Text testID="leaderboard-name" style={styles.grow}>
        {name}
      </Text>
      <Text testID="leaderboard-points">{`${String(points)} points`}</Text>
    </StackedRow>
  )
}

/** The arrival card's figures: they shrink to fit side by side, and not when stacked (AC14). */
export function ArrivalFigures() {
  const { stacked } = useStackedLayout()
  return (
    <StackedRow testID="arrival" gap={8} style={styles.card}>
      <Text testID="arrival-distance" numberOfLines={1} adjustsFontSizeToFit={!stacked}>
        350 m from the door
      </Text>
      <Text testID="arrival-spaces" numberOfLines={1} adjustsFontSizeToFit={!stacked}>
        4 spaces
      </Text>
    </StackedRow>
  )
}

const styles = StyleSheet.create({
  readout: { padding: 12, gap: 2 },
  card: { padding: 12, borderBottomWidth: 1, borderColor: '#767676' },
  grow: { flexShrink: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#0b57d0' },
  target: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
})
