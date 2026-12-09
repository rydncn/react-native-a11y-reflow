# Device checks

What only a real phone can show, dated. Every check so far was run by hand by the maintainer on a Google Pixel 10 Pro (411 points wide) and an iPhone 12, each on the latest release of its system that day: Android 17 (build CP4A.261105.040.A1) and iOS 27.2.1, as read from the phones afterwards. A check that hasn't been run says so. These do not replace the Maestro flows (ADR 0004), which are not written yet.

Builds: "Expo Go" is the fixture app in `example/` in Expo Go on SDK 58; "release" is a release build of the fixture app (EAS, the `preview` profile) with the config plugin and `relayoutOnScaleChange`.

## Acceptance criteria

| Criterion | What was seen                                                                                                    | Phone and build    | Date       | Result                  |
| --------- | ---------------------------------------------------------------------------------------------------------------- | ------------------ | ---------- | ----------------------- |
| AC1       | Side by side at 1.0 and 1.15; stacked at 1.3 and 2.0, the time under the title                                   | Pixel, Expo Go     | 2026-12-07 | seen                    |
| AC2       | With display size at its largest the width reads 320 at font scale 1.0: stacked for the small screen             | Pixel, Expo Go     | 2026-12-07 | seen                    |
| AC3       | Thresholds of 1.3: side by side at 1.15. At 1.3 it stayed side by side (Android's 1.3 is the float 1.2999999523) | Pixel, Expo Go     | 2026-12-07 | failed, fixed; not seen |
| AC4       | Stacked, the title wraps and the unread dot is gone; side by side it is one line with the dot                    | Pixel, Expo Go     | 2026-12-07 | seen                    |
| AC5       | At 1.3 every saved-search row and the buttons at the foot are stacked. The header was not looked at              | Pixel, Expo Go     | 2026-12-07 | part                    |
| AC6       | A font size change in Settings is followed in place, with no restart and no tap: six of six changes              | Pixel, release     | 2026-12-07 | seen                    |
| AC6       | A text size change in Settings is followed with no tap, the app open or in the background                        | iPhone 12, release | 2026-12-08 | seen                    |
| AC6       | A text size change through Control Centre is followed without a restart                                          |                    |            | not run                 |
| AC7       | With `reloadOnStaleScale`, a change in Settings in the background reloads once                                   |                    |            | not run                 |
| AC11      | TalkBack reads a row in the same order side by side and stacked                                                  | Pixel, Expo Go     | 2026-12-07 | seen                    |
| AC11      | VoiceOver reads a row in the same order side by side and stacked                                                 |                    |            | not run                 |
| AC12      | Right to left at 1.0: side by side and mirrored. At 1.3: stacked and aligned to the right                        | Pixel, Expo Go     | 2026-12-07 | seen                    |
| AC13      | Delete buttons keep their height when stacked, by eye. Not measured                                              | Pixel, Expo Go     | 2026-12-07 | part                    |
| AC14      | At 1.0 and 1.3 the app's rule and the library give the same layout                                               | Pixel, Expo Go     | 2026-12-07 | seen                    |

Nothing in AC1 to AC5 or AC12 to AC14 has been run on an iPhone.

## A text size changed while the app is open

| What was seen                                                                                                                                                                                                                          | Phone and build                      | Date       | Result                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------- | ---------------------- |
| Without the plugin, a font size change in Settings restarts the app from the splash screen (ADR 0008)                                                                                                                                  | Pixel, Expo Go                       | 2026-12-07 | seen                   |
| With the plugin alone the app stays open, but text React had no reason to touch is cut off at its old size until something else causes a layout                                                                                        | Pixel, release without a layout pass | 2026-12-07 | seen                   |
| With the plugin and `relayoutOnScaleChange`: six changes, three from the default to the largest and three back, all right, nothing cut off                                                                                             | Pixel, release                       | 2026-12-07 | seen                   |
| A display size change restarts the app, as Android does without `density` in `configChanges`                                                                                                                                           | Pixel, release                       | 2026-12-07 | seen                   |
| Without a layout pass, switches are cut off after a text size change until something else causes a layout (ADR 0010)                                                                                                                   | iPhone 12, release without it        | 2026-12-08 | seen                   |
| With `relayoutOnScaleChange`, the switches are laid out at the new size with no tap. The number of runs was not noted                                                                                                                  | iPhone 12, release                   | 2026-12-08 | seen                   |
| The code both platforms share laid a text size change out correctly. The number of runs was not noted                                                                                                                                  | Pixel, release                       | 2026-12-08 | seen                   |
| A build from `main` installed over the earlier one: text was cut off after a font size change. After uninstalling and installing again nothing was cut off. Why the first install failed is not known, and it has not been tried again | Pixel, release from `main`           | 2026-12-08 | failed once, then seen |

## A text size changed in the background

| What was seen                                                                                                                         | Phone and build            | Date       | Result  |
| ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ---------- | ------- |
| `onStaleScale` reported 1.00 to 1.35, and 1.35 to 1.00 after changing back. The screen was at the new size on return both times       | iPhone 12, release         | 2026-12-08 | seen    |
| `onStaleScale` reported a background font size change. The sizes it gave were not noted                                               | Pixel, release from `main` | 2026-12-08 | seen    |
| A background change on a version of React Native where the screen comes back at the old size (what `reloadOnStaleScale` is there for) |                            |            | not run |
