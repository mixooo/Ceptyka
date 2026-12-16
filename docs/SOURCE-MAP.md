# Source and API inventory

Generated from this checkout. Export and route extraction is a static index, not an exhaustive API specification or a security audit. Dynamic routes and re-exports can require reading the module.

## Core entry points

- `resources/app/desktop/main.cjs`: desktop lifecycle, tray, login windows, credential encryption.
- `resources/app/server.mjs`: local HTTP routing and integration orchestration.
- `resources/app/web/app.js`: application views, setup and review workflows.
- `resources/app/steam/`: Steam host, notifications, pages and profile presentation.
- `third_party/nativegamelink/frontend/`: TypeScript/React source compiled into the Steam bundle.
- `native/src/`: Rust traversal protocol and bounds.

## Library modules

| Module | Lines | Top-level exported names found |
|---|---:|---|
| [achievement-manager.mjs](../resources/app/lib/achievement-manager.mjs) | 171 | localized, normalizeLocal, AchievementProviderManager, autoPlatinum |
| [brand-icons.mjs](../resources/app/lib/brand-icons.mjs) | 77 | BRAND_DIRECT, BRAND_SITES, sniffImage, iconLinks, downloadBrandIcon, brandIcons |
| [builtin-keys.mjs](../resources/app/lib/builtin-keys.mjs) | 30 | KEY_FIELDS, readBuiltinKeys, attachBuiltinKeys |
| [cards.mjs](../resources/app/lib/cards.mjs) | 108 | CARD_W, seededPick, cardSvg, cardSet |
| [comments.mjs](../resources/app/lib/comments.mjs) | 144 | commentPlatform, commentTitle, gameCommentKey, safeComment, commentLang, createComments |
| [community.mjs](../resources/app/lib/community.mjs) | 133 | createCommunity |
| [console-port.mjs](../resources/app/lib/console-port.mjs) | 38 | consoleTitleNear |
| [console-trophies.mjs](../resources/app/lib/console-trophies.mjs) | 134 | trophyTime, parseVita3KProgress, vita3kRoots, readVita3K, shadps4Roots, parsePS4Unlocks, readShadPS4 |
| [dat-index.mjs](../resources/app/lib/dat-index.mjs) | 133 | DAT_BASE, parseDat, buildIndex, DatIndex, libretroThumbnailName, libretroThumbnailURL |
| [demos.mjs](../resources/app/lib/demos.mjs) | 7 | DEMOS |
| [disc.mjs](../resources/app/lib/disc.mjs) | 142 | parseCue, parseGdi, openDisc, findIsoEntry, readIsoFile, systemCnf, segaDiscHeader, dreamcastHeader |
| [discord-rpc.mjs](../resources/app/lib/discord-rpc.mjs) | 74 | encodeFrame, decodeFrames, ipcPaths, buildActivity, DiscordPresence |
| [discover.mjs](../resources/app/lib/discover.mjs) | 188 | iniSections, emulatorGameFolders, frontendFolders, commonFolders, pcGameFolders, windowsDrives, collapseFolders, discoverGameFolders, sweepRoots, emulatorSearchRoots |
| [emulator-accounts.mjs](../resources/app/lib/emulator-accounts.mjs) | 96 | parseIni, parseCfg, accountSources, readAccount, emulatorAccounts, publicAccounts |
| [emulator-download.mjs](../resources/app/lib/emulator-download.mjs) | 78 | DOWNLOADS, downloadable, resolveDownload, downloadEmulator, extractZip |
| [emulator-registry.mjs](../resources/app/lib/emulator-registry.mjs) | 77 | EMULATORS, PROFILES, isFile, coreFor, MODERN, preferredProfile, emulatorDisplayName, guessProfile, detectedArguments, launcherSettings, steamLibraryRoots, defaultDiscoveryRoots, discoverEmulators, applyDiscovery |
| [epic-auth.mjs](../resources/app/lib/epic-auth.mjs) | 42 | EPIC_LOGIN_URL, EPIC_REDIRECT, authorizationCode, exchangeCode, refreshSession, validSession |
| [exe-icon-source.mjs](../resources/app/lib/exe-icon-source.mjs) | 65 | peHasIcon, iconSourceFor |
| [executable-title.mjs](../resources/app/lib/executable-title.mjs) | 24 | executableTitle |
| [exophase.mjs](../resources/app/lib/exophase.mjs) | 68 | parseExophaseTrophies, exophaseTrophies |
| [external.mjs](../resources/app/lib/external.mjs) | 37 | EXTERNAL_PLATFORMS, isMainEntry, externalResults, steamIdOf, externalPreview, preferredPlatform |
| [files.mjs](../resources/app/lib/files.mjs) | 14 | atomic, json, save, normalize, digest |
| [game-extras.mjs](../resources/app/lib/game-extras.mjs) | 115 | unlockSeconds, buildActivity, pickSimilar, createGameExtras |
| [game-status.mjs](../resources/app/lib/game-status.mjs) | 8 | gameStatus |
| [games.mjs](../resources/app/lib/games.mjs) | 229 | EXTENSIONS, profileForPlatform, inspectGame, auxiliaryExecutable, suggestedGameRoot, switchExtra, nintendoDiscHeader, chdPlatform, zipPlatform, scanGames, sweepGames, siblingDiscs, measureGameFolder, launchFor |
| [housekeeping.mjs](../resources/app/lib/housekeeping.mjs) | 127 | createHousekeeping |
| [identification.mjs](../resources/app/lib/identification.mjs) | 23 | exactIdentity, identityKey, internallyIdentified |
| [identify.mjs](../resources/app/lib/identify.mjs) | 139 | displayTitle, appIdFromIni, steamAppIdEvidence, steamAppIdNear, pcNames, identifyLocal, identifyPC, steamAppByName |
| [images.mjs](../resources/app/lib/images.mjs) | 4 | imageType, iconBytes |
| [installed-games.mjs](../resources/app/lib/installed-games.mjs) | 66 | gameFolderRoots, findInstalledGames |
| [inventory.mjs](../resources/app/lib/inventory.mjs) | 40 | crc32, inventory |
| [job-queue.mjs](../resources/app/lib/job-queue.mjs) | 11 | JobQueue |
| [launch-engine.mjs](../resources/app/lib/launch-engine.mjs) | 119 | UUID, defaultDataDir, splitArguments, launchLog, shellStart, processAlive, processSnapshot, SessionStore, portCaptureFile, storeLinkFallback, LaunchEngine, standaloneLaunch |
| [legacy.mjs](../resources/app/lib/legacy.mjs) | 5 | legacyPSP |
| [legendary.mjs](../resources/app/lib/legendary.mjs) | 188 | LEGENDARY_VERSION, legendaryConfigDir, parseProgress, failureCode, scanLegendary, legendaryInstalledItem, Legendary |
| [library-watcher.mjs](../resources/app/lib/library-watcher.mjs) | 7 | LibraryWatcher |
| [lnk.mjs](../resources/app/lib/lnk.mjs) | 26 | lnkTarget |
| [local-achievements.mjs](../resources/app/lib/local-achievements.mjs) | 48 | readProgress, otherFormats, schemaRows, progressEntries, compatibleProgress, achievementRoots, emulatorSaveDirs, findLocalDefinitions, findLocalProgress |
| [metadata.mjs](../resources/app/lib/metadata.mjs) | 17 | titleKey, needsMetadata, applyIGDB, ensureDemoSize |
| [native-inventory.mjs](../resources/app/lib/native-inventory.mjs) | 22 | nativeEnginePath, nativeInventory |
| [ngl/backend.mjs](../resources/app/lib/ngl/backend.mjs) | 466 | virtualAppIdFor, VIRTUAL_CATEGORY_IDS, createNglBackend, encodeCallResult |
| [ngl/core.mjs](../resources/app/lib/ngl/core.mjs) | 73 | USER_AGENT, httpGet, trim, urlEncode, htmlUnescape, stripHtml, safeLanguage, steamLanguageFor, normalizeAppIdAndLanguage, decodeRequest, TtlCache, readJson, writeJsonAtomic |
| [ngl/steam-web.mjs](../resources/app/lib/ngl/steam-web.mjs) | 249 | VIRTUAL_MIN, isVirtualAppId, createSteamWeb |
| [platforms.mjs](../resources/app/lib/platforms.mjs) | 125 | PLATFORMS, BY_KEY, AMBIGUOUS_EXT, DISC_EXT, platformByKey, platformByName, platformName, samePlatform, platformByIGDB, folderKey, platformFromFolderName, platformFromPath, platformsForExtension, platformList, RA_CONSOLES |
| [playtime-import.mjs](../resources/app/lib/playtime-import.mjs) | 83 | epicPlaytime, gogPlaytime, playnitePlaytime, applyImported, importedSeconds |
| [port-launch.mjs](../resources/app/lib/port-launch.mjs) | 33 | directPlay |
| [port-profiles.mjs](../resources/app/lib/port-profiles.mjs) | 130 | PORT_PROFILES, portProfile, nearPortExe, portConfigFiles, portTrophyLogs |
| [port-trophies.mjs](../resources/app/lib/port-trophies.mjs) | 460 | PORT_TROPHY_PATTERNS, parsePortTrophyLines, readTRP, decryptESFM, findTrophyKey, portTrophyPacks, npCommIds, portTrophyDefinitions, platinumOf, PortTrophyStore, portUserDirs, parseTrophiesDat, trophiesDatFiles, parseTrophyTexts, portTrophyTexts, rtcToUnix, parsePs3recompTrophies, parseDcpProgress, parseIdLog, parseLedger, portProgressFiles, readProgressFile, parseCachedSet, portCachedSets, activeCachedSet, portStoreKey, readPortTrophies, portLogFiles, PortLogWatcher, portOf |
| [portable-package.mjs](../resources/app/lib/portable-package.mjs) | 70 | writeZip, packageFiles, buildPortablePackage |
| [providers.mjs](../resources/app/lib/providers.mjs) | 318 | IGDB_FIELDS, Providers |
| [psn.mjs](../resources/app/lib/psn.mjs) | 63 | PSN_LOGIN_URL, psnFromNpsso, validPsn, psnProfile, psnTrophies |
| [psp.mjs](../resources/app/lib/psp.mjs) | 68 | parseSFO, reader, isoFile, inspectPSP, scan |
| [public-profile.mjs](../resources/app/lib/public-profile.mjs) | 81 | profileServerUrl, sanitizeProfile, createPublicProfile |
| [ra-hash.mjs](../resources/app/lib/ra-hash.mjs) | 124 | RA_BUFFER_HASHES, raHash |
| [ra-log.mjs](../resources/app/lib/ra-log.mjs) | 65 | RA_PATTERNS, parseRALines, raLogCandidates, RALogWatcher |
| [reconcile.mjs](../resources/app/lib/reconcile.mjs) | 45 | relocationMatches, reconcile, inventoryCandidates, portTwinOf, duplicateOf |
| [repair-service.mjs](../resources/app/lib/repair-service.mjs) | 8 | repairLaunch |
| [retroachievements.mjs](../resources/app/lib/retroachievements.mjs) | 128 | RA_BASE, RA_MEDIA, isRAWarning, RetroAchievements |
| [retroarch.mjs](../resources/app/lib/retroarch.mjs) | 105 | CORE_FILES, parseRetroArchCfg, platformsForDatabase, retroArchCores, retroArchCoreFor, retroArchPlatforms, clearRetroArchCache |
| [rom-headers.mjs](../resources/app/lib/rom-headers.mjs) | 69 | readHead, cartridgeHeader, consoleFromSfo |
| [rom-name.mjs](../resources/app/lib/rom-name.mjs) | 89 | serialFromText, normalizeSerial, parseRomName, cleanPCTitle, platformHintFromName |
| [rpcs3-achievements.mjs](../resources/app/lib/rpcs3-achievements.mjs) | 17 | parseTrophyXML, parseTrophyProgress, readRPCS3 |
| [secret-box.mjs](../resources/app/lib/secret-box.mjs) | 28 | SECRET_FIELDS, openSecrets, sealSecrets |
| [shortcut-folder.mjs](../resources/app/lib/shortcut-folder.mjs) | 70 | parseLnk, parseUrlFile, listShortcuts, epicFromUrl |
| [steam-achievement-schema.mjs](../resources/app/lib/steam-achievement-schema.mjs) | 20 | nativeAchievementSchema, steamIcon, publicAchievementSchema, nativeUserProgress |
| [steam-appid-proof.mjs](../resources/app/lib/steam-appid-proof.mjs) | 117 | appIdFromText, GENERIC_FOLDER, isGameFolder, appIdFromFolder, engineProductName, folderExecutables, steamAppInfo, verifyByFiles, verifyCandidates |
| [steam-collections.mjs](../resources/app/lib/steam-collections.mjs) | 51 | collectionWrites, collectionDelete |
| [steam-community.mjs](../resources/app/lib/steam-community.mjs) | 83 | steamLanguage, safeImage, safeLink, parseNews, parseCommunity, SteamCommunity |
| [steam-inject.mjs](../resources/app/lib/steam-inject.mjs) | 222 | DEFAULT_DEBUG_PORT, steamLaunchArgs, isSteamWebTarget, targetKind, SteamInjector |
| [steam-library.mjs](../resources/app/lib/steam-library.mjs) | 12 | installedGames, libraryShortcuts, localArt, ownedGames, parseTextVDF, localPlaytime |
| [steam-link.mjs](../resources/app/lib/steam-link.mjs) | 30 | STEAM_LANGUAGE, steamAppId, plainSteam, steamRelease, SteamLinkService |
| [steam-resolve.mjs](../resources/app/lib/steam-resolve.mjs) | 114 | localSteamProof, steamManifest, saveDirAppIds, resolveSteamAppId |
| [steam-write.mjs](../resources/app/lib/steam-write.mjs) | 25 | obsoleteArtwork, commitSteamFiles |
| [store-achievements.mjs](../resources/app/lib/store-achievements.mjs) | 181 | epicManifests, epicGameInfo, epicAccountFromText, epicAccountIdFromLauncher, parseEpicAccount, StoreAchievements, extractJSON, gogProductId |
| [store-library.mjs](../resources/app/lib/store-library.mjs) | 94 | epicImages, epicIsGame, epicLibrary, xboxLibrary, xboxTitles, xboxStoreLink, epicInstallLink |
| [store-steam-id.mjs](../resources/app/lib/store-steam-id.mjs) | 117 | storeIds, epicSlug, wikidataSteamByStore, pickSteamId, wikidataSteamByName, steamIdFromStore |
| [stores-more.mjs](../resources/app/lib/stores-more.mjs) | 172 | packageFamilyName, xboxIdentity, gamingRoots, scanXbox, scanRiot, scanHeroic, gameEvidence, scanInstalledGames |
| [stores.mjs](../resources/app/lib/stores.mjs) | 222 | setLegendaryExe, mainExecutable, explorer, scanEpic, scanGOG, regQuery, scanGOGRegistry, scanUbisoft, scanItch, scanAmazon, xboxPackageItems, scanStores |
| [title-guess.mjs](../resources/app/lib/title-guess.mjs) | 70 | ACRONYMS, cleanName, initialisms, expand, guessScore, guessNames, bestQuery, guessSteamGame |
| [title-match.mjs](../resources/app/lib/title-match.mjs) | 112 | normalizeTitle, titleTokens, compact, sequelNumber, editionOf, yearOf, similarity, compareTitles, scoreCandidate, confidentChoice, editionBase |
| [translation.mjs](../resources/app/lib/translation.mjs) | 102 | translationChunks, detectLanguage, looksPortuguese, translatePortuguese, googleTranslate, microsoftTranslate, translationPending, clearPending, translateText, translateMany |
| [updater.mjs](../resources/app/lib/updater.mjs) | 91 | parseVersion, newer, latestReleaseAny, latestRelease, downloadRelease, updateScript |
| [vdf.mjs](../resources/app/lib/vdf.mjs) | 42 | parseVDF, encodeVDF, field, value, set, uint, crc32, shortcutId, shortcuts, upsert, windowsPath, launchGamePath, shortcutInfo |
| [windows.mjs](../resources/app/lib/windows.mjs) | 60 | ps, detectSteam, steamLocation, processRunning, running, stopSteam, startSteam, steamCommandLine, steamAutostart, pick, accounts, activeAccount, avatarFile, epicUserFromProcesses |
| [xbox-auth.mjs](../resources/app/lib/xbox-auth.mjs) | 42 | XBOX_CLIENT_ID, XBOX_SCOPE, XBOX_REDIRECT, XBOX_LOGIN_URL, XBOX_REDIRECT_RE, tokenFromRedirect, refreshMsa, xstsFromMsa, validXbox, xboxHeader, pfnOf |
| [zip.mjs](../resources/app/lib/zip.mjs) | 49 | zipEntries, mainZipEntry, readZipEntry |

