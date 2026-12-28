---
name: muse-webdev
aliases: ["web-development", "web-engineering", "frontend", "backend", "fullstack", "fullstack-guardian", "ecommerce", "cms", "spec-miner", "responsiveness-check", "cli-developer", "cache-component", "wordpress-pro", "wordpress-elementor", "react-native-expert", "wordpress", "webdev"]
description: "Web engineering: frontend, backend, fullstack builds with layered security and design-contract usage, e-commerce, CMS integration, web performance, accessibility, migrations, developer onboarding, funnel pipelines, edge runtime architecture, edge rate limiting, offline-first PWA caching and background sync, real-time pub/sub bus, deploy, and responsive audits — routed through twenty-three modes. Use when asked to build or refactor web apps, design APIs or data models, deploy Hono edge micro-APIs, enforce sliding-window rate limiting, implement offline PWA service workers and mutation queues, deploy WebSockets and pub/sub messaging, implement e-commerce or CMS functionality, build funnel and checkout flows, fix performance or accessibility issues, audit mobile responsiveness, migrate sites and stacks, reverse-engineer legacy codebases, orient developers on unfamiliar repos, or ship builds. Not for design (muse-design), UI refactoring (muse-refactor), animation (muse-animate), or mobile apps (muse-mobile)."
argument-hint: "[frontend|backend|fullstack|ecommerce|cms|performance|accessibility|migrations|prototype|spec|implement|onboard|funnel|edge|rate-limit|offline|realtime-bus|deploy|audit|hydration-polish|security-headers|technical-resilience|takeover-audit]"
user-invocable: true
version: 2.1.0
author: Harsh Singh
license: Apache-2.0
platforms: [macos, linux, windows]
category: agency-delivery
metadata:
  category: agency-delivery
  priority: 26
  aliases: ["web-development", "web-engineering", "frontend", "backend", "fullstack", "fullstack-guardian", "ecommerce", "cms", "spec-miner", "responsiveness-check", "cli-developer", "cache-component", "wordpress-pro", "wordpress-elementor", "react-native-expert", "wordpress", "webdev"]
  suggested_skills: ["muse-new-project", "muse-code-review", "muse-gauntlet-loop", "muse-relay"]
  hermes:
    tags: ["web-development", "frontend", "backend", "fullstack", "fullstack-guardian", "spec-miner", "responsiveness-check", "cli-developer", "cache-component", "wordpress-pro", "wordpress-elementor", "react-native-expert", "wordpress", "api", "rest", "graphql", "database", "orm", "ecommerce", "cms", "performance", "core-web-vitals", "accessibility", "wcag", "migrations", "nextjs", "react", "astro", "nodejs", "typescript", "anti-fouc", "zero-cls", "print-css", "anchor-offset", "port-sanitizer", "typosquat-guard", "ssr-boundary", "design-contract", "contract-usage", "design-tokens"]
    related_skills: ["muse-new-project", "muse-code-review", "muse-gauntlet-loop", "muse-relay"]
    suggested_skills: ["muse-new-project", "muse-code-review", "muse-gauntlet-loop", "muse-relay"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "grep_search", "find_by_name", "run_command"]
  openclaw:
    category: agency-delivery
    suggested_skills: ["muse-new-project", "muse-code-review", "muse-gauntlet-loop", "muse-relay"]
    primary_triggers: ["build a web app", "frontend work", "backend api", "fullstack", "fullstack-guardian", "spec-miner", "reverse engineer", "responsiveness-check", "audit mobile responsiveness", "ecommerce site", "cms integration", "web performance", "accessibility fix", "site migration", "lighthouse", "wordpress pro", "elementor", "react native expert", "anti-fouc", "dark mode flash", "zero cls font", "print stylesheet", "anchor scroll offset", "clean port", "port in use", "verify package", "ssr boundary check", "design contract", "use design tokens"]
    requires_tools: ["bash", "view_file", "write_to_file", "replace_file_content", "grep_search", "find_by_name", "run_command"]
  compatibility: [hermes, openclaw, claude-code, codex, cursor, gemini-cli, opencode]
