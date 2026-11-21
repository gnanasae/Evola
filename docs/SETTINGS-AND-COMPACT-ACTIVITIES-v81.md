# Evola v81 — Settings and compact activity release

## Changes
- Settings separated into four lightweight outlined sections.
- Native modal bottom sheets for Theme, Icon style, Completion style, Start of week, Time format and Strike style.
- Dedicated Strike effects, Notifications, Data & backup and About views; original Settings header icon retained.
- Direct Sprout/Sunrise icon choices with selected state.
- Visible 2.8-second confirmation messages, with separate screen-reader announcements. Repeated identical actions can notify again; navigation no longer overwrites change messages.
- Add activity uses compact 86px checkbox tiles consistent with Welcome. Existing selections are visibly disabled.
- Preset activity names are read-only and protected when saving. Schedules remain editable. Custom activity names remain editable. Legacy preset names are recognized.
- Soft duotone fills closed icon silhouettes using the active theme; outline mode remains unfilled.

## Executed checks
- Production TypeScript/Vite build: passed.
- Existing domain/backup regression suite: passed (84 daily parity cases plus weekly/monthly/yearly totals, CRUD/history, backup validation, drag geometry, swipe guards, date selection and completion rendering).
- Added regression: preset name protection, legacy preset recognition, editable custom names and editable preset schedules: passed.
- Browser: all 14 theme selections, four section groups, no horizontal overflow at 384px: passed.
- Browser responsive checks: 320x740, 384x824, 390x844, 430x932 and 824x384; Settings rows and sheets fit without horizontal overflow. Rows measured 54px tall. Landscape sheet scrolls at 80dvh.
- Browser: theme selection persists, modal closes on selection/Escape, focus returns to its trigger, dedicated page Back returns to its row, Fire 2.0/Sparks controls work, Add activity selection adds a preset, preset editor name is read-only, outline/duotone switching works, confirmation message appears: passed.
- Browser console errors observed: none.

## Limits
Tests ran in the in-app Chromium browser at representative mobile sizes. Physical Galaxy S24 Ultra, Samsung Internet, iPhone hardware and Safari/WebKit have not been tested. This is a scoped release verification, not completion of the previously paused whole-app compatibility audit.
