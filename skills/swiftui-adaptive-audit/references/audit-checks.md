# Audit checks

Candidate checks with rationale and remediation. Confirm context before reporting. Severities below are starting points; raise or lower them based on demonstrated impact. Missing optional modifiers and intentional product choices are not defects.

## Severity definitions

- **Critical** — breaks user-visible behavior on at least one platform. Must fix before shipping universal.
- **High** — degrades UX significantly. Visible to users.
- **Medium** — consistency or maintainability issue. Not user-visible per se but causes future bugs.
- **Low** — optional polish or consistency. Accessibility failures that block use are high priority.

## Checks

### A1. Idiom-based layout branching — Critical

**Detect:** Any of these patterns used for layout decisions:
- `UIDevice.current.userInterfaceIdiom == .pad`
- `UIDevice.current.userInterfaceIdiom == .phone`
- `UIDevice.current.userInterfaceIdiom != .pad`
- `UIDevice().userInterfaceIdiom`
- Storage of the idiom in a constant that drives layout

**Why:** `userInterfaceIdiom` returns `.pad` even when the app is in a 1/3 Split View where the visible width is iPhone-sized. The user expects iPhone-style layout there; the code gives iPad-style.

**Fix:** Use environment size classes and local content geometry for layout. Query hardware/API capabilities directly; idiom does not prove a home button, refresh rate, or window capability. Duo can offer regular-width space while retaining the phone idiom.

**False positives:** Idiom checks for non-layout purposes (analytics, device-specific APIs like CarPlay) are fine. The audit should look at how the result is used — flag only when it drives a SwiftUI view layout decision.

---

### A2. Deprecated NavigationView — Medium

**Detect:** Any usage of `NavigationView { ... }`.

**Why:** Deprecated since iOS 16. Behavior on iPad is ambiguous (sometimes split, sometimes stack). Replaced by `NavigationStack` and `NavigationSplitView`.

**Fix:** Replace per context:
- Push-pop flow → `NavigationStack`
- Master-detail flow → `NavigationSplitView`
- Mixed → choose by flow, delegate to `swiftui-navigation-adapter`; respect older deployment targets.

---

### A3. NavigationSplitView without detail placeholder — High

**Detect:** A `NavigationSplitView` whose `detail:` closure produces only conditional content with no `else` branch.

```swift
NavigationSplitView {
    SidebarView()
} detail: {
    if let selected = selection {
        DetailView(item: selected)
    }
    // ❌ no else branch
}
```

**Why:** iPad launches with no selection. Without a placeholder, the detail column is blank gray.

**Fix:** Provide a placeholder:
```swift
} detail: {
    if let selected = selection {
        DetailView(item: selected)
    } else {
        EmptyDetailView()  // shows a "Select an item" hint or app branding
    }
}
```

---

### A4. Presentation detent ownership — High when behavior is affected

**Detect:** `.presentationDetents` near a `.sheet` call but on the presenter rather than its content.

**Why:** A modifier configures the view hierarchy it belongs to. A nearby detent modifier may not configure the intended sheet.

**Fix:** Inspect the complete closure and wrappers; place the modifier on the intended presented content. Verify the affected runtime. An iOS 26-specific regression is not established by source alone.

**False positives:** The presenter may itself be content of another sheet, whose detents are intentionally configured there. Regex proximity cannot resolve this.

---

### A5. Unusable compact presentation — High when reproduced

**Detect:** Popovers and custom presentations with clipping, inaccessible actions, or no usable dismissal path after adaptation.

**Why:** Available width and height can change while content is presented.

**Fix:** Check default behavior first. Add a compact adaptation preference only when necessary, with API availability handling.

**False positives:** Absence of `.presentationCompactAdaptation` alone is not a bug. `.none` requests no adaptation; it does not disable presentation.

---

### A6. fullScreenCover overuse — Medium

**Detect:** `.fullScreenCover` usage. Then flag if the content does NOT contain at least one of:
- Onboarding flow
- Critical safety acknowledgment
- Camera / capture UI
- Video playback

**Why:** On iPad, `.fullScreenCover` covers the entire window which is jarring for non-critical UI. Sheet with `.large` detent is usually a better fit.

