---
name: swiftui-adaptive-orchestrator
description: End-to-end workflow for auditing a SwiftUI codebase and migrating it to a universal iPhone/iPad adaptive layout. Use this skill whenever the user asks to "make my app universal", "adapt to iPad", "support iPad", "audit adaptive layout", "review size-class handling", or wants a comprehensive plan for sharing SwiftUI code between iPhone (compact) and iPad (regular) form factors. This orchestrator coordinates five specialist skills (audit, navigation, layout-tokens, presentation, multi-window) and produces an actionable migration plan with prioritized changes. Use this skill even when the user has not explicitly asked for an "orchestration" — any broad adaptive-layout request that would benefit from a structured audit and migration plan should trigger this skill.
license: MIT
---

# SwiftUI Adaptive Layout Orchestrator

This skill is the entry point for end-to-end adaptive layout work on a SwiftUI project. It coordinates five specialist skills to produce a prioritized migration plan from any starting state (iPhone-only, iPad-only, or partially adapted) toward a clean universal app.

## When to use this skill

Trigger when the user asks for any of:
- "Audit my app for iPad support"
- "Make this universal"
- "Adapt my SwiftUI app to iPad"
- "Review my size-class handling"
- "Why does my app look broken on iPad?"
- "Plan an iPhone variant for my iPad app"

If the user asks a narrow question (e.g., "fix this sheet on iPad"), defer to the specialist skill directly rather than running the full orchestration.

## Workflow

The orchestrator runs in two phases. Phase 1 produces a plan; nothing is modified until the user approves.

### Phase 1 — Analyze

1. **Inventory the codebase.** Identify:
   - Current navigation pattern (`NavigationStack`, `NavigationSplitView`, deprecated `NavigationView`, custom container)
   - Size class usage (`@Environment(\.horizontalSizeClass)` vs `UIDevice.current.userInterfaceIdiom`)
   - Sheet and popover usage
   - Tab bar configuration
   - Multi-window readiness (Info.plist, `WindowGroup` definitions)
   - Hover effect coverage on tappable elements

2. **Run specialist analyzers in parallel:**
   - `swiftui-adaptive-audit` — scans for anti-patterns and reports findings
   - `swiftui-navigation-adapter` — assesses navigation refactor scope
   - `swiftui-layout-tokens` — checks for hard-coded spacing/typography
   - `swiftui-presentation-fixer` — identifies sheet/popover bugs (especially iOS 26 `.presentationDetents` placement)
   - `swiftui-multiwindow-setup` — gauges multi-window readiness if iPad is in scope

3. **Synthesize a migration plan.** Write to `.adaptive-layout/migration-plan.md` in the working directory, following the structure in `references/migration-plan-template.md`. Summary:

```markdown
# SwiftUI Adaptive Layout Migration Plan

Generated: <date>
Target: iPhone (compact) + iPad (regular)
Current state: <one of: iPhone-only / iPad-only / partial>

## Summary

- <N> anti-patterns found
- <N> screens need navigation refactor
- <N> presentation bugs (sheets, popovers)
- Estimated effort: <S/M/L> per area

## Prioritized changes

### Critical (must-fix, breaks on one platform)
- [ ] <change> — file:line — see references/<topic>.md
- ...

### High (visible UX issues)
- [ ] ...

### Medium (consistency, polish)
- [ ] ...

### Low (defer)
- [ ] ...

## Phase plan

### Phase 1 — Foundation
...

### Phase 2 — Per-screen adaptation
...

### Phase 3 — Polish & multi-window
...
```

4. **Stop and present the plan.** Do not apply any changes. Ask the user to review.

### Phase 2 — Apply

When the user approves specific items from the plan:

1. Read the approved checkboxes from `.adaptive-layout/migration-plan.md`.
2. For each, delegate to the appropriate specialist skill.
3. After each change, re-verify by re-running the audit on the affected files.
4. Update the plan file with completion status.
5. Never apply unapproved changes, even if they appear in the plan.

## Output style

- Lead with the highest-priority findings. A reviewer looking at the plan should see the most-impactful changes first.
- Cite specific file paths and line numbers from the codebase, not hypothetical examples.
- When proposing a refactor, show before/after code snippets but keep them minimal.
- Reference the relevant specialist skill by name when delegating.

## Coordinating with specialists

Each specialist skill has its own `references/` directory with detailed conventions. The orchestrator does not duplicate that content. When the user asks a follow-up about a specific area, point them to the specialist:

> "For the navigation refactor details, see the `swiftui-navigation-adapter` skill (`references/three-column-pattern.md`)."

## What this skill does NOT do

- It does not modify files in Phase 1.
- It does not pick a "best" navigation pattern arbitrarily — it analyzes the codebase and recommends based on the existing structure.
- It does not run on its own without an approved plan in Phase 2.
- It does not assume the user wants iPhone-first or iPad-first; it asks.
