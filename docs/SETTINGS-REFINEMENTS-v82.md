# Evola v82 — Settings refinements

- Moved section headings outside their cards.
- Extended row hit areas, highlights and dividers to both card edges; kept text inset.
- Renamed Data & App to Data. Moved View welcome to Your routine. Replaced the About navigation/card with a short footer description.
- Added 190ms sheet entrance and 160ms exit, reduced-motion support, touch scrolling, sticky sheet header and explicit background scroll locking/restoration.
- Browser verified at 390x844 and 824x384: no horizontal overflow; no headings inside cards; rows span card interior; selection/dismissal works; landscape sheet is height-limited and scrollable; header is sticky; body scroll restores after dismissal; About text is outside cards. Console errors: none observed.
- Production build and regression suite passed. Physical Android/iPhone/Safari testing remains unverified.
