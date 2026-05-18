# Density adjustments by size class

Recommended values for visual density adjustments between compact (iPhone) and regular (iPad). Treat as starting points and adjust to your design.

## Spacing

| Element | Compact | Regular |
|---|---|---|
| Screen horizontal edge padding | `Spacing.lg` (16) | `Spacing.xl` (24) |
| Screen vertical top inset | `Spacing.md` (12) | `Spacing.lg` (16) |
| Card internal padding | `Spacing.md` (12) | `Spacing.lg` (16) |
| Card corner radius | 12 | 16 |
| Section vertical spacing | `Spacing.lg` (16) | `Spacing.xl` (24) |
| Inter-card spacing | `Spacing.sm` (8) | `Spacing.md` (12) |
| Form row internal padding | `Spacing.sm` (8) | `Spacing.md` (12) |
| Between-form-row spacing | 0 (use dividers) | 0 (use dividers) |

## Touch targets

| Element | Both platforms |
|---|---|
| Tappable element minimum | 44 × 44pt (Apple HIG) |
| List row minimum height | 44pt compact, 52pt regular |
| Toolbar button | 44pt |

Don't shrink touch targets on iPad just because more space is available — finger size is the same.

## Component sizing

| Element | Compact | Regular |
|---|---|---|
| Sheet maximum width | full | 540pt (form sheet) |
| Popover ideal width | n/a (adapts to sheet) | 320pt |
| Inspector column width | n/a | 280-400pt |
| Sidebar column width | n/a | 280-380pt |
| Detail column min width | n/a | 400pt |

## Typography behavior

| Aspect | Compact | Regular |
|---|---|---|
| Body Dynamic Type | Always respect | Always respect |
| Form label position | Above value | Beside value |
| Section header | Caps + tracking | Title case + accent |
| Default list style | `.insetGrouped` | `.insetGrouped` |
| Section header padding | Tight | Looser |

## Layouts that adapt

| Pattern | Compact | Regular |
|---|---|---|
| Settings rows | Stacked (label on row, value below) | Side-by-side (label left, value right) |
| Action buttons | `VStack` full-width | `HStack` natural width |
| Image + text card | `VStack` (image top) | `HStack` (image left) |
| Filter chips | Single horizontal scroll row | Wrapped grid |
| List → Detail | Push | Split |

## Visual chrome

| Element | Compact | Regular |
|---|---|---|
| Tab bar | Bottom bar | Sidebar / top pill (`.sidebarAdaptable`) |
| Toolbar density | Tight | Looser |
| Search bar position | Top of screen, sticky | Top-left, fixed width |
| Floating action buttons | Bottom-right above tab bar | Right edge or top-right |

## When to deviate

These values are defaults. Override when:

- The screen is information-dense and tighter spacing improves scannability (e.g., a data table)
- The screen is celebratory or sparse and more spacing matches the tone (e.g., onboarding)
- A specific OEM accessibility requirement applies (e.g., gloved-hand use needs larger touch targets)

Always document deviations with a comment explaining why the default didn't fit.
