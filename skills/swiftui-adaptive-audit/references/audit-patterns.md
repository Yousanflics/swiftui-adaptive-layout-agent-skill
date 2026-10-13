# Audit grep patterns

Concrete regex patterns the audit skill uses. Use `rg` (ripgrep) if available, otherwise use equivalent shell searches. Commands assume the app root. Respect ignore rules and exclude dependencies/generated code. Every hit is a candidate requiring semantic inspection; no match does not prove correctness.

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

Inspect the complete detail closure, including nested helpers, before concluding no placeholder exists.

## Presentation detent ownership (A4)

```bash
rg --type swift -nU '\.sheet\([^)]*\)\s*\{[^{}]*\}\s*\.presentationDetents' .
```

This finds the broken pattern (`.presentationDetents` chained after `.sheet`'s closing brace). The correct pattern has `.presentationDetents` inside the closure.

## Compact presentation candidates (A5)

Find every `.popover`:
```bash
rg --type swift -n '\.popover\(' .
```

Inspect fit, adaptation, and dismissal. Missing an explicit adaptation preference alone is not a finding.

## fullScreenCover (A6)

```bash
rg --type swift -n '\.fullScreenCover\(' .
```

Then inspect surrounding context to determine if usage is justified (onboarding, camera, etc.).

## Selection state in list view (A7)

```bash
rg --type swift -n '@State\s+(?:private\s+)?var\s+(selected|selection)\w*' .
```

For each match, check if the containing view is used as a `NavigationSplitView` sidebar by searching upstream for the view's usage. If selection is inaccessible to its consumers, flag; shared parent state is valid.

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

Check readable text at any size, including literal labels. Follow scaled font helpers before flagging.

## Hard-coded paddings (A10)

```bash
rg --type swift -n '\.padding\(\d+\)|\.padding\(\.(horizontal|vertical|top|bottom|leading|trailing),\s*\d+\)' .
```

Look for repeated values with the same semantic purpose; do not report isolated literals automatically.

## NavigationStack where SplitView fits (A11)

Find `NavigationStack` with `.navigationDestination(for:)`:
```bash
rg --type swift -nU 'NavigationStack(?:\s*\([^)]*\))?\s*\{[\s\S]*?\.navigationDestination\(for:' .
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
```

## Missing toolbar keyboard shortcuts (A15)

Find toolbar buttons:
```bash
rg --type swift -nU '\.toolbar\s*\{[\s\S]*?Button[\s\S]*?\}' .
```

For each Button inside `.toolbar`, check 5 lines for `.keyboardShortcut`. If absent, flag (low priority — many apps don't need this).


## Global or cached geometry (A16)

```bash
rg --type swift -n 'UIScreen\.(main|screens)|connectedScenes|screenBounds|screenSize' .
```

Trace use sites. Diagnostics and deliberate display enumeration are not layout failures.

## Orientation and device-based layout (A17)

```bash
rg --type swift -n 'UIDevice.*orientation|interfaceOrientation|isLandscape|isPortrait|iPhone.*Duo|utsname|hw\.machine' .
rg -n -g '*.plist' -g '*.pbxproj' -g '*.xcconfig' 'UISupportedInterfaceOrientations|UIRequiresFullScreen' .
```

Review effective build settings too. Keys and camera orientation handling are not inherently wrong.

## Safe areas and fixed bars (A18)

```bash
rg --type swift -n 'safeAreaInsets|safeAreaPadding|safeAreaInset|ignoresSafeArea|edgesIgnoringSafeArea' .
rg --type swift -n '\.(offset|position|frame)\(|statusBarHeight|navigationBarHeight|tabBarHeight' .
```

Inspect each edge and distinguish background rendering from interactive content. These broad candidates require context.

## Transition identity and state (A19)

```bash
rg --type swift -n '\.id\(|\.onChange\(|horizontalSizeClass|verticalSizeClass|NavigationSplitView|NavigationStack' .
rg --type swift -n 'path\.removeAll|selection\s*=\s*nil|selected[A-Za-z]*\s*=\s*nil' .
```

Follow ownership through branches and callbacks. A state declaration alone does not prove a reset.

## Dynamic window availability (A20)

```bash
rg --type swift -n 'openWindow|requestSceneSessionActivation|requestSceneSessionRefresh|supportsMultipleWindows|supportsMultipleScenes|UIWindowSceneActivationAction' .
```

Inspect gating, error handling, and fallback. Size-class checks cannot establish activation capability.

## Custom fold-region layout (A21)

```bash
rg --type swift -ni 'onHingeChange|hingeAngle|foldAngle|foldRect|ReservedRegion|ArrangementView|\.overlay\(|\.position\(' .
```

Inspect custom layout and centered controls. Region queries are not mandatory for native containers; effects may legitimately use hinge data.
