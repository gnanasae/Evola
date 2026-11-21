# Typography, flower width and focused functional regression

Changes:
- Added self-hosted Manrope and DM Sans. Rounded now uses bundled Quicksand instead of depending on device-installed fonts. Fonts load only when used. SIL Open Font License notices are bundled.
- Shared one font-family map between picker previews and the application. Font style and size remain separate preferences.
- Added Flower line width, 0.75–3 px in 0.25 px steps, with live draft preview, Save changes and cancel-to-discard. The setting affects outlines and the strike line across all nine models and themes.
- Strike effects is now a dedicated Settings page with Back navigation, a sticky outlined live preview, three compact style choices, a two-column flower gallery, stroke controls and Save changes. Back discards an unsaved draft; saving returns to Settings and restores focus to the Strike effects row.

Verification:
- Browser measured Outfit, Manrope and DM Sans at the same 17.36 px and 100% font stretch with Extra large selected. Manrope and DM Sans font loads were confirmed. Switching size to Standard produced 14 px. Glyph widths naturally differ between families; the UI does not horizontally scale text.
- Rounded's Quicksand load was also confirmed at 14 px. The dedicated Strike effects page was checked at 390 px; Back discarded its draft, and Save changes committed Classic rose plus the width and returned focus to Settings.
- Width maximum and minimum, live preview, persisted width after reload, discarded draft, Save changes, completion/restore and Progress navigation passed browser smoke testing. No document overflow at 320 px.
- Automated checks pass for all 24 font-family/size preference combinations, flower width bounds and backup persistence, all nine distinct floral renderings, daily/weekly/monthly/yearly calculations, scheduling, CRUD/history, backup validation, 230 drag layouts, actual drag event flow, category swipes and edge Back.
- TypeScript and production build pass. This is a focused regression pass, not physical iPhone/Samsung certification or an exhaustive browser/device matrix.

Sources: Google Fonts official repository, ofl/manrope, ofl/dmsans and ofl/quicksand. App data remains browser-local.
