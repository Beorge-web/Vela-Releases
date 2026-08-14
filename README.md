# Vela Releases

Public binary releases of Vela, a cross-platform work notification center.

## Download

Open the [latest release](https://github.com/Beorge-web/Vela-Releases/releases/latest)
and choose the package for your platform:

- Windows x64: Velopack `Setup.exe`;
- macOS Apple Silicon or Intel: `.dmg`;
- Linux x64: Velopack `.AppImage`.

The Windows build is currently unsigned, so SmartScreen may ask for confirmation
on first launch. The macOS builds are not yet notarized with Apple Developer ID.

## Source archives

GitHub automatically adds `Source code (zip)` and `Source code (tar.gz)` to
every release. Those archives contain only this public repository's release
information; the Vela application source code is not stored here.

## How releases are built

The public workflow checks out an exact tag from the private Vela repository
on an ephemeral GitHub-hosted runner using a dedicated read-only deploy key.
Only compiled Velopack packages, platform-specific update feeds, checksums and
build metadata are uploaded here. The private source checkout and its key are
removed with the runner after the job finishes.

Each version is serialized by a version-specific concurrency group and an
already-published tag is rejected before platform runners start. Platform jobs
use one-day transfer artifacts only; after the permanent GitHub Release is
published, the workflow deletes those intermediate copies while preserving all
release assets and checksums.
