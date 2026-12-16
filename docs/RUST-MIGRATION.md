# Rust migration boundaries

The current desktop and integration backend remain Electron/JavaScript. The Rust crate is a working inventory component, not a placeholder for a finished rewrite.

## Implemented

`ceptyka-engine scan <absolute-root> [--skip <regex>]` emits protocol-1 JSON containing candidates, depths, direct console boot targets, errors, visited count and truncation status. It performs no network requests and no game/Steam writes.

Limits are 12 directory levels, 30,000 visited entries and 100 reported errors. Directory symlinks and Windows reparse points are skipped. PS3/Vita/PS4 installed directory structures collapse to their boot file. Enumeration uses deterministic ordering and handles Unicode paths. The executable is invoked with argument arrays, a hidden window and a timeout. The JS adapter validates the response and candidate containment before using it.

## Suggested next boundaries

1. Move binary readers and identity evidence into Rust: VDF, SFO, disc/cartridge headers, local trophy formats and bounded hashing. Reuse the existing fixture corpus as a cross-language contract.
2. Move local store manifest/config discovery and duplicate reconciliation. Keep explicit identity evidence and conflicts in the shared data model.
3. Move persistence, transactional backups and session tracking. Preserve recovery behavior and account isolation.
4. Move HTTP clients, account sessions and credential encryption, with live integration fixtures for each service.
5. Evaluate replacing Electron with a Rust/Tauri shell only after those backend contracts are stable. Steam's injected JavaScript/TypeScript frontend still needs to run in Steam's browser context.

No Tauri app or complete Rust UI is included. Removing Electron today would discard the existing native file pickers, account-login windows, tray lifecycle and image handling until replacements are implemented and tested.

## Acceptance criteria for a complete port

Compare game inventories, identity provenance, duplicate decisions, launch commands, artwork choices, achievement baselines/unlocks, session totals and Steam write/rollback results against the current implementation. Validate live Steam desktop/gamepad pages and each authenticated store flow on Windows. A matching screenshot alone is not sufficient evidence of feature parity.
