# system24 · Havkz Edition

[![BetterDiscord theme](https://img.shields.io/badge/BetterDiscord-theme-2563eb?style=flat-square)](https://betterdiscord.app/)
[![MIT license](https://img.shields.io/badge/license-MIT-1e40af?style=flat-square)](LICENSE)

A fork of [refact0r/system24](https://github.com/refact0r/system24) that keeps the terminal-style layout while preserving Discord’s native colors and rounded controls by default.

## What this fork changes

- **Square panel frames, rounded controls.** Labeled sections keep their square outlines, while avatars, server icons, and switches retain their native shapes. The account panel stays flush against its frame.
- **Softer hover outlines.** Two layers of glow fade around supported panels, including Settings. The composer lights up independently of the message pane.
- **An explicit DM profile frame.** The right-hand profile sidebar has a `Profile` label, without changing standalone profile popouts.
- **Discord-owned backgrounds.** With `--colors: off`, the build gates every theme `background*` declaration, including Slowmode/typing overlays, notices, settings, menus, and profiles. Native dark/light colors, gradients, selections, and personalized profile backgrounds are not replaced.
- **More legible friend names.** Account names in the Friends list stay visible in gray without requiring hover.

## Install in BetterDiscord

1. Open the fork’s [Releases page](https://github.com/Havkz/system24/releases) and download `system24.theme.css` under **Assets**, or [download v2.1.1 directly](https://github.com/Havkz/system24/releases/download/v2.1.1/system24.theme.css). Use the CSS asset, not a source archive.
2. Open **User Settings → BetterDiscord → Themes → Open Themes Folder** and copy the file there. If replacing an existing `system24.theme.css`, save a backup outside that folder first.
3. Disable the original System24 theme if it is active, then enable **system24 (Havkz Edition)**.

## Customize and develop

For an installed copy, edit the final settings block in `system24.theme.css`. For repository development, edit [`theme/havkz.css`](theme/havkz.css), the canonical settings and overrides, then rebuild. `--colors: off` leaves all backgrounds to Discord, `--unrounding: off` disables global squaring, and `--panel-labels: on` enables the labeled frames. Theme background images, custom background fills, blur/transparency tweaks, and background-painted custom icons/window controls require opting into `--colors: on`. Upstream flavors remain unchanged and do not include this fork’s background-ownership build.

The installable theme is self-contained: it combines the committed [midnight snapshot](vendor/README.md), `src/*.css`, and Havkz overrides. It no longer imports mutable remote theme stylesheets. Font imports and upstream font/image assets still require network access. The build preserves layout, outlines, labels, and non-background declarations, while enabling theme background paints only in custom-color mode.

With Node.js 22+ installed:

```sh
npm ci
npm run build
npm test
npm run test:browser
```

The browser test requires Chromium, Chrome, or Edge. Set `BROWSER` to the browser executable if automatic discovery fails. The synthetic matrix compares backgrounds with the theme disabled/enabled across dark, light, and gradient modes, including pseudo-elements, selected rows, warnings, menus, and custom profiles. It is not a live Discord or Ubuntu acceptance test. See [coverage, implementation, and limits](docs/NATIVE_BACKGROUNDS.md).

`build/system24-native.css` and `theme/system24.theme.css` are generated together. Do not edit them as repository sources. The inherited `build/system24.css` and upstream flavor tools remain available. See the [browser](docs/BROWSER_DEV.md) and [desktop](docs/DESKTOP_DEV.md) development notes.

**Compatibility:** The fork targets BetterDiscord and relies on Discord’s internal CSS classes. A Discord or upstream theme update can affect individual panels. The fork does not include other local themes or plugins.

## Credits and license

Original theme by [refact0r](https://github.com/refact0r), based on [midnight](https://github.com/refact0r/midnight-discord) and inspired by the [Spicetify Text theme](https://github.com/spicetify/spicetify-themes/tree/master/text). The original [MIT license](LICENSE) and copyright notice are retained. The vendored base also retains its [MIT license](vendor/LICENSE.midnight).
