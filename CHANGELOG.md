# Changelog

## 0.9.7

- Complete eD2k transfers under a short, identity-based internal filename so long display titles do not exceed aMule’s Windows path limit at 100 percent.
- Migrate existing engine queue names when Retry/Resume is requested, keeping the download identity, received parts and final display filename. Continue recognizing legacy completed incoming filenames.
- Distinguish insufficient space from file/path write errors instead of reporting every engine failure as a space problem.
- Add synthetic long-name finalization, real-engine legacy rename/restart and controlled long-name transfer coverage.
- Update Vite to 7.3.8 and parse5 to 8.1.1 to resolve the current development-dependency security advisories without audit exceptions.
- Update serde_bencode to 0.2.5 for RUSTSEC-2026-0715.

## 0.9.6

- Select downloads individually or all at once and retry/resume, pause, cancel, remove list entries or confirm deletion of their files. Batch operations keep unselected/new downloads and unrelated destination files.
- Prefer complete Instagram video formats, accept absent remote dimensions and verify the real short-edge quality before publishing portrait videos.
- Run one Instagram transfer at a time while keeping the general eight-worker limit and independent YouTube capacity. Space provider requests and retry a transient server/media failure once after a wait with refreshed metadata and an alternate format.
- Display error details directly in Downloads and distinguish temporary request limits, server failures, interruptions and unsupported content.
- Delete owned private video partials when deleting files, with guarded paths and interrupted-publication recovery protection. List-only removal retains payloads.

## 0.9.5

- Download individual public Instagram Reels and video posts through the existing search/link bar, quality preference and integrated downloads.
- Import mixed YouTube/Instagram/magnet/eD2k link lists from UTF-8/UTF-16 .txt/.list files using the new file icon or drag/drop; retain local .torrent imports and mixed pasted batches.
- Queue video/v2 batches beyond eight active workers automatically, preserving paused items, collision protections and provider-isolated staging.
- Update pinned yt-dlp, its JavaScript component and certificate bundle. Validate individual metadata before downloading; reject profiles, stories and multi-item posts without reading browser accounts or cookies.
- Remove the expired picomatch advisory exception after upstream withdrawal; all moderate/high/critical npm findings now block without exceptions.

## 0.9.4

- Move Updates out of Shared folders into an independent Settings section.
- Check for signed updates at startup and offer Update now / Later, with explicit consent, preparation feedback and once-per-version session prompts.
- Use one large continuous central search ring; preserve it across result batches and slow it under reduced motion instead of stopping it.

## 0.9.3

- Show animated search progress in the search button and status, with accessible status text and reduced-motion support.
- Seed new installation preferences with the actual OS Downloads/magnetron directory; preserve existing and cleared destinations and the chooser fallback.

- Update bundled SQLite and rustix to resolve newly reported advisories; replace the yanked async-executor version. Document a temporary exact-version exception for the unpatched dev-only picomatch advisory.

## 0.9.2

- Preserve admitted search results when availability evidence ages, while new batches arrive and after searches finish.
- Retain the last admitted title/evidence when weaker duplicates arrive; keep exports consistent with the visible list.
- Add clock-controlled model and interface regression coverage for expiry, filters, exports and explicit search resets.

## 0.9.1

- Add direct local `.torrent` drops to the Explore search bar, with batch import and the existing destination chooser.
- Keep private v1/hybrid/v2 metadata copies for restart/resume after the original torrent file is moved or deleted.

## 0.9.0

- Add individual YouTube video downloads in the existing input and integrated list, with maximum quality in Settings.
- Bundle pinned video tools, licences and FFmpeg source; preserve existing destination files and remove completed private duplicates.
- Add signed native update channels, startup acknowledgement and application recovery for Linux/Mac.
- Show installed version in Settings / MAGNETRON updates.
- Recover private queues from valid checkpoints and preserve damaged state for inspection.
- Contain Unix engines after parent crashes and restart failed owned engines with fresh credentials.
- Fix dependency advisories and light/dark contrast; add four-platform prolonged recovery and package gates.

## 0.8.1

- Enable the signed Windows update channel and validate installer upgrades.
- Remove favourites and move language/appearance controls to the top right.
- Publish experimental Linux/macOS packages.


## 0.8.0

- Add pure BitTorrent v2 metadata/source handling and integrated downloads through bundled libtorrent.
- Add explicit per-network folder sharing with read-only BitTorrent storage.
- Add favourites and links/CSV/JSON export.
- Improve ranking, index budgets, discovery timing and local-hour scheduling.
- Improve keyboard actions, focus visibility and reduced motion.
- Prepare signed application updates; public channel remains disabled.
- Exercise public Kad bootstrap/search; Kad remains experimental.

## 0.7.0

- Rename MAGNET to MAGNETRON while retaining the data identifier.
- Unify query/link input and move Sources into Settings.
- Add Spanish/English, system/light/dark appearance and close-to-tray downloading.
- Include automatic public sources and official Jackett engine update staging/fallback.

Earlier versions introduced v1/hybrid/eD2k transfers, destination/speed controls, safe file/list management, local indexing and optional DHT metadata discovery.
