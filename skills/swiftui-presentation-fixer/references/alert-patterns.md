# Alert and confirmation dialog patterns

Use native alerts and confirmation dialogs across iPhone, iPad, and Duo. Keep the presentation owner stable while its container changes.

## Alert

```swift
.alert("Delete this file?", isPresented: $showing) {
    Button("Delete", role: .destructive) { delete() }
    Button("Cancel", role: .cancel) { }
} message: {
    Text("\"\(filename)\" will be permanently removed.")
}
```

- Use a concise, localized title and a message that explains the decision.
- Prefer a small number of clear actions. Use a sheet or menu when the choice is too complex.
- Verify text fit and action access at larger text sizes; character counts are not a layout guarantee.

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
- Presentation depends on the current environment.
- Keep the source anchor valid when the scene changes size or bars move.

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
| `.destructive` | Marks an action as destructive for system presentation |
| `.cancel` | Identifies the cancellation action; placement is system-managed |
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

Verify focus, keyboard, and cancellation on each supported configuration. Do not rely on identical placement across environments.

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

### Destructive choices

Use the destructive role and clear action labels. Preserve a cancellation path and follow the product's confirmation requirements; do not add typed-name confirmation to routine actions automatically.

### Stacking alerts

Avoid chaining independent presentation booleans or relying on arbitrary delays. Model the flow as one presentation state, and coordinate the next step with the current presentation's lifecycle. Verify rapid taps, cancellation, and resize while presented.
