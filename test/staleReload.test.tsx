import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { TextSizeProvider, type StaleScaleChange } from '../src'
import { iphone, setDev } from './iphone'

/** `expo` is installed for every test in this file. */
const mockReloadAppAsync = jest.fn(() => Promise.resolve())
jest.mock('expo', () => ({ reloadAppAsync: mockReloadAppAsync }), { virtual: true })

beforeEach(() => {
  mockReloadAppAsync.mockReset()
  mockReloadAppAsync.mockImplementation(() => Promise.resolve())
  jest.useFakeTimers()
  setDev(false)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
  setDev(true)
})

describe('TextSizeProvider and a stale iOS text size, with expo', () => {
  test('criterion 7: with reloadOnStaleScale, a stale scale reloads once and the app is told', async () => {
    const phone = iphone()
    const heard: StaleScaleChange[] = []
    await render(
      <TextSizeProvider reloadOnStaleScale onStaleScale={(change) => heard.push(change)}>
        <Text>app</Text>
      </TextSizeProvider>,
    )
    await phone.returnsWithScale(2.643)
    expect(mockReloadAppAsync).toHaveBeenCalledTimes(1)
    expect(heard).toStrictEqual([{ from: 1, to: 2.643 }])
  })

  test('criterion 7: a reload that fails is handed to onReloadError', async () => {
    const phone = iphone()
    const failure = new Error('no reload')
    mockReloadAppAsync.mockImplementation(() => Promise.reject(failure))
    const errors: unknown[] = []
    await render(
      <TextSizeProvider reloadOnStaleScale onReloadError={(error) => errors.push(error)} />,
    )
    await phone.returnsWithScale(2.643)
    expect(mockReloadAppAsync).toHaveBeenCalledTimes(1)
    expect(errors).toStrictEqual([failure])
  })

  test('criterion 7: a reload that works calls no onReloadError', async () => {
    const phone = iphone()
    const onReloadError = jest.fn()
    await render(<TextSizeProvider reloadOnStaleScale onReloadError={onReloadError} />)
    await phone.returnsWithScale(2.643)
    expect(mockReloadAppAsync).toHaveBeenCalledTimes(1)
    expect(onReloadError).not.toHaveBeenCalled()
  })

  test('criterion 7: a reload that fails is not thrown at the app', async () => {
    const phone = iphone()
    mockReloadAppAsync.mockImplementation(() => Promise.reject(new Error('no reload')))
    await render(<TextSizeProvider reloadOnStaleScale />)
    await phone.returnsWithScale(2.643)
    expect(mockReloadAppAsync).toHaveBeenCalledTimes(1)
  })

  test('criterion 8: a development build neither reloads nor reports', async () => {
    setDev(true)
    const phone = iphone()
    const onStaleScale = jest.fn()
    await render(<TextSizeProvider reloadOnStaleScale onStaleScale={onStaleScale} />)
    expect(phone.listening()).toBe(1)
    await phone.returnsWithScale(2.643)
    expect(mockReloadAppAsync).not.toHaveBeenCalled()
    expect(onStaleScale).not.toHaveBeenCalled()
  })

  test('criterion 8: coming back with the same scale neither reloads nor reports', async () => {
    const phone = iphone()
    const onStaleScale = jest.fn()
    await render(<TextSizeProvider reloadOnStaleScale onStaleScale={onStaleScale} />)
    expect(phone.listening()).toBe(1)
    await phone.returnsWithScale(1)
    expect(mockReloadAppAsync).not.toHaveBeenCalled()
    expect(onStaleScale).not.toHaveBeenCalled()
  })

  test('criterion 9: the reload is off unless asked for: nothing reloads and the app is told once', async () => {
    const phone = iphone()
    const heard: StaleScaleChange[] = []
    await render(<TextSizeProvider onStaleScale={(change) => heard.push(change)} />)
    await phone.returnsWithScale(1.786)
    expect(mockReloadAppAsync).not.toHaveBeenCalled()
    expect(heard).toStrictEqual([{ from: 1, to: 1.786 }])
  })

  test('criterion 8: an unmounted provider stops listening', async () => {
    const phone = iphone()
    const view = await render(<TextSizeProvider />)
    expect(phone.listening()).toBe(1)
    await view.unmount()
    expect(phone.listening()).toBe(0)
  })
})
