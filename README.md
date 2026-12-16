# Ceptyka

Ceptyka brings emulator and other-store games into the Steam library with artwork, local game pages, achievements from supported sources, and playtime tracking. **Windows x64. English only.**

Its interface uses an original archive design: poster typography, a graphite and acid-lime palette, numbered game cards, a compact navigation rail and a dedicated onboarding folio. See [the design notes](docs/DESIGN.md).

Ceptyka is an independent open-source application. The desktop app uses JavaScript and Electron, with a Rust inventory engine and a NativeGameLink integration for Steam.

## Run the Windows build

Download the Windows x64 ZIP, extract the entire folder, and open `Ceptyka.exe`. Windows 10/11 x64 and Steam are required for Steam integration. Configure your Steam account and review discovered games before adding them. [Download Ceptyka](https://github.com/mixooo/Ceptyka/releases/latest)

The interface always uses English. There is no language picker. Old language settings are migrated to English. Game titles and text supplied by a game or store remain source content; metadata requests use English.

For a runnable development copy, run `node tools/create-dev-copy.mjs` after building. It creates `../Ceptyka-dev/Ceptyka.exe` with its runtime files. This copy stores test data in a `dev-data` folder beside the EXE and uses a separate desktop identity. Keep the folder intact and close other Ceptyka copies before testing.

Data is stored in `%LOCALAPPDATA%\Ceptyka`. The local service uses `127.0.0.1:48768`. Ceptyka does not migrate Taiga's saved data. Windows startup is opt-in. The upstream updater and shared metadata server are disabled by default. Online artwork uses a shared SteamGridDB proxy automatically, without a personal API key.

## Development

Install Node.js 22.12+ and Rust, then run:

```powershell
npm ci
npm test
npm run test:native
npm run build:windows
```

`npm start` opens the Electron application. `npm run dev:service` starts the local service and browser interface without enabling the Steam injector. See [build instructions](docs/BUILD.md).

## Integration coverage

| Feature | Implementation and limits |
|---|---|
| Detection | Epic/Legendary/Heroic manifests, GOG files/registry, Xbox packages/configuration, Ubisoft registry, Riot configuration, itch/Amazon databases, Windows installed-game evidence, emulator configurations, ROM/disc headers and hashes |
| Achievements | RetroAchievements, RPCS3/Vita3K/shadPS4 local trophies, supported PC-port logs, Steam-compatible local progress, Epic/Xbox APIs, public GOG profiles; availability depends on the game and account |
| Steam appearance | Binary shortcuts, grid artwork, collections, modified NativeGameLink pages, native-style achievement notifications through Steam's local CEF interface |
| Playtime | Launch sessions, process tracking, and imports from Epic/GOG/Playnite |
| Artwork | Keyless SteamGridDB gallery through Taiga’s public proxy; Steam/libretro fallbacks. Personal artwork keys are optional; IGDB requires separate credentials or a configured service |

These are local Steam customizations. They do not grant Steam licenses, public Steam achievements, inventory items, trading cards, or ownership. Steam's private frontend interfaces can change. Authenticated store integrations and real Steam notification delivery require live validation with your accounts and game installations.

## Project notes

- [Architecture and upstream findings](docs/ARCHITECTURE.md)
- [Artwork sources and online editing](docs/ARTWORK.md)
- [Module and API inventory](docs/SOURCE-MAP.md)
- [Rust migration boundaries](docs/RUST-MIGRATION.md)
- [Validation and remaining checks](docs/VALIDATION.md)

The optional Cloudflare Worker is included as source in `resources/app/tools/profile-server/worker.js`. No Ceptyka-owned service has been deployed, and no developer credentials are included. The artwork gallery defaults to a public SteamGridDB proxy, whose availability and limits are controlled by its operator. Personal keys or a server URL under Settings → Advanced are optional overrides. A server can also enable public profiles/comments; leave it blank for local-only profiles.

## License and source

Ceptyka's source is available under Apache-2.0. This repository includes the desktop app, Steam integration, Rust inventory engine, optional artwork proxy, and scripts for building the Windows release. Each release also includes a source ZIP.

Upstream copyright and attribution appear in the bundled notices. Retain the license and notices when redistributing. [License](LICENSE) · [NOTICE](NOTICE) · [Third-party licenses](resources/app/THIRD-PARTY-NOTICES.md)

