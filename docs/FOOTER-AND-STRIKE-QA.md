# Footer, icon style, Fire 2.0 and compact calendar — v72

Home/Progress now use a viewport-height flex shell: stationary header, bounded scrolling page stage and a separate footer row. Cards cannot render beneath bottom navigation. Route changes reset the inner scroll container. Other dedicated pages retain normal document scroll. Safe-area padding retained.

Restored Soft duotone icon background using theme-picked; Clean outline remains transparent. Active bottom navigation now combines thin outline and a soft theme background. Adaptive strike is displayed as Fire 2.0: static vector flame mask with bright core, theme colors, configurable width, optional finite sparks animation; reduced-motion disables sparks animation. No canvas loop or added dependencies.

Calendar padding reduced to 12px; heading/legend/detail spacing tightened; date hit targets remain 44px.

Validation: production build and complete regression suite. Browser tested Home with 8 activities at 320x740, 390x844, 412x915 and 844x390. Stage bottom stayed 8px above footer top at all sizes, including after scrolling to last activity. Verified Home/Progress navigation resets stage scroll; icons switch transparent/tinted through Settings; active button fill is theme-picked. Fire mask and sparks applied to completed card; completion dropdown and undo exercised. Month filter/calendar month navigation worked; computed calendar padding 12px/date height44px. No native iPhone/Android/Safari testing. Home summary ring is a proposal only.

Settings spacing compacted: 48px picker headers, 52px rows, 44px option actions; existing type sizes retained.
