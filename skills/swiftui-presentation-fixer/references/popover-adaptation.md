# Popover adaptation

Popovers are an iPad-first presentation. On iPhone they need explicit fallback or they break.

## The core rule

Every `.popover` must include `.presentationCompactAdaptation(.sheet)` on the popover content.

```swift
.popover(isPresented: $showing, arrowEdge: .top) {
    PopoverContent()
        .presentationCompactAdaptation(.sheet)
}
```

Without it, on iPhone the popover presents as a full-screen modal with no dismiss UI. Looks like a bug.

## Sizing

Popovers don't have intrinsic sizing — you must specify:

```swift
.popover(isPresented: $showing) {
    PopoverContent()
        .frame(minWidth: 280, idealWidth: 320, maxWidth: 400)
        .frame(minHeight: 200, idealHeight: 320, maxHeight: 480)
        .presentationCompactAdaptation(.sheet)
}
```

Recommended ranges by content type:

| Content | min × min | ideal × ideal | max × max |
|---|---|---|---|
| Picker (list of options) | 240 × 200 | 280 × 320 | 320 × 480 |
| Form (settings) | 320 × 280 | 380 × 400 | 480 × 560 |
| Date/time picker | 320 × 360 | 360 × 400 | 400 × 440 |
| Quick action panel | 240 × 160 | 280 × 200 | 320 × 240 |

## Arrow direction

`arrowEdge:` hints where SwiftUI should anchor the arrow. Use:

- `.top` — popover hangs below the anchor (toolbar buttons)
- `.bottom` — popover floats above the anchor (tab bar items, bottom buttons)
- `.leading` / `.trailing` — popover next to a row in a list

SwiftUI may override if there's not enough space. Don't fight it.

## Anchor sources

```swift
Button("Layers") { showing = true }
    .popover(isPresented: $showing) { ... }
```

Anchors to the button. For non-button anchors (e.g., a tap on a custom view), use `popover(present:attachmentAnchor:arrowEdge:)`:

```swift
.popover(
    isPresented: $showing,
    attachmentAnchor: .rect(.bounds),
    arrowEdge: .top
) { ... }
```

## Compact adaptation alternatives

Beyond `.sheet`, you can specify:

- `.popover` — keep as popover even on iPhone (NOT recommended; falls back to full-screen modal)
- `.fullScreenCover` — show as full-screen modal on iPhone (use sparingly)
- `.sheet` — show as sheet on iPhone (recommended)
- `.none` — disable on iPhone (only for genuinely iPad-only features)

For sheets, you can also chain detent rules:

```swift
.popover(isPresented: $showing) {
    Content()
        .presentationCompactAdaptation(.sheet)
        .presentationDetents([.medium, .large])   // applied when adapted to sheet
}
```

## Dismissal

Popovers dismiss automatically on:
- Tap outside the popover
- Tapping the anchor again (some versions)
- Escape key on iPad with hardware keyboard

To trigger dismissal programmatically:

```swift
@Environment(\.dismiss) private var dismiss

Button("Close") { dismiss() }
```

`@Environment(\.dismiss)` works inside both popovers and sheets.

## Anti-patterns

### Popover without adaptation

```swift
// ❌ Broken on iPhone
.popover(isPresented: $showing) { Content() }
```

### Hard-coded popover size that doesn't fit on iPad mini

```swift
// ❌ 600pt wide popover doesn't fit on iPad mini portrait (744pt window)
.frame(width: 600)
```

Use range sizing (`minWidth`, `idealWidth`, `maxWidth`) so SwiftUI can adapt.

### Multiple popovers from the same anchor

SwiftUI doesn't gracefully handle two popovers competing for the same anchor. If you need menu-like behavior with sub-popovers, use `Menu` instead.
