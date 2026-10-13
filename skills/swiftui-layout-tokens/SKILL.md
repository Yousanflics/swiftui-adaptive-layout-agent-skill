---
name: swiftui-layout-tokens
description: Improve SwiftUI content fit, spacing, typography, and adaptive components across iPhone, iPad, iPhone Duo, and resizable windows. Use for repeated layout constants, Dynamic Type failures, adaptive grids, or custom content near fold and reserved regions. Reuse the existing design system when present.
license: MIT
---


# SwiftUI Layout Tokens

Make layout rules consistent without changing the product's visual design unnecessarily. Compact and regular describe the current environment; neither is a device identity.

## Choose the smallest intervention

1. Inspect existing tokens, deployment target, and failing screens.
2. Use size classes for broad presentation choices and local container measurements for content fit. A narrow sidebar can sit within a regular scene.
3. Prefer flexible frames, wrapping, adaptive grids, `ViewThatFits`, or `AnyLayout` where supported. Account for Dynamic Type, localization, and available height as well as width.
4. Extract repeated values with the same semantic purpose. Preserve intentional values; do not snap padding to an arbitrary scale or mass-replace every number.
5. Migrate affected files and inspect the diff. Do not commit each file automatically.

## Spacing and density

Reuse the app's scale. If none exists, propose a small semantic vocabulary such as `screenInset`, `sectionGap`, and `controlGap`. Values in `references/density-table.md` are starting points, not Apple requirements or Duo breakpoints.

Apply screen insets at a known container boundary to avoid double padding. Do not convert reported screen pixels or diagonal inches to layout constants.

## Typography

Prefer semantic font styles for all readable UI, including badges and metadata. Use scaled custom sizes when the design requires them. Fixed-size icons or decorative artwork do not justify fixed-size text.

Read `references/typography-policy.md` before changing fonts. Verify accessibility sizes rather than assuming a token makes content accessible.

## Adaptive components

`references/adaptive-components.md` contains reusable component sketches. Adapt them to the project's state ownership and minimum OS. Branching between `HStack` and `VStack` can recreate stateful children; prefer `AnyLayout` when preserving identity matters.

For custom Duo content, read `references/duo-content-layout.md`. Decide whether the screen needs a native navigation container, a content arrangement, or a small displacement around reserved regions. Do not add hinge-angle breakpoints to ordinary layout.

## Verification

Test a narrow container, a wide container, compact height, long localized strings, and accessibility Dynamic Type. Keep input and scroll position intact during resize. Check foreground controls against each safe-area edge independently and confirm keyboard avoidance still works.

Document any deliberate content breakpoint and its rationale. Report unavailable simulator checks as pending; a preview at one fixed width is insufficient evidence of adaptation.
