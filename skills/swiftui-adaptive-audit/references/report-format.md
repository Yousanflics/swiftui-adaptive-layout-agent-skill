# Audit report format

The audit skill writes its findings to `.adaptive-layout/audit-report.md`. Use this exact structure so the orchestrator and other skills can parse it.

```markdown
# Adaptive Layout Audit Report

| Field | Value |
|---|---|
| Generated | <ISO date> |
| Scope | <directory or full project> |
| Swift files scanned | <count> |
| Findings | <total count> |

## Summary

| Severity | Count |
|---|---|
| Critical | <n> |
| High | <n> |
| Medium | <n> |
| Low | <n> |

## Top files by finding count

| File | Findings | Highest severity |
|---|---|---|
| <path> | <n> | <severity> |
| ... | | |

## Findings

### Critical

#### A1 — Idiom-based layout branching

<file:line> — `<offending code>`
Context:
```swift
<3 lines before>
<offending line>
<3 lines after>
```
Why: <one-line rationale from audit-checks.md>
Fix: see `swiftui-adaptive-audit/references/audit-checks.md#a1`. Delegate: `swiftui-navigation-adapter`.

---

<repeat for each Critical finding>

### High

<same format as Critical>

### Medium

<same format>

### Low

<same format>

## Recommended next steps

1. Run `swiftui-adaptive-orchestrator` to produce a migration plan from these findings.
2. Or address findings individually by delegating to the listed specialist skills.
3. Re-run this audit after fixes to verify resolution.
```

## Notes

- Always include the 3-lines-before and 3-lines-after context. It helps reviewers verify the finding without opening the file.
- For findings with many duplicates in the same file, collapse with a count and list line numbers:
  ```
  <file> — A10 hard-coded paddings (12 occurrences at lines 24, 31, 38, 45, 52, 59, 66, 73, 80, 87, 94, 101)
  ```
- Use **relative paths** from project root. Never absolute paths.
- The report is meant to be checked into the project at `.adaptive-layout/audit-report.md` so PR reviewers can see the audit state.
