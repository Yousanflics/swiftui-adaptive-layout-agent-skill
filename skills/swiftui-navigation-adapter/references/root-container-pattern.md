# RootContainer pattern

The full pattern for sharing a feature module across iPhone and iPad without per-platform forks.

## Goals

- Feature views never know which navigation shell they're in
- Selection state survives sidebar collapse on iPad
- Deep linking works identically on both platforms
- State restoration is automatic

## Anatomy

A feature module is a (sidebar, detail) pair plus a shared state object.

```swift
// 1. State — owned by the parent of RootContainer
@Observable final class InboxState {
    var selectedMessageID: Message.ID?
    var columnVisibility: NavigationSplitViewVisibility = .all
    var path: [InboxRoute] = []   // used only on iPhone
}

enum InboxRoute: Hashable {
    case message(Message.ID)
    case settings
}

// 2. Feature module exposes a sidebar and a detail
struct InboxFeature: View {
    @Bindable var state: InboxState

    var body: some View {
        RootContainer(
            columnVisibility: $state.columnVisibility,
            path: $state.path
        ) {
            MessageListView(state: state)
        } detail: {
            if let id = state.selectedMessageID {
                MessageDetailView(messageID: id)
            } else {
                EmptyMessageDetailView()
            }
        }
    }
}

// 3. RootContainer — the only place that knows about size classes
struct RootContainer<Sidebar: View, Detail: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    @Binding var columnVisibility: NavigationSplitViewVisibility
    @Binding var path: [InboxRoute]
    let sidebar: Sidebar
    let detail: Detail

    init(
        columnVisibility: Binding<NavigationSplitViewVisibility>,
        path: Binding<[InboxRoute]>,
        @ViewBuilder sidebar: () -> Sidebar,
        @ViewBuilder detail: () -> Detail
    ) {
        self._columnVisibility = columnVisibility
        self._path = path
        self.sidebar = sidebar()
        self.detail = detail()
    }

    var body: some View {
        if hSize == .regular {
            NavigationSplitView(columnVisibility: $columnVisibility) {
                sidebar
                    .navigationSplitViewColumnWidth(min: 280, ideal: 320, max: 400)
            } detail: {
                detail
            }
            .navigationSplitViewStyle(.balanced)
        } else {
            NavigationStack(path: $path) {
                sidebar
            }
        }
    }
}
```

## Why this works

- **Single source of truth.** Selection lives in `InboxState`, not in `MessageListView`. Both the list (for visual selection highlight) and the detail (for rendering) observe the same state.
- **Survives sidebar collapse.** When the user collapses the sidebar on iPad, `columnVisibility` updates but `selectedMessageID` stays — detail keeps rendering.
- **Deep linking is platform-agnostic.** A URL handler sets `state.selectedMessageID`. On iPad the detail column updates. On iPhone:

  ```swift
  .onChange(of: state.selectedMessageID) { _, newID in
      if hSize == .compact, let newID {
          state.path.append(.message(newID))
      }
  }
  ```

- **State restoration is free.** Conform `InboxState` properties to `Codable` and use `@SceneStorage` for the encoded state.

## Anti-patterns to avoid

### Storing selection in the list view

```swift
// ❌ Don't
struct MessageListView: View {
    @State private var selectedID: Message.ID?

    var body: some View {
        List {
            ForEach(messages) { message in
                NavigationLink(value: message.id) { ... }
            }
        }
    }
}
```

The selection is invisible to the detail column. Detail can't render selected message. Deep linking can't reach in.

### Mixing NavigationLink-value with NavigationSplitView selection

`NavigationLink(value:)` pushes onto a `NavigationStack`. It does NOT update a `NavigationSplitView` selection. If you have a list that needs to work both ways, use a `Button` that updates state directly:

```swift
Button {
    state.selectedMessageID = message.id
} label: {
    MessageRow(message: message)
}
```

Then on iPhone, observe state changes and push:

```swift
.navigationDestination(item: $state.selectedMessage) { message in
    MessageDetailView(message: message)
}
```

### Faking split view on iPhone

Custom side drawers, swipe-from-edge panels, and bottom sheets that try to be "iPad-like" on iPhone almost always feel wrong. iPhone users expect push-pop. Use the platform pattern.

### Using NavigationStack with .navigationDestination on iPad expecting split

```swift
// ❌ On iPad, this still stacks. Detail is pushed on top of list, not shown side-by-side.
NavigationStack(path: $path) {
    ListView()
        .navigationDestination(for: Message.self) { ... }
}
```

`NavigationStack` is always push-pop. For split-view behavior, use `NavigationSplitView`. The `RootContainer` pattern selects between them.

## Selection state for filterable lists

If the list is filterable (search, status filter), keep the filter state separate from selection:

```swift
@Observable final class InboxState {
    // Selection — shared with detail
    var selectedMessageID: Message.ID?

    // Filter — only the list cares
    var searchText: String = ""
    var statusFilter: MessageStatus? = nil

    // Sidebar visibility — only RootContainer cares
    var columnVisibility: NavigationSplitViewVisibility = .all
}
```

This keeps the state object cohesive while letting each consumer observe only what it needs.

## Testing the pattern

A `RootContainer` feature should be testable with no UI test:

```swift
@MainActor
func testSelectionFlowsToDetail() {
    let state = InboxState()
    state.selectedMessageID = Message.preview.id

    // Render detail in isolation, verify it shows the right message
    let detail = MessageDetailView(messageID: state.selectedMessageID!)
    // ... inspect via ViewInspector or snapshot
}
```

Because selection state is lifted, the detail view is testable without going through the navigation shell.
