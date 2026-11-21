# Home cards and completion styles — v70

Implemented compact themed activity cards, 6px spacing, single list with completed activities at bottom, no Completed section, summary surface, icon-only fixed bottom navigation and App Settings Completion style (Strike / Fill & tick). Existing strike customization remains available for Strike.

Validation: TypeScript + production build; existing domain/history/backup/progress regression suite; normalization of legacy/invalid completion preference; single-list Home rendering. Browser exercised completion/undo/order, settings selection, persistence after reload, keyboard Edit/Delete actions, outside dismissal without marking, Home/Progress navigation. Responsive dimensions: 320x740, 390x844, 412x915, 844x390; cards fit and navigation remains within viewport. Mint and Midnight Ink checked. Uses existing theme tokens for all new surfaces and controls.

Fixed animation state reset when completed row remains mounted; removed inherited strike from Fill & tick. No physical iPhone/Android or native Safari testing. Existing data remains browser-local.
