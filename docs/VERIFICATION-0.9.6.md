# MAGNETRON 0.9.6 verification

Application/source commit: `6b65062e06430eac6471f2a34283bdb55cf2abd4`.

All listed workflows completed successfully on this exact commit. The source tree is checked again before tagging.

| Gate | Evidence | Result |
| --- | --- | --- |
| windows | [49220490892, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49220490892/attempts/1) | Passed |
| native | [49220500448, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49220500448/attempts/1) | Passed |
| security | [49220496689, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49220496689/attempts/1) | Passed |
| accessibility | [49220496812, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49220496812/attempts/1) | Passed |
| native_updater | [49220496763, attempt 1](https://github.com/Drugod/magnetron/actions/runs/49220496763/attempts/1) | Passed |

## Instagram reliability and live scope

Eight offline video tests use the actual bundled mux/probe tools and controlled extraction to cover YouTube and Instagram, metadata-before-download/identity/collection validation, complete-format preference, spaced requests, bounded variant filenames with no signed-URL disclosure, one delayed transient-media retry with alternate format selection, real 720 x 1280 portrait bounds and automatic fallback to a measured 360 x 640 variant, safe publication/collisions, journal cleanup, interruption and error redaction. Actual dimensions are checked before publication; the selected bound is never silently exceeded.

Private samples recovered from the owner's failed-download list were tested sequentially without browser accounts or cookies. Two previously failing links downloaded and probed successfully at the default 1080 bound using complete formats. A third continued to expose remote HTTP 500/media transport failures, including alternate media requests; this release does not claim that all public Instagram content is retrievable or that request concurrency was the sole cause. The sample links, creators and payloads remain private.

Rust controlled real-worker tests cover the eight-worker queue, one-at-a-time Instagram admission, independent YouTube progress, queue drainage, paused-item preservation and quality-error retry. Guarded deletion tests preserve list-only payloads, destination folders and unrelated destination/cache files while confirmed file deletion removes only recorded final files and owned video staging payloads. Interrupted-publication proof is retained for recovery. Destination ownership is claimed only after successful publication; completed legacy rows or explicit post-publication proof allow deletion, while failed legacy filename collisions preserve the existing file.

## Bulk controls, language and accessibility

Thirty-three frontend tests cover prior search/update/import behavior and bulk eligible-state retry/resume, pause and cancellation, partial/all selection, list removal that preserves files and explicit captured-selection file deletion. Selected queued entries are cleared before active jobs to avoid starting work being cancelled. Later/unselected rows are preserved; a failed removal does not stop other selected operations and its row remains selected for review.

Real Edge checks with a mocked native backend cover search/update regressions, mixed import, all bulk controls, deletion cancellation/confirmation and dynamic error language switching. Axe reports zero WCAG A/AA violations in four search and four bulk language/theme variants, the update dialog, mixed Downloads view and visible deletion confirmation. Native checkbox appearance and representative screenshots were inspected. Error details are directly visible in Downloads.

## Distribution, dependencies and integrity

All listed Windows/Linux/macOS workflows passed on the exact source commit above; attempt numbers are recorded. Gates include Rust tests, bundled video/v2 engines, installed/relocated package/runtime checks, actual signed-update validation, dependency review, accessibility and native updater recovery. Opt-in public torrent/eD2k service tests and a new prolonged recovery matrix are not represented as executed.

All five collected update envelopes are verified offline against the trusted public key, official versioned URLs and exact package sizes/hashes. All seven installer/application packages and corresponding source are included. SHA256SUMS.txt covers the final upload set. Current strict npm, Rust and bundled Python security gates remain enforced without new advisory exceptions.

## Antivirus and limits

ANTIVIRUS-REPORT.json and ANTIVIRUS-SCAN.txt record point-in-time Microsoft Defender custom scans of the exact Windows installer and its application executable in an ordinary unencrypted ZIP. No analysed application was launched locally, protection weakened, quarantined file restored or exclusion added. Scans do not guarantee universal absence of malware or predict future heuristic/runtime detections. The earlier Microsoft response concerned a separate 0.9.1 sample.

Instagram scope remains individual public videos accessible without sign-in. Profiles, Stories and multi-item posts are rejected; no browser cookies/accounts are read. Provider limits and unavailable CDN media can still prevent downloads. Windows is primary; Linux/macOS remain experimental and need end-user graphical validation. Publisher Authenticode/Apple Developer ID certification is separate from signed application updates and is not configured.
