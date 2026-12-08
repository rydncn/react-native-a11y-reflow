import { StatusBar } from 'expo-status-bar'
import { useState, type ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { TextSizeProvider, useStackedLayout, type StaleScaleChange } from 'react-native-a11y-reflow'
import { TextSizeTestProvider } from 'react-native-a11y-reflow/testing'
import { EXAMPLES } from './examples/screens'
import { COLOURS } from './examples/ui'
import { SCREENS } from './fixtures/screens'

// The fixture app. "Examples" are realistic screens to look at. "Acceptance
// fixtures" are the plain screens the acceptance tests drive, one for each
// group of criteria in docs/design.md.

type Preview = 'phone' | 'side' | 'stacked'

const PREVIEWS: { id: Preview; label: string }[] = [
  { id: 'phone', label: 'Phone setting' },
  { id: 'side', label: 'Side by side' },
  { id: 'stacked', label: 'Stacked' },
]

/** Shows the examples as the phone's text size decides, or forces either layout. */
function PreviewSwitch({ value, onChange }: { value: Preview; onChange: (next: Preview) => void }) {
  const { stacked, fontScale } = useStackedLayout()
  return (
    <View style={styles.preview}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Layout" style={styles.options}>
        {PREVIEWS.map((option) => (
          <Pressable
            key={option.id}
            testID={`preview-${option.id}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === option.id }}
            style={[styles.option, value === option.id && styles.optionOn]}
            onPress={() => {
              onChange(option.id)
            }}
          >
            <Text style={value === option.id ? styles.optionOnText : styles.optionText}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.previewNote}>
        {`Text scale ${fontScale.toFixed(2)}: the phone setting gives ${stacked ? 'stacked' : 'side by side'}.`}
      </Text>
    </View>
  )
}

/** The text scale now, and what the background watcher last found (release builds only). */
function ScaleReadout({ stale }: { stale: StaleScaleChange | null }) {
  const { fontScale } = useStackedLayout()
  return (
    <Text testID="scale-readout" style={styles.previewNote}>
      {`Text scale now ${fontScale.toFixed(2)}. Changed in the background: ${
        stale ? `found, ${stale.from.toFixed(2)} to ${stale.to.toFixed(2)}` : 'nothing found yet'
      }.`}
    </Text>
  )
}

function Previewed({ preview, children }: { preview: Preview; children: ReactNode }) {
  if (preview === 'phone') return <>{children}</>
  return <TextSizeTestProvider stacked={preview === 'stacked'}>{children}</TextSizeTestProvider>
}

export default function App() {
  const [stale, setStale] = useState<StaleScaleChange | null>(null)
  // The config plugin (app.json) keeps this app open through an Android font size change;
  // `relayoutOnScaleChange` then gets every text measured again (ADR 0009). `onStaleScale`
  // only reports here: the reload is left off, so a stale iOS text size stays on screen to be seen.
  return (
    <TextSizeProvider relayoutOnScaleChange onStaleScale={setStale}>
      <Shell stale={stale} />
    </TextSizeProvider>
  )
}

function Shell({ stale }: { stale: StaleScaleChange | null }) {
  const [open, setOpen] = useState<string | null>(null)
  const [preview, setPreview] = useState<Preview>('phone')
  const example = EXAMPLES.find((s) => s.id === open)
  const screen = SCREENS.find((s) => s.id === open)

  const back = (
    <Pressable
      testID="back"
      accessibilityRole="button"
      style={styles.item}
      onPress={() => {
        setOpen(null)
      }}
    >
      <Text style={styles.link}>‹ Back</Text>
    </Pressable>
  )

  if (example) {
    return (
      <View style={[styles.container, styles.page]}>
        <StatusBar style="dark" />
        <ScrollView testID={`example-${example.id}`} contentContainerStyle={styles.bottom}>
          {back}
          <Text accessibilityRole="header" style={styles.title}>
            {example.title}
          </Text>
          <PreviewSwitch value={preview} onChange={setPreview} />
          <Previewed preview={preview}>{example.render()}</Previewed>
        </ScrollView>
      </View>
    )
  }

  if (screen) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <ScrollView testID={`screen-${screen.id}`}>
          {back}
          <Text accessibilityRole="header" style={styles.title}>
            {screen.title}
          </Text>
          {screen.render()}
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView testID="home" contentContainerStyle={styles.bottom}>
        <Text accessibilityRole="header" style={styles.title}>
          react-native-a11y-reflow
        </Text>
        <ScaleReadout stale={stale} />
        <Text accessibilityRole="header" style={styles.group}>
          Examples
        </Text>
        {EXAMPLES.map((s) => (
          <Pressable
            key={s.id}
            testID={`open-${s.id}`}
            accessibilityRole="button"
            style={styles.item}
            onPress={() => {
              setOpen(s.id)
            }}
          >
            <Text style={styles.link}>{s.title}</Text>
          </Pressable>
        ))}
        <Text accessibilityRole="header" style={styles.group}>
          Acceptance fixtures
        </Text>
        {SCREENS.map((s) => (
          <Pressable
            key={s.id}
            testID={`open-${s.id}`}
            accessibilityRole="button"
            style={styles.item}
            onPress={() => {
              setOpen(s.id)
            }}
          >
            <Text>{s.title}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 56 },
  page: { backgroundColor: COLOURS.page },
  bottom: { paddingBottom: 48 },
  title: {
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: COLOURS.text,
  },
  group: {
    fontSize: 15,
    fontWeight: '700',
    color: COLOURS.muted,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  item: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  link: { fontSize: 16, color: COLOURS.primary, fontWeight: '600' },
  preview: { paddingHorizontal: 16, paddingTop: 8, gap: 8 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLOURS.muted,
    justifyContent: 'center',
    backgroundColor: COLOURS.card,
  },
  optionOn: { backgroundColor: COLOURS.primary, borderColor: COLOURS.primary },
  optionText: { fontSize: 15, color: COLOURS.text },
  optionOnText: { fontSize: 15, fontWeight: '600', color: COLOURS.onPrimary },
  previewNote: { fontSize: 14, color: COLOURS.muted },
})
