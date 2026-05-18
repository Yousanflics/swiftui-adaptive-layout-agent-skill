# SwiftUI Adaptive Layout Agent Skills

Open-source Agent Skills for adapting SwiftUI apps between iPhone (compact) and iPad (regular) size classes. Audits anti-patterns, refactors navigation, fixes presentation bugs, introduces design tokens, and sets up multi-window support.

## Quick Start

Install all six skills (the orchestrator coordinates the specialist skills):

```
npx skills add https://github.com/yousanflics/swiftui-adaptive-layout-agent-skill
```

Then open your SwiftUI project in your AI coding tool and say:

> Use the /swiftui-adaptive-orchestrator skill to audit my app for iPad support and produce a migration plan.

The agent runs an audit, identifies anti-patterns, and produces a prioritized plan at `.adaptive-layout/migration-plan.md`. No source files are modified until you explicitly approve changes.

## Why Adaptive Layout Matters

A SwiftUI app that "compiles for iPad" is not the same as a SwiftUI app that works on iPad. The most common failure modes:

- `UIDevice.current.userInterfaceIdiom` checks that lie when the app runs in iPad Split View
- `NavigationStack` flows that should be `NavigationSplitView` on iPad — detail pushes on top of list instead of showing side-by-side
- `.presentationDetents` placed outside the sheet content closure — observed to be ignored on iOS 26 (renders full-height instead of at the requested detent)
- Popovers without `.presentationCompactAdaptation` — present as broken full-screen modals on iPhone
- Tab bar appearance fights with Liquid Glass on iOS 26
- Hard-coded paddings and font sizes that don't scale between form factors

This skill set audits for these, refactors the structural ones (navigation, multi-window), and gives the agent enough context to fix the rest correctly.

## How It Works

The orchestrator coordinates five specialist skills in a recommend-first workflow. Nothing is modified until you approve.

```mermaid
flowchart LR
    Orchestrator --> Audit["Audit\n(scan anti-patterns)"]
    Audit --> Navigation["Navigation\nAdapter"]
    Audit --> Tokens["Layout\nTokens"]
    Audit --> Presentation["Presentation\nFixer"]
    Audit --> MultiWindow["Multi-Window\nSetup"]
    Navigation --> Plan["Migration\nPlan"]
    Tokens --> Plan
    Presentation --> Plan
    MultiWindow --> Plan
    Plan --> You{{"You review\n& approve"}}
    You --> Apply["Specialists apply\napproved changes"]
```

**Phase 1 — Analyze.** The orchestrator audits your project, runs the four specialist analyzers, and produces a prioritized migration plan at `.adaptive-layout/migration-plan.md`. No source files are modified.

> Use the SwiftUI adaptive orchestrator to audit my project and produce a migration plan.

**Phase 2 — Apply.** Review the plan, check the approval boxes for the items you want, and ask the agent to apply them. Each specialist implements only approved changes within its area.

> Implement the approved items from the migration plan at .adaptive-layout/migration-plan.md.

The plan file is your evidence trail — shareable with teammates, reviewable in PRs, and diffable over time.

## What It Checks

The audit runs [15+ checks](skills/swiftui-adaptive-audit/references/audit-checks.md) across navigation, layout, presentation, and input handling.

| Check | What the agent looks for |
| --- | --- |
| Idiom-based branching | `UIDevice.current.userInterfaceIdiom` used for layout — breaks in iPad Split View |
| Deprecated NavigationView | iOS 16 deprecated API still in use |
| Missing detail placeholder | `NavigationSplitView` with no `EmptyDetailView` — iPad shows blank gray column |
| .presentationDetents placement | iOS 26 has been observed to ignore detents when the modifier is outside the sheet content closure |
| Popover compact adaptation | Popovers without `.presentationCompactAdaptation` break on iPhone |
| Selection state location | Selection stored in list view rather than parent — breaks deep linking and detail observation |
| Hover effects | Tappable rows without `.hoverEffect` feel unresponsive with iPad trackpad |
| Hard-coded paddings | Numeric literals where tokens would enable per-size-class density |
| Hard-coded font sizes | `.font(.system(size:))` for body content bypasses Dynamic Type |
| `fullScreenCover` overuse | Modal flows that should be sheets |
| `UITabBarItemAppearance` half-config | One state configured but not the other — iOS 26 Liquid Glass falls back to broken appearance |
| Custom navigation containers | Reimplemented navigation that misses keyboard, VoiceOver, deep linking |
| Window size assumptions | `GeometryReader` width thresholds that break under Stage Manager |
| Toolbar keyboard shortcuts | Toolbar buttons without `.keyboardShortcut` are unreachable from hardware keyboard |
| `NavigationStack` where Split fits | Master-detail flows that should use `NavigationSplitView` on iPad |

## Included Skills

