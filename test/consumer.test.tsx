/**
 * Written the way an app's own Jest tests would be: through the public entry
 * points only. Jest has no layout, so these check what a component is told,
 * never where anything ends up on screen (ADR 0004).
 */
import { act, render, screen } from '@testing-library/react-native'
import { Dimensions, StyleSheet, Text, type ViewProps } from 'react-native'
import { StackedRow, TextSizeProvider, useStackedLayout } from '../src'
import { TextSizeTestProvider } from '../src/testing'

function Notification() {
  const { stacked } = useStackedLayout()
  return (
    <StackedRow testID="row" gap={8}>
      <Text numberOfLines={stacked ? 3 : 1}>Your space was approved</Text>
      {!stacked && <Text>unread</Text>}
    </StackedRow>
  )
}

async function setPhone(fontScale: number, width = 390) {
  await act(() => {
    Dimensions.set({ window: { width, height: 844, scale: 3, fontScale } })
  })
}

const direction = () =>
  StyleSheet.flatten((screen.getByTestId('row').props as ViewProps).style)?.flexDirection

afterEach(async () => {
  await setPhone(1)
})

test('AC10: side by side at the default text size, stacked at font scale 1.4', async () => {
  await setPhone(1)
  const first = await render(<Notification />)
  expect(direction()).toBe('row')
  expect(screen.getByText('unread')).toBeTruthy()
  expect(screen.getByText('Your space was approved').props.numberOfLines).toBe(1)
  await first.unmount()

  await setPhone(1.4)
  await render(<Notification />)
  expect(direction()).toBe('column')
})

test('AC10: TextSizeTestProvider forces either layout, whatever the phone says', async () => {
  await setPhone(1)
  const first = await render(
    <TextSizeTestProvider stacked>
      <Notification />
    </TextSizeTestProvider>,
  )
  expect(direction()).toBe('column')
  await first.unmount()

  await setPhone(2)
  await render(
    <TextSizeTestProvider stacked={false}>
      <Notification />
    </TextSizeTestProvider>,
  )
  expect(direction()).toBe('row')
})

test('criterion 4: a stacked component gets more lines and loses its decoration', async () => {
  await setPhone(1.4)
  await render(<Notification />)
  expect(screen.getByText('Your space was approved').props.numberOfLines).toBe(3)
  expect(screen.queryByText('unread')).toBeNull()
})

test('criterion 3: the provider sets another app’s numbers', async () => {
  await setPhone(1.235)
  await render(
    <TextSizeProvider largeText={1.3}>
      <Notification />
    </TextSizeProvider>,
  )
  expect(direction()).toBe('row')
  await setPhone(1.353)
  expect(direction()).toBe('column')
})

test('criterion 2: a narrow window stacks at the default text size', async () => {
  await setPhone(1, 359)
  await render(<Notification />)
  expect(direction()).toBe('column')
})

test('criterion 6: a change while the component is on screen is followed', async () => {
  await setPhone(1)
  await render(<Notification />)
  expect(direction()).toBe('row')
  await setPhone(1.4)
  expect(direction()).toBe('column')
  await setPhone(1, 800)
  expect(direction()).toBe('row')
})

test('criterion 5: every reader under one provider agrees, on both sides of the threshold', async () => {
  function Reader({ name }: { name: string }) {
    return <Text>{`${name}:${String(useStackedLayout().stacked)}`}</Text>
  }
  await setPhone(1.25)
  await render(
    <TextSizeProvider largeText={1.3}>
      <Reader name="header" />
      <Reader name="row" />
      <Reader name="buttons" />
    </TextSizeProvider>,
  )
  for (const name of ['header', 'row', 'buttons']) {
    expect(screen.getByText(`${name}:false`)).toBeTruthy()
  }
  await setPhone(1.353)
  for (const name of ['header', 'row', 'buttons']) {
    expect(screen.getByText(`${name}:true`)).toBeTruthy()
  }
})

test('the caller’s style cannot turn a stacked row back into a row', async () => {
  await setPhone(1.4)
  await render(
    <StackedRow testID="row" style={{ flexDirection: 'row', padding: 4 }}>
      <Text>a</Text>
    </StackedRow>,
  )
  expect(direction()).toBe('column')
})

test('criterion 4: sideBySideStyle applies only side by side, and stackedStyle only when stacked', async () => {
  const styleNow = () => StyleSheet.flatten((screen.getByTestId('row').props as ViewProps).style)
  const row = (
    <StackedRow
      testID="row"
      style={{ padding: 4 }}
      sideBySideStyle={{ alignItems: 'center' }}
      stackedStyle={{ alignItems: 'flex-start', padding: 8 }}
    />
  )

  await setPhone(1)
  const first = await render(row)
  expect(styleNow()).toStrictEqual({ padding: 4, alignItems: 'center', flexDirection: 'row' })
  await first.unmount()

  await setPhone(1.4)
  await render(row)
  expect(styleNow()).toStrictEqual({
    padding: 8,
    alignItems: 'flex-start',
    flexDirection: 'column',
  })
})

test('a per-layout style cannot change the direction either', async () => {
  await setPhone(1.4)
  await render(<StackedRow testID="row" stackedStyle={{ flexDirection: 'row' }} />)
  expect(direction()).toBe('column')
})
