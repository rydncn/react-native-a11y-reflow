import { render } from '@testing-library/react-native'
import { TextSizeProvider, type StaleScaleChange } from '../src'
import { iphone, setDev } from './iphone'

beforeEach(() => {
  jest.useFakeTimers()
  setDev(false)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
  setDev(true)
})

describe('TextSizeProvider and a stale iOS text size, without expo', () => {
  test('criterion 9: without expo nothing reloads and the app is told once', async () => {
    const phone = iphone()
    const heard: StaleScaleChange[] = []
    await render(
      <TextSizeProvider reloadOnStaleScale onStaleScale={(change) => heard.push(change)} />,
    )
    await phone.returnsWithScale(1.786)
    expect(heard).toStrictEqual([{ from: 1, to: 1.786 }])
  })

  test('criterion 7: a reload asked for without expo is handed to onReloadError once', async () => {
    const phone = iphone()
    const errors: unknown[] = []
    await render(
      <TextSizeProvider reloadOnStaleScale onReloadError={(error) => errors.push(error)} />,
    )
    await phone.returnsWithScale(1.786)
    expect(errors).toHaveLength(1)
    expect((errors[0] as Error).message).toMatch(/reloadAppAsync/)
  })

  test('criterion 9: without expo and without reloadOnStaleScale, onReloadError hears nothing', async () => {
    const phone = iphone()
    const onStaleScale = jest.fn()
    const onReloadError = jest.fn()
    await render(<TextSizeProvider onStaleScale={onStaleScale} onReloadError={onReloadError} />)
    await phone.returnsWithScale(1.786)
    expect(onStaleScale).toHaveBeenCalledTimes(1)
    expect(onReloadError).not.toHaveBeenCalled()
  })
})
