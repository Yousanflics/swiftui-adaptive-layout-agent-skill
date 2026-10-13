# Duo navigation and toolbar continuity

Checked against Apple's [Raise the bar with iPhone Duo](https://developer.apple.com/videos/play/tech-talks/111462/) on 2026-10-13.

## System behavior

Bars can move between horizontal and vertical layouts. Standard navigation containers manage this adaptation when built with the supporting SDK. Toolbar content must remain useful in a narrow bar and in overflow; a custom horizontal control cannot assume the same space everywhere.

Prefer separately declared toolbar actions with meaningful labels and symbols. Check custom control representations and action priority rather than forcing every item to remain visible. New axis and overflow APIs require declaration and availability checks against the installed SDK.

## Implementation review

- Preserve one selected ID across collapse and expansion. A pose change must not create a new feature state object.
- Keep search/filter state separate from selection and reconcile deleted or filtered-out items intentionally.
- Prefer the stable split-view root in `root-container-pattern.md`. If custom shells are necessary, map the current route when switching instead of appending a duplicate route.
- Keep top-level tab identifiers stable. A display transition must not reorder route identity.
- Inspect custom `HStack` toolbar content, fixed widths, manual bar overlays, and positional offsets. These are candidates for investigation, not automatic violations.

## Acceptance

Open a detail from the outer display, expand, then close and navigate back. Repeat via a deep link, with search active, and with unsaved edits. Every command should remain discoverable in the bar or overflow and retain its accessible name. Test right-to-left placement and hardware keyboard access when supported.

This checklist expresses repository recommendations. Actual bar placement and column visibility belong to the current system environment, not a hard-coded Duo screen size.
