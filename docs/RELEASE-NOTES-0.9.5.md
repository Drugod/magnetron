# MAGNETRON 0.9.5

## Instagram and mixed link lists

Paste an individual public Instagram Reel/video-post link into Explore to download it alongside YouTube, BitTorrent and eD2k. The existing destination and Video quality preference apply. Instagram rows have their own network label; pause/resume, removal and opening the folder use the same integrated controls.

Paste mixed links one per line, or use the file icon/drop a .txt or .list file onto the search bar. UTF-8 (with or without BOM) and BOM-marked UTF-16 lists are supported, up to 1 MB and 100 unique links per list; blank/comment lines are ignored. Local .torrent files can be imported through the same file icon or drop target. Torrent links in text lists use magnet URIs; arbitrary web URLs and remote .torrent URLs are not fetched.

Batches keep at most eight video/v2 workers active and queue the remainder automatically. Paused entries remain paused, and restarting the application preserves the existing paused-recovery policy. Existing YouTube staging paths are preserved; Instagram uses a separate namespace. Files are published directly into the chosen folder without overwriting unrelated files.

## Scope and verification

Instagram support is for individual public videos accessible without sign-in. No browser cookies or account credentials are read. Stories, profiles and multi-item posts are rejected; photos are not downloaded as videos. Access may still be blocked or changed by Instagram. Quality is an upper bound: when the selected quality is unavailable, choose a higher bound or Best available.

An owner-supplied public Reel was downloaded and validated with the real worker at the default 1080 bound and Best available, without sign-in. Source identity and metadata are checked before downloading; collection results are rejected before media is written. Signed media URLs and remote error bodies are not logged. The real link and test payload stay private.

The pinned downloader is yt-dlp 2026.12.12 with yt-dlp-ejs 0.9.0 and certifi 2026.11.20, verified against official wheel hashes. The former picomatch advisory was withdrawn upstream; its expired exception is removed. Full npm, Rust and bundled Python checks remain enforced.

Windows is primary; Linux/macOS remain experimental. Update signatures are separate from publisher Authenticode/Apple Developer ID certification, which is not configured.

Current Rust dependency advisories are addressed with official cookie 0.18.3, curve25519-dalek 5.1.0, serde_json 1.0.157 and url 2.5.9 releases; yanked serde/pin-project-lite releases are replaced.
