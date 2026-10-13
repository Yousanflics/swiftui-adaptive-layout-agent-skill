# Popover adaptation

Default system adaptation may already meet the requirement. Missing an explicit modifier is not a defect.

## Choose a preference only when needed

On iOS 16.4+, `.presentationCompactAdaptation` requests how a presentation adapts. Apple's [PresentationAdaptation reference](https://developer.apple.com/documentation/swiftui/presentationadaptation) defines:

- `.automatic`: system default.
- `.sheet`, `.popover`, `.fullScreenCover`: prefer that presentation.
- `.none`: avoid adapting for size class where possible; it does not hide the feature.

Apply a preference to the presented content and retain a fallback for older deployment targets.

```swift
// iOS 16.4+ context; Content is the application's popover view.
.popover(isPresented: $showing) {
    Content()
        .presentationCompactAdaptation(.sheet)
}
```

## Sizing and anchors

Allow content to determine size when possible. Use scrollable content for long lists or forms, and avoid minimum frames that cannot fit a constrained scene. Measure actual clipping before adding width constants.

Attach the popover to the initiating control. Check the source remains present and correctly positioned when navigation bars move or a window resizes. Arrow preferences should not be used to hard-code screen coordinates.

## Dismissal and verification

Test dismissal by the supported system interaction and provide explicit close/cancel actions for tasks that need them. Read `@Environment(\.dismiss)` inside the presented content for programmatic dismissal.

Exercise both compact dimensions, keyboard appearance, larger text, and transitions while already presented. Apple's [compact adaptation documentation](https://developer.apple.com/documentation/swiftui/view/presentationcompactadaptation(_:)) explains that compact height can change a sheet's appearance. A full-screen presentation alone is not evidence of broken adaptation.
