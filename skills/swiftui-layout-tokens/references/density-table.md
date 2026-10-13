# Density starting points

These are example design choices, not platform requirements. Reuse existing tokens when possible. Compact and regular are environment values; they do not identify an iPhone or iPad.

| Token | Compact example | Regular example |
|---|---|---|
| Screen horizontal inset | 16 pt | 24 pt |
| Card padding | 12 pt | 16 pt |
| Section gap | 16 pt | 24 pt |
| Inter-card gap | 8 pt | 12 pt |

Name tokens by meaning and preserve intentional values during extraction. A regular scene can contain a narrow pane that needs smaller insets. Base card and column minimums on content, not device models.

## Content fit

| Concern | Guidance |
|---|---|
| Readable text | Semantic/scaled fonts in all environments |
| Form rows | Side-by-side only while labels and values fit |
| Actions | Wrap or stack before clipping; preserve touch targets |
| Sheets and popovers | Prefer system sizing; verify the actual presented container |
| Navigation columns | Let native containers adapt, with justified width preferences |
| Bars and safe areas | Read current layout; do not assign fixed top/bottom positions |

Do not treat a fixed sheet width, a screen diagonal, or a 768-point threshold as a system contract. Validate long text, accessibility sizes, compact height, and narrow windows before making density changes.
