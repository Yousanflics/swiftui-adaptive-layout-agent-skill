# Migration plan template

Write `.adaptive-layout/migration-plan.md`. Adapt sections to the request and preserve existing decisions. Do not prepopulate findings without code evidence.

```markdown
# SwiftUI Adaptive Layout Migration Plan

| Field | Value |
|---|---|
| Generated | <ISO date> |
| Scope | <features and requested outcomes> |
| Mode | <audit-only / implementation authorized> |
| Targets | <iPhone, iPad, Duo configurations in scope> |
| Tooling | <Xcode, SDK, minimum deployment target, installed runtimes> |

## Summary

<Main failures, evidence, and intended resulting behavior.>

## Prioritized changes

| ID | Priority / confidence | Evidence | Change | Specialist | Acceptance |
|---|---|---|---|---|---|
| <A-ID> | <impact and confidence> | <file:line> | <smallest fix> | <owner> | <observable result> |

## Compatibility

<New API availability, older-OS fallback, and any proposed SDK change. No implicit deployment-target increase.>

## Implementation tracking

| Item | Authorization / scope | Status | Verification |
|---|---|---|---|
| <ID> | <user request or pending decision> | <planned / implemented> | <not run / passed / failed, evidence> |

## Transition matrix

| Configuration / transition | Expected result | Observed result | Evidence |
|---|---|---|---|
| <scenario> | <state and layout outcome> | <not run / passed / failed> | <runtime, screenshot or test> |

## Remaining decisions and limits

<Only decisions that materially affect product behavior; unverified candidates and unavailable tooling.>
```

For Duo work, select relevant scenarios from `iphone-duo-readiness.md`. Keep approval, implementation, and verification separate; a checked box cannot mean all three. An implementation request already authorizes changes within its scope. Audit-only requests end with the report and plan.
