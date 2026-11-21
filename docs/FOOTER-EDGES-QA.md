# Footer edges — v75

Footer negative inline margins counter the app safe-area-aware side padding, so its background and top divider reach both app edges. Inner controls retain safe-area padding; reserved scrolling/footer rows unchanged.

Browser measured footer left/right equal app left/right at widths320,390,412 and844. No new dependencies. Production build and regression suite passed. Screenshot outputs/evola-full-footer-v75.png. Physical device tests not performed.

User refinement: preserve original Fire2.0 vector texture; taper only outer ends, extend12px beyond each side of text with4% fade so first/last letters remain crossed. Generated realistic texture remains unused source asset and is not included in the build.
