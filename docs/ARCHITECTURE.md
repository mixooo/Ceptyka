# Ceptyka architecture and upstream findings

This report describes the checked-out source at upstream commit `4bcffd142da3c1e3fbc5a3d533c4770e0509c764`, plus the Ceptyka changes in this checkout. Source inspection establishes how a feature is implemented; it does not establish that every external service still accepts its requests.

## Runtime

The original project is JavaScript/Electron, not Rust. `resources/app/desktop/main.cjs` owns the desktop window, tray, file pickers, account-login windows and Windows DPAPI integration. `resources/app/server.mjs` coordinates a loopback HTTP service, persistence, discovery, metadata, achievements, launches and Steam synchronization. `web/app.js` is the application interface. `steam/` contains the frontend bridge and built NativeGameLink bundle.

Ceptyka adds `native/`, a Rust executable called through `lib/native-inventory.mjs`. The inventory worker can use this executable for bounded filesystem traversal. JavaScript still applies the same file filters, header identification, disc grouping, matching and import rules. Missing, failed, timed-out or incompatible native output falls back to the existing JavaScript traversal. `CEPTYKA_NATIVE_SCAN=0` explicitly selects that fallback.

```mermaid
flowchart LR
  Sources[Store records and emulator folders] --> Discovery[Discovery]
  Discovery --> Walk[Rust file traversal or JS fallback]
  Walk --> Identify[Headers, hashes and identity evidence]
  Identify --> Review[Review and import]
  Review --> DB[Local game database]
  Providers[Metadata and artwork providers] --> DB
  Progress[Store APIs and local progress files] --> Achievements[Achievement manager]
  DB --> Sync[Shortcuts, artwork and collections]
  Sync --> Steam[Steam library]
  DB --> Bridge[CEF and NativeGameLink bridge]
  Achievements --> Bridge
  Bridge --> Steam
  Launch[Game launch and process tracking] --> DB
```

## Automatic library detection

Detection combines evidence from several places. It does not know every game on a drive without inspecting files, and it does not turn arbitrary executables into verified game identities.

| Source | Records used | Main modules |
|---|---|---|
| Epic | `%PROGRAMDATA%/Epic/EpicGamesLauncher/Data/Manifests/*.item`; newer EGL `installations.jsonl`; Legendary installed records; Heroic configuration | `stores.mjs`, `legendary.mjs`, `stores-more.mjs` |
| GOG | `goggame-*.info`, conventional installation directories, Galaxy configuration and Windows registry | `stores.mjs` |
| Xbox/Microsoft Store | `.GamingRoot`, Xbox game directories, `MicrosoftGame.config`, package identity/manifests and `Get-AppxPackage` | `stores.mjs`, `stores-more.mjs`, `xbox-auth.mjs` |
| Ubisoft | Installed-game registry records and executable evidence in the installation directory | `stores.mjs` |
| Riot | Local launcher/install configuration | `stores-more.mjs` |
| itch/Amazon | Local SQLite installation databases | `stores.mjs` |
| Other installed PC games | Windows uninstall/install registry records plus game-specific executable/data evidence; this is the fallback for EA, Battle.net, Rockstar and loose installations | `installed-games.mjs`, `stores-more.mjs` |
| Emulator games | Emulator configuration files, RetroArch playlists, frontend libraries, common ROM directories and selected folders | `discover.mjs`, `emulator-registry.mjs`, `retroarch.mjs` |

Discovery reads PCSX2/DuckStation game-list paths, PPSSPP recent/current/pinned folders, Dolphin ISO paths, RPCS3 `games.yml`, Switch emulator configuration, Cemu XML, Azahar/Citra configuration and shadPS4 directories. It also checks frontends such as EmulationStation/RetroBat and known folder layouts.

Folder watchers and queued background jobs detect subsequent changes. Scans produce candidates; explicit imports use a reviewed scan session and selected candidates. Optional automatic-add preferences should be enabled only after choosing the intended folders/account. Installers, redistributables, helper executables, shader caches, save directories and similar files are filtered.

## Identification and duplicate handling

`games.mjs`, `psp.mjs`, `disc.mjs`, `rom-headers.mjs` and `rom-name.mjs` inspect game content: PSP `PARAM.SFO`, PS1/PS2 `SYSTEM.CNF`, PS3/Vita/PS4 metadata, Nintendo disc headers, cartridge headers and PE product names. Filenames and folder names are lower-confidence fallback evidence.

