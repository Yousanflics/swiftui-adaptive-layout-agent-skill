# Typography policy

All readable text benefits from Dynamic Type, including badges, timestamps, identifiers, and toolbar labels. A label's role as UI chrome is not an accessibility exemption.

```swift
enum Typography {
    static let body = Font.body
    static let badge = Font.caption.weight(.semibold)
    static let identifier = Font.footnote.monospaced()
}
```

Use semantic styles first. For a required custom font, use a text-style-relative font or `@ScaledMetric` for custom dimensions. Keep a deliberate fixed size only when the content's purpose requires it and provide accessible alternatives as appropriate.

## Fit

Allow multiline labels, wrapping, and taller rows. At accessibility sizes, change arrangement or expose details rather than shrinking essential text to fit. `minimumScaleFactor` is a targeted compromise, not a general Dynamic Type solution. Avoid fixed-height text containers and arbitrary blanket limits on text scaling.

## Locale and verification

Dynamic Type scales text; it does not guarantee every language fits. Test long translations, right-to-left content, and larger accessibility sizes independently. Test narrow columns inside regular scenes as well as full-width screens. Check button labels, validation messages, badges, and metadata, not only paragraphs.

Do not change font size merely because light/dark mode changes. Keep semantic meaning, contrast, and readability consistent.
