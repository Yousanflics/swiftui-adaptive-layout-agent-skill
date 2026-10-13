---
name: swiftui-adaptive-audit
description: Inspect SwiftUI adaptive-layout problems across iPhone, iPad, iPhone Duo, and resizable scenes. Use for layout audits, size-class reviews, fold and safe-area readiness checks, or an explicit pre-refactor baseline. Reports source-backed findings without modifying app source.
license: MIT
---


# SwiftUI Adaptive Layout Audit

Inspect app source without changing it. Writing the requested audit report is allowed. Size classes describe available presentation space, not whether a device is an iPhone or iPad.

## Workflow

1. Establish the requested scope, deployment target, SDK, and target configurations. Respect ignore rules and skip dependencies, generated code, `Pods/`, `.build/`, and `DerivedData/`.
2. Read `references/audit-checks.md` for check definitions, false positives, and severity. Use `references/audit-patterns.md` to find candidates with `rg`, or shell search when unavailable.
3. Inspect the complete enclosing view and state ownership before reporting a defect. Regex cannot parse nested Swift closures, prove missing behavior, or establish API availability. Follow helpers and modifiers as necessary.
4. Record check ID, file/line, relevant context, user impact, confidence, and a concrete reproduction scenario. Deduplicate matches for the same root cause.
5. Write `.adaptive-layout/audit-report.md` using `references/report-format.md`. Preserve unrelated existing content. Summarize confirmed findings by severity and list unverified candidates separately.

## High-impact checks

- **A1–A3:** device-based layout decisions, legacy navigation, and missing split-view detail states.
- **A4–A7:** presentation modifier ownership, compact dismissal, modal choices, and inaccessible selection state.
- **A8–A15:** pointer and keyboard affordances, Dynamic Type, spacing consistency, navigation suitability, tab appearance, and unjustified breakpoints.
- **A16–A21:** screen-global geometry, orientation-driven layout, asymmetric safe areas, state loss during resize/fold, window capability assumptions, and custom controls spanning fold regions.

For Duo, inspect both size classes and the local container. A regular-width scene can contain a narrow column. Source scans must not assume a fixed size-class threshold, hinge position, or screen identifier. New API names require SDK verification before suggesting code.

## Evidence and severity

Treat numeric spacing, missing explicit popover adaptation, and a `NavigationStack` as candidates, not automatic bugs. Defaults and native adaptation may already be correct. Prioritize observed blocked actions or lost data over stylistic preferences; deprecation alone is not critical. Accessibility failures can be high severity.

Use project-relative paths in the report. Include a short explanation and the relevant specialist for follow-up; do not silently apply fixes. Runtime verification is a separate task: a clean source scan is not evidence that an app passes device testing.
