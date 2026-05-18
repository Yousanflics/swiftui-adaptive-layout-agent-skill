---
name: swiftui-multiwindow-setup
description: Add multi-window support to a SwiftUI iPad app. Use this skill when the user asks to "support multiple windows", "open in new window", "add scene definitions", "support Stage Manager", or wants to let iPad users have multiple instances of a view open simultaneously. Also use when migrating from a single-WindowGroup app to a multi-window setup. This skill modifies App definitions, Info.plist requirements, and adds context menu actions for opening new windows.
license: MIT
---

# SwiftUI Multi-Window Setup

Add iPad multi-window support so users can keep multiple views open simultaneously — essential for productivity, reference, and "compare two things side by side" workflows.

## Scope check first

Multi-window is iPad-only. On iPhone, `openWindow` calls fall back to in-app navigation. Make sure the feature genuinely benefits from multi-window before adding the plumbing — it has non-trivial cost in state management and testing.

Good candidates:
- Document-style apps (open two documents)
- Reference + edit (look at one thing while editing another)
- Comparison flows (compare two items)
- Long-running tools (checklist visible while doing other work)

Poor candidates:
- Single-flow apps (one task at a time)
- Heavy state apps where two windows would cause conflicts

## Info.plist requirement

```xml
<key>UIApplicationSceneManifest</key>
<dict>
    <key>UIApplicationSupportsMultipleScenes</key>
    <true/>
    <key>UISceneConfigurations</key>
    <dict/>
</dict>
```

Without `UIApplicationSupportsMultipleScenes`, calling `openWindow` opens a duplicate of the main scene instead of an independent window.

## Scene definitions

```swift
@main
struct MyApp: App {
    var body: some Scene {
        // Primary window — full app
        WindowGroup("My App", id: "main") {
            RootView()
        }

        // Per-document detail windows
        WindowGroup("Document", id: "document", for: Document.ID.self) { $docID in
            if let docID {
                DocumentView(documentID: docID)
            } else {
                ContentUnavailableView("Document not found", systemImage: "doc")
            }
        }
        .defaultSize(width: 700, height: 900)
        .windowResizability(.contentMinSize)

        // Quick utility windows
        WindowGroup("Inspector", id: "inspector") {
            InspectorWindow()
        }
        .defaultSize(width: 400, height: 600)
    }
}
```

See `references/scene-definitions.md` for the full pattern including state restoration.

## Opening new windows

```swift
@Environment(\.openWindow) private var openWindow

Button("Open in New Window", systemImage: "rectangle.badge.plus") {
    openWindow(id: "document", value: document.id)
}
```

Add to context menus on list rows:

```swift
DocumentRow(document: doc)
    .contextMenu {
        Button("Open in New Window", systemImage: "rectangle.badge.plus") {
            openWindow(id: "document", value: doc.id)
        }
    }
```

On iPhone, this call is a no-op unless you provide an in-app fallback. Detect and handle:

```swift
@Environment(\.horizontalSizeClass) private var hSize

Button("Open") {
    if hSize == .regular {
        openWindow(id: "document", value: doc.id)
    } else {
        navigationPath.append(.document(doc.id))
    }
}
```

## State per scene

Each scene gets its own UI state via `@SceneStorage`. Persistent data still goes through the data layer (shared).

```swift
struct DocumentView: View {
    let documentID: Document.ID

    @SceneStorage("document.zoomLevel") private var zoomLevel: Double = 1.0
    @SceneStorage("document.selectedTab") private var selectedTab: Tab = .preview
    @SceneStorage("document.scrollOffset") private var scrollOffset: Double = 0

    @Environment(\.documentStore) private var store

    var body: some View {
        // Shared data from store, per-scene UI state from @SceneStorage
        ...
    }
}
```

`@SceneStorage` keys are namespaced per scene automatically. Two open documents have independent zoom levels.

Don't use `@AppStorage` for state that should differ per scene — it shares across all scenes.

## Window-specific titles

```swift
DocumentView(documentID: documentID)
    .navigationTitle(document?.title ?? "Document")
```

The window title appears in:
- Stage Manager card label
- ⌘-Tab switcher
- Window menu (with hardware keyboard)

Make titles informative. "Document" is useless when three documents are open; "Q4 Sales Report" identifies which one.

## Stage Manager considerations

Users will resize windows arbitrarily under Stage Manager. Set minimum sizes:

```swift
WindowGroup("Document", id: "document", for: Document.ID.self) { $docID in
    DocumentView(documentID: docID)
        .frame(minWidth: 600, minHeight: 700)
}
.defaultSize(width: 800, height: 1000)
.windowResizability(.contentMinSize)
```

`.windowResizability(.contentMinSize)` makes the window honor the content's minimum frame. Below the minimum, the window can't be resized smaller.

See `references/stage-manager.md` for edge cases.

## Codable scene values

For `WindowGroup(for:)` to work with state restoration, the value type must be `Codable` + `Hashable`:

```swift
struct DocumentID: Codable, Hashable {
    let rawValue: UUID
}
```

iPadOS encodes the scene values automatically and restores them after relaunch.

## Multi-window setup workflow

When asked to add multi-window:

1. **Confirm scope.** What entity gets its own window? Document, conversation, item, dashboard? Pick one or two — don't proliferate window groups.
2. **Add Info.plist entries.** Verify `UIApplicationSupportsMultipleScenes` is `true`.
3. **Define WindowGroups in App.** One per window type.
4. **Add context menu actions.** "Open in New Window" on the relevant list/detail views.
5. **Audit state usage.** Anything that should differ per scene → `@SceneStorage`. Anything shared → through the data layer.
6. **Test relaunch.** Open multiple windows, force-quit, relaunch. Windows should restore.
7. **Test Stage Manager.** Resize windows, verify layouts hold up to minimum sizes.

## What this skill does NOT do

- Doesn't migrate state from `@AppStorage` to `@SceneStorage` blindly — that requires understanding what's app-wide vs window-local
- Doesn't add multi-window when the app's data model can't support concurrent edits — fix the data layer first
- Doesn't add window groups proactively without user confirmation — each window group adds complexity
