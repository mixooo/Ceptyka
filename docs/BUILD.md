# Build Ceptyka on Windows

Requirements: Windows x64, Node.js 22.12 or newer, Rust with the MSVC toolchain and its linker, and network access for locked dependencies and the official Electron runtime. Steam and accounts are needed for live integration testing, not for the fixture tests.

```powershell
npm ci
npm test
npm run test:native
npm run build:windows
```

The npm postinstall step runs the official installer from the pinned `electron` package. This Electron version does not automatically download its runtime merely by installing the npm package. Downloads are cached under `.cache/electron` and verified using the package's published checksums. The build script runs the installer again only to ensure the runtime is present.

`build:windows` compiles NativeGameLink, compiles the English catalog, builds the Rust engine, stages the Electron runtime and application, applies Ceptyka's icon/version metadata, and creates:

- `build/Ceptyka/Ceptyka.exe` with its required neighboring files
- `dist/Ceptyka-<version>-windows-x64.zip`
- the matching `.sha256` file

The staging folder must be fresh. Move an existing `build/Ceptyka` aside before rebuilding; the script refuses to merge stale files into a release. The ZIP excludes tests, reference code, development tools and personal API keys. Only English Chromium locale packs are retained. Keep the entire extracted folder together when running the application.

## Individual steps

```powershell
npm run build:locales
npm run build:steam
npm run build:native
npm start
```

`tools/make-icon.ps1` regenerates the original Ceptyka icon from drawing geometry. `tools/collect-rust-licenses.mjs` collects the dependency licenses used by the compiled Rust component. Run it before packaging if Cargo dependencies change.

## Isolated development profile

```powershell
$env:CEPTYKA_DATA = Join-Path $PWD '.cache\test-profile'
$env:CEPTYKA_OFFLINE = '1'
npm run dev:service
```

Open `http://127.0.0.1:48768` to check the interface. The developer service does not enable the Steam injector. Use the desktop app for production account sign-in and Windows credential encryption. `CEPTYKA_NATIVE_SCAN=0` selects JavaScript traversal for comparison/debugging.

## Tests

`npm test` runs the current English-only acceptance suite and selected inherited regressions covering imports, VDF preservation, transactions, identity, store records, trophies, rate limits and the frontend. Real Windows system calls and external provider requests are disabled in that suite. Rust tests run separately through `npm run test:native`.

Historical test files are preserved in `resources/app/tests`. `npm run test:upstream` is a diagnostic command for those old assumptions; it is not the current release gate. Some require the original five language catalogs, migration behavior, upstream update repository, Linux sockets or a less restricted Windows environment. The current release gate is `npm test` plus the Rust tests and a package inspection. See `VALIDATION.md` for checks that require real accounts and Steam.

## Own metadata service

The compatible Cloudflare Worker source is `resources/app/tools/profile-server/worker.js`. It documents its bindings and routes at the top of the file. Supply your own SteamGridDB/Twitch secrets and D1 bindings; optional profile/comment features require additional bindings/secrets. Configure the resulting HTTPS URL in Ceptyka's advanced settings or the runtime package's `taigaServer` compatibility field.

Ceptyka does not ship shared API keys or an update repository. The runtime package’s `ceptyka.artworkServer` selects Taiga’s public artwork proxy by default; this is scoped to SteamGridDB. It is separate from the optional shared profile/metadata server. No Ceptyka-owned service has been deployed. Before enabling updates, configure both package manifests to a repository you control and publish correctly named release ZIPs. Do not point Ceptyka's updater at upstream Taiga releases.

