# setup — GTM container, workspace, environment, and access governance

## Intake

- Organization, client/brand, and properties/ad accounts the container serves.
- Current GTM account/container/workspace, environments, users, and publish state.
- Measurement plan or conversion list from `muse-analytics` — default: flag missing plan and proceed with inventory only.
- Change owner and approval path.

## Deliverable

A container governance blueprint: account/container structure, workspace/environment map, naming convention, permission matrix, publish/rollback process, and version log.

## Procedure

1. Inspect the existing account, container, workspaces, versions, and publish state before editing; record who has which access.
2. Map containers to brands/environments (web, server, staging, production). One container per site property unless a documented reason requires otherwise.
3. Define workspace workflow: named workspaces per change/owner, preview before publish, review, publish, and retain a rollback version.
4. Set naming conventions for tags, triggers, variables, folders, and labels (e.g. `GA4 - Event - generate_lead`, `Click - CTA - Demo`, `DLV - plan`).
5. Apply least-privilege permissions: view-only for auditors, edit for implementers, publish for the accountable owner; no shared logins.
6. Configure environments and share preview links; document the container snippet placement and any server container endpoint.
7. Create a change log: date, workspace, version, change, requester, approver, validation evidence, rollback version.
8. Before every change, check container/workspace status, name the exact account/container/workspace, and get explicit "yes" for the preview/publish action; default new tags to paused/draft until validated.
9. Never auto-run install commands, snippets, or publishing steps; show the exact snippet/change and let the authorized owner approve and apply it.

## Quality gate

- [ ] Container/workspace/environment/access inventory recorded.
- [ ] Naming convention and owner assigned for every tag/trigger/variable.
- [ ] Permission matrix follows least privilege with no shared accounts.
- [ ] Versioned publish and rollback procedure documented.
- [ ] Change log captures requester, approver, preview evidence, and rollback version.
- [ ] Explicit approval obtained for each write/publish action.

## Routing

- Measurement plan/KPI definitions → `analytics:tracking`.
- Snippet/app code changes → `webdev`.
- Legal basis for consent → `ops:legal`.

## Sources

- Google Tag Manager Help: accounts, containers, workspaces, versions, environments, and user permissions.
- Reference URLs provided for this mode are listed here. When a cited source conflicts with a default above, the source wins — record the override and why.
