---
name: muse-gtm
aliases: ["google-tag-manager", "tag-manager", "tag-management", "server-side-tagging", "data-layer", "datalayer", "tracking-tags", "tag-audit", "gtm"]
description: "Google Tag Manager and tag-level attribution department: container and workspace governance, dataLayer event schemas, server-side tagging, consent mode, conversion and click-ID attribution plumbing, preview/debug QA, and GTM implementation audits — routed through seven modes. Use when asked to set up or audit Google Tag Manager, design dataLayer events, implement server-side tagging or Consent Mode, wire conversion tags and click IDs, debug tags, or connect GTM to GA4 and ad platforms. Not for paid campaign management (paidads), measurement strategy, attribution modeling or reporting (analytics), application event-ingestion code (analytics:events), or outbound/cold outreach (growth:cold)."
argument-hint: "[setup|events|server|consent|conversions|debug|audit]"
user-invocable: true
version: 3.0.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: agency-delivery
metadata:
  category: agency-delivery
  priority: 37
  aliases: ["google-tag-manager", "tag-manager", "tag-management", "server-side-tagging", "data-layer", "datalayer", "tracking-tags", "tag-audit", "gtm"]
  suggested_skills: ["muse-analytics", "muse-webdev", "muse-paidads", "muse-growth"]
  hermes:
    tags: ["gtm", "google-tag-manager", "tag-manager", "container", "workspace", "datalayer", "data-layer", "server-side-tagging", "sgtm", "consent-mode", "conversion-tracking", "click-id", "gclid", "fbclid", "ga4", "pixel", "tag-audit", "attribution-plumbing"]
    related_skills: ["muse-analytics", "muse-webdev", "muse-paidads", "muse-growth"]
    suggested_skills: ["muse-analytics", "muse-webdev", "muse-paidads", "muse-growth"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search", "web_fetch"]
  openclaw:
    category: agency-delivery
    suggested_skills: ["muse-analytics", "muse-webdev", "muse-paidads", "muse-growth"]
    primary_triggers: ["google tag manager", "gtm container", "datalayer", "data layer event", "server-side tagging", "consent mode", "conversion tracking", "click id", "gclid", "fbclid", "gtm debug", "tag audit", "tag manager setup"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search", "web_fetch"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🏷️ gtm — Google Tag Manager & Tag-Level Attribution Department

One head skill for Google Tag Manager implementation and tag-level attribution plumbing. Strategy starts with a measurement question, not a tag. This department owns the container, the dataLayer contract, server-side tagging, consent enforcement, conversion/click-ID capture, and proof that tags fire correctly. Measurement strategy, attribution modeling, dashboards, and reporting stay in `muse-analytics`; outbound and cold outreach live in `muse-growth:cold`.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **setup** | "google tag manager", "gtm container", "gtm workspace", "tag manager setup", "container governance", "gtm permissions" | Container/workspace setup, naming, environments, versions, access, and publishing governance | [references/setup.md](references/setup.md) |
| **events** | "datalayer", "data layer", "dataLayer event", "event schema", "custom event", "gtag", "web tracking" | dataLayer event schema, triggers, variables, and front-end push contract | [references/events.md](references/events.md) |
| **server** | "server-side tagging", "server container", "sgtm", "first-party tags", "google tag gateway" | Server-side container architecture, custom domain, clients/tags, enrichment, and data hygiene | [references/server.md](references/server.md) |
| **consent** | "consent mode", "consent management", "cookie consent", "privacy tags", "GDPR tags" | Consent Mode v2, consent state gating, region rules, and tag firing controls | [references/consent.md](references/consent.md) |
| **conversions** | "conversion tracking", "pixel", "click id", "gclid", "fbclid", "attribution plumbing", "conversion linker", "offline conversions" | Conversion tags, click-ID capture, deduplication keys, enhanced conversions, and offline upload plumbing | [references/conversions.md](references/conversions.md) |
| **debug** | "gtm preview", "tag assistant", "debug tags", "tags not firing", "gtm qa" | Preview/debug QA, tag firing checks, network validation, and launch verification | [references/debug.md](references/debug.md) |
| **audit** | "audit gtm", "gtm audit", "tag audit", "container audit", "tracking audit", "tag hygiene" | GTM container audit: inventory, duplicates, firing rules, consent, data quality, and remediation plan | [references/audit.md](references/audit.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---

## When to Use

- Setting up or restructuring Google Tag Manager containers, workspaces, environments, and permissions.
- Designing the dataLayer event schema and the front-end push contract for GA4 or ad pixels.
- Implementing server-side tagging for first-party measurement and data minimization.
- Enforcing Consent Mode v2 or regional consent rules on tags.
- Wiring conversion tags, click-ID capture, enhanced conversions, and offline conversion uploads.
- Debugging missing or duplicate tags with Preview mode and Tag Assistant.
- Auditing an existing GTM implementation for hygiene, duplicate fires, permissions, and documentation.

### Anti-Triggers

- Paid campaign structure, budgets, bids, and ad copy → `paidads`.
- Measurement strategy, KPI definitions, attribution modeling, dashboards, recurring reports → `analytics`.
- Application/server-side event ingestion code and PII scrubbing → `analytics:events`.
- Writing the landing page, app code, or consent UI itself → `webdev` / `design`.
- Cold email, prospecting, outbound sequences, sales handover → `growth:cold`.
- General launch-readiness audits, launch messaging, anti-puffery, TTFV → `growth:launch`.

---

## Quick Reference

### Implementation ladder (decide before any mode)

| Question | Mode |
|:---|:---|
| 'Is the container, workspace, environment, and access model set up correctly?' | setup |
| 'What events, variables, and triggers does the site push into dataLayer?' | events |
| 'Should tags run through a server-side container with a first-party domain?' | server |
| 'When may a tag fire under consent and regional privacy rules?' | consent |
| 'Are conversions, click IDs, and attribution keys captured and deduplicated correctly?' | conversions |
| 'Is the tag actually firing once, with the right parameters, in the live environment?' | debug |
| 'Is the existing implementation healthy, inventoried, and free of duplicate or stale tags?' | audit |

Order: setup → events → consent → conversions → server (if needed) → debug → audit. Define the measurement question with `analytics` first, then implement it here.

### Verification gate (every mode)

- The tag purpose traces to a named measurement question or conversion action owned with `analytics`.
- Every trigger, variable, and tag has a documented owner and naming convention.
- Consent state is checked before any marketing tag can fire.
- No tag fires twice for one event; no PII is sent unless explicitly approved and minimized.
- Verification is based on Preview/Tag Assistant or live network evidence, not configuration alone.
- The change is versioned, published by an authorized user, and recorded with rollback steps.

### Suite contracts

- Measurement plan, event taxonomy approval, KPI definitions, and reporting → `analytics`.
- Application event payloads and server ingestion → `analytics:events` + `webdev`.
- Paid campaigns consuming conversion events → `paidads`.
- Consent banner UI / legal basis → `webdev` + `ops:legal`.
- Cold outreach / outbound pipeline → `growth:cold`.

---

## Operational Safety

Before any write, delete, remote, or history-rewriting action, follow the shared
contract in [secure operations](../../references/secure-operations.md)
(`skills/references/secure-operations.md`): state the blast radius, dry-run when
possible, snapshot, get explicit approval, verify, and keep the rollback ready.
Never echo a credential, even partially: print `[REDACTED] <sha256:8>`. Never hide
a mutation failure with `|| true` or `2>/dev/null`.

For GTM specifically: inspect the current container/workspace and publish status before proposing changes; preview every change in Preview/Debug before publishing; name the container, workspace, and property when asking for approval; never publish, delete a tag, or change a permission without explicit confirmation; log account/container changes and their validation result.

---

## Procedure

1. **Intake.** Load `./.agents/context/product.md` and the analytics measurement plan; identify the container, workspace, property/ad account, environment, and the decision the tag supports. If the measurement question is undefined, route to `muse-analytics:tracking` first.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → default to `audit` for an existing container, `setup` for a new one.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, preview the change, record the version/approval, and deliver the artifact where the team expects it.

---

## Pitfalls

- Installing tags before defining the measurement question — unfocused data and bloated containers.
- Duplicate pageview or conversion tags firing on the same event — inflated attribution and bidding noise.
- Sending PII in dataLayer or URLs without approval and minimization.
- Assuming consent is honored because a banner exists — verify the consent state actually blocks tags.
- Publishing a workspace without Preview/Debug evidence or rollback steps.
- Confusing GTM click-ID plumbing with attribution modeling — strategy and reporting stay in `analytics`.
- Leaving outbound, sales, and launch strategy in this skill — those route to `growth:cold`, `sales-enablement`, and `growth:launch`.

---

## Verification

- [ ] Container, workspace, environment, and access model documented before edits.
- [ ] Event schema and naming convention documented with owner and measurement question.
- [ ] Consent Mode/consent gating verified in Preview for denied and granted states.
- [ ] Conversion/click-ID tags fire once with correct deduplication keys and no PII leak.
- [ ] Server-side container (if used) shows healthy client/tag requests and no duplicate transport.
- [ ] Preview/Tag Assistant or live network evidence recorded for the change.
- [ ] Version created, approved, published by authorized user, with rollback steps logged.
- [ ] Audit findings have severity, evidence, owner, and remediation action.
