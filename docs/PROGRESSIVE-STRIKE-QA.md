# Progressive strike — v76

Simple strike draws left-to-right over220ms before260ms move. Fire2.0 draws over780ms with leading sparks before950ms move. Reduced-motion remains immediate. Existing tapered mask remains; legacy overflow:hidden on live activity labels was clipping the12px tips and has been overridden for completed/transition labels only.

Browser: immediately after tap, strike-draw animation0.78s and inset right70% confirmed partial reveal, spark animation strike-leading-embers. After completion, dropdown contained card; computed ends-12px and overflow visible preserve sample's edge treatment. Explicit Undo restored count0of1. Screenshot outputs/evola-live-strike-v76.png. Build/regression suite passed; physical device testing not performed.
