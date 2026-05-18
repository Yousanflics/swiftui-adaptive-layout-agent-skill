# Navigation decision tree

Use this to pick the right primitive for any navigation flow.

## Step 1: What's the flow shape?

### Single screen, no navigation
→ No `NavigationStack` needed. Just the view.

### Push-pop only (e.g., settings drill-in, signup flow)
→ `NavigationStack` on both platforms. No `RootContainer` needed.

```swift
NavigationStack {
    SettingsView()
}
```

Push-pop flows feel correct on iPad too (e.g., Settings.app on iPad uses a stack inside the right column).

### Master-detail (list → detail)
→ `RootContainer` with `NavigationStack` (compact) and `NavigationSplitView` (regular).

### Three-level (categories → items → detail)
→ Three-column `NavigationSplitView` on iPad, nested `NavigationStack` on iPhone. See `three-column-pattern.md`.

### Tabbed app with master-detail inside each tab
→ `TabView` at root with `.tabViewStyle(.sidebarAdaptable)`, `RootContainer` inside each tab.

### Tabbed app with mixed shapes (some tabs push-pop, others master-detail)
→ Same as above. Each tab independently picks its pattern.

## Step 2: What state is shared?

### Selection is local to one screen
→ Use `@State` inside that screen.

### Selection is shared between sidebar and detail (master-detail)
→ Lift to a parent `@Observable` or `@StateObject`. See `root-container-pattern.md`.

### Selection drives navigation across multiple screens (e.g., deep linking)
→ Lift to the app or scene root.

## Step 3: Deep linking?

If the app handles URLs that navigate to specific screens:

- Store the target in the lifted state object
- On iPad: setting the state updates the visible columns
- On iPhone: setting the state also appends to the `NavigationStack` path

```swift
func handle(url: URL) {
    if let messageID = MessageURL(url: url)?.messageID {
        state.selectedMessageID = messageID
        // On iPhone, also push
        if hSize == .compact {
            state.path.append(.message(messageID))
        }
    }
}
```

## Step 4: Multi-window (iPad only)?

If users will want to open multiple instances of a view:

- Use `WindowGroup(for:)` with a `Hashable` value type
- Pass the value via `openWindow(id:value:)`
- Each window gets its own state instance

See the `swiftui-multiwindow-setup` skill for details.

## Common mismatches

| Symptom | Cause | Fix |
|---|---|---|
| iPad shows blank gray right side on launch | No detail placeholder | Add `EmptyDetailView` in `NavigationSplitView`'s `detail:` |
| Tapping a row on iPad pushes detail instead of updating | Using `NavigationLink(value:)` inside `NavigationSplitView` sidebar | Use `Button` updating state, plus `.navigationDestination` only on iPhone |
| Selection lost after rotating iPad | Selection in `@State` of list view | Lift selection to parent observable |
| Custom side drawer animation breaks under Stage Manager | Reimplementing navigation | Migrate to `NavigationSplitView` |
| Deep link works on iPhone but not iPad | Path append only, no detail selection update | Update both `path` (iPhone) and selection state (iPad) |
| `NavigationStack` still pushes detail on iPad | `NavigationStack` is always push-pop, ignores size class | Use `RootContainer` to switch primitive |