`inventory.mjs`, `ra-hash.mjs` and `dat-index.mjs` compute supported fingerprints and compare against libretro No-Intro/Redump records or RetroAchievements hashes. Platform-specific hashing rules matter; a generic file MD5 is not a replacement for the RetroAchievements hashing algorithm.

For PC games, `steam-resolve.mjs`, `steam-appid-proof.mjs`, `store-steam-id.mjs` and related modules collect Steam AppID evidence from game files, manifests and provider cross-references. Wikidata, PCGamingWiki, IGDB and SteamGridDB can contribute identifiers. Ambiguous editions, mismatched platforms and conflicting evidence require review. Matching a name alone should not silently establish ownership or an exact edition.

`reconcile.mjs` handles existing paths, moved games, matching store identities, and recognized native ports that use the same console dump. Multi-disc playlists and cue sheets avoid importing each track as a different game. UUIDs remain separate from Steam shortcut IDs.

## Achievement acquisition

There is no universal achievement source. `achievement-manager.mjs` selects an adapter, normalizes its output, caches results, and compares achievement IDs with the previous state. Initial synchronization establishes a baseline; subsequent unlocks can emit notifications. Progress is matched by stable IDs, not list order or an equal number of achievements.

| Game/source | Definitions | Unlock state and requirements |
|---|---|---|
| RetroAchievements | RetroAchievements game sets resolved from hashes or a uniquely matched supported title | Account API/read token, optionally reused from emulator configuration; emulator log tailing can report an unlock promptly. Ceptyka does not award achievements to RetroAchievements. |
| RPCS3 | Local trophy configuration and icons | Local RPCS3 trophy data, matched to the title/user |
| Vita3K / shadPS4 | Local trophy sets | Emulator progress; encrypted PS4 definitions may require a configured trophy key or an external definition source |
| Supported native PC ports | Local trophy lists, TRP/XML/JSON files, known port profiles; Exophase can supply missing names/descriptions | Port-specific save data, `earned.json`, trophy files, or captured unlock log/stdout. Support is profile-specific. |
| PC game with Steam schema | Public `IPlayerService/GetGameAchievements`, cached `UserGameStatsSchema_<appid>.bin`, or optional `ISteamUserStats/GetSchemaForGame` | Compatible local progress files or Steam's cached `UserGameStats_<account>_<appid>.bin`; definitions alone do not prove an unlock |
| Epic | Epic achievement GraphQL product schema | Player progress using Epic account identity/session; the game must expose achievements through the supported API |
| Xbox | TitleHub title metadata and Xbox achievement endpoints | Microsoft/Xbox authentication and XSTS session, title ID/PFN mapping, paginated player achievement records |
| GOG | Public GOG achievement/profile data parsed from profile pages | A configured username and public game-achievement page. The code does not implement a universal GOG achievement OAuth flow. |
| PlayStation account | PSN adapter | Optional Sony session and accessible trophy data; distinct from reading emulator trophy files |

`local-achievements.mjs` supports multiple existing progress formats and validates schema IDs before joining them. It does not patch games to manufacture unlocks. Translation can request English labels when source text is available. A game that supplies no readable progress or supported API cannot be promised automatic achievements.

The upstream README describes broader store coverage than the achievement adapters provide. Detection support for a launcher does not imply achievement support for every game in that launcher.

## Native Steam presentation

There are two layers:

1. Persistent Steam data: binary `shortcuts.vdf`, artwork in the account grid directory, and collection records. `vdf.mjs` preserves unknown fields and unrelated shortcuts. `steam-write.mjs` backs up changed files, writes atomically, verifies bytes and rolls back a failed transaction. Live synchronization can instead use Steam's frontend bridge while Steam is running.
2. Runtime presentation: `steam-inject.mjs` connects to Steam's local CEF debugging interface, normally port 8080, and loads the custom scripts. `ngl-host.js` provides the API expected by the modified NativeGameLink frontend. `Runtime.addBinding` and the host bridge connect frontend requests to the local backend. No Millennium installation is required for this implementation.

