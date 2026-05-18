# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-05-16

Initial release.

### Added

- `swiftui-adaptive-orchestrator` skill — end-to-end audit and migration workflow
- `swiftui-adaptive-audit` skill — read-only scanner for 15 anti-patterns
- `swiftui-navigation-adapter` skill — `RootContainer` pattern, `NavigationStack` ↔ `NavigationSplitView` refactor
- `swiftui-layout-tokens` skill — `Spacing`, `Typography`, and adaptive component catalog
- `swiftui-presentation-fixer` skill — sheet/popover/alert fixes including the iOS 26 `.presentationDetents` placement bug
- `swiftui-multiwindow-setup` skill — multi-window scene definitions and Stage Manager handling
- Plugin manifests for Claude Code (`.claude-plugin/`), Cursor (`.cursor-plugin/`), and Codex (`agents/openai.yaml`)
- `scripts/validate-skills.mjs` — pre-PR validation for frontmatter, body length, reference existence, and manifest sync
- GitHub Actions workflow validating every push and pull request
