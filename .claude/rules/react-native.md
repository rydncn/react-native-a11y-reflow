---
paths:
  - 'src/**'
  - 'test/**'
  - 'example/**'
---

# React Native conventions for this library

Adapted from the playbook's `templates/rules/react-native.md`: this is a library with a fixture app, not an app, so there is no `App` with services to drive.

## Where things are tested

- **Pure logic** (`src/decide.ts`, `src/staleScale.ts`) imports nothing from React or React Native and is unit-tested in Jest. Time and app state are passed in, never read from the platform inside it.
- **Acceptance tests** drive the fixture app in `example/` on an iOS simulator and an Android emulator at real text sizes (ADR 0004). Jest has no layout: never assert a layout criterion there.
- **Consumer tests** (`test/consumer.test.tsx`) use the library the way an app's Jest tests would, through React Native Testing Library and the `/testing` entry point.
- **Device checks** go in `docs/device-checks.md`, dated, saying plainly what hasn't been run.
- Never `jest.mock` the library's own modules.
- Use `toStrictEqual`, or `'key' in obj`, when the point is that something is absent.

## The fixture app

- `example/` resolves `react-native-a11y-reflow` to `../src` through `metro.config.js` and `tsconfig.json` paths. It has its own lockfile and `.npmrc`.
- One copy of React and React Native in a bundle, the fixture's. The Metro config blocks the root's `node_modules`.
- Fixture screens rebuild rows as plain examples. Nothing is copied from a private app's repository.
- A failing fixture is fixed in the library, never by changing the fixture.

## Dependencies

- Versions follow the Expo SDK in `example/package.json`: read `example/node_modules/expo/bundledNativeModules.json`, and keep the root's `react` and `react-native` the same as the fixture's. `npm run check:rules` fails when they differ.
- Before using an Expo or React Native API, read the documentation for that version (`https://docs.expo.dev/versions/v58.0.0/`), not memory.
- A version newer than 7 days won't install (`.npmrc`). Pin the newest one that will; don't lower the age.
- Never `--legacy-peer-deps`. Before pushing a dependency change: `rm -rf node_modules example/node_modules && npm ci && npm ci --prefix example`, then `npm run check`.
