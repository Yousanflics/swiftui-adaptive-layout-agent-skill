# Scene definitions and routing

Use the app's existing lifecycle and configuration. The sketches below require the corresponding SwiftUI scene APIs; verify availability against the project's SDK and deployment target.

## Value-based document scene

```swift
WindowGroup("Document", id: "document", for: UUID.self) { $documentID in
    if let documentID {
        DocumentEditor(documentID: documentID)
    } else {
        Text("Choose a document")
    }
}
```

`DocumentEditor` is an app-defined view that loads the ID and handles deleted or unavailable data. Prefer stable IDs over encoding a full document into scene identity. Scene values must conform to `Codable` and `Hashable`.

Merge `UIApplicationSupportsMultipleScenes` into the app's existing effective scene configuration when multiple instances are required. Do not erase existing scene roles or configurations. A single primary `WindowGroup` may be sufficient if each instance has the same root experience.

## Capability-aware action

```swift
@Environment(\.supportsMultipleWindows) private var supportsMultipleWindows
@Environment(\.openWindow) private var openWindow

// Inside an app-defined view, with documentID and openInCurrentScene supplied:
Button("Open") {
    if supportsMultipleWindows {
        openWindow(id: "document", value: documentID)
    } else {
        openInCurrentScene(documentID)
    }
}
```

This expresses a capability-based choice, not a guarantee of activation. Duo availability may change; read `duo-scenes.md` for request-time handling. Keep current-scene navigation available if a new scene cannot be created. Match the action's value type and ID to the declaration.

## State and restoration

Give each scene its own navigation, selection, and draft owner. Use supported `@SceneStorage` values for small restorable preferences; persist documents through the existing store. Decode and validate routes deliberately. Test restoration rather than promising every window's size, position, or content is restored automatically.

If two scenes edit the same entity, choose a conflict strategy that matches the data model. Do not add a generic last-write-wins rule without understanding possible data loss.

## Closing and naming

Use descriptive titles derived from content. Check the scope of a dismissal request: group ID alone can affect more than one instance, while a value may identify matching scenes. Verify behavior on supported runtimes before exposing destructive close-all actions.

## Boundaries

Do not create a new scene type for every sheet or inspector. Avoid fixed desktop-size utility windows in shared iPhone/iPad scenes. A multi-window request does not imply a request for external-display or camera-accessory features.
