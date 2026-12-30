# 🏷️ muse-gtm — Google Tag Manager & Tag-Level Attribution Department

The Google Tag Manager and tag-level attribution department: one skill, seven modes — setup, events, server, consent, conversions, debug, audit. Define the measurement question with `muse-analytics`, then implement and verify the container, dataLayer, consent, server-side path, and conversion/click-ID plumbing here.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-gtm
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Set up our Google Tag Manager container, workspaces, and publish permissions.
```

```text
Design the dataLayer event schema and triggers for signup and demo requests.
```

```text
Audit the GTM container for duplicate conversion tags and consent gaps.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **setup** | GTM container / workspace / permissions | Container governance blueprint: account/container structure, environments, naming, permissions, and rollback log. |
| **events** | dataLayer / event schema / triggers | dataLayer specification with event table, parameters, sample pushes, and trigger/variable matrix. |
| **server** | server-side tagging / server container | Server-side tagging design with custom domain/DNS, client/tag map, transformations, and validation plan. |
| **consent** | consent mode / cookie consent / privacy tags | Consent Mode v2 implementation spec with default states, regional rules, CMP contract, and verification log. |
| **conversions** | conversion tracking / click ID / pixels | Conversion tracking plan with tags, click-ID capture, deduplication keys, and offline upload plumbing. |
| **debug** | GTM preview / Tag Assistant / tags not firing | QA report with test matrix, firing evidence, consent checks, and pass/fail sign-off. |
| **audit** | GTM audit / tag audit / container audit | GTM audit report: inventory, duplicate/dead tags, consent/PII risks, and remediation plan. |

## How it works

1. **Context Grounding** — reads `./.agents/context/product.md`, `./.agents/context/roadmap.md`, and the measurement plan.
2. **Mode resolution** — seven mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
