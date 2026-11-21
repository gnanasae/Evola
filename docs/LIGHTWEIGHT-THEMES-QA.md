# Lightweight themes — v71

Shared theme surfaces now use a 2% accent tint over the page, 5% soft and 9% selection tint. Removed large decorative gradients, white panels and shadows from cards, settings, library, welcome and editing. Thin theme-derived outlines, transparent icon backgrounds, lighter bottom navigation. Rhythm tracks/fills use fully rounded capsule ends, 27px width (responsive cap on narrow screens), 20px in Year, subtle cylindrical highlight.

Build and regression suite passed. Browser checked all 14 theme choices via Settings: cards and bottom navigation use non-white theme-derived surfaces, thin outlines and no shadows; tracks report 27px width and 999px radius. Responsive checks at 320, 390 and 412 widths: no card overflow; bars reduce to ~22px at 320. Library add and Home completion flow exercised; Progress selected today and percentage update; no browser console errors. Screenshot: outputs/evola-lightweight-v71.png. Physical iPhone/Android and Safari not tested.

Completed activities now live in a simple native disclosure below pending cards, closed by default. Expanding allows tap-to-undo.

Latest Home refinement uses transparent activity/summary backgrounds and an outlined active bottom-navigation button. No filled backgrounds except the user-selected Fill & tick completion style and transient interaction feedback.
