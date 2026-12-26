# Change report — before/after summary, validation, and rollback

Use for a design-system or web-standard change. Keep it factual; attach
receipts and label anything unrun. This is a report scaffold, not a readiness
claim.

## 1. Scope and approval

- Request / brief:
- Branch / base commit / new commit:
- Approved mutation scope and explicit non-goals:
- Worktree / shared-checkout boundary:
- Backup location and manifest:

## 2. Before/after summary

| Area / file | Before | After | Why (requirement / smallest change) |
|---|---|---|---|
| | | | |

- Modes changed (preserve routed-mode count):
- Support references/templates/scripts changed:
- Metadata/version/registry/doctor changes:
- Non-web applicability/N/A rules added:
- Deferred items and open gates:

## 3. Validation and regression report

| Gate / check | Command / method | Result (`PASS / FAIL / NOT RUN / N/A`) | Evidence label | Receipt / note |
|---|---|---|---|---|
| Focused tests | | | | |
| Full test suite | | | | |
| Lint | | | | |
| Type-check | | | | |
| Sync / surface | | | | |
| Landed / diff checks | | | | |
| Browser/device QA | | | | |

- Regression risks and mitigations:
- Unrun checks and reasons:
- Reviewer / verifier role:

## 4. Rollback instructions

- Snapshot / backup path:
- Fastest safe rollback command or file restore:
- Partial rollback (file-level) steps:
- Regeneration after rollback (sync/routing/registry):
- Verify restored state (diff, tests, status):
- Approval required before destructive rollback:
