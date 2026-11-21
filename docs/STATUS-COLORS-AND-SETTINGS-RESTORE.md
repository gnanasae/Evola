# Status consistency and Settings restore — v79

Partial is now solid amber #f2c879 (text #3b2a10), Not scheduled neutral gray #dde1e5 (text #343b43), independent of theme and completion rate. Calendar, legend, chart partial fills/rest tracks and date-detail rest boxes share the tokens. Removed date per-rate inline tint. Solid chart fills have square inner edges clipped by the rounded outer track; gradients and tiny pill-shaped fill caps removed.

Settings.tsx restored exactly from v76 commit3dc57f1bf786f935178c35befe3e12b1b531afc5. v78-specific Settings grouping CSS and tests removed. Other Home/Progress functionality retained. App icon catalog/generator limited to Sprout and Sunrise; removed stored choices normalize to Sprout. Previous icon assets remain for installed-link compatibility.

Build/regression passed, including app-icon migration. Browser created4activities and marked1complete. Verified calendar Partial rgb242,200,121 and Not scheduled rgb221,225,229 match legend in all14themes. Verified solid chart fill with no gradient/border-radius0,25% and50% use same amber. Restored Settings visible; picker has exactlySprout/Sunrise; Sunrise selection worked. No console errors. Physical device testing not performed.
