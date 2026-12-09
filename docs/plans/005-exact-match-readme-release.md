# 005. Exact match with the app, README, and 0.1

**Status:** active · **Satisfies:** AC14, AC15 · **Depends on:** 003, 004

## Tasks

### Task 1: The app's rows, exactly (AC14)

- **Test:** the AC14 flow over the four rebuilt rows, at every size and width listed. Each fixture screen also shows what the app's own rule would give, computed separately from the library, so a mismatch is visible.
- **Code:** fixture screens only. A mismatch is fixed in the library, never in the fixture.
- **Observed by:** the device job.

### Task 2: README (AC15)

- **Test:** a fresh-context reviewer, briefed with `docs/review-brief.md`, follows the README in an empty Expo app.
- **Code:** README: why, with before-and-after screenshots; install; the provider, hook, `StackedRow` and testing; every option; the iOS reload, what it does and how to turn it off; limits; prior art.
- **Observed by:** the reviewer's notes in the pull request.

### Task 3: Release 0.1

- **Test:** `npm pack` installs into an empty Expo app and the README example runs.
- **Code:** publish settings, provenance and a changelog. Publishing asks the maintainer first.
- **Observed by:** the package on npm, installed from there into an empty app.

### Task 4: Close to the Door switches over

- **Test:** the app's existing tests and Maestro flows, unchanged, at the default size and AX3.
- **Code:** in the app's private repository, as its own pull request: `useA11y().stackedLayout` reads from the library, and `useFontScaleReload` is removed in favour of the provider. Nothing from the app goes into the public repository.
- **Observed by:** its CI, and before-and-after screenshots showing no change.

## Progress, 4 December 2026

- Task 1: the fixture has an "AC14: the app's four rows" screen, with the app's rule worked out beside the library's answer. `src/decide.test.ts` holds the same comparison at every size and width in AC14. The flow on a simulator is still owed.
- Task 2: the README is written for a new user, without screenshots. No fresh reviewer has followed it in an empty app yet, and its links to other projects were left out where they could not be checked from here.
- Task 3, short of publishing: `npm run test:pack` packs the library, installs the tarball into a copy of the fixture app with no link to `src/`, type-checks it and bundles it for iOS and Android. Seen passing on 4 December. `package.json` has its repository, keywords and `publishConfig` (public, with provenance), and there is a `CHANGELOG.md`. The package stayed `private` at 0.0.0 until the maintainer asked for a publish on 8 December: it is now 0.1.0, and `.github/workflows/publish.yml` publishes it when a GitHub release is published, through npm's trusted publisher, with no stored token. 0.1.0 was published by hand on 8 December 2026, since npm sets up a trusted publisher only for a package that exists; the tarball on npm was compared with the one `npm run test:pack` proves and holds the same 24 files. It carries no provenance; later versions will. 0.1.1, the same code, was published on 9 December 2026 from a GitHub release: the workflow staged it with a signed provenance statement and the maintainer approved it on npmjs.com, which proved the workflow and the trusted publisher end to end.
- Task 4: not started.

## Done when

- [ ] Every 0.1 criterion has a passing test or a dated device check
- [ ] The maintainer has approved the publish, and the app runs on the published package