The desktop service uses port **48768**; the Steam debugging port is a separate setting. Steam must be started with the debugging arguments for runtime pages. An explicit integration restart is available. Automatic restarts remain disabled unless chosen in Settings.

`third_party/nativegamelink/frontend/` contains the source for library pages, game information, news, achievements, artwork controls, desktop/gamepad views, activity and playtime display. `tools/build-ngl.mjs` bundles it with Steam's React globals supplied at runtime.

`shared.notify.js` finds Steam's achievement notification message/store and submits the normalized unlock to that local notification path. It returns failure if the required private interfaces cannot be found, allowing an application/page notification fallback. This is local notification delivery; it does not call Steam to unlock achievements on a public profile.

Pages, ownership-like counters, virtual cards and local achievement panels are presentation features. They do not create a license, inventory item, marketable card, cloud save entitlement or public achievement. Compatibility with a future Steam frontend update is not guaranteed by this fork.

## Artwork and automatic customization

The provider layer uses Steam's official library assets when an AppID is known: portrait capsule, hero background, logo and header. Other sources include libretro thumbnails and Wikimedia metadata/artwork. SteamGridDB adds community artwork, and IGDB adds metadata and images when credentials or a compatible service are configured.

The original no-key experience relies partly on the author's Cloudflare Worker, shared API credentials and cache. Forking the client does not provision those credentials. Ceptyka now uses the same public proxy for SteamGridDB artwork by default. The URL is stored separately as `ceptyka.artworkServer` in the runtime package. It does not configure IGDB, shared profiles or comments. Personal keys and explicitly configured servers take precedence. Public service availability and quotas remain controlled by its operator.

Missing artwork is retried in background sweeps, with request coalescing, local caches, batched requests to a compatible server, per-host pacing and rate-limit backoff. User-pinned artwork is preserved. The UI can select local images or provider artwork, and write the chosen assets to Steam.

## Launching and playtime

`launch-engine.mjs` creates per-game locks and session records, launches the selected executable/emulator/store protocol, and tracks process families. This includes wrappers that exit before the actual game. Sessions store elapsed time, exit status and recovery information; interrupted sessions can be recovered and compacted without double-counting.

Store links keep the required launcher in the path when necessary. Epic installation can use Legendary as a separate downloaded executable. Xbox installation opens the store's application flow. Existing time can be imported from Epic, GOG Galaxy and Playnite. Ceptyka records local time; it does not add those hours to a non-owned public Steam game profile.

## Persistence and external services

The main configuration, game database, sessions, caches, artwork and backups live under `%LOCALAPPDATA%/Ceptyka`, or `CEPTYKA_DATA` for an isolated profile. Desktop credentials use Electron `safeStorage`/Windows DPAPI. The developer-only service mode lacks that desktop encryption provider and should not be used to enter production credentials.

The HTTP interface separates administrator and read tokens, checks loopback origins and masks saved credentials. The Steam bridge has its own FFI path. Public profiles and comments require an explicitly configured remote server; game names/metadata lookups can be sent to their relevant provider when those lookups are enabled. Portable exports now omit API credentials.

The source Worker supports SteamGridDB/IGDB caching, optional public profiles and Steam OpenID comments. Deployment, storage bindings, domain configuration, provider credentials, quotas and service operations remain the operator's responsibility. No such Ceptyka deployment was created in this task.

## Ceptyka-specific changes

- Consolidated 26 newer root-level source files into the older `resources/app` snapshot; the mapping is in `upstream-overlay.json`.
- Independent name, original icon, graphite/acid-lime archive design, package metadata, data directory and local service port.
- English-only desktop/browser/Steam page output, no picker, English saved-setting migration, and English metadata defaults.
- Original license/NOTICE retained with visible attribution in About.
- Upstream updates, shared social/metadata defaults and donation prompts disabled; keyless artwork uses the public Taiga proxy. Personal keys remain optional and are excluded from exports.
- Rust traversal with bounded depth/entry count, reparse-point rejection, protocol validation and JS fallback.
- Locked npm/Cargo dependencies and Windows staging/ZIP/checksum tooling.
- Fixed discovery of configured paths containing `#`; only archive-member suffixes are stripped.
- Existing partial configuration receives required defaults instead of failing on missing path fields.
- Windows PowerShell calls have a timeout; acceptance tests disable real Windows system calls and use fake Steam data.

