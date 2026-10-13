# Contributing

Thanks for your interest in improving these skills. This repo is focused on SwiftUI adaptive layout — keeping the scope tight is how the skills stay useful.

## Scope

In scope:
- iPhone, iPad, iPhone Duo, and resizable-scene adaptation patterns
- iOS 16+ navigation APIs (`NavigationStack`, `NavigationSplitView`)
- Presentation APIs and their cross-platform quirks
- Multi-window and Stage Manager support
- Design tokens and adaptive components

Out of scope:
- macOS Catalyst (separate concern, large surface area)
- visionOS (separate skill set)
- Performance optimization (see [Xcode Build Optimization](https://github.com/AvdLee/Xcode-Build-Optimization-Agent-Skill))
- Async / concurrency (see [Swift Concurrency Expert](https://github.com/AvdLee/Swift-Concurrency-Agent-Skill))
- Domain-specific app logic

If your contribution doesn't fit, consider creating a complementary skill in a separate repo.

## Skill quality standards

### SKILL.md frontmatter

- `name` must be lowercase, hyphenated, no spaces
- `description` must state the capability and discriminating triggers; avoid catchall or proactive activation for unrelated work
- `license` is MIT for this repo

### SKILL.md body

- Lean: keep the body under 2000 words; shorter is better when complete
- Move detailed content to `references/` files; SKILL.md should reference them by name
- Lead with the most-impactful guidance; bury edge cases in references
- Include concrete code examples, but keep them minimal

### references/ files

- Each reference covers one focused topic; include only details that change implementation decisions
- Cross-reference other skills using `swiftui-<skill-name>/references/<file>.md`; make optional dependencies explicit
- Include anti-patterns explicitly — readers learn faster from "don't do this" examples

### Writing style

- Use direct guidance with explicit conditions. Distinguish confirmed API behavior, repository recommendations, and unverified observations. Link official sources and date hardware-specific research.
- Anti-patterns labeled with ❌, correct patterns with ✅
- Code blocks use Swift syntax highlighting (` ```swift `)
- File paths in backticks; line numbers when citing specific code

## Workflow

1. **Fork and clone.**
2. **Make changes in a feature branch.**
3. **Run validation locally:** `node scripts/validate-skills.mjs`
4. **Test the skill manually.** Install your fork in a Claude Code or Cursor session and verify the skill triggers correctly and produces the expected output.
5. **Open a PR.** Include:
   - What the change is
   - Why it's needed
   - Sample agent session showing the improved behavior (paste the prompt + response)

## Adding a new skill

If the change is large enough to warrant a new skill (rather than expanding an existing one):

1. Create `skills/<skill-name>/SKILL.md` with frontmatter.
2. Add a `skills/<skill-name>/references/` directory for detailed content.
3. Register the skill in all three plugin manifests:
   - `.claude-plugin/plugin.json`
   - `.cursor-plugin/plugin.json`
   - `agents/openai.yaml`
4. Update the orchestrator's `SKILL.md` to reference the new specialist.
5. Update the root `README.md` Included Skills table.

Don't add a skill for something that fits in an existing one. Six skills is roughly the ceiling for a coordinated set — beyond that, the orchestrator's decision space gets unwieldy.

## Updating existing skills

- Keep release versions synchronized in all plugin manifests, including `agents/openai.yaml` and marketplace metadata, when preparing a release.
- If the change is breaking (renamed skill, changed required parameters), document it in `CHANGELOG.md`.
- Re-run validation: `node scripts/validate-skills.mjs`.

## Eval queries

When you add a non-trivial skill or significantly change a description, add eval queries to verify the trigger reliability. See `scripts/eval-queries.json` for the format.

Anthropic's guidance: 20 queries, mix of should-trigger and should-not-trigger, written in natural language a real user would type. Concrete examples beat abstract ones.

## Code of conduct

Be kind. Assume good faith. If you spot something that needs fixing but you're not sure how to fix it, open an issue describing what you saw and what surprised you. Issues that document edge cases are valuable even without a fix.
