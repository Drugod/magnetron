# MAGNETRON release checklist

Updated December 25, 2026. Published baseline: [0.9.7](https://github.com/Drugod/magnetron/releases/tag/v0.9.7). The authorised release has been published and its public download/update links verified.

## Delivered baseline

- Unified search/link input, local torrent-file drops, torrent v1/hybrid/v2, eD2k and individual YouTube/Instagram transfers.
- Direct destinations, transfer limits, explicit folder sharing, safe removal, integrated downloads and close-to-tray.
- Spanish/English, appearance controls, source automation and optional DHT/Kad discovery.
- Queue recovery, owned-engine crash containment, installed version display and five signed application-update channels.
- Version 0.9.0 and 0.9.1 package, runtime, security and accessibility checks passed; prolonged recovery evidence is documented for 0.9.0. Do not infer that future builds inherit those results automatically.

## 0.9.7 delivery

- Completed: fixed-length private eD2k engine filenames keep display titles out of legacy Windows completion paths. The final display name and chosen destination are retained.
- Completed: Retry/Resume migrates matching legacy queue names through the pinned engine control protocol, verifies returned identity/name/size and normalizes saved links. Received parts remain available; deleted data is not recovered. Short and legacy completed incoming names remain recognized.
- Completed: separate actual insufficient-space status from general write/path errors in both supported languages.
- Completed: synthetic bounded-path/finalization regressions, real-engine legacy rename across restart and a controlled local long-display-name eD2k transfer with integrity, unlock and deletion checks. No user film was downloaded or published for testing. 33 frontend tests, eight offline video tests and current distribution/runtime/update/security/accessibility gates passed. See [verification](VERIFICATION-0.9.7.md).
- Completed: official Vite 7.3.8 and parse5 8.1.1 development-dependency fixes and serde_bencode 0.2.5 for RUSTSEC-2026-0715; no new audit exception.
- Completed: 19 verified public assets and point-in-time exact Windows installer/application Defender scans reporting no threats with intelligence 1.467.152.0; scope and limitations are attached.

## 0.9.6 delivery

- Completed: one-at-a-time Instagram transfers with independent YouTube queue progress, spaced provider requests, complete-format preference and one delayed retry of transient media/server failures with refreshed metadata and alternate format selection. Actual portrait dimensions are validated before publication; variant-specific partial filenames are bounded and private.
- Completed: visible per-row error reasons that distinguish temporary request limits, server/transport failures and unsupported content. Two previously failing private samples downloaded/probed at the default bound; another continued to return remote media-server failures. No universal provider availability or proven single cause is claimed.
- Completed: partial/all checkbox selection and bulk retry/resume, pause, cancel, list-only removal and captured-selection file deletion with confirmation. Unselected/new entries, unrelated files and destination folders are preserved. Failed per-row operations do not stop the remaining selection.
- Completed: confirmed video-file deletion clears owned private staging payloads through guarded paths; list-only removal retains them and interrupted-publication evidence is protected for recovery.
- Completed: 33 frontend tests, eight offline real-tool video tests, Edge language/theme/axe/bulk checks, real-worker Rust queue/deletion tests and signed Windows/Linux/Mac package/runtime/update gates. Security, accessibility and native updater recovery passed. See [verification](VERIFICATION-0.9.6.md).
- Completed: 19 verified public assets and point-in-time exact Windows installer/application Defender scans reporting no threats with intelligence 1.465.86.0; scope and limitations are attached.

## 0.9.5 delivery

- Completed: individual public Instagram Reels/video posts in the existing input/download list, sharing destination and Video quality settings. An owner-provided public Reel was actually downloaded/probed anonymously at the default quality bound and Best available; its link and payload remain private.
- Completed: mixed YouTube/Instagram/magnet/eD2k paste and bounded .txt/.list import through a file icon or drop, including BOM/UTF-16 and existing local .torrent files. Video/v2 batches queue beyond eight workers; paused items remain paused. Retrying an errored video uses the current quality setting.
- Completed: source/identity/collection validation before media download, provider/Windows-case staging isolation, no browser-cookie/account access and existing file-collision protection.
- Completed: 31 frontend tests, seven offline video tests, real-browser mixed-import/axe checks, controlled real-worker queue tests and signed package/runtime/update checks on four platforms. Security/accessibility/native recovery checks passed. See [verification](VERIFICATION-0.9.5.md).
- Completed: current official yt-dlp/EJS/certifi and Rust security fixes. The former picomatch advisory was withdrawn; the expired exception is removed. Full npm checks now have no exceptions.
- Completed: 19 verified public assets and point-in-time exact Windows installer/application Defender scans with no threats reported using intelligence 1.465.81.0. Antivirus results retain their stated scope/limitations.

## 0.9.4 delivery

- Completed: Updates is an independent Settings section outside Shared folders, with the installed version visible.
- Completed: explicit startup checking and a signed-version Update now / Later prompt, once per version/session. Installation waits for verified readiness, requires consent to the displayed version and prevents concurrent staging replacement during shutdown. Later/Escape postpone installation; errors allow an explicit retry.
- Completed: one large continuous central search ring beneath the searching message, retained across result batches. The button/status rings are removed. Reduced motion slows the essential ring instead of freezing it.
- Completed: 29 frontend tests; real-browser animation, popup, hierarchy and axe checks in both languages/themes; signed Windows/Linux/Mac package/runtime/update tests; security/accessibility/native recovery checks; 19 verified public assets. See [verification](VERIFICATION-0.9.4.md).
- Completed: exact Windows installer/application-sample Defender scans reported no threats with security intelligence 1.463.355.0. The report records the point-in-time scope and limitations.

## 0.9.3 delivery

- Completed: animated search progress, accessible status and reduced-motion support in both languages and themes.
- Completed: fresh installations default to the actual OS Downloads/magnetron folder. Existing, cleared and legacy destination preferences are preserved, with a chooser fallback when creation/resolution is unavailable.
- Completed: official SQLite/rustix security fixes and replacement of the yanked async-executor version. The unpatched dev-only picomatch advisory has a documented, narrowly scoped exception expiring 2026-12-02; this is risk acceptance, not a clean raw npm audit.
- Completed: signed Windows/Linux/Mac package/runtime/update checks, security/accessibility checks, 19 published assets and public-link/hash verification. The first Windows loopback resume test timed out; the same-code rerun and the full local Windows v2 suite passed. See [verification](VERIFICATION-0.9.3.md).
- Completed: point-in-time Defender scans of the exact Windows installer and application sample reported no threats with security intelligence 1.463.355.0. See the attached release antivirus report for scope and limitations.

## 0.9.2 delivery

- Implemented and locally tested: retain admitted search rows after availability evidence expires, including incoming batches, idle/completed searches, weak duplicates, filters and exports.
- Completed: fresh signed Windows/Linux/Mac packages, runtime and updater checks, security/accessibility checks and point-in-time Defender scans of the exact Windows installer and application sample. No threats were reported with security intelligence 1.463.153.0.
- Completed: 19 release assets, corresponding source, five signed update manifests, antivirus evidence and full SHA-256 inventory published and verified. See [verification](VERIFICATION-0.9.2.md).

## Follow-up work


- SourceForge profile/upload preparation follows the GitHub release.
- End-user graphical native-update, polkit, Gatekeeper and screen-reader reports remain useful external validation.
- Windows Authenticode and Apple Developer ID/notarisation require publisher credentials. They are independent of update manifest signing.
- Independent security/privacy review is not represented by the maintainer's automated tests or antivirus scans.

Private indexer accounts, Windows/Linux ARM packages and hard CPU/total-disk quotas remain future scope.
