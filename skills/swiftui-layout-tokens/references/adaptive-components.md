# Adaptive components catalog

Component sketches for adaptation, not a mandatory design system. Supply existing `Spacing` and color tokens, verify API availability, and check local content fit and Dynamic Type. Prefer stable identity for stateful children.

## AdaptiveLabeledRow

Form-style row: side-by-side in regular width and stacked in compact width. For long labels or accessibility sizes, use content-fit reflow even in a regular scene.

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
```

## AdaptiveStack

`HStackLayout` on regular, `VStackLayout` on compact (iOS 16+). `AnyLayout` preserves child identity. Add a content-fit or accessibility override when width class alone is insufficient.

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
        let layout = hSize == .regular
            ? AnyLayout(HStackLayout(spacing: spacing))
            : AnyLayout(VStackLayout(alignment: alignment, spacing: spacing))
        layout { content }
    }
}
```

## AdaptiveGrid

Grid that adjusts columns based on available width.

```swift
struct AdaptiveGrid<Item: Identifiable, Content: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let items: [Item]
    let minItemWidth: CGFloat
    let content: (Item) -> Content

    init(items: [Item], minItemWidth: CGFloat = 160, @ViewBuilder content: @escaping (Item) -> Content) {
        self.items = items
        self.minItemWidth = minItemWidth
        self.content = content
    }

    var body: some View {
        LazyVGrid(
            columns: [GridItem(.adaptive(minimum: hSize == .regular ? minItemWidth + 40 : minItemWidth), spacing: Spacing.md)],
            spacing: Spacing.md
        ) {
            ForEach(items) { item in
                content(item)
            }
        }
    }
}
```

`.adaptive` lets SwiftUI fit as many columns as space allows. The example increases minimum width in a regular environment; justify this choice with the content, not a device name.

## AdaptiveCard

Card with platform-appropriate padding and corner radius.

```swift
struct AdaptiveCard<Content: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        content
            .padding(hSize == .regular ? Spacing.lg : Spacing.md)
            .background(
                RoundedRectangle(cornerRadius: hSize == .regular ? 16 : 12)
                    .fill(Color.secondaryBackground)
            )
    }
}
```

## AdaptiveScreen

Screen-level wrapper applying standard padding and safe areas.

```swift
struct AdaptiveScreen<Content: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        ScrollView {
            VStack(spacing: hSize == .regular ? Spacing.xl : Spacing.lg) {
                content
            }
            .padding(.horizontal, hSize == .regular ? Spacing.xl : Spacing.lg)
            .padding(.vertical, Spacing.lg)
        }
    }
}

// Usage
AdaptiveScreen {
    Text("Heading").font(.title)
    Text("Body text...")
    AdaptiveCard { ... }
}
```

## AdaptiveFormSection

Section in a form with adaptive header treatment.

```swift
struct AdaptiveFormSection<Content: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let title: String
    let content: Content

    init(_ title: String, @ViewBuilder content: () -> Content) {
        self.title = title
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: hSize == .regular ? Spacing.md : Spacing.sm) {
            Text(title)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .textCase(.uppercase)
                .tracking(0.8)
                .padding(.leading, hSize == .regular ? 0 : Spacing.sm)

            VStack(spacing: 0) {
                content
            }
            .background(Color.secondaryBackground)
            .clipShape(RoundedRectangle(cornerRadius: 12))
        }
    }
}
```

## Conditional view modifiers

Helper for applying a modifier only on certain size classes:

```swift
extension View {
    @ViewBuilder
    func ifRegular<Transform: View>(_ transform: @escaping (Self) -> Transform) -> some View {
        SizeClassConditional(transform: { transform($0) }, source: self)
    }
}

private struct SizeClassConditional<Source: View, Transform: View>: View {
    @Environment(\.horizontalSizeClass) private var hSize
    let transform: (Source) -> Transform
    let source: Source

    var body: some View {
        if hSize == .regular {
            transform(source)
        } else {
            source
        }
    }
}

// Usage
MyView()
    .ifRegular { $0.frame(maxWidth: 600) }   // constrain width in a regular environment
```

This conditional changes structural identity. Avoid it around stateful subtrees; prefer a stable modifier value where possible.

## Anti-patterns in custom components

### Hard-coded size class checks in atomic components

```swift
// ❌ Don't put size class checks in atomic, reusable components
struct BadgeView: View {
    @Environment(\.horizontalSizeClass) private var hSize

    var body: some View {
        Text("BADGE")
            .padding(hSize == .regular ? 8 : 6)
    }
}
```

Atomic components should be dumb. Size class branching belongs in scene-level adaptive components (`AdaptiveLabeledRow`, etc.) or at the container layer.

### Custom size class implementations

Don't define your own `MySizeClass` enum that wraps `horizontalSizeClass`. Use the SwiftUI primitive directly. Adding a wrapper just means more code to maintain.

### Components that fight the platform

If your `AdaptiveButton` overrides the standard button rendering (custom background, shadow, hover effect override), you're fighting iOS. Style buttons via `.buttonStyle(_:)` instead.
