# Evola v85 — Requested interaction update

## Seven requests
1. Dedicated-page swipe-right Back can start across the screen rather than only at the edge. Native inputs, sliders, switches, links, and drag handles retain their gestures. Add-page right swipe prioritizes Back; category buttons and left swipe still select categories.
2. Visible scrollbars are hidden while scrollable regions retain scrolling.
3. Bottom sheets measure content and cap expansion to that height or 92dvh, whichever is smaller. Short sheets no longer expand into blank space.
4. Strike effects and Notification preferences now use drafts and Save changes. Dismissal discards unsaved edits. Strike preview reflects the draft without mutating saved global preferences. Confirmation is emitted only after Save. Existing activity editor/library save flows remain. Single-choice settings remain immediate.
5. Completion style offers Strike and Fill & tick again. One tap performs a 520ms left-to-right theme fill, reveals a tick, then moves the row to Completed at 780ms. Undo remains available. Reduced motion skips animation.
6. Manage activities link removed from Settings.
7. Home: 550ms hold opens Edit/Delete; continuing to 1150ms starts drag mode and closes the menu. Drop highlights, autoscroll, reorder, cancellation, click suppression and Alt+Arrow keyboard reorder are included. Early touch movement scrolls instead of activating a hold.

## Validation
- Production TypeScript/Vite build and existing domain/backup regression suites passed.
- Added actual Home gesture-hook event/timer integration harness: short hold, extended hold, target highlighting, drop/reorder callback, early scroll, click suppression, pointer cancellation and outside-list drop passed.
- Browser at 390x844: Strike draft did not change saved root settings; dismissal discarded it; Save committed style and Sparks together. Notification draft discarded on swipe-back and committed only on Save. Sheet expansion measured 232.8px before/after for the short Icon style content, with no added blank area.
- Browser: middle-of-screen swipe returned from Notification preferences; Manage link count zero; scrollbar-width none and no horizontal overflow; Fill & tick tap completed and moved a row into Completed; Undo restored it; fill pseudo-element uses theme accent at opacity 1; 720ms hold opened actions without completing; 1400ms hold closed actions and released without completion; Alt+Arrow reordered Home rows. No console errors observed.
- Shared swipe recognizers now yield to a gesture already consumed by Home drag/scroll.

## Limits
Browser checks used in-app Chromium at a mobile viewport. The full sustained touch-drag on physical Android/Samsung Internet and iPhone/Safari is not verified; its event lifecycle is covered by the integration harness. This release is not a physical-device certification.
