import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { StackedRow, TextSizeProvider } from 'react-native-a11y-reflow'
import {
  AppRuleReadout,
  ArrivalFigures,
  DecisionReadout,
  FieldRow,
  LeaderboardRow,
  NotificationRow,
  SavedSearchRow,
} from './rows'

const SEARCHES = Array.from({ length: 20 }, (_, i) => `Car park ${String(i + 1)}`)

/** One screen per group of acceptance criteria in docs/design.md. */
export const SCREENS: { id: string; title: string; render: () => ReactNode }[] = [
  {
    id: 'defaults',
    title: 'AC1, AC2, AC4, AC6: the defaults',
    render: () => (
      <>
        <DecisionReadout />
        <NotificationRow title="Your space on Castle Street was approved" time="2 min ago" />
      </>
    ),
  },
  {
    id: 'other-numbers',
    title: 'AC3: another app’s numbers (1.3)',
    render: () => (
      <TextSizeProvider largeText={1.3}>
        <DecisionReadout />
        <NotificationRow title="Your space on Castle Street was approved" time="2 min ago" />
      </TextSizeProvider>
    ),
  },
  {
    id: 'agree',
    title: 'AC5, AC13: a header, a list and a button bar',
    render: () => (
      <>
        <DecisionReadout />
        <StackedRow testID="header" gap={8} style={{ paddingHorizontal: 12 }}>
          <Text accessibilityRole="header">Saved searches</Text>
          <Text>20 saved</Text>
        </StackedRow>
        {SEARCHES.map((name) => (
          <SavedSearchRow key={name} name={name} />
        ))}
        <StackedRow testID="buttons" gap={8} style={{ paddingHorizontal: 12 }}>
          <Pressable accessibilityRole="button" style={{ minHeight: 48, minWidth: 48 }}>
            <Text>Clear all</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={{ minHeight: 48, minWidth: 48 }}>
            <Text>Done</Text>
          </Pressable>
        </StackedRow>
      </>
    ),
  },
  {
    id: 'order',
    title: 'AC11: reading order',
    render: () => (
      <>
        <DecisionReadout />
        <FieldRow />
      </>
    ),
  },
  {
    id: 'rtl',
    title: 'AC12: right to left',
    render: () => (
      <View testID="rtl" style={{ direction: 'rtl' }}>
        <DecisionReadout />
        <NotificationRow title="Your space on Castle Street was approved" time="2 min ago" />
      </View>
    ),
  },
  {
    id: 'app-rows',
    title: 'AC14: the app’s four rows',
    render: () => (
      <>
        <DecisionReadout />
        <AppRuleReadout />
        <LeaderboardRow rank={3} name="Morag from Stirling" points={1280} />
        <SavedSearchRow name="Castle Street car park" />
        <NotificationRow title="Your space on Castle Street was approved" time="2 min ago" />
        <ArrivalFigures />
      </>
    ),
  },
]
