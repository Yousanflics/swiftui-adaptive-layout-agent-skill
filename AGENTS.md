# AGENTS.md

Repository metadata for AI agents reading this codebase.

## What this repo is

A set of six SwiftUI adaptive-layout Agent Skills, distributed via the Agent Skills open standard so they work in Claude Code, Cursor, Codex CLI, and other compatible tools.

## Repository structure

- `skills/` — the six skill packages, each self-contained with `SKILL.md` and `references/`
- `.claude-plugin/` — Claude Code plugin manifests
- `.cursor-plugin/` — Cursor plugin manifest
- `agents/` — Codex / OpenAI-compatible manifests
- `scripts/` — validation and helper scripts
- `assets/` — images used in README

## How to make changes safely

1. The orchestrator (`swiftui-adaptive-orchestrator`) references all five specialist skills. If you rename a specialist, update the orchestrator's `SKILL.md`.
2. Each skill's `SKILL.md` may reference its own `references/<file>.md`. If you rename a reference file, search and update.
3. The `name:` field in each `SKILL.md` frontmatter must match the skill's directory name.
4. Plugin manifests (`.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `agents/openai.yaml`) list all skills — keep them in sync if you add or remove skills.

## Validation

Run `node scripts/validate-skills.mjs` before opening a PR. The script checks:

- Every `SKILL.md` has valid frontmatter (`name`, `description`)
- Frontmatter `name` matches the directory name
- Body length is within recommended bounds (100–2500 words)
- References mentioned in `SKILL.md` exist as files in `references/`
- All three plugin manifests list the same set of skills

## When agents work in this repo

If you (an agent) are asked to add a new check to the audit skill:
1. Add the check definition to `skills/swiftui-adaptive-audit/references/audit-checks.md`
2. Add a grep pattern to `skills/swiftui-adaptive-audit/references/audit-patterns.md`
3. Update the audit's `SKILL.md` summary if the check is significant
4. Update the root `README.md` "What It Checks" table

If asked to refactor a skill's content:
1. Keep `SKILL.md` under 2000 words; move detail to `references/`
2. Add new references as separate files, not by lengthening existing ones
3. Cross-reference between skills using the pattern `\`swiftui-<skill-name>/references/<file>.md\``

If asked to add a new skill:
1. Create the skill directory under `skills/`
2. Register in all three plugin manifests
3. Update the orchestrator's `SKILL.md` to delegate to the new skill where appropriate
4. Update root `README.md` Included Skills table
5. Run validation

## What NOT to do

- Don't add example apps to this repo — keep it focused on the skills themselves
- Don't add binary dependencies — skills should work with shell + filesystem access only
- Don't introduce a build step — skills are read directly from the filesystem
- Don't add company-specific or domain-specific content — the skills are intentionally generic
