---
name: swiftui-layout-tokens
description: Introduce spacing, typography, and density tokens to a SwiftUI codebase to support consistent adaptive layout across iPhone and iPad. Use this skill when the user asks to "extract spacing constants", "set up a design system", "centralize padding", "replace hard-coded values", "add Dynamic Type support", or wants reusable AdaptiveLabeledRow / AdaptiveStack components. Apply when the audit reports many hard-coded padding or font size literals.
license: MIT
---

# SwiftUI Layout Tokens

Introduce a shared design tokens module so spacing, typography, and density adjust consistently between iPhone (compact) and iPad (regular).

## Spacing scale

```swift
enum Spacing {
    static let xs: CGFloat = 4
    static let sm: CGFloat = 8
    static let md: CGFloat = 12
    static let lg: CGFloat = 16
    static let xl: CGFloat = 24
    static let xxl: CGFloat = 32
    static let xxxl: CGFloat = 48
}
```

Replace hard-coded paddings throughout:

```swift
// Before
.padding(16)
.padding(.horizontal, 20)

// After
.padding(Spacing.lg)
.padding(.horizontal, Spacing.lg + 4)   // or introduce a new token if 20 is meaningful
```

If a number doesn't fit the scale, either snap it to the nearest token or introduce a new named token. Don't keep arbitrary literals.

## Per-size-class density

```swift
struct ScreenPadding: ViewModifier {
    @Environment(\.horizontalSizeClass) private var hSize
    func body(content: Content) -> some View {
        content.padding(.horizontal, hSize == .regular ? Spacing.xl : Spacing.lg)
    }
}

extension View {
    func screenPadding() -> some View { modifier(ScreenPadding()) }
}
```

Apply at the screen root: `MyScreen().screenPadding()`. The same view gets 24pt horizontal padding on iPad and 16pt on iPhone, automatically.

See `references/density-table.md` for the full per-size-class adjustments.

## Typography tokens

```swift
enum Typography {
    // Body content — use Dynamic Type
    // These are aliases for readability, the values are SwiftUI semantic styles
    static let body = Font.body
    static let callout = Font.callout
    static let footnote = Font.footnote
    static let caption = Font.caption

    // Chrome — fixed sizes
    static let badge = Font.system(size: 11, weight: .semibold, design: .rounded)
    static let identifierMono = Font.system(size: 13, weight: .bold, design: .monospaced).monospacedDigit()
    static let metadata = Font.system(size: 12, weight: .medium).monospacedDigit()
}
```

Use `Typography.body` for any user-facing text. Use `Typography.badge` / `.identifierMono` for chrome labels (badges, tags, codes).

Never hard-code `.font(.system(size: 14))` for body content — it bypasses Dynamic Type.

See `references/typography-policy.md` for the body vs chrome distinction.

## Adaptive view components

The two most common patterns are shown below; `references/adaptive-components.md` has the full catalog including `AdaptiveGrid`, `AdaptiveCard`, `AdaptiveScreen`, and `AdaptiveFormSection`.

### AdaptiveLabeledRow

Side-by-side on iPad (form-style), stacked on iPhone.

```swift
struct AdaptiveLabeledRow<Label: View, Value: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let label: Label
    let value: Value

    init(@ViewBuilder label: () -> Label, @ViewBuilder value: () -> Value) {
        self.label = label()
        self.value = value()
    }

    var body: some View {
        if hSize == .regular {
            HStack {
                label.foregroundStyle(.secondary)
                Spacer()
                value
            }
            .padding(.vertical, Spacing.sm)
        } else {
            VStack(alignment: .leading, spacing: Spacing.xs) {
                label.font(.caption).foregroundStyle(.secondary)
                value
            }
            .padding(.vertical, Spacing.xs + 2)
        }
    }
}

// Usage
AdaptiveLabeledRow {
    Text("Email")
} value: {
    Text(user.email).monospaced()
}
```

### AdaptiveStack

`HStack` on regular, `VStack` on compact. Useful for action button rows.

```swift
struct AdaptiveStack<Content: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let spacing: CGFloat
    let alignment: HorizontalAlignment
    let content: Content

    init(
        spacing: CGFloat = Spacing.md,
        alignment: HorizontalAlignment = .leading,
        @ViewBuilder content: () -> Content
    ) {
        self.spacing = spacing
        self.alignment = alignment
        self.content = content()
    }

    var body: some View {
        if hSize == .regular {
            HStack(spacing: spacing) { content }
        } else {
            VStack(alignment: alignment, spacing: spacing) { content }
        }
    }
}
```

## Color tokens

Semantic colors over raw system colors:

```swift
extension Color {
    static let primaryBackground = Color(.systemBackground)
    static let secondaryBackground = Color(.secondarySystemBackground)
    static let tertiaryBackground = Color(.tertiarySystemBackground)
    static let separator = Color(.separator)
    static let cardBackground = Color(.secondarySystemBackground)
}
```

Then in views: `Color.cardBackground` instead of `Color(.secondarySystemBackground)`. If the design changes, you update one place.

## Installation workflow

When introducing tokens to an existing codebase:

1. **Create the tokens module** under `<Project>/DesignSystem/` or similar. Add `Spacing`, `Typography`, color extensions.
2. **Run the audit first** (`swiftui-adaptive-audit`) to find all hard-coded values.
3. **Migrate by file**, not by token. Pick one file, replace all hard-coded values in it, verify the diff, commit. Then next file.
4. **Don't batch-replace.** Mechanical find-and-replace introduces bugs when the same number means different things in different contexts.
5. **Leave a `TODO(spacing)` comment** for values you weren't sure about; revisit in a second pass.

## What this skill does NOT do

- Doesn't pick brand colors — that's a design decision
- Doesn't change visual layout — only swaps literals for tokens
- Doesn't introduce dependencies — pure SwiftUI
- Doesn't refactor without explicit user direction; always confirm scope before mass-editing
