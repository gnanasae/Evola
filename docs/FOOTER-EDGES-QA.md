# Footer edges — v75

Footer negative inline margins counter the app safe-area-aware side padding, so its background and top divider reach both app edges. Inner controls retain safe-area padding; reserved scrolling/footer rows unchanged.

Browser measured footer left/right equal app left/right at widths320,390,412 and844. No new dependencies. Production build and regression suite passed. Screenshot outputs/evola-full-footer-v75.png. Physical device tests not performed.
