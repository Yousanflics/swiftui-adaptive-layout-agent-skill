# Navigation decision tree

## Flow first

| Flow | Container |
|---|---|
| Single screen without navigation | No navigation container unless needed for bars |
| Push-pop drill-in | `NavigationStack` at any width |
| List-detail | `NavigationSplitView` with bound list selection |
| Category-list-detail | Three-column `NavigationSplitView` |
| Multiple top-level sections | `TabView`, with appropriate navigation within each tab |

Read `root-container-pattern.md` for stable ownership and `three-column-pattern.md` for hierarchical selection. Retain separate compact/expanded shells only when the product needs their different semantics.

## State and deep links

Keep shared selection at a stable scene-local parent. A local `@State` is valid when it owns all consumers. Match navigation values to selection types and resolve deep links into the same canonical state. For manually switched shells, reconcile both the selected item and compact path without duplicate pushes.

## Tabs and windows

Use `tab-bar-sidebar-adaptive.md` for tab presentation. Do not identify a device by tab placement or size class. Consult `swiftui-multiwindow-setup/references/duo-scenes.md` when window requests are in scope; if that skill is unavailable, inspect platform capability documentation directly. Multi-window availability is independent of navigation width.

## Diagnose symptoms

| Symptom | Inspect |
|---|---|
| Empty expanded detail | Missing unselected/deleted-item placeholder |
| Row pushes inside the wrong column | Nested stacks, destination scope, and selection type |
| Detail disappears after resize | State owner and conditional container identity |
| Deep link opens twice | Duplicate path append and repeated lifecycle observers |
| Expanded layout clips in a narrow column | Local content size and column constraints |

A `NavigationLink(value:)` inside a selection-bound sidebar is supported; do not replace it with a button by default.
