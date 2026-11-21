# Evola v84 — Noted interaction changes

## Implemented
- Shared Settings sheets: drag handle/header upward to expand, downward to collapse, then downward again to dismiss. Header drag follows the pointer; resizing animates without replaying entry. Tap outside, Close, Escape and accessible handle toggle work. Scrolling content and form controls retain their gestures.
- Icon style options are stacked rows with an independent icon sample, style name and selected tick.
- Removed Completion style / Fill & tick. Legacy saved fill preferences normalize to Strike without changing completion records.
- Manage: icon-only + button; removed instruction text; editing and pointer/keyboard reorder retained.
- Change notifications display at the top of the screen; Strike effects feedback appears at the top of its modal content.
- Rightward edge swipe (start within 40px; move at least 72px) returns from Settings, its subpages, Add, Manage and Editor. Native buttons and form controls are excluded. Modal sheets block page navigation.

## Validation
- Production TypeScript/Vite build and complete existing domain/backup regression suite passed.
- Added sheet gesture unit checks: expansion, collapse, dismissal, quick flick and short gesture cancellation. Updated legacy fill migration assertion.
- Browser at 390x844: actual pointer drags expand/collapse/dismiss the Icon style sheet; outside-tap dismisses without selecting the item underneath; selection works and returns focus. Back swipes tested from Settings, Add and Editor. Deliberate taps work immediately after swiping.
- Browser: icon samples remain outline/duotone independently of selected app style; completion selector absent; Manage plus-only and no instruction; keyboard reorder and pointer drag reorder work; top toast measured at 16px; no console errors observed.
- Screenshots: outputs/evola-icon-options-v84.png and outputs/evola-manage-v84.png.

## Limits
Tests use the in-app Chromium browser. Physical Android/Samsung Internet and iPhone/Safari tests remain unverified; this is not a physical-device certification.
