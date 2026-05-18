# Scene definitions reference

Complete patterns for the most common multi-window configurations.

## One-app-many-documents (Pages, Numbers style)

```swift
@main
struct DocumentApp: App {
    var body: some Scene {
        // Document picker / library
        WindowGroup("Library", id: "library") {
            DocumentLibraryView()
        }
        .defaultSize(width: 1000, height: 700)

        // Document editor — multiple instances
        WindowGroup("Document", id: "document", for: Document.ID.self) { $docID in
            if let docID {
                DocumentEditorView(documentID: docID)
            } else {
                ContentUnavailableView("Document not found", systemImage: "doc")
            }
        }
        .defaultSize(width: 900, height: 1100)
        .windowResizability(.contentMinSize)
    }
}
```

User flow:
1. Opens library window (main entry point)
2. Picks a document → opens editor window
3. Picks another document → opens second editor window
4. Both editors are independent; library remains open

## One-app-one-window-but-detail-popouts (Mail, Notes style)

```swift
@main
struct MailApp: App {
    var body: some Scene {
        // Primary inbox window
        WindowGroup("Inbox", id: "main") {
            InboxView()
        }

        // Detached message windows (Notes style "open note in own window")
        WindowGroup("Message", id: "message", for: Message.ID.self) { $messageID in
            if let messageID {
                MessageDetailView(messageID: messageID)
                    .frame(minWidth: 500, minHeight: 600)
            }
        }
        .defaultSize(width: 700, height: 800)
    }
}
```

## Reference + edit (CAD, IDE style)

```swift
@main
struct DesignApp: App {
    var body: some Scene {
        WindowGroup("Workspace", id: "main") {
            WorkspaceView()
        }

        // Floating utility windows
        WindowGroup("Color Picker", id: "color-picker") {
            ColorPickerWindow()
                .frame(width: 280, height: 360)
        }
        .defaultSize(width: 280, height: 360)
        .windowResizability(.contentSize)   // fixed size

        WindowGroup("Layers", id: "layers") {
            LayersPanelWindow()
        }
        .defaultSize(width: 320, height: 600)
    }
}
```

`.windowResizability(.contentSize)` locks the window to the content's intrinsic size — useful for utility panels that shouldn't be resizable.

## Single-window-with-modal-flow (most apps)

```swift
@main
struct SimpleApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
        }
    }
}
```

No multi-window. Use this when:
- The app's domain is single-task (one timer, one settings screen)
- Users have not asked for it
- The data model can't easily support concurrent windows

Don't add multi-window prematurely.

## Window state restoration

For `WindowGroup(for:)`, the value type's encoded representation is restored automatically:

```swift
struct Document: Identifiable, Codable, Hashable {
    let id: UUID
    let title: String
    let url: URL
}

// In the WindowGroup:
WindowGroup("Document", id: "document", for: Document.ID.self) { $docID in
    if let docID, let document = store.load(id: docID) {
        DocumentEditorView(document: document)
    } else {
        // Document was deleted while window was closed; show fallback
        ContentUnavailableView("Document no longer exists", systemImage: "doc.text")
    }
}
```

When the user closes and reopens the app, iPadOS reopens each previously-open window with its encoded value. If `store.load(id:)` returns nil (document was deleted externally), show a graceful fallback.

## Closing windows programmatically

```swift
@Environment(\.dismissWindow) private var dismissWindow

Button("Close") {
    dismissWindow(id: "document", value: doc.id)
}
```

This closes a specific window. Without `value:`, it closes all windows with that ID — usually not what you want.

## Window menu (Mac Catalyst / iPad with keyboard)

The system Window menu (⌘`) lists all open windows. The window title (`.navigationTitle`) is what appears there. Make titles informative.

For finer control on Catalyst:

```swift
.commands {
    CommandGroup(after: .windowArrangement) {
        Button("Bring All to Front") { /* ... */ }
            .keyboardShortcut("b", modifiers: [.command, .option])
    }
}
```

## Anti-patterns

### Too many window groups

Each `WindowGroup` is a top-level scene with its own state and lifecycle. Three or four is plenty. Twenty is unmanageable.

### Window group for non-window things

Don't define a `WindowGroup` for what should be a sheet or popover. Windows are for things the user might keep open while doing other work.

### Shared mutable state across windows without coordination

Two windows editing the same document without conflict resolution is a bug. Either:
- Use a proper sync layer (CRDTs, last-write-wins with timestamps)
- Lock the document when one window has it open
- Read-only secondary windows ("Document is open in another window. Editing here will conflict.")

### Forgetting iPhone fallback

`openWindow(id:value:)` silently does nothing on iPhone unless you provide an in-app navigation alternative. Always check size class and route accordingly.
