# Audit report format

Write `.adaptive-layout/audit-report.md` with portable, project-relative paths. Separate confirmed findings from candidates awaiting reproduction.

````markdown
# Adaptive Layout Audit Report

| Field | Value |
|---|---|
| Generated | <ISO date> |
| Scope / exclusions | <directories> |
| Toolchain | <SDK, deployment target, runtime if known> |
| Targets | <iPhone / iPad / Duo configurations requested> |
| Swift files inspected | <count> |
| Verification | <source inspection only / executed checks> |

## Summary

| Severity | Confirmed findings |
|---|---|
| Critical | <n> |
| High | <n> |
| Medium | <n> |
| Low | <n> |

## Findings

### <check ID> — <title>

- Location: <file:line>
- Severity / confidence: <level / evidence strength>
- Evidence: <relevant snippet and surrounding context>
- Impact: <concrete blocked or degraded behavior>
- Reproduction: <configuration and actions; state whether executed>
- Follow-up: <specialist and relevant reference>

## Candidates requiring verification

<Do not count unverified behavior as reproduced defects. Include what evidence is missing.>

## Coverage and limitations

<Excluded files, wrappers not resolved, missing SDKs/runtimes, and unexecuted transitions.>

## Next steps

<Prioritized follow-up within the user's requested scope.>
````

Order findings by impact, deduplicate root causes, and group repeated locations when useful. Excerpts should include enough context to verify ownership; three surrounding lines are a starting point, not a parsing rule. A source-only audit must not claim simulator or device validation.
