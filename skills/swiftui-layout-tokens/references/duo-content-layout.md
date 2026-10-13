# Custom content on iPhone Duo

Sources checked 2026-10-13. Use the simplest container that expresses the content relationship.

## Choose a technique

| Content | Starting point |
|---|---|
| Navigable list and detail | `NavigationSplitView` |
| Primary content with related controls or supplementary content | `ArrangementView`, if supported |
| One important custom element crossing the fold | Targeted displacement using reserved regions |
| Continuous article, list, or document | Preserve scrolling continuity |

Apple's [adaptive layouts talk](https://developer.apple.com/videos/play/tech-talks/111463/) distinguishes displacement from continuous scrolling. Move related controls together when displacement is useful; do not shift whole feeds between regions. Arrangement styles support split and overlay relationships. Use these layout facilities instead of interpreting hinge angles as layout breakpoints.

## Arrangements

Apple's [arrangementViewStyle documentation](https://developer.apple.com/documentation/swiftui/view/arrangementviewstyle(_:)) illustrates this shape:

```swift
// Requires an SDK and deployment/availability context supporting ArrangementView.
ArrangementView {
    PrimaryContent()
} secondary: {
    SecondaryContent()
}
.arrangementViewStyle(.split)
```

`PrimaryContent` and `SecondaryContent` stand for the app's views. Verify the initializer, style, and OS availability in the installed SDK before adopting the snippet. Keep a tested flexible layout for older targets; an `if #available` check cannot resolve symbols absent from the compiler's SDK.

## Reserved regions

A region's [frame](https://developer.apple.com/documentation/swiftui/reservedregion/frame) is in the querying view's coordinate space and already includes margins. Its [active state](https://developer.apple.com/documentation/swiftui/reservedregion/isactive) matters when deciding whether to react. Do not subtract the margins twice, cache geometry from another window, or assume a centered, fixed-width fold.

Choose whether an element must avoid an occlusion or respond to a division. Keep backgrounds flexible; constrain important foreground controls to usable regions. Recompute from current geometry when the container changes.

## State and fallback

Keep layout choice independent from document state. For ordinary row reflow, `AnyLayout` can preserve child identity when changing stack direction. A new device-specific branch is unnecessary if the existing flexible layout already passes.

Test partial folding with a centered control, a keyboard, a custom overlay, and accessibility text. Record any clipping or movement that interferes with the user's current task. Do not claim every app requires an arrangement or a reserved-region query.
