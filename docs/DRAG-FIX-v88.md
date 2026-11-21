# iPhone gesture ownership and visible drop target

The previous lightweight touch rule lost to an older selector with higher specificity, leaving `pan-y pinch-zoom` active on activity buttons. The new scoped override is applied before touch starts and computes to `none`. Single-finger touchmove is non-passive and prevents native panning while the hook owns the gesture; early vertical motion continues to use the existing manual list scrolling. A second finger cancels safely.

The destination now has only an accent insertion line in the gap, without a card highlight or overlay label. The dragged card is translucent. The line uses the same target and before/after semantics as the committed reorder, and clears on drop/cancellation.

Neighboring cards slide aside during the drag using 160 ms transform transitions. Hit testing uses immutable original slot geometry adjusted for scroll, preventing the animated neighbors from making the target oscillate. The released card settles in 180 ms; reduced-motion users skip these transitions. Cancellation resets all displaced cards.

Validation:
- Domain, backup, gesture integration tests and production build pass.
- Gesture tests cover insertion-line position, cleanup, gap targets, outside drops, WebKit touchmove prevention, second-finger cancellation, scrolling and completion suppression.
- Chromium UI: three cards compute `touch-action: none`; reorder persists after reload with all completion counts unchanged.
- Browser touch-event simulation using the real React hook and production CSS: two neighboring cards visibly shift up, the gap line remains visible, release yields the expected order, and all marker classes/transforms clear. Upward and downward displacement also pass automated regression.
- Physical iPhone Safari and Samsung Internet were not available for verification. Browser checks do not certify those devices.

Botanical strike collection remains pending.
