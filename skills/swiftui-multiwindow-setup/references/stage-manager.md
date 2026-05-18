# Stage Manager handling

Stage Manager (iPadOS 16+) lets users resize windows arbitrarily, overlap windows, and switch between groups of windows. SwiftUI multi-window apps must handle the edge cases gracefully.

## What changes under Stage Manager

- Window width can be anywhere from ~600pt up to full-screen
- Window aspect ratio can be portrait, landscape, or anywhere in between
- Multiple apps can overlap (your window is partially obscured)
- The user can hold and drag your window edges to resize live

## Minimum window size

Set explicit minimums so the user can't resize past your layout's breaking point:

```swift
WindowGroup("Editor", id: "editor", for: Document.ID.self) { $docID in
    EditorView(documentID: docID)
        .frame(minWidth: 600, minHeight: 700)
}
.defaultSize(width: 900, height: 1100)
.windowResizability(.contentMinSize)
```

`.windowResizability(.contentMinSize)` respects the content's `minWidth`/`minHeight`. Without it, the user can drag below your minimum and break layout.

`.windowResizability(.contentSize)` locks to intrinsic content size (no resize). Use for utility panels.

## Size class still matters

Even with explicit window sizing, `horizontalSizeClass` is still your primary signal:

- Stage Manager window narrower than ~768pt → `compact`
- Stage Manager window wider → `regular`

Your `RootContainer` already handles this. Don't add Stage-Manager-specific code paths.

## Live resize feedback

While the user drags to resize, the view rebuilds many times. Make sure:

- View hierarchy is stable (no creating/destroying child views on every size change)
- Computed `body` is fast (avoid expensive calculations)
- Animations don't fire on every resize tick

```swift
// ❌ Causes animation on every resize tick
var body: some View {
    if horizontalSizeClass == .regular {
        WideLayout()
            .transition(.opacity)
    } else {
        NarrowLayout()
            .transition(.opacity)
    }
}

// ✅ Just switch, no animation
var body: some View {
    if horizontalSizeClass == .regular {
        WideLayout()
    } else {
        NarrowLayout()
    }
}
```

## Two-windows-of-the-same-app

A user can place two windows of your app side by side. State coordination:

```swift
// Each window has its own scene-local state
@SceneStorage("editor.zoomLevel") private var zoomLevel: Double = 1.0

// Persistent state through the store (shared)
@Environment(\.documentStore) private var store

// If both windows edit the same document...
// Decide: lock, last-write-wins, or merge.
```

Show a banner when the same document is open in another window:

```swift
if store.windowsOpenForDocument(id) > 1 {
    Label("This document is open in another window", systemImage: "exclamationmark.triangle")
        .foregroundStyle(.orange)
        .padding(Spacing.sm)
        .background(.regularMaterial, in: .rect(cornerRadius: 8))
}
```

## External display

Stage Manager supports extended display. Your app may run on the iPad screen AND on an external monitor. SwiftUI handles this via separate scenes:

```swift
// Default Scene runs on whichever display the user puts it on.
// To respond to display changes:
.onChange(of: scenePhase) { _, newPhase in
    if newPhase == .active {
        // Re-check available width, may have changed display
    }
}
```

External displays often have very different sizes (1080p, 4K). Your minimums must work on the smallest target.

## Stage Manager mode detection

There's no direct API to detect "is Stage Manager on?". Don't write code that branches on Stage Manager — handle the size class signal instead.

If you need to detect free-resize capability (sometimes useful for showing "drag here to resize" hints), check whether `UIScene.activationConditions` is supported via runtime feature detection.

## Testing checklist

Before shipping multi-window:

- [ ] Open window, resize to minimum width — layout doesn't break
- [ ] Resize to minimum height — vertical layout adapts
- [ ] Resize from regular to compact width — split view collapses to stack
- [ ] Resize back to regular — split view returns
- [ ] Open two windows of the same document — both show correct data
- [ ] Edit in window A, observe window B updates (or shows conflict)
- [ ] Close window A — window B remains functional
- [ ] Force-quit app, reopen — all windows restore to previous size and position
- [ ] Use external display — app runs correctly on external monitor

## Anti-patterns

### Hard-coded window width assumptions

```swift
// ❌ "It's an iPad, must be at least 1024pt wide"
if window.size.width > 1024 { showThreeColumn() }
```

Stage Manager makes this false. Use `horizontalSizeClass` and `.navigationSplitViewStyle(.balanced)` and let SwiftUI handle it.

### Custom resize handling

Don't implement `UIScene` resize delegates and try to coordinate SwiftUI layout from there. SwiftUI's environment-based size class signal is the right abstraction.

### Refusing to support Stage Manager

Some apps lock to fixed sizes. This usually means a worse user experience. Embrace adaptive layout; the right design adapts.
