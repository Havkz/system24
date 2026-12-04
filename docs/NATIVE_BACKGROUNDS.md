# Native background ownership

## Cause and contract

The inherited System24 and midnight styles contain unconditional background declarations, even when `--colors: off`. Separated chat also creates a solid `messagesWrapper::before` overlay for typing and Slowmode. Earlier per-panel gradient overrides did not cover this pseudo-element or transient surfaces.

The Havkz build now processes the entire theme with PostCSS. Every `background` shorthand and longhand, including prefixed clipping and positioning properties, is conditional on `@container root style(--colors: on)`. Background animation tracks are conditional too. Native mode does not reset backgrounds to transparent or guess Discord's gradient tier. Discord's own rules remain responsible for them.

Direct nested declarations preserve pseudo-element targets. Nested `&` rules are not used to wrap pseudo-element paints. The optional blur/transparency modules and background-painted custom icons/window controls also require custom-color mode, so they cannot hide a native gradient layer or leave an invisible replacement icon in native mode. The ASCII loader uses its foreground color in native mode and its original gradient in custom-color mode.

## Coverage

| Surface | Protection |
| --- | --- |
| App backdrop, channel and DM lists | No theme background shorthand can clear native images or gradients |
| Messages, input, typing and Slowmode | Includes the actual `:has()`-triggered overlay pseudo-element |
| Friends, activity, members, search, discovery | Same build-wide property guard, not a component allowlist |
| Settings, menus, submenus, tooltips, modals | Same guard, including optional floating-panel blur fills |
| Notices and warnings | Native semantic background colors remain intact |
| Profiles | Native and personalized backgrounds, positioning, sizing and clipping remain intact |
| Selected rows and controls | No universal transparent reset and no native CSS rewriting |
| Frames, labels and glow | Layout and outline declarations remain in place |

## Validation

- `npm test` checks all paint declarations, declaration preservation, animation handling, native defaults, licenses, deterministic output, and identical installation/preview builds.
- `npm run test:browser` compares computed background properties against the disabled-theme baseline across dark/light, gradient/non-gradient, and normal/separated chat. It also checks background-option isolation, the real Slowmode selector path, square message frames, loader visibility, custom-color activation and on/off round trips.
- Set `DISCORD_CSS` to a local export of Discord's stylesheets for an additional native-CSS baseline. This still uses synthetic markup, not an authenticated Discord acceptance test.
- Edge tests were run on Windows. The current public Discord CSS bundle was additionally compared. Ubuntu and every live Discord popup have not been exercised directly.
- Class-name mirrors can lag the client. The default mirror reported all 69 source classes missing during this change. The public bootstrap CSS matched 56 and did not expose 13, including chat/call/header classes that may be lazy-loaded. These selectors were not guessed or renamed based on that incomplete evidence.

## Maintenance and limits

Edit `theme/havkz.css` for fork settings and overrides, `src/*.css` for System24 modules, and review `vendor/midnight.css` deliberately when updating the base. Run the build and both test commands before publishing. The installable theme no longer imports remote theme stylesheets, so an upstream change cannot silently bypass these guards.

Discord can intentionally use a solid menu or warning background. Such a native surface remains solid. Other enabled themes, custom CSS, and plugins can still override Discord independently of this fork. Internal class updates can also require maintenance of panel frames and layout.
