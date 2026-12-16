# Validation

## Current automated gate

- 48 Node acceptance/regression tests passed, with no failures or skips.
- 4 Rust unit tests passed, with no failures or skips.
- The compiled NativeGameLink bundle was executed in a simulated browser context with a non-English system/client setting; Ceptyka text and its bundled translation tables resolve to English only.
- Real Windows system calls are disabled during acceptance tests. Steam writes target a fake Steam directory with fixture accounts and shortcuts. Provider responses use fixtures/offline mode.

The Node tests cover data isolation, native traversal parity and fallback, API-key-free exports, English-only configuration migration, rejection of unsupported language requests, catalog/picker removal, HTTP authentication/CORS/token separation, PSP formats, VDF round trips, import/sync/backup/removal, transaction rollback, provider caching, off-thread inventory, identity ambiguity, PS2 headers, Xbox identity/achievement pagination, GOG and Ubisoft discovery, port trophies, unlock baselines, and rate limiting/batch artwork requests.

## Interface checks

The artwork editor was rendered in a simulated DOM for each of its five slots. Checks covered English tab labels, source status, search controls and escaped game names. Seven artwork API/provider tests verify matching, fallback handling, pinned selections, keyless routing, override precedence and batch caching. The browser could not access the artwork preview in this session, so the updated editor still needs a visual check in the dev desktop app. A live integration check through the default Taiga proxy passed without personal credentials: game search, all five galleries, image previews, full downloads and pinned saves. Counts and saved file sizes are recorded in `keyless-artwork-validation.json`. Personal-key overrides remain covered by fixtures rather than a live credential.

The local application service was opened in the browser with an isolated profile. The startup screen, library and Settings were visibly rendered in English. The language selector is absent. No store account was connected and no real game was imported.

The redesigned archive was additionally checked with six labelled fictional sample titles in a separate work profile. All six covers loaded. Search filtered the collection to one result and restored all six; game details, Settings, light/dark themes and both responsive layouts were checked. Neither tested layout had horizontal document overflow. The preview data is not bundled with Ceptyka.

The packaged Electron executable still needs a desktop smoke test outside the restricted execution environment used here. Both the package and the unmodified official Electron runtime exited with `-2147483645` (`0x80000003`) before exposing a targetable window. The browser check verifies the application interface, not the complete Electron shell or native account-login windows.

## Live integration checks still required

| Check | What remains unverified |
|---|---|
| Steam desktop and Big Picture | Actual CEF connection, current private Steam interface compatibility, injected full page and layout |
| Native achievement notification | In-game unlock arrival, native popup/sound and fallback behavior in a running Steam client |
| Epic/Xbox account flows | Official sign-in, token refresh, owned-library import and real player progress |
| GOG/RetroAchievements | Public profile accessibility, supported game mapping, emulator account/log formats |
| Emulator/port launches | Emulator-specific arguments, process handoff, real unlock logs and playtime over a complete session |
| Artwork coverage | Keyless Portal 2 search, previews and five pinned saves passed live; broader game coverage and personal SteamGridDB/IGDB credentials remain unverified |
| Release distribution | User-machine startup, Windows signing/installer decisions and deployment of a Ceptyka-controlled update service |

No authenticated integration is claimed to have passed live. The upstream feature implementation is retained, but fixture tests cannot prove availability of third-party APIs or every installed game's format. The historical multilingual test set is preserved for reference; it is not described as a passing English-only release suite.
