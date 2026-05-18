# Audit checks

Complete list of anti-patterns this skill detects, with rationale and remediation.

## Severity definitions

- **Critical** — breaks user-visible behavior on at least one platform. Must fix before shipping universal.
- **High** — degrades UX significantly. Visible to users.
- **Medium** — consistency or maintainability issue. Not user-visible per se but causes future bugs.
- **Low** — polish. iPad-with-trackpad or accessibility improvement.

## Checks

### A1. Idiom-based layout branching — Critical

**Detect:** Any of these patterns used for layout decisions:
- `UIDevice.current.userInterfaceIdiom == .pad`
- `UIDevice.current.userInterfaceIdiom == .phone`
- `UIDevice.current.userInterfaceIdiom != .pad`
- `UIDevice().userInterfaceIdiom`
- Storage of the idiom in a constant that drives layout

**Why:** `userInterfaceIdiom` returns `.pad` even when the app is in a 1/3 Split View where the visible width is iPhone-sized. The user expects iPhone-style layout there; the code gives iPad-style.

**Fix:** Use `@Environment(\.horizontalSizeClass)`. Reserve idiom checks only for genuine hardware differences (e.g., presence of physical home button, ProMotion availability).

**False positives:** Idiom checks for non-layout purposes (analytics, device-specific APIs like CarPlay) are fine. The audit should look at how the result is used — flag only when it drives a SwiftUI view layout decision.

---

### A2. Deprecated NavigationView — Critical

**Detect:** Any usage of `NavigationView { ... }`.

**Why:** Deprecated since iOS 16. Behavior on iPad is ambiguous (sometimes split, sometimes stack). Replaced by `NavigationStack` and `NavigationSplitView`.

**Fix:** Replace per context:
- Push-pop flow → `NavigationStack`
- Master-detail flow → `NavigationSplitView`
- Mixed → branch on size class, delegate to `swiftui-navigation-adapter`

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

### A4. .presentationDetents placement bug (iOS 26) — Critical

**Detect:** `.presentationDetents(...)` applied as a sibling modifier to `.sheet(isPresented:content:)` rather than inside the sheet's content view.

```swift
// ❌ observed to be ignored on iOS 26 (renders full-height)
.sheet(isPresented: $showing) { SheetContent() }
.presentationDetents([.medium])
```

**Why:** On iOS 26, `.presentationDetents` placed outside the sheet content has been observed to be ignored — no compile error, no runtime warning, the sheet renders full-height. iOS 17/18 appeared to accept the same code; the regression surfaces on upgrade. (Empirical; not in Apple's published release notes as of this writing — reproduce before relying on it.)

**Fix:** Move the modifier inside:
```swift
.sheet(isPresented: $showing) {
    SheetContent()
        .presentationDetents([.medium])
}
```

**Detection strategy:** Find every `.sheet(...) {` closure. Find the closing brace of that closure. If `.presentationDetents` appears within ~5 lines after the closing brace and is chained on the same view, flag it.

---

### A5. Popover without compact adaptation — High

**Detect:** `.popover(...) { Content() }` without `.presentationCompactAdaptation(...)` on the popover content.

**Why:** On iPhone (compact width), a popover without adaptation presents as a full-screen modal with no dismiss UI. Looks broken.

**Fix:**
```swift
.popover(isPresented: $showing) {
    Content()
        .presentationCompactAdaptation(.sheet)
}
```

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

**Detect:** A `@State var selected...` inside a view that is used as the sidebar of a `NavigationSplitView`.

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

**Detect:** `.font(.system(size: <number>))` for body content with `<number>` between 14 and 22.

**Why:** Hard-coded font sizes don't respect Dynamic Type, breaking accessibility for users who need larger text.

**Fix:** Use semantic font styles: `.body`, `.callout`, `.subheadline`, `.footnote`, `.caption`.

**False positives:** Chrome typography (badges, pills, monospace identifiers) reasonably uses fixed sizes. The audit should check whether the font is applied to a `Text` view containing arbitrary user content (flag) vs a chrome label like a status badge (don't flag).

---

### A10. Hard-coded paddings — Low

**Detect:** Numeric literal arguments to `.padding(_:)`, `.padding(.horizontal, _)`, `.padding(.vertical, _)`. Flag values in the 4–32 range.

**Why:** Hard-coded paddings make it impossible to tune density between iPhone and iPad systematically.

**Fix:** Introduce a `Spacing` enum (delegate to `swiftui-layout-tokens`).

**False positives:** Values outside 4–32 (large layout offsets) are usually intentional and don't need tokens.

---

### A11. NavigationStack used where SplitView would help — Medium

**Detect:** A `NavigationStack` driving a master-detail flow (a list with `.navigationDestination(for:)` leading to a detail view), with no size-class branching.

**Why:** On iPad regular width, this stacks detail on top of list when SplitView would show both. Wastes the screen.

**Fix:** Introduce a `RootContainer` that branches:
```swift
if hSize == .regular {
    NavigationSplitView { list } detail: { detail }
} else {
    NavigationStack { list }
}
```

Delegate to `swiftui-navigation-adapter`.

---

### A12. UITabBarItemAppearance without Liquid Glass care — Medium (iOS 26)

**Detect:** Any usage of `UITabBarItemAppearance` configured only for one state (only `normal` or only `selected`).

**Why:** Under iOS 26 Liquid Glass, partial `UITabBarItemAppearance` configuration (only `.normal` or only `.selected`) has been observed to produce an inconsistent appearance — the unconfigured state can render raw asset color and ignore tint. Verify in your own build before relying on this as a hard rule; Apple has not (as of this writing) published guidance specific to this case.

**Fix:** Configure both `normal` and `selected` states. Or, better, drop `UITabBarItemAppearance` entirely and use `.tintColor` on the tab bar.

---

### A13. Custom navigation containers — Medium

**Detect:** Views named like `CustomNavigationContainer`, `SideMenuController`, `DrawerView` that re-implement navigation.

**Why:** Reimplementing platform navigation usually means missing keyboard support, VoiceOver, deep linking, and state restoration.

**Fix:** Migrate to `NavigationStack` / `NavigationSplitView` with `RootContainer` branching.

---

### A14. Window size assumptions — Low

**Detect:** `GeometryReader` with width comparisons against specific pt values (e.g., `geometry.size.width > 768`).

**Why:** Magic-number width thresholds break under Stage Manager free-resize. Size class is the correct abstraction.

**Fix:** Use `horizontalSizeClass`. If a numeric threshold is genuinely needed (e.g., compact-but-wide-iPhone-landscape special case), document the rationale.

---

### A15. Missing keyboard shortcuts on toolbar buttons — Low

**Detect:** Buttons in `.toolbar { ... }` without `.keyboardShortcut(...)`.

**Why:** iPad with hardware keyboard is a common productivity use case. Toolbar actions should be reachable from the keyboard.

**Fix:** Add `.keyboardShortcut(...)` to all toolbar actions. Reference a shared `KeyboardShortcuts` registry to avoid conflicts.
