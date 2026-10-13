---
name: swiftui-navigation-adapter
description: Adapt SwiftUI navigation across compact and regular scenes, including iPhone Duo transitions. Use for NavigationView migrations, list-detail or three-column flows, state-preserving split navigation, and adaptive tabs or toolbars. Preserve existing routes and selection while implementing requested refactors.
license: MIT
---


# SwiftUI Navigation Adapter

Choose navigation by the feature's flow. Preserve state while the available space changes on iPhone, iPad, and iPhone Duo.

## Select a container

Read `references/navigation-decision-tree.md` for routing.

- Push-pop flow: keep `NavigationStack` at any width.
- List-detail flow: prefer one `NavigationSplitView` with `List(selection:)` and matching `NavigationLink(value:)` values. Let SwiftUI collapse it when needed.
- Three-level hierarchy: use the native three-column form; see `references/three-column-pattern.md`.
- Top-level sections: use `TabView`; adopt `.sidebarAdaptable` only where supported and appropriate. See `references/tab-bar-sidebar-adaptive.md`.

Do not wrap every feature in conditional stack/split branches. Replacing containers changes structural identity and can lose detail, input, or presentation state. `references/root-container-pattern.md` shows a stable root and explains when an explicit shell switch is justified.

## Refactor

1. Inspect deployment target, current routing, deep links, selection types, and restoration behavior.
2. Keep selection and paths at the lowest stable owner shared by their consumers, within the scene. Existing parent `@State` is valid; a new observable object is not mandatory.
3. Use one canonical selected ID. Bind the sidebar list and render detail from the same ID. Do not replace navigation links with buttons solely to support split selection.
4. Provide a useful unselected or deleted-item detail state. Gate `ContentUnavailableView` to iOS 17+ or use an older-compatible placeholder.
5. If separate shells are required, define route reconciliation on every transition and back action. Avoid unconditional path appends that duplicate a destination.
6. Retain existing public behavior and restrict changes to the requested flow.

## Duo navigation and bars

Keep navigation state above layout changes. Read `references/duo-navigation.md` when reviewing Duo bars, collapse/expand behavior, and selected-detail continuity. Standard containers provide adaptation; custom horizontal bars and oversized toolbar views need a targeted review.

Check new toolbar API declarations against the installed SDK and deployment target before adding them. A runtime availability check does not make an unknown symbol compile with an older SDK.

## Verification

Build the affected target when available, then exercise row selection, back navigation, deep links, unselected detail, and deleted selections. Repeat with detail open while resizing, rotating, and opening/closing Duo. Test toolbar actions in overflow and with VoiceOver. Test compact-height presentations separately from compact width.

Report static review and executed simulator checks separately. Do not promise automatic restoration: persistence, decoding, and invalid-item handling require explicit implementation and testing.
