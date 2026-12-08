import { useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { useStackedLayout } from 'react-native-a11y-reflow'
import { Avatar, Button, Card, COLOURS, Divider, IconBadge, Row, styles as ui } from './ui'

// Example screens with made-up content, built the way an app would use the
// library. They are for looking at; the acceptance tests use fixtures/.

function ProfileHeader() {
  const { stacked } = useStackedLayout()
  return (
    <Row gap={14}>
      <Avatar initials="MR" size={56} />
      <View style={!stacked && ui.grow}>
        <Text style={styles.name}>Morag Reid</Text>
        <Text style={ui.muted}>Member since March 2024</Text>
      </View>
      <Button label="Edit profile" />
    </Row>
  )
}

function MenuItem({ symbol, tint, label, value }: MenuItemProps) {
  const { stacked } = useStackedLayout()
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label}>
      <Row>
        <IconBadge symbol={symbol} tint={tint} />
        <Text style={[ui.text, !stacked && ui.grow]}>{label}</Text>
        {value !== undefined && <Text style={ui.muted}>{value}</Text>}
        {!stacked && <Text style={styles.chevron}>›</Text>}
      </Row>
    </Pressable>
  )
}

interface MenuItemProps {
  symbol: string
  tint: string
  label: string
  value?: string
}

function SettingSwitch({ label, detail }: { label: string; detail: string }) {
  const { stacked } = useStackedLayout()
  const [on, setOn] = useState(true)
  return (
    <Row>
      <View style={!stacked && ui.grow}>
        <Text style={ui.text}>{label}</Text>
        <Text style={ui.muted}>{detail}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        value={on}
        onValueChange={setOn}
        style={stacked && styles.leading}
      />
    </Row>
  )
}

function Notification({ symbol, tint, title, time, unread = false }: NotificationProps) {
  const { stacked } = useStackedLayout()
  return (
    <Row>
      <IconBadge symbol={symbol} tint={tint} />
      <Text style={[ui.text, !stacked && ui.grow]} numberOfLines={stacked ? 3 : 1}>
        {title}
      </Text>
      <Text style={ui.muted}>{time}</Text>
      {unread && !stacked && <View style={styles.dot} />}
    </Row>
  )
}

interface NotificationProps {
  symbol: string
  tint: string
  title: string
  time: string
  unread?: boolean
}

function Leader({ rank, initials, name, points }: LeaderProps) {
  const { stacked } = useStackedLayout()
  return (
    <Row>
      <Text style={styles.rank}>{rank}</Text>
      <Avatar initials={initials} />
      <Text style={[ui.strong, !stacked && ui.grow]}>{name}</Text>
      <View style={[styles.pill, stacked && styles.leading]}>
        <Text style={styles.pillText}>{`${points} points`}</Text>
      </View>
    </Row>
  )
}

interface LeaderProps {
  rank: number
  initials: string
  name: string
  points: string
}

function Figure({ value, label }: { value: string; label: string }) {
  const { stacked } = useStackedLayout()
  return (
    <View style={!stacked && ui.grow}>
      <Text style={styles.figure} numberOfLines={1} adjustsFontSizeToFit={!stacked}>
        {value}
      </Text>
      <Text style={ui.muted}>{label}</Text>
    </View>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  const { stacked } = useStackedLayout()
  return (
    <Row>
      <Text style={[ui.muted, !stacked && ui.grow]}>{label}</Text>
      <Text style={ui.strong}>{value}</Text>
      <Button label="Change" />
    </Row>
  )
}

export const EXAMPLES: { id: string; title: string; render: () => ReactNode }[] = [
  {
    id: 'account',
    title: 'Account menu',
    render: () => (
      <>
        <Card title="Profile">
          <ProfileHeader />
        </Card>
        <Card title="Settings">
          <MenuItem symbol="♿" tint={COLOURS.tintBlue} label="Accessibility" />
          <Divider />
          <MenuItem symbol="🔔" tint={COLOURS.tintAmber} label="Notifications" value="On" />
          <Divider />
          <MenuItem symbol="📍" tint={COLOURS.tintGreen} label="Saved places" value="12" />
          <Divider />
          <MenuItem symbol="🌍" tint={COLOURS.tintPink} label="Language" value="English (UK)" />
          <Divider />
          <MenuItem symbol="💬" tint={COLOURS.tintBlue} label="Help and feedback" />
        </Card>
        <Card title="Preferences">
          <SettingSwitch label="Step-free routes only" detail="Hide routes with stairs or kerbs" />
          <Divider />
          <SettingSwitch label="Weekly summary" detail="An email every Monday morning" />
        </Card>
      </>
    ),
  },
  {
    id: 'activity',
    title: 'Notifications and leaderboard',
    render: () => (
      <>
        <Card title="Notifications">
          <Notification
            symbol="✅"
            tint={COLOURS.tintGreen}
            title="Your space on Castle Street was approved"
            time="2 min ago"
            unread
          />
          <Divider />
          <Notification
            symbol="⭐"
            tint={COLOURS.tintAmber}
            title="You earned the Local Guide badge"
            time="1 hr ago"
            unread
          />
          <Divider />
          <Notification
            symbol="💬"
            tint={COLOURS.tintBlue}
            title="Asha replied to your note about the dropped kerb"
            time="Yesterday"
          />
        </Card>
        <Card title="This month">
          <Leader rank={1} initials="AK" name="Asha Kapoor" points="1,840" />
          <Divider />
          <Leader rank={2} initials="TB" name="Tomasz Brzezinski" points="1,615" />
          <Divider />
          <Leader rank={3} initials="MR" name="Morag Reid" points="1,280" />
        </Card>
      </>
    ),
  },
  {
    id: 'place',
    title: 'A place, its figures and its buttons',
    render: () => (
      <>
        <Card title="Castle Street car park">
          <Row gap={16}>
            <Figure value="350 m" label="to the entrance" />
            <Figure value="4" label="spaces free" />
            <Figure value="2.4 m" label="bay width" />
          </Row>
          <Divider />
          <Row>
            <Button label="Get directions" kind="primary" grow />
            <Button label="Save" />
          </Row>
        </Card>
        <Card title="Your visit">
          <Field label="Arriving" value="Today, 14:30" />
          <Divider />
          <Field label="Vehicle" value="Wheelchair accessible van" />
        </Card>
      </>
    ),
  },
]

const styles = StyleSheet.create({
  name: { fontSize: 18, fontWeight: '700', color: COLOURS.text },
  chevron: { fontSize: 22, color: COLOURS.muted },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLOURS.primary },
  rank: { fontSize: 16, fontWeight: '700', color: COLOURS.muted, minWidth: 20 },
  pill: {
    backgroundColor: COLOURS.tintBlue,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  leading: { alignSelf: 'flex-start' },
  pillText: { fontSize: 14, fontWeight: '600', color: COLOURS.primary },
  figure: { fontSize: 26, fontWeight: '700', color: COLOURS.text },
})