**Fix:** Prefer `.sheet` with `.presentationDetents([.large])`. Reserve `.fullScreenCover` for genuine modal flows that need exclusive attention.

---

### A7. Selection state inside list view — Medium

**Detect:** Selection stored in a sidebar with no binding or shared owner accessible to detail/navigation consumers. Parent-owned `@State` shared with the list and detail is valid.

**Why:**
- The detail column can't observe selection from outside the list, breaking deep linking
- State restoration loses selection on app relaunch
- Two-way binding for selection becomes harder to coordinate

**Fix:** Lift the selection state to a parent observable:
```swift
@Observable final class InboxState {
    var selectedMessageID: Message.ID?
}
```

Pass the state into both the sidebar and the detail view.

---

### A8. Missing hover effects — Low

**Detect:** Tappable elements (`.onTapGesture`, `Button { }`, `NavigationLink`) on rows/cards without `.hoverEffect()`.

**Why:** iPad users with trackpad or Magic Keyboard expect hover feedback. Without it, the UI feels static and unresponsive.

**Fix:** Add `.hoverEffect()` to all tappable list rows and card views. Safe no-op on iPhone.

**False positives:** Buttons inside toolbars and forms get hover effects automatically. Only flag custom tappable views.

---

### A9. Hard-coded body font sizes — Medium

**Detect:** Fixed-size readable text without a scaling strategy, at any size.

**Why:** Hard-coded font sizes don't respect Dynamic Type, breaking accessibility for users who need larger text.

**Fix:** Use semantic font styles: `.body`, `.callout`, `.subheadline`, `.footnote`, `.caption`.

**False positives:** Scaled custom fonts and non-text artwork. Readable badges and metadata still need accessibility review; a literal string is not an exemption.

---

### A10. Hard-coded paddings — Low

**Detect:** Numeric literal arguments to `.padding(_:)`, `.padding(.horizontal, _)`, `.padding(.vertical, _)`. Flag values in the 4–32 range.

**Why:** Hard-coded paddings make it impossible to tune density between iPhone and iPad systematically.

**Fix:** Introduce a `Spacing` enum (delegate to `swiftui-layout-tokens`).

**False positives:** Intentional one-off spacing or values with different meanings. Report repeated semantic inconsistency, not every numeric literal.

---

### A11. NavigationStack used where SplitView would help — Medium

**Detect:** A `NavigationStack` driving a master-detail flow (a list with `.navigationDestination(for:)` leading to a detail view), with no size-class branching.

**Why:** On iPad regular width, this stacks detail on top of list when SplitView would show both. Wastes the screen.

**Fix:** Consider a single adaptive `NavigationSplitView` for a genuine list-detail workflow; delegate to `swiftui-navigation-adapter`. Keeping a stack can be an intentional product choice.

---

### A12. UITabBarItemAppearance without Liquid Glass care — Medium (iOS 26)

**Detect:** Any usage of `UITabBarItemAppearance` configured only for one state (only `normal` or only `selected`).

**Why:** Under iOS 26 Liquid Glass, partial `UITabBarItemAppearance` configuration (only `.normal` or only `.selected`) has been observed to produce an inconsistent appearance — the unconfigured state can render raw asset color and ignore tint. Verify in your own build before relying on this as a hard rule; Apple has not (as of this writing) published guidance specific to this case.

**Fix:** Configure both `normal` and `selected` states. Or, better, drop `UITabBarItemAppearance` entirely and use `.tintColor` on the tab bar.

---

### A13. Custom navigation containers — Medium

**Detect:** Views named like `CustomNavigationContainer`, `SideMenuController`, `DrawerView` that re-implement navigation.

**Why:** Reimplementing platform navigation usually means missing keyboard support, VoiceOver, deep linking, and state restoration.

**Fix:** Identify the missing behavior and prefer native containers when they satisfy the intended interaction. A custom type name is only a search candidate.

---

### A14. Unjustified layout breakpoints — Low

**Detect:** Numeric width comparisons used to classify a device rather than fit content.

**Why:** A device-wide threshold can fail in a narrow column or resizable scene.