| Skill | Purpose |
| --- | --- |
| `swiftui-adaptive-orchestrator` | End-to-end workflow: audit, analyze, prioritize, approve, apply |
| `swiftui-adaptive-audit` | Read-only scan for anti-patterns, produces structured findings report |
| `swiftui-navigation-adapter` | `NavigationStack` ↔ `NavigationSplitView` refactoring with `RootContainer` pattern |
| `swiftui-layout-tokens` | Introduce `Spacing`, `Typography`, and adaptive components |
| `swiftui-presentation-fixer` | Fix sheets, popovers, alerts across iPhone and iPad (including iOS 26 detent bug) |
| `swiftui-multiwindow-setup` | Add multi-window scene definitions and Stage Manager handling |

The orchestrator is the recommended starting point. Install all six skills so the orchestrator can delegate.

## Installation Options

### Option A: Using skills.sh

Install all six skills:

```bash
npx skills add https://github.com/yousanflics/swiftui-adaptive-layout-agent-skill
```

Install a single skill:

```bash
npx skills add https://github.com/yousanflics/swiftui-adaptive-layout-agent-skill --skill swiftui-adaptive-audit
```

Available individual skills: `swiftui-adaptive-orchestrator`, `swiftui-adaptive-audit`, `swiftui-navigation-adapter`, `swiftui-layout-tokens`, `swiftui-presentation-fixer`, `swiftui-multiwindow-setup`.

### Option B: Claude Code Plugin

1. Add the marketplace:

```
/plugin marketplace add yousanflics/swiftui-adaptive-layout-agent-skill
```

2. Install the plugin:

```
/plugin install swiftui-adaptive-layout-skills@swiftui-adaptive-layout-skills
```

To enable for everyone in a repository, add to your project configuration:

```json
{
  "enabledPlugins": {
    "swiftui-adaptive-layout-skills@swiftui-adaptive-layout-skills": true
  },
  "extraKnownMarketplaces": {
    "swiftui-adaptive-layout-skills": {
      "source": {
        "source": "github",
        "repo": "yousanflics/swiftui-adaptive-layout-agent-skill"
      }
    }
  }
}
```

### Option C: Cursor Plugin

The repository is packaged for Cursor plugin submission via `.cursor-plugin/plugin.json`.

### Option D: Codex / OpenAI-compatible tools

This repository includes an `agents/openai.yaml` manifest. Copy or symlink the skill folders into your Codex skills directory:

```bash
cp -R skills/ "$CODEX_HOME/skills/"
```

### Option E: Manual Install

1. Clone this repository.
2. Symlink or copy the specific skill folder from `skills/` you want into your AI tool's skills directory.
3. Restart the AI tool and verify the skill is loaded.

## Skill Structure

```
skills/
  swiftui-adaptive-orchestrator/
    SKILL.md
    references/
      migration-plan-template.md
  swiftui-adaptive-audit/
    SKILL.md
    references/
      audit-checks.md
      audit-patterns.md
      report-format.md
  swiftui-navigation-adapter/
    SKILL.md
    references/
      root-container-pattern.md
      navigation-decision-tree.md
      three-column-pattern.md
      tab-bar-sidebar-adaptive.md
  swiftui-layout-tokens/
    SKILL.md
    references/
      density-table.md
      typography-policy.md
      adaptive-components.md
  swiftui-presentation-fixer/
    SKILL.md
    references/
      presentation-detents-bug.md
      popover-adaptation.md
      alert-patterns.md
  swiftui-multiwindow-setup/
    SKILL.md
    references/
      scene-definitions.md
      stage-manager.md
```

Each skill is self-contained — its own `SKILL.md` and `references/` — so it works after standalone installation.

## See Also

If you're working on iOS broadly, you may find these complementary:

- [Xcode Build Optimization Agent Skill](https://github.com/AvdLee/Xcode-Build-Optimization-Agent-Skill) by Antoine van der Lee
- [Swift Concurrency Expert](https://github.com/AvdLee/Swift-Concurrency-Agent-Skill)
- [SwiftUI Expert](https://github.com/AvdLee/SwiftUI-Agent-Skill)

## Research Basis

Patterns and recommendations are grounded in:

- Apple documentation for `NavigationSplitView`, `NavigationStack`, presentation modifiers
- WWDC sessions on adaptive layout, iPad design, and multi-window support
- Empirical observations from upgrading apps to iOS 26 (the `.presentationDetents` placement regression is not, to our knowledge, in Apple's public release notes — reproduce before relying on it)
- Apple Human Interface Guidelines for iPad

## Contributing

Contributions are welcome when they keep the repo focused on SwiftUI adaptive layout and Agent Skills format quality.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for:

- skill-authoring guidance
- repo scope and quality standards
- workflow notes for scripts and README sync

## License

This repository is available under the MIT License. See [LICENSE](LICENSE) for details.
