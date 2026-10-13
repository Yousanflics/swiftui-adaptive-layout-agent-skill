---
name: swiftui-adaptive-orchestrator
description: Audit and adapt SwiftUI apps across iPhone, iPad, iPhone Duo, and resizable windows. Use for broad adaptive-layout reviews, Duo readiness, universal-app migrations, or a prioritized implementation plan. Route narrow navigation, presentation, layout, or scene requests to the relevant specialist.
license: MIT
---


# SwiftUI Adaptive Layout Orchestrator

Coordinate five specialists around the user's requested outcome. Layout follows the current scene, available space, and content needs; device names are not size classes.

## Choose the scope

- **Audit or plan request:** inspect source and write findings and a migration plan without changing app source.
- **Implementation request:** inspect first, then apply changes within the authorized scope. An explicit request to fix or adapt the app is sufficient; do not require another approval ceremony.
- **Narrow request:** use the relevant specialist directly. Do not run a full migration for a single sheet or screen.

Use the specialists available in the host. Sequential execution is sufficient; this workflow does not require subagents. If a specialist is missing, report the missing guidance and complete the supported portion without pretending to have run it.

## Analyze

1. Record deployment target, build SDK, Xcode version, supported destinations, and existing tests. Distinguish the SDK used to build from the minimum OS supported.
2. Inventory navigation, scene-local selection and paths, geometry, safe areas, presentations, and scene configuration. Identify actual failures before proposing architecture changes.
3. For iPhone Duo work, read `references/iphone-duo-readiness.md` for official sources, compatibility constraints, and acceptance scenarios. Do not infer SwiftUI point sizes from display inches or pixel resolution.
4. Load only relevant specialists:

| Concern | Specialist | Expected result |
|---|---|---|
| Candidate issues and source evidence | `swiftui-adaptive-audit` | Findings with confidence and reproduction steps |
| Navigation, selection, tabs, toolbar adaptation | `swiftui-navigation-adapter` | Smallest change preserving routes and state |
| Content fit, spacing, typography, custom fold layouts | `swiftui-layout-tokens` | Layout rules based on content and available space |
| Sheets, popovers, alerts, inspectors | `swiftui-presentation-fixer` | Correct ownership, dismissal, and adaptation |
| Independent scenes and window requests | `swiftui-multiwindow-setup` | Capability-aware scene handling, when in scope |

5. Write `.adaptive-layout/migration-plan.md` using `references/migration-plan-template.md`. Include file/line evidence, owner, priority, API availability, and acceptance criteria. Separate confirmed defects, design suggestions, and unverified runtime behavior. Preserve existing plan history.
6. For an audit-only request, present the plan and stop. Otherwise proceed with authorized implementation; ask only about decisions that materially change the requested product behavior.

## Apply and verify

Keep changes local to affected features. Reuse existing state and design systems. Prefer native adaptive containers before replacing the navigation hierarchy or adding custom pose logic.

After editing, re-audit affected files and run the project's relevant build or tests when available. Verify transitions, not only launch screenshots: selected detail, unsaved input, scroll position, and active presentations must remain coherent when space changes.

Record implementation status separately from authorization and verification. Report exactly which simulator, OS, or device checks ran. Source inspection cannot prove runtime Duo compatibility; mark unavailable checks as pending.

## Deliver

Summarize the changes or findings, link the report and relevant code, and state remaining verification. Keep repository paths relative inside portable reports. Do not commit, publish, upgrade the deployment target, or introduce new scene features merely because the audit suggests them.
