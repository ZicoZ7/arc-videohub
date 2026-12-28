# Storage retention

The **Cleanup → Storage retention** section is separate from normal render-leftover cleanup.
Opening it only scans. Nothing is chosen by default and no file is moved until the user
selects rows and confirms the archive dialog.

- **7 days:** known generated desktop packaging/test build folders from the workspace's
  desktop-packaging directory. Inputs, toolchains, arbitrary files, and preserved shared
  assets are not candidates.
- **14 days:** explicitly finished films with a final video, no open notes, no active render,
  and no newer actual source change. Metadata-only changes do not restart the clock.
  Shared library/studio folders, junctions and detected external source dependencies are
  protected, including hidden project folders.
- The archive is a separate folder on another drive (default: VideoHub-Archive under the
  home directory). The review shows recoverable bytes and available destination space.
- Each selected source is copied to an independent folder, fully SHA-256 verified, and
  recorded in a manifest before original files are released. The newest rendered videos
  and VideoHub metadata remain at their current locations. The archive records the original
  relative paths. An interruption preserves the verified backup and recovery pointer.
- Restore a film from the Cleanup section before another live preview or render. Restoration
  refuses conflicting files and preserves the archive copy. Build artifacts can be retrieved
  from the recorded archive folder.
- Existing ordinary Cleanup remains available for temporary renders, old chunks and previews.
  Nothing here performs unconditional scheduled deletion or empties the Recycle Bin.
