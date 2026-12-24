# MAGNETRON 0.9.7

## eD2k completion with long filenames

An eD2k download could reach 100 percent and fail when aMule tried to move its private partial into the private incoming folder. The former internal name combined the full hash, display title and a long application-data path, exceeding the legacy Windows file-path limit. The generic error incorrectly suggested that available disk space was the cause.

New transfers give the engine a fixed 36-character ASCII filename derived from the validated identity. MAGNETRON retains the display title and publishes the verified final file under that title directly in the chosen download folder. No extra destination directories are introduced.

Retry/Resume renames matching legacy queue entries through the bundled engine’s established control protocol before resuming, verifies the name and size returned by the engine and persists the short link. Received parts and the final display name are retained. Legacy completed incoming names are still recognized. Already deleted download data cannot be recovered by this change.

Engine errors now distinguish actual insufficient-space status from general write/path failures; legacy overlong paths receive a Retry message. Spanish and English are supported.

## Validation and distribution

Regression coverage uses generated small files and controlled local engines, not a user film or a new public-media download: bounded internal names, unchanged final filenames, complete-file integrity, legacy queue rename across restart and a real long-display-name eD2k transfer whose completed file can be opened exclusively and deleted.

Windows is primary. Linux/macOS remain experimental; all five signed application-update channels are retained. Publisher certification is separate from update signatures. See the release verification and antivirus reports for exact checks and their limitations.

The development toolchain includes official fixes in Vite 7.3.8 ([GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7)) and parse5 8.1.1 ([GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84)). Dependency checks remain enforced without a new exception.

The bundled Rust dependency serde_bencode is updated to 0.2.5 for [RUSTSEC-2026-0715](https://rustsec.org/advisories/RUSTSEC-2026-0715.html). Existing security gates remain blocking.
