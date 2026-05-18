# Audit grep patterns

Concrete regex patterns the audit skill uses. Use `rg` (ripgrep) if available, otherwise `grep -rn`.

## Idiom-based branching (A1)

```bash
rg --type swift -n 'UIDevice\.current\.userInterfaceIdiom' .
rg --type swift -n 'userInterfaceIdiom\s*==\s*\.(pad|phone)' .
```

False-positive filter: discard matches where the result is assigned to a property named like `isPad`/`isPhone` for non-layout purposes (analytics, device-specific APIs). The audit should fetch the surrounding 10 lines and check whether the result drives a SwiftUI view (look for `View` protocol conformance, `body` property, or `if`/`else` over a view expression).

## Deprecated NavigationView (A2)

```bash
rg --type swift -n '\bNavigationView\s*\{' .
```

## Missing detail placeholder (A3)

Harder to grep. Combined approach:
1. Find every `NavigationSplitView` definition.
2. Extract the `detail:` closure body.
3. Check whether the body contains an `else` branch or unconditional view.

Heuristic regex:
```bash
rg --type swift -nU 'NavigationSplitView\s*\{[\s\S]*?detail:\s*\{[\s\S]*?if\s+let[\s\S]*?\}\s*\}' .
```

Then for each match, look 5 lines past the `if let` for an `else`. If absent, flag.

## .presentationDetents placement bug (A4)

```bash
rg --type swift -nU '\.sheet\([^)]*\)\s*\{[^{}]*\}\s*\.presentationDetents' .
```

This finds the broken pattern (`.presentationDetents` chained after `.sheet`'s closing brace). The correct pattern has `.presentationDetents` inside the closure.

## Popover without compact adaptation (A5)

Find every `.popover`:
```bash
rg --type swift -n '\.popover\(' .
```

For each match, fetch the surrounding 20 lines and check for `.presentationCompactAdaptation`. If absent, flag.

## fullScreenCover (A6)

```bash
rg --type swift -n '\.fullScreenCover\(' .
```

Then inspect surrounding context to determine if usage is justified (onboarding, camera, etc.).

## Selection state in list view (A7)

```bash
rg --type swift -n '@State\s+(?:private\s+)?var\s+(selected|selection)\w*' .
```

For each match, check if the containing view is used as a `NavigationSplitView` sidebar by searching upstream for the view's usage. If yes, flag.

## Missing hover effects (A8)

Find tappable elements:
```bash
rg --type swift -n '(\.onTapGesture|\.contentShape\(Rectangle\(\)\)|Button\s*\{)' .
```

For each, check 10 lines of surrounding context for `.hoverEffect`. If absent and the view appears to be a row/card (heuristic: contains `HStack` or `Card` or appears inside a `List`/`ForEach`), flag.

## Hard-coded body font sizes (A9)

```bash
rg --type swift -n '\.font\(\.system\(size:\s*\d+' .
```

Filter to 14-22 range:
```bash
rg --type swift -n '\.font\(\.system\(size:\s*1[4-9]|\.font\(\.system\(size:\s*2[0-2]' .
```

For each match, check whether the `Text` view it's applied to contains a literal label (likely chrome, skip) vs a dynamic value (likely body, flag).

## Hard-coded paddings (A10)

```bash
rg --type swift -n '\.padding\(\d+\)|\.padding\(\.(horizontal|vertical|top|bottom|leading|trailing),\s*\d+\)' .
```

Filter values 4–32. Flag.

## NavigationStack where SplitView fits (A11)

Find `NavigationStack` with `.navigationDestination(for:)`:
```bash
rg --type swift -nU 'NavigationStack\s*\([^)]*\)?\s*\{[\s\S]*?\.navigationDestination\(for:' .
```

For each match, check if the containing app has no `NavigationSplitView` anywhere. If yes, flag as candidate for refactor.

## UITabBarItemAppearance (A12)

```bash
rg --type swift -n 'UITabBarItemAppearance\(' .
```

For each match, fetch the surrounding 30 lines and check whether both `.normal` and `.selected` (or both `.iconColor` for both states) are configured. If only one, flag.

## Custom navigation containers (A13)

Type name pattern:
```bash
rg --type swift -n 'struct\s+(CustomNavigation|SideMenu|Drawer|SidebarContainer)\w*\s*:\s*View' .
```

## Window size assumptions (A14)

```bash
rg --type swift -n 'geometry\.size\.width\s*[<>]=?\s*\d+' .
rg --type swift -n 'UIScreen\.main\.bounds\.width' .
```

## Missing toolbar keyboard shortcuts (A15)

Find toolbar buttons:
```bash
rg --type swift -nU '\.toolbar\s*\{[\s\S]*?Button[\s\S]*?\}' .
```

For each Button inside `.toolbar`, check 5 lines for `.keyboardShortcut`. If absent, flag (low priority — many apps don't need this).
