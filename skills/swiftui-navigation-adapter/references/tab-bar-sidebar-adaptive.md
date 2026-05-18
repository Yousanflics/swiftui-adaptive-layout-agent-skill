# Tab bar sidebar-adaptive pattern (iOS 18+)

Use `TabView` + `.tabViewStyle(.sidebarAdaptable)` for any app with multiple top-level sections. This is the modern API; do not use `UITabBarController` directly.

## Basic structure

```swift
TabView {
    Tab("Home", systemImage: "house") { HomeRoot() }
    Tab("Library", systemImage: "books.vertical") { LibraryRoot() }
    Tab("Search", systemImage: "magnifyingglass", role: .search) { SearchRoot() }

    TabSection("More") {
        Tab("Settings", systemImage: "gear") { SettingsRoot() }
        Tab("About", systemImage: "info.circle") { AboutRoot() }
    }
}
.tabViewStyle(.sidebarAdaptable)
```

What `.sidebarAdaptable` does:
- **iPhone**: renders a bottom tab bar
- **iPad**: promotes the tabs to a sidebar at left (or a top-floating pill, depending on iOS version and content)
- Items in a `TabSection` appear as secondary items in the sidebar but collapse into a "More" tab on iPhone

## The .search role

`Tab(..., role: .search)` gets special treatment — it appears in the standard search position (rightmost on iPhone, top on iPad) and is recognized by accessibility as the search action.

## Per-tab navigation

Inside each tab, use the appropriate navigation primitive for that tab's flow:

```swift
struct LibraryRoot: View {
    @State private var state = LibraryState()

    var body: some View {
        // Master-detail flow inside this tab
        RootContainer(
            columnVisibility: $state.columnVisibility,
            path: $state.path
        ) {
            BookListView(state: state)
        } detail: {
            if let id = state.selectedBookID {
                BookDetailView(bookID: id)
            } else {
                EmptyBookDetailView()
            }
        }
    }
}
```

**Do not** nest a `NavigationSplitView` directly inside each tab if you're using `.sidebarAdaptable` — on iPad, the sidebar promotion already handles the master column. Use `RootContainer` so the tab's content is just a single column on iPad (right side of the sidebar) and a stack on iPhone.

Wait, this needs clarification. The iPad sidebar promotion is for the tabs themselves, not for the content within a tab. Each tab can still have its own internal `NavigationSplitView`. The structure on iPad becomes:

```
┌──────────────┬─────────────┬───────────────┐
│ Tab sidebar  │ List column │ Detail column │
│ (Home,       │ (Books in   │ (Selected     │
│  Library,    │  Library)   │  book)        │
│  Search)     │             │               │
└──────────────┴─────────────┴───────────────┘
```

This is the Mail.app pattern. It looks correct and works well, but be aware of horizontal space — on iPad mini portrait you may want to skip the internal split and just stack within the tab.

## iOS 26 / Liquid Glass care

`.sidebarAdaptable` handles Liquid Glass appearance correctly when you don't fight it. Avoid:

- Setting `UITabBar.appearance().backgroundColor` directly — overrides Liquid Glass material
- Setting `UITabBarItemAppearance` for only one state (normal or selected) — causes broken intermediate appearance
- Using `Color.accentColor` overrides at the tab bar level — let SwiftUI inherit from the environment

If you must customize tab bar tint:

```swift
TabView { ... }
    .tabViewStyle(.sidebarAdaptable)
    .tint(.orange)   // applied via SwiftUI environment, respects Liquid Glass
```

`.tint(_:)` is the SwiftUI way. Do not reach for `UITabBar.appearance()` unless `.tint` is genuinely insufficient.

## Customization (iOS 18+)

Allow users to rearrange tabs:

```swift
TabView { ... }
    .tabViewStyle(.sidebarAdaptable)
    .tabViewCustomization($customization)

@AppStorage("tabCustomization") private var customization = TabViewCustomization()
```

This persists user-rearranged order. Useful for apps with many tabs.

## When NOT to use TabView

- Single-section app → just one screen, no tabs needed
- Wizard or onboarding flow → `NavigationStack` with progress indicator
- App with one primary flow and a settings page → push settings, don't tab to it
- More than ~6 top-level sections → reconsider information architecture, tabs become cluttered

## Anti-patterns

### Putting `NavigationSplitView` directly inside `Tab`'s closure with sidebarAdaptable

```swift
// ❌ Conflicts with sidebar promotion
Tab("Library", systemImage: "books.vertical") {
    NavigationSplitView { ... } detail: { ... }
}
```

Use `RootContainer` so it falls back to `NavigationStack` on compact, and the iPad sidebar promotion still works correctly.

Actually, the above pattern *can* work — `NavigationSplitView` inside a tab on iPad produces a 3-column layout (tab sidebar + master + detail). If that's what you want for this specific tab, it's fine. Just be aware of horizontal space and test on iPad mini.

### `.tabViewStyle(.page)` for primary navigation

`.page` is for paginated content (image carousels, onboarding pages). Don't use it for the main app sections.

### Hiding tabs based on state

```swift
TabView {
    if isPro {
        Tab("Pro Features") { ... }
    }
    Tab("Home") { ... }
}
```

This works but the tab indices shift, breaking deep links and customization. Better: show the tab always, gate the *content* behind the entitlement check.
