# Artwork sources and online editing

Ceptyka retains Taiga's artwork provider pipeline. The alternate-art gallery mainly uses SteamGridDB. The slot called "bottom" in the request is **Background**, stored internally as `hero`.

## Five slots

All SteamGridDB paths below are relative to `https://www.steamgriddb.com/api/v2/`.

| Editor tab | Internal slot | API request | Requested formats/dimensions |
|---|---|---|---|
| Cover | `cover` | `grids/game/{sgdbId}` | Static PNG/JPEG, 600×900 |
| Background | `hero` | `heroes/game/{sgdbId}` | Static PNG/JPEG |
| Logo | `logo` | `logos/game/{sgdbId}` | Static PNG/WebP |
| Icon | `icon` | `icons/game/{sgdbId}` | Static PNG |
| Horizontal | `wide` | `grids/game/{sgdbId}` | Static PNG/JPEG, 460×215 or 920×430 |

Requests use zero-based `page` pagination, capped at page 20 in the provider. Responses flagged `nsfw` or `humor` are excluded. Gallery previews use `thumb` when present; saving downloads the full `url`. Artwork availability varies by game.

## How matching and credentials work

`resources/app/lib/providers.mjs` implements `sg()`, `resolveSgdbId()`, `steamArtwork()`, `artwork()`, `enrich()` and the image cache.

With a configured `sgdbKey`, `sg()` calls the official API using `Authorization: Bearer {key}`. Without a personal key, it can call a configured HTTPS server at `/v1/sgdb/{endpoint}`. The included Cloudflare Worker (`resources/app/tools/profile-server/worker.js`) holds the operator's `SGDB_KEY`, forwards requests and caches results; `/v1/sgdb/batch` combines up to eight queries. This explains how Taiga can offer the gallery without each user entering a key. Ceptyka now defaults to Taiga’s public proxy for SteamGridDB artwork via the runtime package’s `ceptyka.artworkServer` field. This enables the gallery without entering credentials. It does not configure IGDB or publish profiles/comments. No developer credentials are included. Personal keys and an explicitly configured server override the default. Availability and rate limits depend on the public service operator.

Automatic matching first tries `games/steam/{SteamAppID}`, then `search/autocomplete/{title}` using the title and available aliases. It accepts a unique normalized exact match, or a sufficiently strong, unambiguous scored match. The SteamGridDB ID is distinct from the Steam AppID and achievement-provider IDs.

During enrichment, each requested slot receives the first eligible image unless it is pinned or the operation requests missing images only. IGDB can supply a missing cover when configured. Downloaded images are validated, size-limited and cached under `art/{hash}.{extension}`; supported conversions are handled by the desktop image helpers.

## Free fallback artwork

For a known Steam AppID, the first gallery page checks official Steam CDN files under:

`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/{appid}/`

- Cover: `library_600x900_2x.jpg`, then `library_600x900.jpg`.
- Background: `library_hero.jpg`.
- Logo: `logo.png`.
- Horizontal: `header.jpg`, then `capsule_616x353.jpg`.

This gallery path supplies no Steam CDN icon. Other import paths can extract a local executable icon. For supported emulated systems, libretro thumbnails provide box art, title screens, gameplay screens and available logos. These sources do not provide a complete alternate gallery for every game.

Ceptyka now keeps available free results when a SteamGridDB request fails. If nothing is available, the editor surfaces the provider error or explains how to configure SteamGridDB.

## Change artwork in the dev app

1. Close and reopen `Ceptyka-dev/Ceptyka.exe` to load updated runtime files.
2. Open a game's artwork editor. **Online artwork · no key needed** confirms that the default shared artwork service is selected. No settings changes are required. Artwork settings still offers optional personal keys or a compatible server override; IGDB credentials are not required for these five slots.
3. Reopen the artwork editor. Use **Find artwork by game**, then choose the intended game/edition. This changes only its artwork match; it keeps the title, Steam association and achievement IDs.
4. Browse Cover, Background, Logo, Icon and Horizontal; select the images and save. You can also choose images from your computer.
5. Use the game's Steam update/apply action to copy the selected artwork into Steam. Follow the app's Steam-close/restart prompt where required.

This is an online image picker inside the desktop app. It saves personal selections locally; it does not upload artwork, edit the public SteamGridDB listing or deploy a web editor.

## Persistence and Steam files

`server.mjs` exposes `/api/art-list` and `/api/art-save`. Gallery choices have opaque tokens bound to the game and artwork kind. Saving resolves those choices, downloads the images, persists `g.art` and sets `g.artPinned[kind] = true`, which prevents automatic enrichment from replacing the choice.

Ceptyka adds `/api/art-game-search` and `/api/art-game-match` for explicit artwork-only matching. Search result tokens are bound to the game and require the local admin session. They are separate from artwork-selection tokens and from identity/achievement matching.

Steam's account grid directory is `Steam/userdata/{account}/config/grid`. With `appid` representing the target native game or shortcut ID, the stems are:

| Slot | Steam filename stem |
|---|---|
| Cover | `{appid}p` |
| Background | `{appid}_hero` |
| Logo | `{appid}_logo` |
| Icon | `{appid}_icon` (converted to ICO) |
| Horizontal | `{appid}` |

Artwork writes use the existing backup/transaction machinery. Saving a gallery selection and applying it to Steam are separate operations.

## Verification

Seven artwork regression tests cover all five endpoint mappings, fallback behavior, game-bound choices, admin/read-token separation, pinned saves, keyless routing, override precedence and batch caching. The full Node gate passes 48 tests. A live check on 2026-12-16 used the actual local HTTP API and default provider with no personal credentials or configured server: Portal 2 search returned 10 matches; galleries returned 50 covers, 50 backgrounds, 50 logos, 32 icons and 50 horizontal images. All five selected previews returned HTTP 200 and full images were downloaded and saved with their pin flags. See `keyless-artwork-validation.json`. A simulated DOM checked all five tabs; desktop visual layout remains to be checked separately.
