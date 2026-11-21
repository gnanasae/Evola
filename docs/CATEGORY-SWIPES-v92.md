# Activity-selection gesture priority

Add activity and Welcome's activity-selection step use left/right content swipes for Wellbeing, Movement and Growth. The first 32 screen pixels on the left are reserved for Back; that gesture cannot also switch a category. Add returns to its caller, while Welcome returns to its introductory step. Category boundaries do not wrap or leave the screen. Tabs and Back buttons remain tappable.

Settings, editing and other dedicated pages retain their existing screen-wide Back gesture. Home/Progress navigation, sheet gestures and activity dragging are unchanged.

Validation: actual-hook event tests cover category directions, edge priority, scrolling, first-category boundary, Welcome behavior and other-page Back. Full domain/backup/drag regression and production build pass. At 390 px, browser UI verified Add category changes in both directions, checkbox selection preserved across categories, center right swipe staying in Add, and left-edge right swipe returning Home. Physical device testing remains unverified.
