// The fixture app uses the library's source from the repository root, so a
// change in src/ shows up here without a build or a publish.
const { getDefaultConfig } = require('expo/metro-config')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const modules = path.join(__dirname, 'node_modules')
const config = getDefaultConfig(__dirname)

config.watchFolders = [path.join(root, 'src')]

// One copy of React and React Native, the fixture's. The root's node_modules
// holds another for the unit tests; two in one bundle break hooks.
const rootModules = path.join(root, 'node_modules').replace(/[/\\]/g, '[/\\\\]')
config.resolver.blockList = [new RegExp(`^${rootModules}[/\\\\].*`)]
config.resolver.extraNodeModules = {
  'react-native-a11y-reflow': path.join(root, 'src'),
  react: path.join(modules, 'react'),
  'react-native': path.join(modules, 'react-native'),
}

module.exports = config
