# integrations — Integrations: reliable API/webhook connections with auth and error handling.

## Intake

- Systems to connect and direction of data flow
- APIs available (REST/GraphQL/webhooks) and their limits
- Auth model (OAuth, API key) and rate limits
- Sync expectations (real-time, scheduled, batch)
- Default stack: self-hosted n8n as integration plane (or current platform); credentials in Bitwarden (or current secret store).

## Deliverable

A working integration: authenticated API calls or webhook handlers, field mappings, rate-limit and error handling, retry/backoff, and a data-sync spec — built in code or an automation platform.

## Procedure

1. Confirm both systems' APIs, auth, and rate limits before designing.
2. Define the direction and frequency of each data flow.
3. Map fields explicitly, including transformations and defaults.
4. Implement auth securely (OAuth token refresh; keys in a secret store).
5. Handle rate limits (backoff), errors (retry + alert), and duplicates (idempotency keys).
6. Verify webhook signatures; validate and sanitize inbound payloads.
7. Verify HMAC against the raw request bytes (never re-serialized JSON); acknowledge 2xx after durable accept and process async.
8. Log sync results and provide a re-sync path for failures.
9. Enforce Webhook Inbound Byte-Size Ceiling (Payload Limiter):
   - Enforce upfront `Content-Length` validation and streaming byte counters (default: 1MB / 1,048,576 bytes) to reject oversized payloads with HTTP 413 Payload Too Large before JSON parsing or memory exhaustion (OOM).
   - Scaffolding: `bun skills/agency-delivery/muse-automation/scripts/webhook-guard.ts --scaffold bun`.

## Quality gate

- [ ] APIs, auth, and rate limits confirmed.
- [ ] Field mappings explicit.
- [ ] Secrets in a secret store; OAuth refresh handled.
- [ ] Rate-limit backoff and error retries present.
- [ ] Webhook signatures verified; inputs validated.
- [ ] Webhook inbound byte limit enforced (HTTP 413 on payload > 1MB) with raw buffer preservation for HMAC.
- [ ] Re-sync path exists.

## Sources

Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.

## Routing

- When exposing tools to agents (MCP/custom): consistent prefixed action names, concise descriptions, paginated/filtered returns, errors that name the fix — comprehensive endpoint coverage beats bespoke workflow tools when unsure.
