# MAGNETRON 0.9.5 verification

Application/source commit: `d396de02c9fdafdee1ebbfb1fc61d156af818955`.

All listed workflows completed successfully on this exact commit. The source tree is checked again before tagging.

| Gate | Evidence | Result |
| --- | --- | --- |
| windows | [49150268015, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49150268015/attempts/1) | Passed |
| native | [49150271293, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49150271293/attempts/1) | Passed |
| security | [49150272512, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49150272512/attempts/1) | Passed |
| accessibility | [49150272499, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49150272499/attempts/1) | Passed |
| native_updater | [49150272694, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49150272694/attempts/1) | Passed |

## Instagram and list imports

Thirty-one frontend tests cover existing search/update behavior plus import of mixed YouTube/Instagram/magnet/eD2k lists, local torrent files, the saved destination, Instagram network labels and queued status. Real Edge checks with a mocked native backend cover both languages/themes, search/update feedback and the mixed list/file-icon workflow. Axe reports zero WCAG A/AA violations in the four search variants, update dialog and populated mixed Downloads view; screenshots were inspected.

Seven offline video tests cover the actual bundled mux/probe tools, the controlled YouTube and Instagram worker pipeline, metadata-before-download validation, allowed extractors/no browser authentication, source identity, collection rejection, safe file publication/collisions, journal cleanup, interrupted throttling and redacted errors. An owner-provided public Reel was also downloaded by the real worker and probed at the default 1080 bound and Best available, without signing in. Its URL, creator and payload remain private; service access may change. An initial 360-bound attempt found no eligible format, and the UI now explains quality-limit failures separately from access failures.

Rust tests cover Instagram canonicalisation/tracking removal and rejection of unapproved routes, credentials and lookalike hosts; provider/Windows-case staging isolation with existing YouTube paths preserved; mixed UTF-8/BOM/UTF-16 list decoding and size/protocol bounds; and an isolated ten-item batch exercising the eight-slot queue, pause and resume plus a separate quality-error retry with controlled real workers and no public-network access.

## Distribution and integrity

All listed workflows passed on this exact source commit and their attempt numbers are recorded. Windows and three native jobs run engine/runtime/video/v2 checks, Rust tests, installed/relocated package validation and actual signed update-asset checks. Native updater recovery is tested on Linux and both Macs. Opt-in public-network torrent/eD2k tests are not represented as executed. No new 30-minute recovery matrix is claimed.

All five collected update envelopes are verified offline against the trusted public key, official versioned URLs and exact package sizes/hashes. Source and both Mac DMGs are included. SHA256SUMS.txt covers the final upload set.

## Dependency review

Official SHA-256-pinned wheels: yt-dlp 2026.12.12, yt-dlp-ejs 0.9.0 and certifi 2026.11.20. The full current npm audit is clean. The historical picomatch advisory was withdrawn upstream; the expired exception is removed, and all moderate/high/critical findings block without exceptions. Bundled Python and Rust checks remain enforced. Official cookie 0.18.3, curve25519-dalek 5.1.0, serde_json 1.0.157 and url 2.5.9 updates resolve the current Rust advisories; yanked serde and pin-project-lite versions are replaced.

## Scope and antivirus

Instagram support covers individual public Reels/video posts available without sign-in. No browser cookies, netrc accounts or credentials are read. Stories, profiles and multi-item posts are rejected before downloading media. Text lists accept up to 1 MB/100 unique links per list, one per line, with blank/hash-comment lines ignored. Torrent URLs in lists are magnet URIs; arbitrary HTTPS links and remote .torrent URLs are not fetched.

ANTIVIRUS-REPORT.json and ANTIVIRUS-SCAN.txt record point-in-time Microsoft Defender custom scans of the exact Windows installer and its application executable in an ordinary unencrypted ZIP. No analysed application is launched locally, quarantined file restored, exclusion added or global protection setting changed. Scans do not establish universal absence of malware or predict future heuristic/runtime detections. The earlier Microsoft response concerned a separate 0.9.1 sample.

Linux/macOS remain experimental and require further end-user graphical validation. Publisher Authenticode/Apple Developer ID certification is not configured; signed application updates are separate.
