# Consistent drag targets

- Extracted one geometry model for live card displacement, insertion-line position and committed destination.
- Targeting uses the dragged card's center, preserving the initial grab offset. Pressing near the top or bottom no longer changes the intended destination.
- The insertion line always marks the leading gap of the final slot. Previously upward and downward movements marked different sides of that slot.
- Source height and list gap determine neighbor displacement; original geometry remains stable during transitions and adjusts for scrolling.
- 230 automated destination checks pass across first/middle/last cards, mixed/equal heights, grip offsets and scroll positions. Existing gesture, domain and backup tests pass; production build passes.
- Browser simulation with the real hook and CSS verified middle-to-first and tall-card-to-last movement, correct final order, and consistent leading-gap placement.
- Physical iPhone and Android touch testing remains unverified.
