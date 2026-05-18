---
name: swiftui-adaptive-audit
description: Audit a SwiftUI codebase for adaptive-layout anti-patterns that break on iPhone or iPad. Use this skill whenever the user asks to "audit", "check", "review", "find issues", or "scan" SwiftUI code for size-class problems, idiom-based branching, missing hover effects, hard-coded paddings, or general iPad/iPhone compatibility issues. Also use proactively before any major refactor to establish a baseline of findings. This is a read-only skill — it reports findings but does not modify code.
license: MIT
---

# SwiftUI Adaptive Layout Audit

Read-only audit of a SwiftUI codebase. Produces a structured report of anti-patterns that cause layout to break across iPhone (compact) and iPad (regular) size classes. Does not modify source files.

## What this skill checks

The full list of checks with rationale is in `references/audit-checks.md`. The high-impact categories:

### Idiom-based layout branching (critical)
Pattern: `if UIDevice.current.userInterfaceIdiom == .pad { ... }` for layout decisions.
Why it breaks: returns `.pad` even in iPad Split View 1/3 width, where the user expects iPhone-style layout.
Fix: use `@Environment(\.horizontalSizeClass)`.

### Deprecated NavigationView (critical)
Pattern: `NavigationView { ... }` (deprecated since iOS 16).
Why it breaks: ambiguous behavior on iPad, deprecated push-pop semantics.
Fix: `NavigationStack` for compact, `NavigationSplitView` for regular.

### Missing detail placeholder (high)
Pattern: `NavigationSplitView { sidebar } detail: { if let item = selected { ItemDetail(item: item) } }` with no else branch.
Why it breaks: iPad shows a blank gray detail column on launch.
Fix: provide an `EmptyDetailView` placeholder.

### `.presentationDetents` placement (critical, iOS 26)
Pattern: `.sheet(...) { Content() } .presentationDetents([.medium])` — modifier on `.sheet` itself, not on the content view.
Why it breaks: observed to be ignored on iOS 26 — the sheet renders full-height instead of at the requested detent. Empirical; reproduce before relying on it.
Fix: move `.presentationDetents` inside the sheet's content closure.

### Popovers without compact adaptation (high)
Pattern: `.popover(...) { Content() }` without `.presentationCompactAdaptation(.sheet)`.
Why it breaks: on iPhone, presents as a full-screen modal with no dismiss UI.
Fix: add `.presentationCompactAdaptation(.sheet)` to the popover content.

### Selection state in list view (medium)
Pattern: `@State var selected: Item?` inside the list view that drives a `NavigationSplitView` detail.
Why it breaks: detail can't observe selection from outside, state restoration loses selection.
Fix: lift selection state to a parent observable.

### Missing hover effects (low, iPad-only)
Pattern: tappable rows and cards without `.hoverEffect()`.
Why it matters: iPad with trackpad/Magic Keyboard feels unresponsive.
Fix: add `.hoverEffect()`. Safe no-op on iPhone.

### Hard-coded paddings (low, consistency)
Pattern: `.padding(16)`, `.padding(.horizontal, 20)` repeated throughout.
Why it matters: hard to maintain consistent density between iPhone and iPad.
Fix: introduce `Spacing` enum (delegate to `swiftui-layout-tokens`).

## Workflow

1. **Establish scope.** If the user did not specify a directory, audit from the project root. Respect `.gitignore` and skip `Pods/`, `.build/`, `DerivedData/`.

2. **Run grep-style scans.** Use the patterns in `references/audit-patterns.md`. For each match, record:
   - Anti-pattern category
   - File path (relative to project root)
   - Line number
   - Surrounding context (3 lines before and after)
   - Severity (critical / high / medium / low)

3. **Run AST-style checks where grep is insufficient.** The `.presentationDetents` placement bug, for example, requires checking whether the modifier is inside or outside the sheet closure. Use Swift syntax cues:
   - Look for `.sheet(...) {` opening, find matching `}`, then check the next 5 lines for `.presentationDetents`. If found outside, flag it.

4. **Produce a report.** Write to `.adaptive-layout/audit-report.md`. Format per `references/report-format.md`.

5. **Summarize verbally.** Tell the user:
   - Total findings count by severity
   - Top 3 most common anti-patterns
   - Files with the most findings (top 5)
   - Path to the full report

## Output style

- Lead with critical findings. Do not bury them in a list of low-priority items.
- Group findings by file when multiple findings are in the same file.
- Use relative paths. Never paste absolute paths from the user's machine.
- For each anti-pattern, include a one-line "why this matters" so the user understands the severity.
- Do not propose fixes inline in the audit — the audit is just findings. Fix proposals come from the specialist skills (`swiftui-navigation-adapter`, `swiftui-presentation-fixer`, etc.).

## What this skill does NOT do

- It does not modify files.
- It does not auto-fix findings.
- It does not run tests or builds.
- It does not require any external tooling beyond shell `grep`, `find`, and file reading.
