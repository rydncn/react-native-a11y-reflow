// The Expo config plugin: add "react-native-a11y-reflow" to `plugins` in app.json.
//
// It keeps an Android app open when the font size changes. Android recreates an
// activity for any configuration change the activity has not said it handles,
// and Expo's template leaves `fontScale` out of `android:configChanges`, so by
// default the JavaScript starts again from the splash screen and the person
// loses their place. With `fontScale` in the list the activity stays, React
// Native reports the new scale, and `useStackedLayout()` re-renders with it.
//
// Plain CommonJS, with nothing to build: Expo loads this file as it is.

const { createRequire } = require('node:module')
const { join } = require('node:path')
const process = require('node:process')

/** `android:configChanges` with `fontScale` in it, once. */
function addFontScale(configChanges) {
  const handled = (configChanges ?? '').split('|').filter(Boolean)
  if (!handled.includes('fontScale')) handled.push('fontScale')
  return handled.join('|')
}

/**
 * The app's own `expo/config-plugins`, looked up from the app's folder, so the plugin uses the
 * same copy as the app wherever this file sits (a monorepo, or this repository's fixture app).
 * Looked up when the plugin runs, not when the file loads: only an Expo app runs it.
 */
function appsConfigPlugins(config) {
  const appRoot = config?._internal?.projectRoot ?? process.cwd()
  try {
    return createRequire(join(appRoot, 'package.json'))('expo/config-plugins')
  } catch {
    return require('expo/config-plugins')
  }
}

function withFontScaleChange(config) {
  const { AndroidConfig, withAndroidManifest } = appsConfigPlugins(config)
  return withAndroidManifest(config, (modConfig) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(modConfig.modResults)
    activity.$['android:configChanges'] = addFontScale(activity.$['android:configChanges'])
    return modConfig
  })
}

module.exports = withFontScaleChange
module.exports.addFontScale = addFontScale
