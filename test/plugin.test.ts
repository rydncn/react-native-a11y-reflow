// eslint-disable-next-line @typescript-eslint/no-require-imports -- the plugin is plain CommonJS, loaded as Expo loads it
const plugin = require('../app.plugin.js') as { addFontScale: (changes?: string) => string }

describe('the Expo config plugin', () => {
  test('adds fontScale to the changes the main activity handles itself', () => {
    expect(plugin.addFontScale('keyboard|orientation|uiMode')).toBe(
      'keyboard|orientation|uiMode|fontScale',
    )
  })

  test('leaves a list that already has fontScale as it is', () => {
    expect(plugin.addFontScale('keyboard|fontScale|uiMode')).toBe('keyboard|fontScale|uiMode')
  })

  test('starts the list when the activity has none', () => {
    expect(plugin.addFontScale(undefined)).toBe('fontScale')
    expect(plugin.addFontScale('')).toBe('fontScale')
  })
})
