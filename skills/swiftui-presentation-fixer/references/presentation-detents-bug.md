# The .presentationDetents placement bug (iOS 26)

> **Status:** empirical observation, not an officially documented breaking change. Reports collected from developers upgrading apps to iOS 26; reproduce in your own project before treating as load-bearing. If Apple has since published a release note or filed radar covering this, update this file with the citation.

This has been a recurring source of "my sheet is broken" reports after upgrading to iOS 26. It is subtle because:

- The compiler accepts both placements
- Runtime gives no warning
- iOS 17 / iOS 18 appeared to accept the wrong placement and render correctly anyway

## What's broken

```swift
struct ContentView: View {
    @State private var showing = false

    var body: some View {
        Button("Show") { showing = true }
            .sheet(isPresented: $showing) {
                SheetContent()
            }
            .presentationDetents([.medium])   // ← outside the sheet content
    }
}
```

On iOS 26, this sheet has been observed to render full-height rather than at the requested detent — `.presentationDetents` appears to be ignored because it's attached to the `Button`'s view chain, not the sheet's content view.

## What works

```swift
struct ContentView: View {
    @State private var showing = false

    var body: some View {
        Button("Show") { showing = true }
            .sheet(isPresented: $showing) {
                SheetContent()
                    .presentationDetents([.medium])   // ← inside the sheet content
            }
    }
}
```

The `.presentationDetents` is now on the `SheetContent` view, which is what gets presented as the sheet. iOS reads it correctly.

## Why iOS 17/18 appeared to work

A plausible explanation (not confirmed by Apple): SwiftUI in iOS 17/18 may have lifted `.presentationDetents` from the presenter view's chain into the sheet's environment, which would have masked the misuse. Whatever the internal mechanism, the practical observation is that the same code that rendered correctly on 17/18 stopped honoring detents on 26.

Other presentation modifiers — `.presentationBackgroundInteraction`, `.presentationCompactAdaptation`, `.presentationCornerRadius` — have always required content-side placement, and Apple's documentation has consistently shown the content-side form. Treat content-side placement as the only supported form.

## Detection in existing code

To find all instances in a codebase:

```bash
rg --type swift -nU '\.sheet\([^)]*\)\s*\{[^{}]*\}\s*\.presentationDetents'
```

This regex finds `.sheet(...) { ... } .presentationDetents` — the broken pattern. The correct pattern would have `.presentationDetents` inside the closure braces.

Verify each match by reading the surrounding context. Edge cases:
- Multi-line sheet closures may not match the single-line regex. Use a multi-line scan.
- Chained on a custom view wrapper rather than `.sheet` directly. Check whether the wrapper applies a sheet internally.

## Other modifiers with the same content-side requirement

These all need to be inside the sheet content, not on the presenter:

- `.presentationDetents([...])`
- `.presentationDragIndicator(_:)`
- `.presentationBackgroundInteraction(_:)`
- `.presentationCornerRadius(_:)`
- `.presentationCompactAdaptation(_:)`
- `.presentationBackground(_:)`
- `.interactiveDismissDisabled(_:)` — wait, this one is fine either place. Actually, `.interactiveDismissDisabled` works on either the presenter or the content. To be consistent, put it on the content too.

The rule of thumb: anything starting with `.presentation` belongs inside the sheet content closure.

## Migration script

If you have many sites to fix, this Swift-aware sed approach helps as a starting point (always review the diff):

```bash
# Find candidates (does not auto-fix; output is for review)
rg --type swift -nU --pcre2 '\.sheet\((?:[^)]+)\)\s*\{[\s\S]*?\}\s*\.presentationDetents'
```

A proper fix requires moving the modifier inside the closure, which is hard to do safely with sed. Use the audit output and fix by hand or via an LSP-aware refactor tool.

## Testing

A unit test cannot easily verify sheet height. The best verification is:

1. Build and run on an iOS 26 simulator
2. Trigger the sheet
3. Confirm the sheet appears at the specified detent (e.g., half-height for `.medium`)

For regression prevention, add a snapshot test of the screen with the sheet open if you have a snapshot test suite.
