interface Expo {
  reloadAppAsync?: (reason?: string) => Promise<void>
}

/**
 * Expo's `reloadAppAsync`, or `undefined` in an app without `expo` or with one too old to have it. It restarts the
 * JavaScript and nothing else. `expo` is an optional peer dependency, so it is looked up
 * only when a reload is wanted.
 */
export function findReload(): ((reason?: string) => Promise<void>) | undefined {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- an optional peer: Metro leaves a require inside try out of the bundle when the package is missing
    const expo = require('expo') as Expo
    return expo.reloadAppAsync
  } catch {
    return undefined
  }
}
