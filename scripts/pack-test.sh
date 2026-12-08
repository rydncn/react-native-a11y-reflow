#!/usr/bin/env bash
# Packs the library the way `npm publish` would, then uses only the tarball:
# 1. runs the README's test in Jest on the bare React Native preset, which
#    does not transform this package, so the published files must load as
#    they are;
# 2. installs it into a copy of the fixture app with no link back to src/,
#    then type-checks and bundles that copy;
# 3. runs `expo prebuild` on that copy with the config plugin named as an app
#    names it, and looks for fontScale in the Android manifest.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cd "$root"
npm run build
mkdir -p reports
tarball="$root/reports/$(npm pack --silent --pack-destination reports)"

# 1. Jest, as an app on the bare React Native preset would run it.
jestdir="$work/jest"
mkdir -p "$jestdir/node_modules/react-native-a11y-reflow"
tar -xzf "$tarball" -C "$jestdir/node_modules/react-native-a11y-reflow" --strip-components=1
cat > "$jestdir/babel.config.js" <<BABEL
module.exports = { presets: ['$root/node_modules/@react-native/babel-preset'] }
BABEL
cat > "$jestdir/jest.config.js" <<JEST
module.exports = {
  preset: '$root/node_modules/@react-native/jest-preset',
  rootDir: __dirname,
  moduleDirectories: ['node_modules', '$root/node_modules'],
}
JEST
cat > "$jestdir/readme.test.js" <<'TEST'
// The README's own examples, run against the packed files.
import { render, screen } from '@testing-library/react-native'
import { Text, View } from 'react-native'
import { StackedRow, useStackedLayout } from 'react-native-a11y-reflow'
import { TextSizeTestProvider } from 'react-native-a11y-reflow/testing'

function NotificationItem({ title, time }) {
  const { stacked } = useStackedLayout()
  return (
    <StackedRow gap={8}>
      <Text numberOfLines={stacked ? 3 : 1}>{title}</Text>
      <Text>{time}</Text>
      {!stacked && <View testID="unread-dot" />}
    </StackedRow>
  )
}

test('the unread dot is hidden when stacked', async () => {
  await render(
    <TextSizeTestProvider stacked>
      <NotificationItem title="Your space was approved" time="2 min ago" />
    </TextSizeTestProvider>,
  )
  expect(screen.queryByTestId('unread-dot')).toBeNull()
})

test('the unread dot shows side by side', async () => {
  await render(
    <TextSizeTestProvider stacked={false}>
      <NotificationItem title="Your space was approved" time="2 min ago" />
    </TextSizeTestProvider>,
  )
  expect(screen.getByTestId('unread-dot')).toBeTruthy()
})

test('with nothing forced, Jest reports a font scale of 2, so the layout is stacked', async () => {
  await render(<NotificationItem title="Your space was approved" time="2 min ago" />)
  expect(screen.queryByTestId('unread-dot')).toBeNull()
})
TEST
"$root/node_modules/.bin/jest" --ci --config "$jestdir/jest.config.js" --rootDir "$jestdir"

# 2. The fixture app, from the tarball.
cp -a "$root/example" "$work/app"
cd "$work/app"

# The copy resolves the library from node_modules like any app would.
cat > metro.config.js <<'METRO'
const { getDefaultConfig } = require('expo/metro-config')
module.exports = getDefaultConfig(__dirname)
METRO
cat > tsconfig.json <<'TS'
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": { "strict": true, "noUncheckedIndexedAccess": true }
}
TS
cat > uses-testing.tsx <<'TSX'
import { TextSizeTestProvider } from 'react-native-a11y-reflow/testing'
export const forced = <TextSizeTestProvider stacked={false} />
TSX

npm install --no-save --no-audit --no-fund "$tarball"
test ! -L node_modules/react-native-a11y-reflow

# 3. The config plugin, resolved from the tarball by name as an app would.
node -e '
const fs = require("fs")
const app = JSON.parse(fs.readFileSync("app.json", "utf8"))
app.expo.plugins = ["react-native-a11y-reflow"]
fs.writeFileSync("app.json", JSON.stringify(app, null, 2))
'
npx expo prebuild --platform android --no-install
grep -q 'android:configChanges="[^"]*fontScale' android/app/src/main/AndroidManifest.xml || {
  echo "The config plugin did not add fontScale to the manifest" >&2
  exit 1
}
rm -rf android
npx tsc --noEmit
npx expo export --platform ios --platform android --output-dir "$work/bundle"
grep -rlq "createStaleScaleWatcher\|STALE_SCALE" "$work/bundle" || {
  echo "The library's code is not in the bundle" >&2
  exit 1
}
echo "Packed install: Jest, types, the config plugin and both bundles are good ($(basename "$tarball"))"
