# Three-column navigation

Use one `NavigationSplitView` for category → item → detail flows. The following sketch uses application-defined views and state; `ContentUnavailableView` and Observation require iOS 17+ or alternatives for older targets.

```swift
NavigationSplitView(columnVisibility: $columnVisibility) {
    CategoriesView(selection: $state.selectedCategoryID)
} content: {
    if let categoryID = state.selectedCategoryID {
        ItemsView(categoryID: categoryID, selection: $state.selectedItemID)
    } else {
        ContentUnavailableView("Choose a category", systemImage: "folder")
    }
} detail: {
    if let itemID = state.selectedItemID {
        DetailView(itemID: itemID)
    } else {
        ContentUnavailableView("Choose an item", systemImage: "doc.text")
    }
}
```

Inside each list column, use matching `List(selection:)` and `NavigationLink(value:)` ID types. Navigation links are supported here; replacing them with buttons is not a prerequisite for split navigation.

## Selection

Keep both selected IDs at a stable parent. When the category changes, clear or reconcile an item that no longer belongs to it. Deep links should resolve category and item together so that a category observer does not discard the requested item.

## Visibility

The system decides which columns tile, overlay, or collapse based on available space and configuration. Do not promise a fixed column count for a device model, portrait mode, or Split View fraction. Column width preferences are proposals rather than guaranteed physical dimensions.

## Verify

Navigate through all three levels, go back in compact presentation, and resize with the detail selected. Test deep links into an item, deleted categories, and restoration. For Duo, repeat while opening and closing the display; native adaptation should not require a separate phone hierarchy.