---

# 🛠️ webdev — Web Engineering Department

One head skill for web engineering. The stack is whatever the project already uses — detect first, build second; never introduce a new dependency for what a few lines or an installed one covers. Every mode ends with the repo's verification gate (build, tests, lint) actually passing.

---

## Modes

Every invocation resolves to exactly **one** mode. Match the request, then load only the matched reference:

| Mode | Trigger phrases | Behavior | Reference |
|:---|:---|:---|:---|
| **frontend** | "build this page/component", "build from the design contract", "frontend work", "react/astro/vue work", "popular-web-design", "imagegen-frontend-mobile", "userinterface-wiki", "developer homepage", "developer landing page", "anti-fouc", "zero-cls" | Component/page implementation against design spec, including developer 7-block architecture, anti-FOUC hydrator, and zero-CLS font fallbacks | [references/frontend.md](references/frontend.md) & [references/hydration-polish.md](references/hydration-polish.md) |
| **backend** | "api design", "endpoint", "database schema", "auth flow", "cli-developer" | APIs, data models, integrations, auth, and CLI developer tooling | [references/backend.md](references/backend.md) |
| **fullstack** | "fullstack feature", "end-to-end build", "ship the feature", "fullstack-guardian" | Full-feature build with Three-Perspective Security Architecture (Frontend, Backend, Security): data → API → UI → verified | [references/fullstack.md](references/fullstack.md) |
| **ecommerce** | "ecommerce", "checkout", "product catalog", "cart", "payment gateway" | Catalog, cart, checkout, payments, post-purchase flows | [references/ecommerce.md](references/ecommerce.md) |
| **cms** | "cms integration", "content model", "payload", "sanity", "headless cms" | Content modeling + CMS integration + preview/editor experience | [references/cms.md](references/cms.md) |
| **performance** | "site is slow", "core web vitals", "lighthouse", "lcp/cls/inp", "cache-component" | Measure-first optimization: profile → fix → verify in field data with component caching | [references/performance.md](references/performance.md) |
| **accessibility** | "accessibility", "wcag", "screen reader", "keyboard nav", "a11y" | WCAG 2.2 AA audit and fixes: keyboard, contrast, semantics, forms | [references/accessibility.md](references/accessibility.md) |
| **migrations** | "migrate the site", "platform migration", "react 18 to 19", "major version upgrade" | Planned migrations: audit → map → execute → verify with rollback | [references/migrations.md](references/migrations.md) |
| **prototype** | "spike this", "is this approach feasible", "riskiest unknown first", "throwaway probe" | Riskiest-technical-unknown-first throwaway tracer → proven/disproven/needs-probe verdict; code never ships | [references/prototype.md](references/prototype.md) |
| **spec** | "write the spec", "spec this feature", "ready-for-agent", "scope this build", "spec-miner", "reverse engineer" | Build-ready spec packet and legacy code reverse-engineering (EARS format, Arch Hat vs QA Hat, deep seams); human gate per phase | [references/spec.md](references/spec.md) |
| **implement** | "implement the spec", "build from spec", "use our design tokens", "tracer slices", "ship this story" | Spec-to-shipped tracer slices (one test → one impl); Simplicity-First; review chain before done | [references/implement.md](references/implement.md) |
| **onboard** | "onboard", "oinboard", "codebase onboarding", "orient", "explain this repo", "explore codebase" | Rapid codebase orientation, execution path tracing, mental models, and repository exploration without speculation | [references/onboard.md](references/onboard.md) |
| **funnel** | "build funnel", "sales funnel", "checkout flow", "multi-step form", "upsell flow", "funnel engineering", "conversion tracking" | Full-stack funnel engineering: multi-step form state machines, 1-click upsells/downsells, Stripe checkout, server-side tracking pixels (CAPI), and CRM webhooks | [references/funnel.md](references/funnel.md) |
| **edge** | "edge runtime", "cloudflare workers", "hono edge", "d1 sql", "sub-10ms cold start" | Serverless edge computing: Hono v4, Cloudflare D1 parameterized queries, edge KV caching, and sub-10ms cold starts | [references/edge.md](references/edge.md) |
| **rate-limit** | "rate limit", "sliding window", "ddos defense", "abuse mitigation", "api rate limiter", "honeypot" | Edge rate limiting & abuse defense: sliding-window counters, IETF RateLimit headers, and honeypot bot tarpits | [references/rate-limit.md](references/rate-limit.md) |
| **offline** | "offline mode", "pwa", "service worker", "offline caching", "background sync", "offline form queue", "sw generator" | Progressive Web App architecture: CacheFirst static assets, NetworkFirst API routing, IndexedDB mutation queues, and background sync | [references/offline.md](references/offline.md) |
| **realtime-bus** | "realtime bus", "websockets", "pub sub", "durable objects websocket", "sse stream", "live presence" | Distributed WebSockets & Server-Sent Events engine: Cloudflare Durable Objects backplane, monotonic sequence IDs, 45s heartbeat pruning, and sub-50ms fanout | [references/realtime-bus.md](references/realtime-bus.md) |
| **deploy** | "ship the build", "static upload", "one-command deploy", "deploy the frontend" | App-side ship: one-command full-stack deploy, static-upload fallback, object-storage contract (pipelines live in `devops`) | [references/deploy.md](references/deploy.md) |
| **audit** | "audit responsiveness", "responsiveness-check", "mobile responsiveness", "viewport audit", "touch targets", "overflow check" | Responsive design audits (responsiveness-check), mobile viewports (375px–1920px), touch targets, and code health | [references/audit.md](references/audit.md) |
| **hydration-polish** | "hydration-polish" | Anti-FOUC, Zero-CLS Typography, Print Styles & Anchor Offsets | [references/hydration-polish.md](references/hydration-polish.md) |
| **security-headers** | "security-headers" | Security Headers | [references/security-headers.md](references/security-headers.md) |
| **technical-resilience** | "technical-resilience" | Subprocess Zombie Sanitizer, Typosquatting Shield & SSR Hydration Guard | [references/technical-resilience.md](references/technical-resilience.md) |
| **takeover-audit** | "takeover-audit" | Site Takeover Defect Inventory | [references/takeover-audit.md](references/takeover-audit.md) |

