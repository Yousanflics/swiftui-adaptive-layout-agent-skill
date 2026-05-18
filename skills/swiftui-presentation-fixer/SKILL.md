---
name: swiftui-presentation-fixer
description: Fix SwiftUI sheet, popover, and alert presentation bugs that occur across iPhone and iPad. Use this skill when the user reports sheets showing full-height instead of respecting detents, popovers looking broken on iPhone, alerts truncating on compact width, or any presentation API issue introduced by iOS 26 changes. Also use to add adaptive detents, compact adaptations for popovers, and inspector columns. This skill applies actual code changes.
license: MIT
---

# SwiftUI Presentation Fixer

Fix presentation API misuse that causes sheets and popovers to behave incorrectly across iPhone (compact) and iPad (regular).

## The big one: .presentationDetents placement (iOS 26)

This bug accounts for the majority of "sheet looks wrong" reports. See `references/presentation-detents-bug.md` for the full diagnosis. Quick fix:

```swift
// ❌ Broken — observed to be ignored on iOS 26 (renders full-height)
.sheet(isPresented: $showing) {
    SheetContent()
}
.presentationDetents([.medium])

// ✅ Correct — detents inside the sheet content
.sheet(isPresented: $showing) {
    SheetContent()
        .presentationDetents([.medium])
}
```

When the user reports "my sheet doesn't respect detents on iOS 26", check placement first.

## Popovers without compact adaptation

On iPhone, a `.popover` without `.presentationCompactAdaptation(.sheet)` presents as a full-screen modal with no dismiss UI. Always add the adaptation:

```swift
.popover(isPresented: $showing, arrowEdge: .top) {
    PopoverContent()
        .frame(minWidth: 280, idealWidth: 320, maxHeight: 480)
        .presentationCompactAdaptation(.sheet)
}
```

See `references/popover-adaptation.md` for sizing rules.

## Adaptive detent strategy

Sheets that should behave differently on iPhone vs iPad:

```swift
struct AdaptiveSheet<Content: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let content: Content

    var body: some View {
        content
            .presentationDetents(hSize == .compact ? [.medium, .large] : [.large])
            .presentationDragIndicator(hSize == .compact ? .visible : .hidden)
    }
}

// Usage
.sheet(isPresented: $showing) {
    AdaptiveSheet { SheetContent() }
}
```

On iPad, sheets default to form sheet style (centered, ~540pt wide). Detents only apply if you force `.presentationCompactAdaptation(.sheet)` or the sheet is in compact width.

## Background interaction (bottom sheets)

For sheets that should let the user interact with the underlying content (e.g., map controls):

```swift
.sheet(isPresented: $showing) {
    MapLayerPicker()
        .presentationDetents([.height(200), .medium, .large])
        .presentationBackgroundInteraction(.enabled(upThrough: .medium))
        .presentationCornerRadius(20)
}
```

`.presentationBackgroundInteraction(.enabled(upThrough: .medium))` lets the user pan and pinch the map while the sheet is at small or medium height. Essential for map UIs.

## Inspectors (iPadOS 17+)

For master-detail-inspector patterns:

```swift
.inspector(isPresented: $showingProperties) {
    PropertiesPanel()
        .inspectorColumnWidth(min: 280, ideal: 320, max: 400)
}
```

On iPhone, inspectors automatically present as sheets. No manual size-class branching needed.

## Alerts and confirmation dialogs

Both APIs adapt automatically across platforms. Common pitfalls:

- **Alert title truncation in compact**: keep titles under ~30 characters
- **Confirmation dialog with > 4 actions**: use `.alert` with a single "Choose..." button that opens a sheet, instead
- **Alert with text field on iPad**: presents centered, looks fine; no special handling

See `references/alert-patterns.md` for the conventions.

## Full-screen cover usage

Reserve `.fullScreenCover` for:
- Onboarding flows
- Critical safety acknowledgments
- Camera / capture UI
- Video playback

For anything else, prefer `.sheet` with `.large` detent. On iPad, `.fullScreenCover` covers the entire window which is jarring.

## Fix workflow

When asked to fix a presentation issue:

1. **Reproduce mentally.** Read the code, identify the API. Is it `.sheet`, `.popover`, `.fullScreenCover`, `.alert`, `.confirmationDialog`, or `.inspector`?
2. **Check for the iOS 26 bug.** `.presentationDetents` outside the content closure is the #1 culprit.
3. **Check compact adaptation.** Popovers without `.presentationCompactAdaptation` will break on iPhone.
4. **Check size-class assumptions.** Sheet sizing on iPad defaults to form sheet — explicit detents are needed if you want a bottom sheet.
5. **Apply the minimum fix.** Don't rewrite the whole view. Surgically fix the broken modifier.
6. **Verify on both platforms.** Mentally walk through the iPhone and iPad render path.

## What this skill does NOT do

- Doesn't redesign sheets — only fixes API misuse
- Doesn't change which presentation primitive is used (e.g., won't change a `.sheet` to a `.popover`) unless the user explicitly asks
- Doesn't add presentation logic where none existed