## Literal HTTP routes

- `/api/accounts`
- `/api/achievement-settings`
- `/api/achievements`
- `/api/activity`
- `/api/add-demos`
- `/api/art-list`
- `/api/art-save`
- `/api/art-select`
- `/api/art-upload`
- `/api/avatar`
- `/api/bug-report`
- `/api/build-package`
- `/api/catalog`
- `/api/collection-hide`
- `/api/collection-hide-many`
- `/api/collection-restore`
- `/api/detect`
- `/api/diagnostics`
- `/api/discover`
- `/api/discover-progress`
- `/api/edit`
- `/api/emulator-add`
- `/api/emulator-download`
- `/api/emulator-downloads`
- `/api/emulator-remove`
- `/api/emulator-select`
- `/api/emulators`
- `/api/emulators-discover`
- `/api/epic-login`
- `/api/epic-logout`
- `/api/external-add`
- `/api/external-search`
- `/api/game-feed`
- `/api/game-size`
- `/api/guess-game`
- `/api/import-confirm`
- `/api/import-finish`
- `/api/import-resolve`
- `/api/install-script`
- `/api/installed-scan`
- `/api/integration-status`
- `/api/integration-test`
- `/api/job-retry`
- `/api/jobs`
- `/api/launch`
- `/api/library-status`
- `/api/metadata`
- `/api/native-art-apply`
- `/api/open-manager`
- `/api/pick`
- `/api/play`
- `/api/playtime`
- `/api/playtime-import`
- `/api/port-trophy`
- `/api/port-twin-separate`
- `/api/profile`
- `/api/psn-login`
- `/api/psn-logout`
- `/api/ra-login`
- `/api/ra-logout`
- `/api/recognize`
- `/api/refresh-presentation`
- `/api/remove-games`
- `/api/repair-check`
- `/api/restore-original-script`
- `/api/scan`
- `/api/select`
- `/api/select-choice`
- `/api/settings`
- `/api/setup-summary`
- `/api/shortcut-folder`
- `/api/state`
- `/api/steam-art`
- `/api/steam-community`
- `/api/steam-integration`
- `/api/steam-integration/autostart`
- `/api/steam-integration/reload`
- `/api/steam-integration/restart`
- `/api/steam-library`
- `/api/steam-link`
- `/api/steam-link-detect`
- `/api/steam-link-search`
- `/api/steam-news`
- `/api/steam-remove-all`
- `/api/steam-unlink`
- `/api/storage`
- `/api/storage-clean`
- `/api/store-install`
- `/api/store-install-cancel`
- `/api/store-install-info`
- `/api/store-install-pause`
- `/api/store-install-state`
- `/api/store-library`
- `/api/stores-scan`
- `/api/sync`
- `/api/test-apis`
- `/api/update-apply`
- `/api/update-check`
- `/api/xbox-login`
- `/api/xbox-logout`
- `/assets/no-achievements.png`
- `/exe-icon`
- `/favicon.ico`
- `/health`
- `/img/brand.png`
- `/img/logo.png`
- `/img/trophy-steam.webp`
- `/locale.js`

