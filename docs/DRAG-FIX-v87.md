# Home drag fix

- Moving after the brief actions hold now transitions into drag rather than scroll cancellation. Continuing to hold without moving still enters drag at 1,150 ms.
- Drop highlighting and drop commit use the same nearest-card geometry. Gaps within the list are valid; outside-list drops cancel.
- Early touch movement still scrolls, short hold still opens Edit/Delete, and drop does not mark an activity complete.
- Automated gesture regression covers both drag entry paths, gap drop, outside drop, touch scrolling, cancellation and completion suppression. Full domain/backup tests and production build pass.
- Browser preview connection timed out. Physical Samsung S24 Ultra and iPhone touch verification remains outstanding.
- Botanical strike collection is pending; this release changes dragging only.
