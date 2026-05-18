# Migration plan template

The orchestrator writes this file to `.adaptive-layout/migration-plan.md`. Use this template verbatim and fill in findings from the specialist analyzers.

```markdown
# SwiftUI Adaptive Layout Migration Plan

| Field | Value |
|---|---|
| Generated | <ISO date> |
| Codebase | <project name> |
| Current state | <iPhone-only / iPad-only / partial> |
| Target | iPhone + iPad universal |
| Tooling | Xcode <version>, Swift <version>, iOS deployment target <version> |

## Executive summary

<2–3 sentences describing the overall scope: how much of the codebase is affected,
what the biggest risks are, what the rough effort estimate is.>

## Findings by area

### Navigation
- Current pattern: <NavigationStack / NavigationSplitView / NavigationView (deprecated) / custom>
- Screens affected: <count>
- Anti-patterns found:
  - `UIDevice.current.userInterfaceIdiom` used for layout in <file:line>, <file:line>, ...
  - Missing `EmptyDetailView` placeholder in `NavigationSplitView` at <file:line>
  - Selection state stored in list view rather than parent at <file:line>

### Layout tokens
- Hard-coded paddings found: <count>
- Hard-coded body font sizes: <count>
- Missing `Spacing` / typography tokens: <yes/no>

### Presentation
- iOS 26 `.presentationDetents` placement bug detected: <file:line list>
- Popovers missing `.presentationCompactAdaptation(.sheet)`: <file:line list>
- `.fullScreenCover` overuse: <file:line list>

### Multi-window readiness
- Info.plist `UIApplicationSupportsMultipleScenes`: <true/false/missing>
- `WindowGroup` for secondary windows defined: <yes/no>
- `@SceneStorage` usage: <appropriate / over-used / under-used>

### Input modalities (iPad)
- Hover effects on tappable rows: <coverage %>
- Hardware keyboard shortcuts: <defined count / recommended count>
- Drag and drop affordances: <list>

## Prioritized changes

Mark each item with `- [x]` to approve. The orchestrator only applies approved items in Phase 2.

### Critical (breaks on one platform)
- [ ] Replace `UIDevice.current.userInterfaceIdiom == .pad` checks with `horizontalSizeClass == .regular`
      Files: <list>
      Delegate: `swiftui-adaptive-audit`
- [ ] Fix `.presentationDetents` placed outside sheet content closure (observed to be ignored on iOS 26)
      Files: <list>
      Delegate: `swiftui-presentation-fixer`

### High (visible UX issues)
- [ ] Add `.presentationCompactAdaptation(.sheet)` to <count> popovers so they degrade on iPhone
      Files: <list>
      Delegate: `swiftui-presentation-fixer`
- [ ] Introduce `RootContainer` to branch `NavigationStack` (compact) vs `NavigationSplitView` (regular)
      Delegate: `swiftui-navigation-adapter`

### Medium (consistency, polish)
- [ ] Extract spacing constants into a `Spacing` enum and replace hard-coded paddings
      Files: <list>
      Delegate: `swiftui-layout-tokens`
- [ ] Add `.hoverEffect()` to tappable list rows
      Files: <list>
      Delegate: `swiftui-adaptive-audit`

### Low (defer)
- [ ] Multi-window scene definitions for secondary windows
      Delegate: `swiftui-multiwindow-setup`

## Phase plan

### Phase 1 — Foundation (Sprint 1)
Items: Critical + first two High items.
Acceptance: Codebase compiles, no behavior regression, audit re-run shows zero critical findings.

### Phase 2 — Per-screen adaptation (Sprints 2–3)
Items: remaining High + Medium.
Acceptance: Each screen renders correctly on iPhone 15 Pro and iPad mini 7 portrait + landscape.

### Phase 3 — Polish & multi-window (Sprint 4)
Items: Low priority + remaining polish.
Acceptance: All test devices pass the regression checklist.

## Approval

<User signs here by replacing this section with "Approved by: <name> on <date>"
before the orchestrator runs Phase 2.>
```

## Notes for the orchestrator

- Always use **relative file paths** from the project root, not absolute paths from `/Users/...`.
- Group findings by file when multiple findings affect the same file.
- For estimates, use T-shirt sizes (S/M/L/XL) rather than hour counts — hours are unreliable across teams.
- If a finding could be in multiple categories, place it in the highest-severity category and cross-reference.
