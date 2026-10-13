# Sheet detent ownership and diagnosis

Configure detents on the view being presented:

```swift
.sheet(isPresented: $showing) {
    SheetContent()
        .presentationDetents([.medium, .large])
}
```

A modifier after `.sheet` applies to its presenter chain. Before moving it, check whether that presenter is itself inside another sheet; the modifier may intentionally configure the outer presentation.

## Diagnose

1. Inspect the complete closure and any custom presentation wrapper.
2. Identify which sheet owns the detents and selected-detent binding.
3. Check available height, actual adaptation, keyboard state, and supported detents.
4. Reproduce on the affected OS/runtime with a minimal screen before labeling an OS regression.

Earlier versions of this repository described a specific iOS 26 regression without a linked reproduction or official release note. Treat that attribution as unverified. Modifier ownership is the actionable check, not a claim that every full-height sheet has that bug.

Regex can locate candidates but cannot establish ownership of nested Swift closures. Inspect `.sheet` and `.presentationDetents` sites together; never relocate modifiers with a broad text replacement.

## Verify

Open the sheet on the reported configuration, change detents, show the keyboard, resize or rotate, then dismiss. Test compact height as well as width. Record observed behavior and runtime version. A source-only review cannot prove the sheet's rendered height.
