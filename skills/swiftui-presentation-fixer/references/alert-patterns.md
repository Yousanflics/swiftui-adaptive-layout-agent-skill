# Alert and confirmation dialog patterns

Both APIs adapt automatically across iPhone and iPad. No size-class branching needed in the call site.

## Alert

```swift
.alert("Delete this file?", isPresented: $showing) {
    Button("Delete", role: .destructive) { delete() }
    Button("Cancel", role: .cancel) { }
} message: {
    Text("\"\(filename)\" will be permanently removed.")
}
```

- Title: ≤ 30 characters for iPhone safety
- Message: 2 lines max in body; if longer, present a sheet instead
- Up to 4 buttons; 3 is the practical max for usability

## Confirmation dialog

For destructive actions or multi-choice questions:

```swift
.confirmationDialog(
    "Move to Trash?",
    isPresented: $showing,
    titleVisibility: .visible
) {
    Button("Move to Trash", role: .destructive) { trash() }
    Button("Cancel", role: .cancel) { }
} message: {
    Text("You can recover this item from the Trash later.")
}
```

Behavior:
- iPhone: slides up from bottom as action sheet
- iPad: anchored popover near the triggering button

Use when:
- Action is destructive (delete, archive, sign out)
- Question has 3+ options
- User needs to see options before deciding

Use `.alert` instead when:
- Reporting an error (no choice, just OK)
- Yes/no with strong default
- Title is the entire question

## Roles matter

| Role | Effect |
|---|---|
| `.destructive` | Red text on iPhone, separate visual treatment on iPad |
| `.cancel` | Bold on action sheet; always rendered at the bottom on iPhone |
| (default) | Standard treatment |

Always provide a `.cancel` button for confirmation dialogs. Don't rely on swipe-to-dismiss.

## Text fields in alerts

```swift
.alert("Rename file", isPresented: $showing) {
    TextField("New name", text: $newName)
    Button("Rename") { rename() }
    Button("Cancel", role: .cancel) { }
}
```

Behavior on both platforms: text field appears between title and buttons. Keyboard auto-focuses. Works identically.

## Anti-patterns

### Using alert for complex content

```swift
// ❌ Alerts can't contain arbitrary views
.alert("Edit profile", isPresented: $showing) {
    Image("avatar")        // ignored
    TextField(...)         // works
    Slider(...)            // ignored
}
```

Use a `.sheet` for anything beyond text fields and buttons.

### Alert with 5+ actions

UX degrades fast. Two options:
1. Reduce to a primary "Choose..." button that opens a sheet
2. Use `Menu` if it's a single dropdown of options

### Confirmation dialog with destructive default

```swift
// ❌ Easy to tap by accident
.confirmationDialog("Delete?", isPresented: $showing) {
    Button("Delete", role: .destructive) { ... }   // first item
}
```

Order destructive actions after safer ones, or require explicit confirmation with a typed name for high-stakes actions.

### Stacking alerts

Showing alert B from inside alert A's action handler can produce undefined behavior. Dismiss alert A first, then show alert B on the next event loop tick:

```swift
Button("Delete") {
    showingDeleteAlert = false
    Task { @MainActor in
        try? await Task.sleep(for: .milliseconds(100))
        showingConfirmationAlert = true
    }
}
```

Better: use a single state machine that selects which alert to show.
