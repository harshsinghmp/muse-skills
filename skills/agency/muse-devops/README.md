# 🛠️ muse-devops — Infrastructure & Reliability Department

The infrastructure and reliability department head: one skill, eleven modes — hosting, cicd, domains, cloudflare, security, monitoring, incident, preview, edge-mesh, audit, ci-diagnosis. Reproducible deploys, edge compute, and Zero Trust security.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-devops
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Deploy our Next.js app to production with a CI/CD pipeline and monitoring.
```

```text
Deploy our API to Cloudflare Workers with Pages frontend, strict SSL, and Zero Trust access.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **hosting** | deploy / hosting | Hosting: reproducible, reversible deployment on the simplest viable target. |
| **cicd** | CI/CD pipeline | CI/CD: test → build → gate → deploy, with secrets and rollback. |
| **domains** | domain / DNS setup | Domains: DNS records, TLS, redirects, and email auth. |
| **security** | security hardening | Security: least privilege, headers, secrets, and dependency hygiene. |
| **monitoring** | monitoring & alerting | Monitoring: metrics, logs, traces, and alerts that are actionable. |
| **incident** | incident response / postmortem | Incident: stabilize first, then a blameless postmortem with tracked actions. |
| **cloudflare** | cloudflare edge, workers, pages & living deliverables | Cloudflare: Workers, Pages, Full (Strict) SSL, Zero Trust tunnels, Wrangler CLI, and living deliverables with workerd preview containers. |
| **preview** | living deliverable / preview link / client portal | Preview: ephemeral workerd review containers, token-gated links, multi-viewport switcher, and 48-hour expiration. |
| **`audit`** | CI/CD security audit / deployment gate audit | OWASP CICD-SEC-1..10: gates, IAM, credential hygiene, artifact integrity. |
| **edge-mesh** | Distributed Cloudflare Workers Anycast Routing Mesh | [references/edge-mesh.md](references/edge-mesh.md) |
| **ci-diagnosis** | CI Failure Diagnosis | [references/ci-diagnosis.md](references/ci-diagnosis.md) |

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — eleven mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