**Fix:** Use size classes for broad presentation choices and local geometry for content-fit decisions. Document genuine content breakpoints.

**False positives:** A measured threshold based on minimum card or column width is valid. `GeometryReader` is not itself a defect. Global screen measurements belong to A16.

---

### A15. Missing keyboard shortcuts on toolbar buttons — Low

**Detect:** Buttons in `.toolbar { ... }` without `.keyboardShortcut(...)`.

**Why:** iPad with hardware keyboard is a common productivity use case. Toolbar actions should be reachable from the keyboard.

**Fix:** Add discoverable shortcuts for frequent actions where useful; check focus behavior and shortcut conflicts. Reference a shared `KeyboardShortcuts` registry to avoid conflicts.


---

### A16. Global or cached display geometry — High

**Detect:** `UIScreen.main`, `UIScreen.screens[0]`, first-connected-scene lookups, or launch-time cached screen bounds used for layout.

**Why:** A view's current container can differ from the screen, and display/scene geometry can change.

**Fix:** Measure locally. If a screen property is necessary, resolve it from the current window scene at use time. Use the environment for display scale when appropriate.

**False positives:** Diagnostic logging or screen enumeration for a deliberate external-display feature. Inspect the value's consumers.

### A17. Orientation or device name as layout state — High

**Detect:** `isLandscape`, `UIDevice.orientation`, interface orientation, or device-name strings selecting layout branches.

**Why:** Orientation and model identity do not express a view's usable width and height.

**Fix:** Use current size classes and local content geometry. Review orientation/full-screen configuration without blindly removing keys.

**False positives:** Camera capture orientation, media metadata, analytics, and explicitly required orientation behavior.

### A18. Symmetric safe-area or fixed bar assumptions — High

**Detect:** Reusing one edge inset for its opposite, fixed top/bottom bar offsets, or `.ignoresSafeArea` applied to interactive foreground content.

**Why:** Controls can be obscured when insets differ or bars change placement.

**Fix:** Respect each edge and native container layout. Keep intentional full-bleed backgrounds independent from foreground controls.

**False positives:** Background artwork and unrelated arithmetic. Confirm overlap or a concrete failing configuration.

### A19. State reset across layout transitions — High

**Detect:** Conditional navigation roots, `.id(sizeClass/size/pose)`, or resize observers clearing selection, paths, drafts, or presentation state.

**Why:** Recreating state owners can interrupt the current task or discard input.

**Fix:** Keep task state at a stable scene-local owner. Use native collapse or explicit route reconciliation; preserve identity where needed.

**False positives:** Deliberate reset commands, stateless branches, and state already lifted above the branch. Verify the lifetime of the actual owner.

### A20. Window support inferred from layout — High

**Detect:** `openWindow` or scene activation gated only by idiom, size class, or cached capability, without handling unavailable requests.

**Why:** Available presentation space is not permission or capacity to create another scene.

**Fix:** Use current capability and activation APIs, handle failures, and retain a working in-scene route. Delegate to `swiftui-multiwindow-setup`.

**False positives:** Actions already managed by a capability-aware wrapper. Follow the call path before reporting.

### A21. Custom fold-region layout assumptions — Medium; High if actions are blocked

**Detect:** Hinge-angle thresholds driving ordinary layout, fixed fold rectangles, or centered custom controls with no handling of intersecting reserved regions.

**Why:** Hard-coded geometry may move essential content into an unusable region.

**Fix:** Prefer native containers; use arrangement or reserved-region APIs for custom content when needed. Verify SDK availability. Delegate to `swiftui-layout-tokens`.

**False positives:** Hinge-driven effects, stateless artwork, scrolling content, and native containers that already adapt. Lack of a custom reserved-region query alone is not a defect.

## Duo source map

Research checked 2026-10-13. A16–A18 draw on Apple's [preparation guidance](https://developer.apple.com/videos/play/tech-talks/111461/); A20 on [scene availability](https://developer.apple.com/videos/play/tech-talks/111464/); A21 on [adaptive content layouts](https://developer.apple.com/videos/play/tech-talks/111463/). A19 is a state-ownership review applied to resizing transitions. Runtime evidence remains necessary to confirm impact.
