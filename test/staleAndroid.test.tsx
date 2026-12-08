import { render } from '@testing-library/react-native'
import { Platform } from 'react-native'
import { TextSizeProvider, type StaleScaleChange } from '../src'
import { iphone, setDev } from './iphone'

/** `expo` is installed, so a reload could happen if the provider asked for one. */
const mockReloadAppAsync = jest.fn(() => Promise.resolve())
jest.mock('expo', () => ({ reloadAppAsync: mockReloadAppAsync }), { virtual: true })

beforeEach(() => {
  mockReloadAppAsync.mockClear()
  jest.useFakeTimers()
  setDev(false)
  jest.replaceProperty(Platform, 'OS', 'android')
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
  setDev(true)
})

describe('TextSizeProvider and a text size changed in the background, on Android', () => {
  test('the app is told of the change', async () => {
    const phone = iphone()
    const heard: StaleScaleChange[] = []
    await render(<TextSizeProvider onStaleScale={(change) => heard.push(change)} />)
    await phone.returnsWithScale(1.3)
    expect(heard).toStrictEqual([{ from: 1, to: 1.3 }])
  })

  test('criterion 8: it never reloads, even with reloadOnStaleScale, and reports no error', async () => {
    const phone = iphone()
    const heard: StaleScaleChange[] = []
    const onReloadError = jest.fn()
    await render(
      <TextSizeProvider
        reloadOnStaleScale
        onStaleScale={(change) => heard.push(change)}
        onReloadError={onReloadError}
      />,
    )
    await phone.returnsWithScale(1.3)
    expect(heard).toStrictEqual([{ from: 1, to: 1.3 }])
    expect(mockReloadAppAsync).not.toHaveBeenCalled()
    expect(onReloadError).not.toHaveBeenCalled()
  })
})