## Literal external hosts

These include configurable/example hosts and source comments. Presence does not mean a request was made or an account connected.

- `account-public-service-prod03.ol.epicgames.com`
- `achievements.xboxlive.com`
- `api-edge.cognitive.microsofttranslator.com`
- `api.exophase.com`
- `api.github.com`
- `api.igdb.com`
- `api.mymemory.translated.net`
- `api.steamcmd.net`
- `api.steampowered.com`
- `avatars.fastly.steamstatic.com`
- `avatars.steamstatic.com`
- `ca.account.sony.com`
- `cache.taiga-launcher`
- `catalog-public-service-prod06.ol.epicgames.com`
- `cdn.cloudflare.steamstatic.com`
- `clan.akamai.steamstatic.com`
- `community.cloudflare.steamstatic.com`
- `dms.api.playstation.com`
- `edge.microsoft.com`
- `en.wikipedia.org`
- `github.com`
- `id.twitch.tv`
- `images.igdb.com`
- `img.youtube.com`
- `launcher-public-service-prod06.ol.epicgames.com`
- `launcher.store.epicgames.com`
- `library-service.live.use1a.on.epicgames.com`
- `login.live.com`
- `m.np.playstation.com`
- `media.retroachievements.org`
- `my.account.sony.com`
- `raw.githubusercontent.com`
- `retroachievements.org`
- `shared.akamai.steamstatic.com`
- `shared.fastly.steamstatic.com`
- `shared.steamstatic.com`
- `static.retroachievements.org`
- `steamcommunity.com`
- `steamloopback.host`
- `steamlvlup.com`
- `store.epicgames.com`
- `store.steampowered.com`
- `thumb.wikimedia.org`
- `thumbnails.libretro.com`
- `titlehub.xboxlive.com`
- `translate.googleapis.com`
- `upload.wikimedia.org`
- `user.auth.xboxlive.com`
- `www.epicgames.com`
- `www.gog.com`
- `www.pcgamingwiki.com`
- `www.playstation.com`
- `www.ppsspp.org`
- `www.steamgriddb.com`
- `www.twitch.tv`
- `www.wikidata.org`
- `www.xbox.com`
- `www.youtube.com`
- `xsts.auth.xboxlive.com`
