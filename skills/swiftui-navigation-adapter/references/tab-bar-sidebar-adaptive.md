# Adaptive tabs and sidebars

Use top-level tabs for peer sections. Keep navigation inside each tab appropriate to that feature's flow. Adopt the iOS 18+ `Tab` and `.sidebarAdaptable` APIs only with a suitable deployment or availability strategy; retain working older-OS tabs where needed.

```swift
// iOS 18+; root views are supplied by the app.
TabView {
    Tab("Home", systemImage: "house") { HomeRoot() }
    Tab("Library", systemImage: "books.vertical") { LibraryRoot() }
}
.tabViewStyle(.sidebarAdaptable)
```

A tab sidebar selects top-level sections. An internal `NavigationSplitView` selects content within one section; they are different levels and can coexist. Test the resulting layout in constrained space before forcing additional columns.

## Placement and identity

Do not encode bottom-bar versus sidebar placement from device identity. On Duo, bars can use another axis; see `duo-navigation.md`. Keep selection values and customization identifiers stable when visible sections change. Preserve sensible routing for sections unavailable due to account state.

## Appearance

Prefer SwiftUI styling such as `.tint` when it meets the design. Scope UIKit appearance changes carefully and verify selected/unselected states in the affected OS. Do not treat partial appearance configuration as proof of a universal Liquid Glass bug without reproduction.

## Verification

Switch tabs, follow a deep link, restore a selected tab, and resize with detail open. Check narrow windows, toolbar overflow, large text, and keyboard/VoiceOver access. A valid design may use ordinary tabs without a sidebar; do not force sidebar adaptation on every app.
