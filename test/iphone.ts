import { act } from '@testing-library/react-native'
import { AppState, PixelRatio, type AppStateStatus } from 'react-native'

/** React Native reads `__DEV__` from the global object. */
export function setDev(value: boolean) {
  ;(globalThis as { __DEV__?: boolean }).__DEV__ = value
}

type Listener = (state: AppStateStatus) => void

/** A release iPhone whose text scale and app state the test controls. */
export function iphone() {
  let scale = 1
  const listeners = new Set<Listener>()
  jest.spyOn(PixelRatio, 'getFontScale').mockImplementation(() => scale)
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    listeners.add(listener)
    return { remove: () => listeners.delete(listener) }
  })
  const say = async (state: AppStateStatus) => {
    await act(() => {
      listeners.forEach((listener) => {
        listener(state)
      })
    })
  }
  return {
    listening: () => listeners.size,
    /** Background, change the size in Settings, come back, and wait out the check. */
    async returnsWithScale(next: number) {
      await say('background')
      scale = next
      await say('active')
      await act(() => {
        jest.advanceTimersByTime(1000)
      })
    },
  }
}
