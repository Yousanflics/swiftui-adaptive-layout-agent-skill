# Three-column NavigationSplitView pattern

For category → item → detail flows (e.g., Mail-style: mailboxes → messages → message).

## Three-column initializer

```swift
NavigationSplitView(columnVisibility: $columnVisibility) {
    CategoriesView(selection: $state.selectedCategory)
        .navigationSplitViewColumnWidth(min: 200, ideal: 240, max: 280)
} content: {
    if let category = state.selectedCategory {
        ItemsView(category: category, selection: $state.selectedItemID)
            .navigationSplitViewColumnWidth(min: 280, ideal: 340, max: 420)
    } else {
        ContentUnavailableView("No category selected", systemImage: "folder")
    }
} detail: {
    if let itemID = state.selectedItemID {
        DetailView(itemID: itemID)
    } else {
        ContentUnavailableView("No item selected", systemImage: "doc.text")
    }
}
.navigationSplitViewStyle(.balanced)
```

The three-column style automatically:
- Shows all three columns on iPad Pro 13" landscape
- Collapses to two columns on iPad portrait (sidebar becomes a toggle)
- Collapses to single column on iPhone (stack-based navigation)

## State shape

```swift
@Observable final class ThreeColumnState {
    var selectedCategory: Category?
    var selectedItemID: Item.ID?
    var columnVisibility: NavigationSplitViewVisibility = .all
}
```

When the user picks a new category, clear the item selection to avoid stale state:

```swift
.onChange(of: state.selectedCategory) {
    state.selectedItemID = nil
}
```

## Behavior across size classes

### iPad Pro landscape (regular width)
All three columns visible. Sidebar can be toggled.

### iPad portrait (regular width but narrow)
Two columns visible. Sidebar slides over when toggled. The `.balanced` style decides which two are visible.

### iPad in 1/2 Split View or Stage Manager narrow
Behaves like iPhone (compact). Single column with stack-based navigation.

### iPhone
Single column. Navigation flows as: categories → items → detail, all stacked.

For iPhone, the three-column initializer still works but renders as a stack. No `RootContainer` branching needed if you use the three-column initializer everywhere.

## Sidebar style

For mail-like apps, use `.sidebar` list style on the categories column:

```swift
CategoriesView()
    .listStyle(.sidebar)
```

This gives the iOS-native sidebar look (compact rows, section headers, accent on selection).

## Limitations

- Three-column on iPhone landscape: still single column. iPhone Pro Max landscape has space for two columns but SwiftUI doesn't render them by default.
- The middle column (`content:`) doesn't have its own sidebar toggle button; you can toggle the leading sidebar only.
- `.navigationSplitViewColumnWidth` is a *suggestion*. SwiftUI may override based on available width.

## Anti-patterns

### Mixing two- and three-column initializers in the same feature

Pick one. If a feature has three levels, use three columns throughout — don't have some screens use the two-column initializer.

### Using `NavigationLink` inside the categories column

Don't. Use `Button` or the `selection:` binding. `NavigationLink` would push onto a stack inside that column, which is not what you want.

### Forgetting to clear downstream selection on upstream change

If the user picks category B while item X (which belongs to category A) is selected, the detail still shows item X. Clear `selectedItemID` when `selectedCategory` changes.
