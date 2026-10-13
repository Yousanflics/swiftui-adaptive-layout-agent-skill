# iPhone Duo readiness

Research checked: **2026-10-13**. Use official developer guidance for implementation. Recheck declarations in the installed SDK before generating new API calls; prerelease documentation can change.

## Verified baseline

Apple's [preparation talk](https://developer.apple.com/videos/play/tech-talks/111461/) describes the following:

| Configuration | Horizontal / vertical size class |
|---|---|
| Outer display, portrait | compact / regular |
| Outer display, landscape | compact / compact |
| Inner display, full-size experience | regular / regular |
| Multitasking or constrained content | Read the current environment; do not inherit the full-display assumption |

Build with the iOS 27.1 SDK for the full edge-to-edge experience. Earlier SDK builds have compatibility behavior. Duo remains an iPhone; idiom and orientation are insufficient layout signals. Prefer scene-local geometry over `UIScreen.main`. Respect asymmetric safe areas and use native adaptive navigation.

The [developer hub](https://developer.apple.com/iphone-duo/) currently offers Xcode 27.1 Release Candidate and links to Device Hub testing resources. This is a dated tooling snapshot, not a requirement to raise an app's minimum deployment target. Marketing screen sizes are not SwiftUI layout dimensions.

## Route the work

- Navigation continuity and vertical bars: `swiftui-navigation-adapter/references/duo-navigation.md`.
- Custom fold-aware content: `swiftui-layout-tokens/references/duo-content-layout.md`.
- Presentation transitions: `swiftui-presentation-fixer/references/duo-presentations.md`.
- Dynamic scene availability: `swiftui-multiwindow-setup/references/duo-scenes.md`.

These are optional specialist references. If only this skill is installed, use the official links and report which specialist guidance is unavailable.

## Project acceptance matrix

The following are recommended test scenarios, not claims that every app needs custom pose handling.

| Scenario | Pass condition |
|---|---|
| Outer display in both orientations | Primary actions, text, and dismissal fit |
| Open to inner display with a selected detail | Selection and back behavior remain coherent |
| Close while editing | Draft and focus are retained or deliberately restored |
| Partially fold with centered custom controls | Important controls remain reachable |
| Place the app on either side of Split View | Safe-area handling works on both edges |
| Resize with sheet/popover open and keyboard visible | No lost draft, orphaned anchor, or clipped actions |
| Accessibility Dynamic Type and right-to-left layout | Reading order and actions remain usable |
| Request another scene, then change display configuration | Unavailable requests are handled without losing work |
| Standard iPhone and iPad regression | Existing supported flows still work |

Record SDK/runtime, device or simulator, scenario, result, and evidence. If Device Hub or the required runtime is unavailable, mark those rows **not run**. Preview size overrides and source review are useful but do not simulate fold geometry, scene activation, or system bars.
