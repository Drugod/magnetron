# MAGNETRON 0.9.6

## Instagram reliability

Instagram downloads run one at a time, sharing the existing eight-worker video queue without blocking independent YouTube transfers. Provider requests are spaced. A transient media/server error gets one automatic retry after a wait, refreshing metadata and trying the alternate complete/separate-stream selection. Login, private-content and rate-limit errors are not automatically retried. This reduces request pressure but does not guarantee that Instagram will serve every public video.

Prefer complete Instagram video formats: some omit width/height metadata, which previously excluded valid downloads and forced less reliable media variants. Check actual dimensions before publication and apply the quality bound to the short edge, so portrait 720 x 1280 is valid at 720p or 1080p. A source above the chosen bound is not silently published; an available lower separate-stream variant is tried automatically before reporting an unavailable quality. Files remain isolated by provider and media variant; signed URLs do not appear in user-facing errors.

The owner’s failed cases exposed actual HTTP 500/media-transfer failures and dimension/quality selection errors. Public-service availability remains separate from deterministic tests. No browser cookies, accounts or credentials are read; existing Instagram content scope is unchanged.

## Bulk download controls

Use the checkboxes beside download names or the header checkbox to select multiple rows. The selection toolbar offers Retry / Resume, Pause, Cancel, Remove from list and Delete files. Only applicable states are acted on. Selected queued entries are cleared before active jobs so cancellation does not start other selected work. File deletion requires confirmation with the captured list of downloads; later additions and unselected entries are preserved. Failures do not stop the remainder and failed rows remain available for review.

Removing list entries preserves files. Confirmed deletion uses the existing guarded per-download file-removal backend, preserves the destination and unrelated files and removes owned private video payload partials. Interrupted-publication journals are preserved for recovery rather than discarded. Video destination ownership is recorded only after successful publication; failed legacy entries cannot delete a pre-existing colliding destination file. Error reasons now appear directly below the row’s status. Spanish and English, light and dark appearance and keyboard access remain supported.

Windows is primary; Linux/macOS remain experimental. Five signed application-update channels are included; publisher certification is separate.
