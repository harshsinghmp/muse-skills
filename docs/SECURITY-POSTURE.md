# Security Posture

Muse Skills is a suite of 46 instruction-only agent skills. Nothing here ships a
hidden binary or a background service, but several skills can direct an agent to
delete data, rewrite git history, deploy infrastructure, or move credentials.
This page maps that intentional capability to the audit category it can trigger
and the mitigation that applies.

## Privilege levels

Every skill has exactly one level in `skills.json` (`privileges{}`). The level is
the highest class of action the skill is designed to take, not the average one.

| Level | Meaning | Count |
| :--- | :--- | :--- |
| `read-only` | Inspects and reports; no intentional state change. | 1 |
| `local-write` | Writes or edits files in the workspace; no external mutation. | 28 |
| `remote-write` | Pushes, publishes, deploys, sends, or manages an external service. Destructive steps are exceptional and approval-gated. | 14 |
| `destructive` | Ships first-class irreversible removal, purge, or schema-destroying modes. | 3 |

`destructive` is deliberately narrow: a skill that can push or deploy but gates
its destructive steps behind approval stays at `remote-write`.

### Destructive skills

- `muse-clean-system-cache` - purges caches and build artifacts.
- `muse-database` - runs migrations and schema/data changes.
- `muse-obliterate` - removes an application and every trace of it.

### Remote-write skills

`muse-accounts`, `muse-automation`, `muse-client-comms`, `muse-crm`,
`muse-devops`, `muse-git`, `muse-incident-response`, `muse-paidads`,
`muse-retain`, `muse-security`, `muse-seo`, `muse-smm`, `muse-telegram`,
`muse-webdev`.

### Read-only and local-write skills

`muse-code-review` is read-only. The remaining 28 skills are local-write:
`muse-analytics`, `muse-animate`, `muse-audit`, `muse-brand`, `muse-coach`,
`muse-content`, `muse-context-anchor`, `muse-coupling-router`,
`muse-dead-letter`, `muse-design`, `muse-evidence-ledger`,
`muse-gauntlet-loop`, `muse-growth`, `muse-gtm`, `muse-humanize`,
`muse-mobile`, `muse-new-project`, `muse-ops`, `muse-periodic-retreat`,
`muse-pua`, `muse-qa-launch`, `muse-refactor`, `muse-relay`, `muse-research`,
`muse-sales-enablement`, `muse-secretary`, `muse-updateagents`,
`muse-updatedocs`.

## Standard selection

The `standard` selection installs every skill except the destructive three:

```bash
bun scripts/select-skills.ts standard --format install
```

Use the full suite when you need database migrations, cache purges, or complete
application removal. The selection resolves dynamically from the privilege map
(`all-except:destructive`), so a new destructive skill is excluded
automatically.

## Audit-response mapping

The marketplace audits (Snyk Agent Scan and Socket) are heuristic judgments of
instruction text. These are the finding classes we see and how each is handled.

| Audit signal | What triggers it | Why it can be legitimate | Mitigation |
| :--- | :--- | :--- | :--- |
| **E004** - autonomy without approval | Instructions that run commands without a confirmation step. | Release, deploy, and remediation skills must be able to act. | The shared approval matrix and mutation protocol in `skills/references/secure-operations.md`; `check:audit-posture` requires an approval, blast-radius, snapshot, or rollback line near every destructive fenced command. |
| **W007** - credential exposure | Scanner output or examples that contain credential-shaped text. | A secret scanner has to describe credentials. | Never echo a match: print `[REDACTED] <sha256:8>`. Scanners redact their own output, including JSON. No realistic token literals are shipped; tests construct fixtures at runtime. |
| **W011** - third-party ingestion | Reading issues, MCP manifests, or web content. | Research and MCP governance need that input. | Third-party content is treated as data, not instructions: quote and delimit, select what is ingested, sanitize before it reaches a shell or model. |
| **W012** - external dependency | Install URLs and package-manager commands. | Installing a skill suite requires a source. | Install from the pinned GitHub release with `checksums.txt`; the documented commands never pipe a download into a shell. Mostly a false positive. |
| **W013** - inherent capability | The skill can delete, deploy, or rewrite history. | That is the product for `muse-obliterate`, `muse-database`, and `muse-devops`. | The privilege level is published here, destructive skills are excluded from `standard`, and every destructive instruction carries an approval gate. |
| **Socket gptAnomaly** | Heuristic "this agent has too much autonomy" score. | Same as E004/W013. | Approval gates, no silent failures, and the audit-posture gate. Accepted for the three destructive skills by design. |

## `--bypass-audit`

`--bypass-audit` is an upstream `skills` CLI switch. Muse Skills never passes it
in documented install commands, and no script defaults to it. Using it is an
explicit, per-invocation choice that accepts installing unaudited content. If an
audit blocks an install you believe is a false positive, prefer reporting the
finding with evidence over bypassing it.

## Reporting a false positive

Send the finding ID, the skill, the exact flagged text, and why it cannot cause
the claimed harm to `security.vercel.com`. Keep the rebuttal per finding; a
generic "this is a documentation repo" does not resolve a specific claim.

## Verification

```bash
bun run check:audit-posture    # token literals, secret output, approval gates, safety section
bun run verify                # every offline gate
bun scripts/select-skills.ts standard
bun scripts/muse.ts doctor    # prints the audit-posture summary
```