Only the resolved mode's reference is loaded — the rest stay on disk, saving tokens on every run.

### Chain order

`prototype` → `spec` → `implement` → `qa-launch` gate. Prototype answers the riskiest technical unknown (throwaway); spec turns the verdict into a labeled packet; implement rebuilds slice by slice (prototype code never merges); `qa-launch` verifies the shipped result. Design-side (visual/clickable) prototyping lives in `design` prototype — referenced, never duplicated here.

---


### Support references (load on topic)

Loadable by topic; also available as `/webdev-<file>` commands:

- [technical-resilience.md](references/technical-resilience.md)
- [security-headers.md](references/security-headers.md)

## When to Use

- Building or refactoring web features, pages, or full apps.
- Designing or implementing APIs, data models, and integrations.
- Implementing e-commerce functionality (catalog, cart, checkout).
- CMS integration and content modeling.
- Fixing web performance or accessibility issues.
- Migrating sites, platforms, or major versions.

### Anti-Triggers

- Visual design of new interfaces → `design` (ui mode).
- Polishing/refactoring existing UI → `refactor-ui`; motion → `animate`.
- Scaffolding a brand-new project from scratch → `new-project`.
- Native mobile apps → `mobile`.

---

## Quick Reference

### Stack-detection ladder (run before any mode)

1. Read `package.json` / `pyproject.toml` / `go.mod` / `composer.json` — framework, scripts, deps.
2. Read the router and directory structure — conventions beat guesses.
3. Read 2–3 representative components/endpoints — match their patterns exactly.
4. Only then plan. The existing pattern wins over personal preference. Always.

### Verification gate (every mode)

