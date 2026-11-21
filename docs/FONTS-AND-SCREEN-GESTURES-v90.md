# Typography and screen gestures

- Appearance now offers System, Outfit, Rounded (device-supported rounded fonts with sans-serif fallback), and Serif families, plus Small (94%), Standard, Large (112%) and Extra large (124%) text.
- Saved font preferences are normalized for older backups, persisted in local storage, and included in exports. Shared typography scales across Home, Progress, Settings, Welcome, activity forms and sheets. Editable controls retain a 16 px minimum.
- Sheet vertical gestures now bubble from the entire dialog, including option rows and the backdrop. Dragging suppresses the resulting click so swiping an option does not select it. Sliders, inputs, switches and Close remain independent. Long expanded sheets scroll their content when needed.
- Home/Progress swipes now recognize blank app areas and header text as well as cards; modal and interactive-control guards remain.

Validation: domain/backup/gesture regression, all 16 typography preference combinations, legacy/invalid preference normalization, TypeScript and production build. Chromium UI verified Outfit + Extra large persisted after reload, effective 19.84 px activity labels, no document overflow at 320 px, 390 px option-row/backdrop dismissal without changing icon style, and blank-area Home-to-Progress swipe. Physical iPhone/Android verification remains outstanding.
