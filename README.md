# SwiftUI Adaptive Layout Agent Skills

Six focused [Agent Skills](https://agentskills.io) for adapting SwiftUI apps across **iPhone, iPad, iPhone Duo, and resizable windows**.

Find layout risks, preserve navigation through size changes, fix presentations, and improve content fit. The skills give your coding agent reusable instructions and references; they are not an app dependency or a runtime framework.

[Quick start](#quick-start) · [Included skills](#included-skills) · [iPhone Duo](#iphone-duo-support) · [Checks](#what-it-checks) · [Installation](#installation) · [Contributing](#contributing)

## Quick start

Install the collection with the [skills CLI](https://github.com/vercel-labs/skills), selecting all six skills for the full workflow:

```bash
npx skills add https://github.com/yousanflics/swiftui-adaptive-layout-agent-skill
```

Open your SwiftUI app in your coding agent and ask:

> Use swiftui-adaptive-orchestrator to audit this app for iPhone, iPad, and iPhone Duo. Produce a prioritized migration plan without changing app source.

The agent writes findings to `.adaptive-layout/audit-report.md` and a plan to `.adaptive-layout/migration-plan.md`. For implementation, ask directly:

> Adapt the inbox for iPhone Duo. Preserve selection and unsaved drafts while opening, closing, and resizing. Apply the necessary changes and report what you verified.

**Audit requests inspect and report. Implementation requests authorize changes within the requested scope.** You do not need to approve the same work twice.

## When to use this

- Your phone layout wastes available space on a larger display.
- Detail selection or an editor resets after a size-class change.
- Sheets, popovers, or custom controls clip in a narrow window.
- You need a source-backed Duo readiness review and transition test plan.
- You want independent scenes without confusing window capability with layout width.

The core rule: **adapt to the current container and content, not the device name.** A phone can offer regular-width space; a tablet can host a narrow scene.

## Included skills

| Skill | Use it for |
|---|---|
| [swiftui-adaptive-orchestrator](skills/swiftui-adaptive-orchestrator/SKILL.md) | Broad audits and migrations; routes work to the relevant specialists |
| [swiftui-adaptive-audit](skills/swiftui-adaptive-audit/SKILL.md) | Source-backed findings, false-positive filtering, and explicit verification limits |
| [swiftui-navigation-adapter](skills/swiftui-navigation-adapter/SKILL.md) | Native split navigation, stable selection, adaptive tabs and toolbars |
| [swiftui-layout-tokens](skills/swiftui-layout-tokens/SKILL.md) | Content fit, semantic spacing, Dynamic Type, and custom fold-aware layouts |
| [swiftui-presentation-fixer](skills/swiftui-presentation-fixer/SKILL.md) | Detent ownership, compact adaptation, anchoring, and dismissal |
| [swiftui-multiwindow-setup](skills/swiftui-multiwindow-setup/SKILL.md) | Capability-aware scene activation, independent state, and restoration |

Start with the orchestrator for broad work, or install one specialist for a focused task. Each specialist includes its own references; optional links to other skills are identified where relevant. No multi-agent runtime is required.

## iPhone Duo support

Guidance was checked against **Apple's official resources on October 13, 2026**. The [Duo developer hub](https://developer.apple.com/iphone-duo/) lists Xcode 27.1 Release Candidate. The skills distinguish the build SDK from the app's minimum deployment target and require availability checks before adopting new APIs.

| Area | What the skills cover |
|---|---|
| Display transitions | Outer/inner display changes without losing routes or drafts |
| Navigation and bars | Native collapse/expansion, vertical toolbar fit, and overflow access |
| Content and safe areas | Local geometry, independent edge insets, arrangements and reserved regions when needed |
| Presentations | Open/close, rotation, keyboard, and multitasking while a sheet or popover is active |
| Scenes | Dynamic activation capability and a usable in-scene fallback |
| Verification | Explicit scenarios and a record of checks that passed, failed, or did not run |

Use the [Duo readiness reference and test matrix](skills/swiftui-adaptive-orchestrator/references/iphone-duo-readiness.md) for a full review. Specialized references cover [navigation](skills/swiftui-navigation-adapter/references/duo-navigation.md), [content](skills/swiftui-layout-tokens/references/duo-content-layout.md), [presentations](skills/swiftui-presentation-fixer/references/duo-presentations.md), and [scenes](skills/swiftui-multiwindow-setup/references/duo-scenes.md).

No device-model branches, inferred point dimensions, or fixed hinge-angle breakpoints are prescribed. A source audit does not certify device compatibility: run the relevant scenarios with the supporting SDK/runtime and record any remaining checks.

## What it checks

The audit defines [21 checks](skills/swiftui-adaptive-audit/references/audit-checks.md), with [search patterns](skills/swiftui-adaptive-audit/references/audit-patterns.md) and contextual review. Matches are candidates, not automatic findings.

| ID | Check |
|---|---|
| A1 | Device idiom used to decide layout |
| A2 | Legacy `NavigationView` migration candidates |
| A3 | Missing unselected or unavailable detail state |
| A4 | Detent modifiers attached to the wrong presentation owner |
| A5 | Unusable compact presentation or dismissal |
| A6 | Full-screen presentation that conflicts with the intended workflow |
| A7 | Selection inaccessible to navigation/detail consumers |
| A8 | Missing pointer feedback in custom controls |
| A9 | Fixed-size readable text without a scaling strategy |
| A10 | Repeated spacing values with inconsistent semantic meaning |
| A11 | List-detail flows that could benefit from native split navigation |
| A12 | Tab appearance inconsistencies requiring reproduction |
| A13 | Missing platform behavior in custom navigation |
| A14 | Device-like breakpoints without a content-fit rationale |
| A15 | Missing useful keyboard shortcuts |
| A16 | Global or cached screen geometry used for local layout |
| A17 | Orientation or model name used as layout state |
| A18 | Symmetric safe-area or fixed bar-position assumptions |
| A19 | Navigation, draft, or presentation state reset during transitions |
| A20 | Window capability inferred from size class or idiom |
| A21 | Custom controls or layout relying on fixed fold geometry |

## Example requests

| Goal | Prompt |
|---|---|
| Read-only review | “Use swiftui-adaptive-audit on Features/Inbox. Separate confirmed issues from runtime checks.” |
| Navigation fix | “Use swiftui-navigation-adapter. Keep the selected detail when this view collapses and expands.” |
| Presentation fix | “Use swiftui-presentation-fixer to diagnose this clipped popover without overriding defaults unnecessarily.” |
| Content fit | “Use swiftui-layout-tokens to fix this form at accessibility text sizes and narrow widths.” |
| Multi-window | “Use swiftui-multiwindow-setup to add independent document scenes with unavailable-request handling.” |
| Duo review in Chinese | “用 swiftui-adaptive-orchestrator 检查 iPhone Duo 适配，重点验证内外屏切换、半折叠、安全区和状态保留。” |

## Installation

### One specialist

```bash
npx skills add https://github.com/yousanflics/swiftui-adaptive-layout-agent-skill --skill swiftui-adaptive-audit
```

### Claude Code plugin

```text
/plugin marketplace add yousanflics/swiftui-adaptive-layout-agent-skill
/plugin install swiftui-adaptive-layout-skills@swiftui-adaptive-layout-skills
```

The repository includes [marketplace metadata](.claude-plugin/marketplace.json) and the [plugin manifest](.claude-plugin/plugin.json).

### Cursor and other compatible agents

Use the skills CLI to select your agent, or copy the desired folders from `skills/` into the agent's documented skill location. A [Cursor manifest](.cursor-plugin/plugin.json) is included; its presence does not imply a marketplace listing.

### Manual installation

Clone the repository, then copy each desired **skill folder**, including its `references/`, into your agent's skill directory. Do not copy only `SKILL.md` or nest the entire repository as a single skill. This repository also includes [OpenAI-compatible collection metadata](agents/openai.yaml); skill discovery depends on the host's supported installation method.

After installation, start a new session if required and ask the agent to use a skill by name. Verify it can locate the matching `SKILL.md` and relevant reference. Invocation syntax varies by host; the plain-language prompts above avoid assuming a universal slash command.

## Requirements and boundaries

- Reading and applying the skills needs filesystem and shell access. `rg` is preferred for scans, with ordinary shell search as a fallback.
- Repository validation uses Node.js; the skills have no binary dependencies or build step.
- App build and simulator verification need the appropriate Xcode and runtimes. Individual SwiftUI APIs have their own availability requirements.
- Existing architecture, design tokens, and user-authorized scope take precedence over example patterns.
- Camera effects, full app redesigns, business logic, and unrelated platform migrations are outside a basic adaptive-layout task.

## Sources and acknowledgments

Technical guidance links to Apple sources in the relevant references, including [preparing an app](https://developer.apple.com/videos/play/tech-talks/111461/), [adaptive content](https://developer.apple.com/videos/play/tech-talks/111463/), [bars](https://developer.apple.com/videos/play/tech-talks/111462/), and [multiple scenes](https://developer.apple.com/videos/play/tech-talks/111464/). Empirical reports are distinguished from documented behavior.

README organization draws on [AvdLee's SwiftUI Agent Skill](https://github.com/AvdLee/SwiftUI-Agent-Skill), [Vercel's Agent Skills](https://github.com/vercel-labs/agent-skills), and [Anthropic's Skills](https://github.com/anthropics/skills): clear scope, quick installation, task examples, and on-demand references. These projects are independent and do not endorse this repository.

For complementary guidance, see [SwiftUI Expert](https://github.com/AvdLee/SwiftUI-Agent-Skill), [Swift Concurrency Expert](https://github.com/AvdLee/Swift-Concurrency-Agent-Skill), and [Xcode Build Optimization](https://github.com/AvdLee/Xcode-Build-Optimization-Agent-Skill).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Include primary sources for new platform claims, false-positive guidance for audit checks, and realistic evaluation scenarios.

```bash
node scripts/validate-skills.mjs
```

Keep skill names, references, the README check table, and all three collection manifests synchronized. No example apps or runtime dependencies belong in this repository.

## License

[MIT](LICENSE).
