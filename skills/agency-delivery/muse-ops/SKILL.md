---
name: muse-ops
aliases: ["agency-ops", "client-operations", "project-management", "proposals", "sow", "account-management", "obsidian", "obsidian-vault", "obsidian-cli", "obsidian-markdown", "sku", "productized-sku", "ops"]
description: "Internal agency operations department: client onboarding, proposals, statements of work, productized agency SKU packaging and value triangulation, shaping an ambiguous ask and setting its appetite, milestone tracking, project retrospectives, multi-client portfolio management, multi-client context vault and asset fencing, vendor management, Obsidian PKM vault workflows, and agency legal templates (MSAs, subcontractor IP, NDAs, and AI disclosures) — routed through sixteen modes. Use when asked to onboard a new client, write a proposal or SOW, package productized agency service SKUs, triangulate outcome-based pricing, shape an unsized or grab-bag ask before it is priced, track project milestones and scope, run a project retro, manage across multiple client engagements, enforce client context vault isolation, manage vendors, interact with Obsidian knowledge vaults, or draft agency legal agreements. Not for client-facing delivery work (design/webdev/seo) or session handoffs between agents (handoff)."
argument-hint: "[onboarding|proposal|sow|sku|milestone|shape|retro|multi-client|vault|contracts|vendor|obsidian|legal|audit|meeting-notes|product-marketing-template]"
user-invocable: true
version: 2.0.0
author: Harsh Singh
license: LicenseRef-MITNC-1.0
platforms: [macos, linux, windows]
category: agency-delivery
metadata:
  category: agency-delivery
  priority: 33
  aliases: ["agency-ops", "client-operations", "project-management", "proposals", "sow", "account-management", "obsidian", "obsidian-vault", "obsidian-cli", "obsidian-markdown", "agency-legal", "contracts", "msa", "sku", "productized-sku", "ops"]
  suggested_skills: ["muse-relay", "muse-context-anchor", "muse-secretary", "muse-evidence-ledger", "muse-git"]
  hermes:
    tags: ["operations", "agency-ops", "onboarding", "proposal", "sow", "scope", "milestones", "retrospective", "multi-client", "project-management", "account-management", "obsidian", "obsidian-vault", "obsidian-cli", "obsidian-markdown", "wikilinks", "callouts", "knowledge-management", "pkm", "legal", "msa", "contracts", "subcontractor-agreement", "nda", "sku", "productized-sku"]
    related_skills: ["muse-relay", "muse-context-anchor", "muse-secretary", "muse-evidence-ledger", "muse-git"]
    suggested_skills: ["muse-relay", "muse-context-anchor", "muse-secretary", "muse-evidence-ledger", "muse-git"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  openclaw:
    category: agency-delivery
    suggested_skills: ["muse-relay", "muse-context-anchor", "muse-secretary", "muse-evidence-ledger", "muse-git"]
    primary_triggers: ["onboard a client", "write a proposal", "statement of work", "track milestones", "project retro", "manage multiple clients", "scope a project", "obsidian", "obsidian vault", "obsidian cli", "obsidian markdown", "wikilinks", "callouts", "vault notes", "agency contract", "msa", "nda", "subcontractor agreement", "productized sku", "sku packager", "turnkey service", "value pricing triangulation"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🗂️ ops — Agency Operations Department

One head skill for agency operations. Protect both the client's outcome and the agency's margin. Scope is a promise: write it down, track it, and change it only through an explicit change order. Every client gets a clean workspace, a clear plan, and an honest retrospective.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **onboarding** | "onboard a client", "new client", "kickoff", "client intake" | Client intake and isolated workspace setup | [references/onboarding.md](references/onboarding.md) |
| **proposal** | "write a proposal", "pitch a client", "win this project", "proposal doc" | Client proposal that connects outcome to plan and price | [references/proposal.md](references/proposal.md) |
| **sow** | "statement of work", "sow", "scope document", "contract scope" | Statement of work: scope, deliverables, terms, change process | [references/sow.md](references/sow.md) |
| **sku** | "productized sku", "sku packager", "turnkey service", "fixed-scope packaging", "value pricing triangulation", "sow generator", "client intake brief", "milestone sign-off" | Turnkey productized agency SKU packager, outcome-based value triangulation (5.0x ROI floor), automated SOW and intake brief generation, and milestone verification packets | [references/sku.md](references/sku.md) |
| **milestone** | "track milestones", "scope creep", "project tracking", "delivery status" | Milestone and scope tracking with change control | [references/milestone.md](references/milestone.md) |
| **shape** | "shape this ask", "set an appetite", "is this sized yet", "grab-bag project", "unsized request" | Shape an ambiguous ask before it is priced: named problem, appetite band, no-gos, de-risked pitch | [references/shape.md](references/shape.md) |
| **retro** | "retro", "retrospective", "project review", "what went wrong" | Blameless project retrospective with tracked actions | [references/retro.md](references/retro.md) |
| **multi-client** | "multiple clients", "portfolio", "manage all clients", "capacity planning" | Multi-client portfolio management and capacity planning | [references/multi-client.md](references/multi-client.md) |
| **vault** | "client vault", "context isolation", "asset fencing", "cross-client bleed", "worktree lease", "credential masking" | Multi-client context vault, brand asset fencing, shared worktree lease arbitration, and multi-tenant credential masking | [references/vault.md](references/vault.md) |
| **contracts** | "draft a contract", "MSA", "NDA", "legal doc" | Legal document and contract drafting standards | [references/contracts.md](references/contracts.md) |
| **vendor** | "vendor", "subcontractor", "freelancer management", "procurement", "tooling spend", "manage vendors" | Vendor/subcontractor scorecard, spend control, and tooling consolidation | [references/vendor.md](references/vendor.md) |
| **obsidian** | "obsidian", "obsidian vault", "obsidian cli", "obsidian markdown", "wikilinks", "callouts", "vault notes", "daily note" | Obsidian PKM vault operations, wikilinks, callouts, embeds, frontmatter properties, CLI commands, and plugin dev | [references/obsidian.md](references/obsidian.md) |
| **legal** | "agency contract", "msa", "subcontractor agreement", "ip assignment", "nda", "legal templates", "privacy policy" | Master Services Agreements (MSAs), subcontractor IP assignments, NDAs, and AI compliance | [references/legal.md](references/legal.md) |
| **audit** | "audit ops", "process audit", "documentation audit", "milestone audit" | Process audit (proposals, SOWs, milestones) + documentation audit (cross-refs resolve) | [references/audit.md](references/audit.md) |
| **meeting-notes** | "meeting-notes" | Meeting Capture, Decision Logs & Action Routing | [references/meeting-notes.md](references/meeting-notes.md) |
| **product-marketing-template** | "product-marketing-template" | Shared versioned context template (shippable) | [references/product-marketing-template.md](references/product-marketing-template.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---


### Support references (load on topic)

Loadable by topic; also routable as `/ops-<file>` commands (not separate routed modes):

- [meeting-notes.md](references/meeting-notes.md)
- [product-marketing-template.md](references/product-marketing-template.md)

## When to Use

- Onboarding a new client into a clean workspace.
- Writing a proposal to win an engagement.
- Drafting a statement of work with scope and terms.
- Shaping an ambiguous ask before anyone prices it: appetite band, named problem, no-gos.
- Tracking milestones, scope, and change orders.
- Running a project retrospective.
- Managing a portfolio of concurrent clients.
- Managing and structuring Obsidian PKM knowledge vaults, wikilinks, callouts, and frontmatter properties.
- Automating notes, tasks, properties, daily logs, and plugin verification via the Obsidian CLI.

### Anti-Triggers

- Client-facing delivery (design, code, SEO) → the relevant department skill.
- Session handoff between agents → `relay`.
- Internal quality and evidence tracking → `secretary` / `evidence-ledger`.
- Billing/accounting software setup → out of scope.

---

## Quick Reference

### Engagement ladder (decide before any mode)

| Engagement | Deliverable spine |
|:---|:---|
| Discovery/consult | Findings doc + recommendation (no build) |
| Fixed-scope project | SOW + milestone plan + change-order process |
| Retainer | Monthly scope + cadence + reporting |
| Multi-client portfolio | Per-client workspace + cross-portfolio dashboard |

Rule: match the paperwork to the risk. Big ambiguous work needs a discovery phase before a fixed price.

### Verification gate (every mode)

- Scope is written, dated, and agreed by both sides.
- Deliverables have owners and dates.
- Changes go through a change order, not a verbal 'sure'.
- Client workspace is isolated and named clearly.

### Suite contracts

- Isolated client workspace scaffold → `new-project` (client mode).
- Session continuity across the engagement → `relay` / `context-anchor`.
- Evidence of work done → `evidence-ledger`.

---

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

---

## Procedure

1. **Intake.** establish the client, the engagement type, and what success looks like for both sides — before promising anything; unwritten scope is how projects lose money.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it.

---

## Pitfalls

- Starting work before scope is written and signed.
- Verbal scope changes with no change order — margin evaporates.
- Proposals priced before the work is understood.
- Client documents mixed into the agency's own workspace.
- Milestones with no owner or date.
- Retrospectives that blame people instead of fixing process.
- Multi-client context bleed (one client's details in another's work).

---

## Verification

- [ ] Scope written, dated, and agreed before work starts.
- [ ] Deliverables have owners and dates.
- [ ] Change-order process defined and used.
- [ ] Client workspace isolated and clearly named.
- [ ] Retrospectives are blameless with tracked actions.
- [ ] No cross-client context leakage.
