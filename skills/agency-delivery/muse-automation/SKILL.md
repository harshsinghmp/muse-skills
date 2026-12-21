---
name: muse-automation
aliases: ["ai-services", "ai-automation", "workflow-automation", "chatbots", "agents", "rag", "prompt-engineering", "automation"]
description: "Full automation and AI services department: workflow automation, chatbots, AI agents, retrieval-augmented generation, third-party integrations, prompt engineering, conversational voice AI agents, real-time event streaming, and multi-channel alert routing — routed through eleven modes. Use when asked to automate a manual process, build a chatbot or AI assistant, design an agent or RAG pipeline, stream real-time events via WebSockets/SSE, route real-time alerts across Slack/Discord/Telegram, connect systems via APIs/webhooks, engineer prompts, or deploy voice AI agents with telephony. Not for hosting/CI (devops) or data tracking (analytics)."
argument-hint: "[workflow|chatbot|agents|rag|integrations|prompt|voice|realtime|alerts|audit|browser-relay]"
user-invocable: true
version: 2.0.0
author: Harsh Singh
license: LicenseRef-MITNC-1.0
platforms: [macos, linux, windows]
category: agency-delivery
metadata:
  category: agency-delivery
  priority: 31
  aliases: ["ai-services", "ai-automation", "workflow-automation", "chatbots", "agents", "rag", "prompt-engineering", "voice-ai", "voice-agent", "telephony", "webhook-guard", "automation"]
  suggested_skills: ["muse-webdev", "muse-analytics", "muse-devops", "muse-new-project"]
  hermes:
    tags: ["automation", "workflow", "chatbot", "ai-agents", "rag", "llm", "integrations", "webhooks", "api", "prompt-engineering", "evals", "n8n", "zapier", "voice", "voice-agents", "retell-ai", "bland-ai", "twilio", "elevenlabs", "telephony", "webhook-guard"]
    related_skills: ["muse-webdev", "muse-analytics", "muse-devops", "muse-new-project"]
    suggested_skills: ["muse-webdev", "muse-analytics", "muse-devops", "muse-new-project"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  openclaw:
    category: agency-delivery
    suggested_skills: ["muse-webdev", "muse-analytics", "muse-devops", "muse-new-project"]
    primary_triggers: ["automate this process", "build a chatbot", "ai agent", "rag pipeline", "connect two apps", "webhook", "write a prompt", "ai assistant", "voice agent", "phone bot", "retell ai", "voice assistant", "webhook payload limiter", "payload size guard", "http 413 guard"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "run_command", "grep_search"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🤖 automation — Automation & AI Services Department

One head skill for automation and AI. Automate the boring, keep humans on judgment. Every automation must have a trigger, a clear owner, failure handling, and an off-switch. Every AI system must be grounded, evaluated, and bounded — a demo that works once is not a product.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **workflow** | "automate this process", "workflow automation", "zapier", "n8n", "make" | Deterministic automation of a repetitive process | [references/workflow.md](references/workflow.md) |
| **chatbot** | "chatbot", "support bot", "ai assistant", "faq bot" | Grounded conversational assistant for support/sales | [references/chatbot.md](references/chatbot.md) |
| **agents** | "ai agent", "agentic", "tool-using agent", "autonomous agent" | Tool-using AI agents with hard guardrails | [references/agents.md](references/agents.md) |
| **rag** | "rag", "retrieval augmented", "chat with my docs", "knowledge base bot" | Retrieval-augmented generation over a knowledge base | [references/rag.md](references/rag.md) |
| **integrations** | "connect two apps", "api integration", "webhook", "sync systems", "webhook payload" | Third-party API/webhook integrations, payload byte-size limiter, and data sync | [references/integrations.md](references/integrations.md) |
| **prompt** | "write a prompt", "prompt engineering", "improve this prompt", "eval a prompt" | Prompt design, iteration, and evaluation | [references/prompt.md](references/prompt.md) |
| **voice** | "voice agent", "phone bot", "retell ai", "bland ai", "call assistant", "telephony", "voice ai" | Conversational voice AI agents, Retell/Bland pipelines, Twilio SIP, and real-time STT/TTS | [references/voice.md](references/voice.md) |
| **realtime** | "realtime", "event streaming", "websockets", "sse", "pubsub", "reconnect backoff" | Real-time event streaming: WebSockets, SSE event multiplexing, reconnection backoff with jitter, and Redis Pub/Sub | [references/realtime.md](references/realtime.md) |
| **alerts** | "multi-channel alerts", "notification router", "webhook alerts", "discord webhook", "slack webhook", "alert escalation" | Real-time multi-channel notification and alert escalation router across Discord, Slack, and Telegram | [references/alerts.md](references/alerts.md) |
| **`audit`** | "agent security audit", "audit the automation", "OWASP LLM audit" | OWASP LLM Top-10 pass: injection, excessive agency, output handling, sandboxing, evals-as-gate. | [references/audit.md](references/audit.md) |
| **browser-relay** | "browser-relay" | Authenticated In-Session Browser Automation | [references/browser-relay.md](references/browser-relay.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

---


### Support references (load on topic)

Loadable by topic; also routable as `/automation-<file>` commands (not separate routed modes):

- [browser-relay.md](references/browser-relay.md)

## When to Use

- Automating a repetitive or error-prone manual process.
- Building a chatbot or AI assistant for support/sales.
- Designing an AI agent that uses tools to complete work.
- Building a RAG pipeline over a document/knowledge base.
- Connecting SaaS tools via APIs, webhooks, or automation platforms.
- Engineering, testing, and evaluating prompts.

### Anti-Triggers

- Hosting, CI/CD, and infra → `devops`.
- Scaffolding a web app → `new-project`.
- Tracking and reporting on results → `analytics`.
- Writing marketing content → `content`.

---

## Quick Reference

### Automation ladder (prefer determinism)

| Need | Approach |
|:---|:---|
| Fixed, rule-based steps | Deterministic workflow (no LLM) |
| Rules plus language understanding | Workflow + one bounded LLM call |
| Conversational interface | Chatbot (retrieval-grounded) |
| Multi-step, tool-using, adaptive | Agent (with hard guardrails) |
| Answers from private docs | RAG (retrieval + generation) |

Rule: use the least autonomy that solves the problem. LLMs only where language/ambiguity requires it.

### Verification gate (every mode)

- Trigger, owner, failure handling, and off-switch defined.
- Deterministic logic kept out of the model where possible.
- AI outputs grounded and evaluated against a test set.
- Secrets kept out of code and logs.

### Suite contracts

- Deploying/hosting the service → `devops`.
- The web/API surface it runs behind → `webdev`.
- Data/telemetry on its performance → `analytics`.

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

1. **Intake.** identify the manual process, its trigger, and the measurable time/error it removes — before building; automation of a broken process just breaks faster.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it.

---

## Pitfalls

- Automating a broken process before fixing it.
- Over-using LLMs for deterministic logic — slow, costly, unreliable.
- No failure handling (silent failures and duplicate actions).
- No owner or off-switch for a running automation.
- Ungrounded chatbots that confidently hallucinate.
- No evaluation set — shipping on vibes.
- Secrets in code, prompts, or logs.

---

## Verification

- [ ] Manual process documented and measured before automation.
- [ ] Trigger, owner, failure handling, and off-switch defined.
- [ ] Deterministic logic kept out of the model.
- [ ] AI outputs evaluated against a test set with pass criteria.
- [ ] Secrets in a secret store, never in code/logs.
- [ ] Idempotency/deduplication handled for side-effecting steps.
- [ ] Monitoring and a rollback path exist.
