# Typography policy

## Body vs chrome distinction

The single most important typography rule for adaptive layout: distinguish *body content* from *chrome*.

**Body content** is user-facing text that should respect Dynamic Type:
- Headlines, paragraphs, descriptions
- User-entered data (names, messages, notes)
- Labels for form fields
- Button titles in user-facing flows

**Chrome** is structural UI that can use fixed sizes:
- Badges and pills (severity, status)
- Identifier codes (currency codes, country codes, monospace IDs)
- Metadata captions (timestamps, counts)
- Tab labels (very short, fixed)

## Body — always Dynamic Type

```swift
Text("Welcome back")
    .font(.title)                // ✅ scales with user preference

Text(user.email)
    .font(.body)                 // ✅ scales

Text("Email")
    .font(.callout)              // ✅ scales

// ❌ Don't
Text("Welcome back")
    .font(.system(size: 28))     // bypasses Dynamic Type
```

Dynamic Type sizes range from xSmall through AX5 (accessibility extra-extra-extra-extra-extra-large). Your layout must accommodate AX5 without breaking critical content. Test with the Dynamic Type slider in Xcode Previews.

## Chrome — fixed sizes via tokens

```swift
enum Typography {
    static let badge = Font.system(size: 11, weight: .semibold, design: .rounded)
    static let identifierMono = Font.system(size: 13, weight: .bold, design: .monospaced).monospacedDigit()
    static let timestamp = Font.system(size: 12, weight: .regular).monospacedDigit()
}

// Usage
Text("CRITICAL")
    .font(Typography.badge)
    .padding(.horizontal, Spacing.sm)
    .padding(.vertical, Spacing.xs)
    .background(.red, in: .capsule)
```

Why chrome uses fixed sizes:
- A badge that scales to AX5 destroys the layout — chrome must fit in its container
- Monospaced identifiers (codes, IDs) look wrong if they wrap or grow
- Timestamps and metadata are reference info, not primary content

## Apple HIG semantic styles

| Style | Default size | Use for |
|---|---|---|
| `.largeTitle` | 34 | Top-level screen titles (used by `.navigationTitle`) |
| `.title` | 28 | Section headers within a screen |
| `.title2` | 22 | Subsection headers |
| `.title3` | 20 | Card titles |
| `.headline` | 17 (semibold) | List row primary text |
| `.body` | 17 | Paragraph text |
| `.callout` | 16 | Secondary body text |
| `.subheadline` | 15 | Metadata supplementing body |
| `.footnote` | 13 | Captions, attribution |
| `.caption` | 12 | Smallest readable, fine print |
| `.caption2` | 11 | Smallest, use sparingly |

These scale automatically with Dynamic Type. Always prefer them over `.system(size:)`.

## Weight and design

`.font(.body.weight(.semibold))` adjusts weight while keeping Dynamic Type scaling. Same for `.body.monospaced()`, `.body.italic()`, etc.

```swift
Text("Important")
    .font(.body.weight(.semibold))   // scales AND bold
```

Avoid stacking `.font(.body)` with `.fontWeight(.semibold)` — newer API is cleaner.

## Monospaced digits

For numbers that should not jitter when values change (timers, counters, prices):

```swift
Text("\(count)")
    .font(.title2.monospacedDigit())
```

Without `.monospacedDigit()`, "111" and "999" have different widths because proportional digits.

## Dark mode considerations

Dark mode often reads denser than light mode at the same font size. If your app is dark-mode-primary (video editing, photography, reading apps), consider slightly bumping body size:

```swift
@Environment(\.colorScheme) private var scheme

.font(scheme == .dark ? .body : .callout)
```

This is rarely needed but worth knowing.

## Internationalization

Some scripts (Chinese, Japanese, Korean, Arabic) need different sizing than Latin. Dynamic Type handles this automatically. Hard-coded sizes break internationalization.

Test critical screens with `Locale.preferredLanguages` set to `zh-Hans`, `ja`, `ar` to verify font rendering.

## Anti-patterns

### Mixing fixed and Dynamic sizes in the same text

```swift
HStack {
    Text("Welcome")
        .font(.title)                    // scales
    Text("v2.0")
        .font(.system(size: 14))         // doesn't scale
}
```

The "v2.0" stays small while "Welcome" grows at AX5. Looks broken. Use `.font(.caption)` for the version label instead.

### Using line spacing or kerning to fake size adjustments

If text needs to fit a specific space, use `.minimumScaleFactor(_:)` and `.lineLimit(_:)` rather than tweaking spacing.

```swift
Text(title)
    .font(.headline)
    .lineLimit(1)
    .minimumScaleFactor(0.8)   // can shrink to 80% if needed
```

### Token names that don't communicate meaning

```swift
// ❌ Bad
static let font1 = Font.body
static let font2 = Font.headline

// ✅ Good
static let primaryText = Font.body
static let cardTitle = Font.headline
```

Tokens should describe usage, not appearance.