| Stage | Command (use the project's own) |
|:---|:---|
| Install | the project's lockfile manager, nothing new |
| Type/lint | the project's configured toolchain |
| Build | the production build |
| Tests | the project's test runner |

A change is not done until the gate is green. If no gate exists, say so and add the minimal one.

### CLI Engine Commands (`webdev.ts`)

| Command | Action | Output / Target |
|:---|:---|:---|
| `bun webdev.ts --anti-fouc-scaffold [key]` | Generate synchronous inline blocking hydrator script | Injected into `<head>` to prevent theme white flash |
| `bun webdev.ts --font-metric-override <font> [base]` | Generate zero-CLS `@font-face` metric overrides | Matches fallback x-height/ascent/descent to web font |
| `bun webdev.ts --print-css-scaffold` | Generate `@media print` clean stylesheet | Strips chrome, resets background, formats tables/cards |
| `bun webdev.ts --anchor-offset-scaffold [height]` | Generate sticky/fixed navbar anchor scroll offset | `html { scroll-padding-top: ... }` prevents title clipping |
| `bun webdev.ts --polish-audit [dir]` | Audit target codebase for hydration and polish standards | Structured scorecard (0-100) with remediation steps |
| `bun webdev.ts --scaffold-polish-suite [dir]` | Scaffold complete CSS and HTML hydrator suite | `styles/hydration-polish.css` and `theme-hydrator.html` |
| `bun webdev.ts --port-check` | Probe dev server ports (3000, 4321, 5173, 8080) | Identifies port occupancy and associated PIDs |
| `bun webdev.ts --port-clean <port> [--yes] [--force]` | Release a listening dev-server port | Refuses unless `--yes`; only kills the LISTEN owner and only when its cwd is inside this workspace |
| `bun webdev.ts --verify-package <name>` | Check a package against the curated hallucination/typosquat list | Offline known-bad lookup; not a registry existence check (`npm view <pkg> version` is still required) |
| `bun webdev.ts --ssr-boundary-scan [dir]` | Scan codebase for top-level browser global violations | Catches `window is not defined` and hydration errors |
| `bun webdev.ts --brownfield-scan [dir]` | Classify a legacy codebase and its invariants | Risk rating and locked constraints before migration |
| `bun webdev.ts --webhook-scaffold <stripe\|shopify\|generic>` | Generate a raw-body, timing-safe webhook handler | Signature verified before JSON parse |
| `bun webdev.ts --form-shield-scaffold [turnstile\|hcaptcha]` | Generate a bot-shielded form handler | Server-side token verification |
| `bun webdev.ts --migration-check <dir>` | Detect migration hazards | Blocking findings with rollback notes |
| `bun webdev.ts --edge-scan <dir>` | Audit edge-runtime compatibility | Flags Node-only APIs in Workers code |
| `bun webdev.ts --check-pooling <dir>` | Check database connection pooling | Flags per-request clients |
| `bun webdev.ts --presigned-upload-scaffold <s3\|r2>` | Generate a hardened direct-upload handler | MIME + signed `Content-Length` ceiling, attachment disposition |
| `bun webdev.ts --widget-scaffold [name]` | Generate an isolated Shadow DOM widget | Zero style bleed into the host page |
| `bun sw-generator.ts --generate-sw` | Generate production Service Worker with CacheFirst & NetworkFirst | `sw.js` with offline fallback shell |
| `bun sw-generator.ts --audit-pwa [dir]` | Audit target codebase for PWA compliance (SW, manifest, icons) | Structured scorecard (0-100) with remediation steps |

### Design Contract Usage (`templates/design-contract-usage.md`, `scripts/contract-usage.ts`)

When a project carries a `muse-design` contract at `.agents/brand/design-contract.json`, `frontend`, `implement`, `accessibility`, and `audit` consume it instead of inventing values:

- **Validate before styling**: `bun skills/agency-delivery/muse-design/scripts/design-contract.ts validate .agents/brand/design-contract.json`; a `FAIL` blocks styling and routes to `muse-design`.
- **Export tokens**: `design-contract.ts export <contract> --format tailwind|dtcg --out <file>` into the project's existing styling layer; never add a dependency just to carry tokens.
- **Bind to named tokens**: component values reference named contract tokens (`color.primary`, `space.md`, `radius.md`, `typography.size.body`); a raw literal needs an approved `escapeHatch` with `role` and `reason`. Protect `Keep` items with evidence.
- **Diff contract changes**: when the contract itself changed, run `design-contract.ts diff <before> <after>` and block on any contrast drop, removed token/section, or new error.
- **Usage receipt**: write the receipt from `templates/design-contract-usage.md` and validate with `bun skills/agency-delivery/muse-webdev/scripts/contract-usage.ts check <usage.json> [--json] [--strict] [--out <file>]`; it checks metadata, contract validation/export/diff receipts, `Keep` protection, token-only bindings, token resolution/value equality against a readable contract, and view evidence at 1440/390/320 (prefixed viewport labels such as `desktop-1440` accepted). The offline validator always reports the tool boundary `NOT RUN` and exits 1 on `FAIL` (and on `NOT RUN` with `--strict`).

### Sourcing rule

When the user provides reference URLs (docs, examples, prior art) — fetch, read, and follow them as the
primary source; defaults here are fallbacks. Record which URLs were used.

### Suite contracts

- New projects: scaffold with `new-project` first; `webdev` builds on top.
- PR-quality bar: route the diff through `code-review` before merge.
- Programmatic video delivery (note only — build lives elsewhere): route assembly/export to `animate` (other-libraries §9) and scripting/production families to `content` (video mode).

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

1. **Intake.** detect the existing stack from the manifest and imports before proposing anything — the repo wins over preference every time.
2. **Resolve the mode.** Match the request against the mode table; exactly one mode. Ambiguous → ask one question, then proceed.
3. **Execute the mode playbook.** Load `references/<mode>.md` and follow its Intake → Deliverable → Procedure → Quality gate in order.
4. **Gate and deliver.** Pass this file's Verification checklist plus the mode's quality gate, then deliver the artifact where the client expects it. UI builds consume the project's design contract via `templates/design-contract-usage.md` and `scripts/contract-usage.ts check`.

---

## Pitfalls

- Introducing a new dependency where an installed one or a few lines suffice.
- Ignoring the repo's existing patterns — inconsistency is technical debt at delivery speed.
- Skipping the verification gate because 'it's just a small change'.
- Optimizing performance before measuring — profile first.
- A11y as a final coat — build accessible markup from the start; retrofitting costs 5×.
- Migrations without a rollback plan and content freeze strategy.
- Checkout flows without handling failure states (payment declines, inventory races).
- Styling UI from raw literals or a parallel palette when the project has a validated design contract — validate/export the contract, bind named tokens, and record the usage receipt.

---

## Verification

- [ ] Stack detected and confirmed before any code was written.
- [ ] No new dependencies added unless justified against installed alternatives.
- [ ] The project's own verification gate (build/test/lint) ran green.
- [ ] All changes follow existing repo patterns (imports, naming, structure).
- [ ] Anti-FOUC blocking head script present in `<head>` (zero theme flash on refresh).
- [ ] Security headers set: CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a `__Host-` session cookie without `Domain`.
- [ ] Service worker never caches authenticated/private HTML; `Cache-Control: private`/`no-store` is honoured and logout clears the runtime cache.
- [ ] Zero-CLS `@font-face` metric overrides configured for web font system fallbacks.
- [ ] Clean `@media print` stylesheet active (interactive chrome stripped, ink-safe).
- [ ] `scroll-padding-top` declared on root `<html>` matching sticky/fixed navigation header.
- [ ] Dev ports probed and subprocess zombies cleared before starting server.
- [ ] Dependencies vetted against typosquats and hallucinated compound packages.
- [ ] SSR boundaries verified (no unquarantined top-level browser globals).
- [ ] Interactive elements keyboard-navigable and labeled (default, not afterthought).
- [ ] Design contract validated and tokens exported (or explicit `NOT RUN`/`N/A` with reason); components bind named tokens (escape hatches have role + reason); contract diff clean; `Keep` items preserved; usage receipt passes `contract-usage.ts check`.
- [ ] Mode-specific gate in the loaded reference passed.
