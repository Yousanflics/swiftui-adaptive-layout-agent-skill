---
name: swiftui-navigation-adapter
description: Refactor SwiftUI navigation to support both iPhone (NavigationStack) and iPad (NavigationSplitView) from a shared codebase. Use this skill when the user asks to "add iPad split view", "convert NavigationView", "make navigation universal", "refactor to NavigationSplitView", introduce a RootContainer pattern, or fix master-detail flows that don't work correctly on iPad. Also use when migrating from deprecated NavigationView to the iOS 16+ navigation APIs. This skill applies actual code changes — use it only after the user has reviewed the audit findings and approved a refactor.
license: MIT
---

# SwiftUI Navigation Adapter

Refactor navigation code to share a single feature implementation across iPhone (compact, push-pop) and iPad (regular, split-view) form factors.

## Core pattern: RootContainer

Every feature module gets wrapped in a container that picks the navigation shell based on size class. Feature modules are navigation-agnostic.

```swift
struct RootContainer<Sidebar: View, Detail: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let sidebar: Sidebar
    let detail: Detail

    init(@ViewBuilder sidebar: () -> Sidebar, @ViewBuilder detail: () -> Detail) {
        self.sidebar = sidebar()
        self.detail = detail()
    }

    var body: some View {
        if hSize == .regular {
            NavigationSplitView {
                sidebar
            } detail: {
                detail
            }
            .navigationSplitViewStyle(.balanced)
        } else {
            NavigationStack { sidebar }
        }
    }
}
```

On iPhone, only the sidebar is rendered as the root. Push-to-detail uses `NavigationLink` or `navigationDestination(for:)` within the sidebar's `NavigationStack`. On iPad, both columns render.

See `references/root-container-pattern.md` for the full pattern including selection state lifting.

## When to use which navigation primitive

`references/navigation-decision-tree.md` covers every case. Quick summary:

- **Push-pop flow only** (e.g., a simple settings screen) → `NavigationStack` on both platforms, no `RootContainer` needed.
- **Master-detail flow** (list → detail) → `RootContainer` wrapping `NavigationStack` (compact) and `NavigationSplitView` (regular).
- **Three-level hierarchy** (category → list → detail) → `NavigationSplitView` with three columns on iPad, nested `NavigationStack` on iPhone.
- **Tabbed app with mixed flows** → `TabView` at root with `.tabViewStyle(.sidebarAdaptable)`, each tab uses the appropriate pattern internally.

## Refactoring workflow

When the user wants to convert an existing flow:

1. **Identify the flow shape.** Read the existing code. Is it push-pop, master-detail, or three-level?

2. **Lift selection state out of the list view.** If the list view holds `@State var selected: Item?`, move it to a parent `@Observable` or `@StateObject`.

   ```swift
   @Observable final class FeatureState {
       var selectedItemID: Item.ID?
   }
   ```

3. **Wrap with RootContainer.** Replace the existing `NavigationView` or `NavigationStack` with:

   ```swift
   RootContainer {
       ListView(state: state)
   } detail: {
       if let id = state.selectedItemID, let item = items.first(where: { $0.id == id }) {
           DetailView(item: item)
       } else {
           EmptyDetailView()
       }
   }
   ```

4. **Update the list to drive selection through the lifted state.** Replace `NavigationLink` value-based push with selection-based:

   ```swift
   // Before
   NavigationLink(value: item) { Row(item: item) }

   // After (works for both push and split-view selection)
   Button { state.selectedItemID = item.id } label: { Row(item: item) }
       .listRowBackground(state.selectedItemID == item.id ? Color.accentColor.opacity(0.2) : Color.clear)
   ```

   On iPhone, augment with a `navigationDestination`:
   ```swift
   .navigationDestination(item: $state.selectedItem) { item in
       DetailView(item: item)
   }
   ```

5. **Add a placeholder detail view.** `EmptyDetailView` should not be literally empty — show app branding or a "Select an item" hint:

   ```swift
   struct EmptyDetailView: View {
       var body: some View {
           ContentUnavailableView(
               "No item selected",
               systemImage: "doc.text",
               description: Text("Choose an item from the list to view its details.")
           )
       }
   }
   ```

6. **Verify on both form factors.** Build and run on an iPhone simulator and iPad simulator. Verify:
   - iPhone: tap row pushes detail, back button works
   - iPad portrait: tap row updates detail column
   - iPad Split View 1/3 width: falls back to push-pop (because horizontalSizeClass is compact)

## Three-column patterns

For Categories → Items → Detail flows on iPad, use the three-column `NavigationSplitView` initializer. See `references/three-column-pattern.md`.

## Tab bar adoption

For apps with multiple top-level sections, use `.tabViewStyle(.sidebarAdaptable)`. This:
- Renders a bottom tab bar on iPhone
- Promotes to a sidebar (or top-floating pill) on iPad automatically

See `references/tab-bar-sidebar-adaptive.md` for the iOS 26 / Liquid Glass details.

## What this skill does NOT do

- It does not change visual design — only navigation structure.
- It does not modify business logic — only view containers and selection state.
- It does not introduce dependencies — uses only SwiftUI primitives.
- It does not refactor without an approved plan — always confirm with the user before making structural changes.
