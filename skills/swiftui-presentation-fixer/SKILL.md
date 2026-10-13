---
name: swiftui-presentation-fixer
description: Diagnose and fix SwiftUI sheets, popovers, alerts, and inspectors across changing scene sizes, including iPhone Duo. Use for ignored detents, clipped content, missing dismissal, anchor issues, or presentation state lost during resizing. Verify modifier ownership and platform defaults before overriding adaptation.
license: MIT
---


# SwiftUI Presentation Fixer

Fix the specific presentation failure while preserving the app's intended interaction. Inspect the presented environment, not a device-name proxy.

## Diagnose before changing defaults

1. Identify the owner of the presentation binding and the complete presented-content closure.
2. Check modifier placement, actual compact width/height, content constraints, keyboard behavior, and API availability.
3. Separate source evidence from reproduced behavior. Do not describe mentally tracing code as a runtime reproduction.
4. Apply the smallest fix and preserve draft and selection state across size changes.

## Sheets and detents

Put `.presentationDetents` on the presented content:

```swift
.sheet(isPresented: $showing) {
    SheetContent()
        .presentationDetents([.medium, .large])
}
```

Read `references/presentation-detents-bug.md` for ownership and diagnostic caveats. A full-height sheet does not by itself prove a regression: available height and platform adaptation affect detents. Avoid universal claims about exact iPad sheet widths.

## Popovers

Default adaptation can be correct. Only add `.presentationCompactAdaptation(.sheet)` or another preference when the requested behavior needs it, with an iOS 16.4+ availability strategy. `.none` means no adaptation; it does not disable the feature.

Read `references/popover-adaptation.md` for anchoring, fit, and dismissal. Do not impose a minimum width that clips on a narrow scene.

## Alerts, inspectors, and full-screen flows

Use `references/alert-patterns.md` for alerts and confirmation dialogs. Choose concise labels that survive localization and Dynamic Type, not a universal character or action-count limit.

Inspectors adapt by environment (iOS 17+). Keep full-screen presentations when the task benefits from them, such as immersive capture. Do not replace every other full-screen flow without assessing the product behavior.

## Duo transitions

Keep presentation bindings and unsaved data at a stable scene-local owner. Prefer standard sheets, popovers, and toolbars. Custom overlays require testing around the fold and moving bars; read `references/duo-presentations.md` for acceptance scenarios.

## Verify

Present, edit, resize or fold, and dismiss. Test with the keyboard, large text, a narrow window, and compact height. Confirm anchors stay associated with their source and dismissal remains accessible. Run the project's build and relevant tests when available; list the OS and simulator configurations actually exercised.
