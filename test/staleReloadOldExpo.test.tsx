import { render } from '@testing-library/react-native'
import { TextSizeProvider, type StaleScaleChange } from '../src'
import { iphone, setDev } from './iphone'

/** An `expo` from before `reloadAppAsync` existed is installed for every test in this file. */
jest.mock('expo', () => ({}), { virtual: true })

beforeEach(() => {
  jest.useFakeTimers()
  setDev(false)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
  setDev(true)
})

describe('TextSizeProvider and a stale iOS text size, with an expo that cannot reload', () => {
  test('criterion 7: a reload asked for is handed to onReloadError once, after the app is told', async () => {
    const phone = iphone()
    const heard: (StaleScaleChange | Error)[] = []
    await render(
      <TextSizeProvider
        reloadOnStaleScale
        onStaleScale={(change) => heard.push(change)}
        onReloadError={(error) => heard.push(error as Error)}
      />,
    )
    await phone.returnsWithScale(2.643)
    expect(heard).toHaveLength(2)
    expect(heard[0]).toStrictEqual({ from: 1, to: 2.643 })
    expect((heard[1] as Error).message).toMatch(/reloadAppAsync/)
  })

  test('criterion 7: with no onReloadError nothing is thrown at the app', async () => {
    const phone = iphone()
    const onStaleScale = jest.fn()
    await render(<TextSizeProvider reloadOnStaleScale onStaleScale={onStaleScale} />)
    await phone.returnsWithScale(2.643)
    expect(onStaleScale).toHaveBeenCalledTimes(1)
  })
})
