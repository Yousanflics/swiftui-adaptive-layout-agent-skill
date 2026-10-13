# Presentations through Duo transitions

Use Apple's [Duo preparation resources](https://developer.apple.com/iphone-duo/) as the starting point; research checked 2026-10-13. The following is this repository's verification procedure for presentation continuity.

## Inspect ownership

A sheet binding inside a view that is replaced during layout adaptation can lose its state. Keep presentation identity and drafts at a stable scene-local owner. Prefer item-based presentation when the presented item is the source of truth; do not create two independent booleans for the same flow.

Inspect wrappers before relocating presentation modifiers. A modifier next to an inner sheet might legitimately configure an outer presented view. Confirm which presentation is affected.

## Exercise transitions

1. Open each important sheet and popover on the outer display.
2. Enter data, then open the device and partially fold it.
3. Rotate, resize into multitasking, and move the app between sides.
4. Show the keyboard and increase Dynamic Type.
5. Dismiss and reopen; verify the intended draft lifecycle.

Check that the anchor remains attached to the initiating control after bars move, that close/cancel actions remain reachable, and that presentation identity does not reset. Test any custom overlay separately around the fold; standard presentation behavior does not validate an app's hand-positioned overlay.

## Avoid unnecessary overrides

A changed height alone is not a defect. Compare actual behavior to the product's requirement and the available space. Prefer system sizing when it passes. If a custom adaptation is needed, document its availability, dismissal path, and behavior in both compact dimensions.

Source inspection can identify ownership risks. Simulator/device execution is needed to confirm live transitions; record unexecuted cases as pending.
