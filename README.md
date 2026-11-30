# system24 · Havkz Edition

[![BetterDiscord theme](https://img.shields.io/badge/BetterDiscord-theme-2563eb?style=flat-square)](https://betterdiscord.app/)
[![MIT license](https://img.shields.io/badge/license-MIT-1e40af?style=flat-square)](LICENSE)

A fork of [refact0r/system24](https://github.com/refact0r/system24) that keeps the terminal-style layout while preserving Discord’s native colors and rounded controls by default.

## What this fork changes

- **Square panel frames, rounded controls.** Labeled sections keep their square outlines, while avatars, server icons, and switches retain their native shapes. The account panel stays flush against its frame.
- **Softer hover outlines.** Two layers of glow fade around supported panels, including Settings. The composer lights up independently of the message pane.
- **An explicit DM profile frame.** The right-hand profile sidebar has a `Profile` label, without changing standalone profile popouts.
- **More legible friend names.** Account names in the Friends list stay visible in gray without requiring hover.

## Install in BetterDiscord

1. Download [`system24.theme.css`](https://raw.githubusercontent.com/Havkz/system24/main/theme/system24.theme.css) using **Save link as**.
2. Open **User Settings → BetterDiscord → Themes → Open Themes Folder** and copy the file there. If replacing an existing `system24.theme.css`, save a backup outside that folder first.
3. Disable the original System24 theme if it is active, then enable **system24 (Havkz Edition)**.

## Customize and develop

Edit the CSS variables in [`theme/system24.theme.css`](theme/system24.theme.css). `--colors: off` keeps the client palette, `--unrounding: off` disables global squaring, and `--panel-labels: on` enables the labeled frames. The [upstream flavors](https://github.com/refact0r/system24/tree/main/theme/flavors) are unchanged and do not include this fork’s overrides.

The installable theme imports the hosted System24 base, which in turn imports midnight. The fork’s overrides are in the installable file, not the generated base. To rebuild the inherited base locally, run `npm run build` with Node.js installed. See the [browser](docs/BROWSER_DEV.md) and [desktop](docs/DESKTOP_DEV.md) notes for upstream development workflows.

**Compatibility:** The fork targets BetterDiscord and relies on Discord’s internal CSS classes. A Discord or upstream theme update can affect individual panels. The fork does not include other local themes or plugins.

## Credits and license

Original theme by [refact0r](https://github.com/refact0r), based on [midnight](https://github.com/refact0r/midnight-discord) and inspired by the [Spicetify Text theme](https://github.com/spicetify/spicetify-themes/tree/master/text). The original [MIT license](LICENSE) and copyright notice are retained.
