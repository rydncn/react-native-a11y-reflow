import { Text } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import { createElement } from 'react'

// Proves the runner can render a React Native component, so a later test
// that finds nothing fails for its own reason and not for a broken setup.
test('the test runner renders React Native components', async () => {
  await render(createElement(Text, null, 'Seat width'))
  expect(screen.getByText('Seat width')).toBeTruthy()
})
