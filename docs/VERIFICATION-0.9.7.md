# MAGNETRON 0.9.7 verification

Application/source commit: `5c1b5544ec788e12007ea07e5a508b6220305c10`.

All listed workflows completed successfully on this exact commit. The source tree is checked again before tagging.

| Gate | Evidence | Result |
| --- | --- | --- |
| windows | [51627046699, attempt 1](https://github.com/Drugod/magnetron/actions/runs/51627046699/attempts/1) | Passed |
| native | [51627051791, attempt 4](https://github.com/Drugod/magnetron/actions/runs/51627051791/attempts/4) | Passed |
| security | [51627046428, attempt 1](https://github.com/Drugod/magnetron/actions/runs/51627046428/attempts/1) | Passed |
| accessibility | [51627046249, attempt 1](https://github.com/Drugod/magnetron/actions/runs/51627046249/attempts/1) | Passed |
| native_updater | [51627046269, attempt 2](https://github.com/Drugod/magnetron/actions/runs/51627046269/attempts/2) | Passed |

## Build retries

The native workflow required unchanged-source retries: the first Intel preparation timed out while downloading the pinned Python runtime; Apple Silicon jobs were cancelled before receiving a hosted runner. GitHub explicitly reported macOS arm64 capacity constraints. Successful package and updater results are retained on the same source commit. No application test or signature gate was waived.

## eD2k completion with long filenames

The reported completion failure occurred while moving a complete partial into a private incoming pathname that combined a long display title and the identity, exceeding the legacy Windows path limit. Free disk space was not the cause. Regression validation uses generated fixtures and controlled local engines. This change does not recover deleted download data.

The engine now receives a validated fixed 36-character ASCII filename. The final display name and selected destination remain independent of the engine's private path. Retry/Resume migrates existing queue entries using the pinned aMule 3.1.0 EC rename operation and verifies the returned name, identity and size before resuming. Saved links are normalized without rewriting the final display title. Both short and legacy completed incoming names are recognized. Actual insufficient-space status is distinguished from general write/path failures in Spanish and English.

Regression coverage includes invalid identities, bounded private Windows path lengths, long final filenames, complete-file integrity, legacy queue-name migration across a real engine restart and a controlled local eD2k transfer of generated 128 KiB data with a long display name. The final file is checked byte-for-byte, opened exclusively on Windows to establish release of handles and deleted through the guarded client path while retaining the destination. The prior queue/sharing/runtime tests remain enabled. No user film, URL or raw user log is included in source or public artifacts.

## Application, distribution and integrity

Thirty-three frontend tests and the web build passed. Eight offline video tests and the established engine/runtime guards remain part of current CI. All five listed workflows succeeded on the exact source commit recorded above; attempts are included. Windows and Linux/Mac package jobs cover Rust tests, engine/video/v2 workers, installed/relocated runtime validation, security regression checks where applicable and validation of the actual signed update assets. Native updater recovery and accessibility checks passed. No new public-media service-download or prolonged-recovery matrix is represented as executed.

All five collected update envelopes are verified offline against the trusted public key, exact package sizes/hashes and official versioned URLs. Seven platform packages and corresponding source are included. SHA256SUMS.txt covers the final upload set. Official Vite 7.3.8 and parse5 8.1.1 updates resolve GHSA-p4f5-76q4-ffq7 and GHSA-wp8c-jm64-5g84 in the development toolchain. serde_bencode 0.2.5 resolves RUSTSEC-2026-0715. Strict dependency checks are retained; no new advisory exception is introduced.

## Antivirus and scope

ANTIVIRUS-REPORT.json and ANTIVIRUS-SCAN.txt record point-in-time Microsoft Defender custom scans of the exact Windows installer and its application executable in an ordinary unencrypted ZIP. No analysed application was launched locally, protection weakened, quarantined file restored or exclusion added. Scans do not guarantee universal absence of malware or predict future runtime detections; the earlier Microsoft submission was for a separate 0.9.1 sample.

This corrects the engine's use of display titles inside its private paths; it does not recover deleted download data or remove operating-system/filesystem limits on arbitrary destinations. Existing complete-file integrity and exclusive publication checks remain in place. Windows is primary; Linux/macOS remain experimental and need further end-user graphical validation. Publisher Authenticode/Apple Developer ID certification remains separate from signed application updates.
