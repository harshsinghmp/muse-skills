# migration — Domain migrations, URL moves, expired-domain due diligence, and penalty-transfer guards.

## Intake

- Source domain/URL pattern(s) and destination domain/URL pattern(s) (rebrand, HTTP→HTTPS, subfolder consolidation, CMS swap, or expired-domain acquisition).
- Full URL inventory + top traffic/backlink URLs (GSC export + live crawl).
- DNS/CDN/hosting access and rollback owner (explicit approval gate before cutover!).
- Historical records (Wayback/archive snapshots, GSC Manual Actions, backlink history, prior algorithm drops).
- Default stack: follow the **4-Step Tool Selection Ladder** in [audit.md](audit.md) — Step 0 (`curl`/DNS) → Step 1 (`$0` `aeo-audit.ts --live`, `seo-drift.ts`, GSC Change of Address, optional `open-seo`) → Step 2 (user's existing paid crawler/backlink tool) → Step 3 (recommend purchase only with 1-line gap + cap).

## Deliverable

A verified migration packet in `.agents/artifacts/seo/migration-<slug>.md`: due-diligence risk verdict (pass/hold/reject), exact 1-hop `301`/`308` redirect map CSV, pre-cutover `seo-drift.ts` baseline snapshot, cutover + rollback runbook, and 30/60/90-day recovery monitoring checklist.

## Procedure

1. **Expired / Aged-Domain & Penalty-Transfer Due Diligence (Before Any `301` or Canonical)**:
   - Never point a `301` or cross-domain canonical from a penalized, hacked, spam-redirected, or off-topic domain straight at a money site — **penalties transfer 100%**.
   - Clean **`15–20` year aged domains with zero link baggage** frequently outperform link-heavy expired domains. Sort auctions by **historical organic traffic (not DR)**, inspect archive snapshots for spam eras (pharma/casino/adult/doorway), confirm no sudden update cliffs or `DR 0 → 40+` 30-day spikes, check anchor spam (`links` fake-DR rules), and run a **2-week toxicity test** before production reliance. For legitimate same-niche rebuilds, restore 1:1 (e.g., via `Archivarix`) and let simmer **`2–6` months** before expanding.
   - Verdict: **`PASS`** (clean topical history + verified real traffic/links) · **`HOLD`** (missing GSC/history) · **`REJECT`** (active spam/manual action or toxic history).
2. **Pre-Cutover Union URL Inventory & Baseline Snapshot (`seo-drift.ts`)**:
   - Build a **union URL inventory**: XML sitemap + repo routes + `16-month` GSC URLs with clicks/impressions + backlink export (`Best by links`) + `12-month` analytics landing pages + AI-cited own URLs (`aeo` `results.json`).
   - Capture the live source baseline with `aeo-audit.ts --live <old-domain> --out old-site-check.json` and `seo-drift.ts --snapshot old-site-check.json --out baseline.json`.
   - Snapshot DNS records, edge/WAF rules, redirect configs, and `robots.txt` for instant rollback (follow `skills/references/secure-operations.md` approval gate).
3. **1-Hop Redirect Mapping, Entity Continuity & Verification Script**:
   - Map every old URL **1:1** (`seo/redirect-map.csv`): exact semantic match, topical merge, or `410` for 0-link/0-click dead URLs via single-hop **`301`** (or **`308`** preserving method). **Never mass-redirect inner pages to `/`** (soft-404s).
   - Verify trailing-slash consistency, query-param preservation where needed, and `2-rule` locale-pruning syntax (`/fr → /` and `/fr/:path+ → /:path+`).
   - Add `"alternateName": ["OldBrand"]` in `Organization` JSON-LD and `"NewBrand (formerly OldBrand)"` on `/about` for LLM entity continuity.
   - Keep the old domain registered with valid HTTPS, redirects live **permanently**, and old sitemap reachable for **`60` days** (never block old domain in `robots.txt`). Email the top `30–50` referring domains (`DR >= 20`, `traffic > 0`, `<90` words) to update links directly.
   - Require **`0` failed** before declaring cutover complete:
     ```bash
     #!/usr/bin/env bash
     # Usage: ./verify-redirects.sh seo/redirect-map.csv  (CSV header: old_url,new_url)
     set -uo pipefail
     MAP="${1:-seo/redirect-map.csv}"; HTTP_MAX_HOPS="${HTTP_MAX_HOPS:-1}"; pass=0; fail=0
     check() {
       local old="$1" new="$2" max="${3:-1}" code loc hops final landed
       read -r code loc < <(curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' "$old")
       read -r hops final landed < <(curl -sL -o /dev/null -w '%{num_redirects} %{http_code} %{url_effective}\n' "$old")
       if [[ "$code" =~ ^30[18]$ && ( "$loc" == "$new" || "$max" != "1" ) && "$landed" == "$new" && "$hops" -le "$max" && "$final" == "200" ]]; then
         pass=$((pass + 1))
       else
         fail=$((fail + 1)); echo "FAIL $old code=$code hops=$hops final=$final got=${landed:-$loc} expected=$new"
       fi
     }
     while IFS=, read -r old new || [[ -n "${old:-}" ]]; do
       old="${old%$'\r'}"; new="${new%$'\r'}"
       [[ -z "$old" || "$old" == "old_url" ]] && continue
       check "$old" "$new"
       [[ "$old" == https://* ]] && check "http://${old#https://}" "$new" "$HTTP_MAX_HOPS"
     done < "$MAP"
     echo "$pass passed, $fail failed"; [[ "$fail" -eq 0 ]]
     ```
4. **Cutover Window & Immediate Live Gate**:
   - Freeze template redesigns during peak revenue quarters (avoid Q4 for retail where possible).
   - Remove any staging `noindex` meta tags and `X-Robots-Tag` headers on the new host; keep `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot` returning `200` on destinations.
   - Publish updated XML sitemaps on both old (temporarily, to speed recrawl) and new domains; submit GSC **Change of Address** for domain moves and update Bing Webmaster Tools.
   - Update internal links, canonicals, `hreflang` return tags, OpenGraph URLs, JSON-LD `@id`/`url`, and key owned profiles (`CLAIM` listings) to point directly to the final destination URLs.
5. **Post-Cutover Drift & Recovery Monitoring (Days 1, 7, 30, 60, 90)**:
   - Run `aeo-audit.ts --live <new-domain> --out new-site-check.json` and `seo-drift.ts --diff baseline.json new-site-check.json` immediately after DNS propagation.
   - Watch server logs for `404`/`5xx` spikes, bot-crawl drops, and unexpected `302`s; patch missing redirect rules within 24 hours.
   - Retain old-domain redirects for **at least 12 months** (longer for high-authority backlink targets). Cross-check any post-migration traffic dip against `data/algorithm-updates.json` in `drift` mode before assuming a redirect bug.

## Quality gate

- [ ] Expired/source domain cleared of manual actions, spam history, and penalty-transfer risk before any `301`/canonical.
- [ ] Pre-cutover `seo-drift.ts` snapshot + DNS/config rollback plan approved and saved.
- [ ] Redirect map is single-hop (`301`/`308`), loop-free, semantically matched (no lazy dump to `/`), and live-verified with `curl -sI`.
- [ ] Staging `noindex` / `X-Robots-Tag` absent; AI/search crawlers return `200`; `hreflang`/canonicals/sitemaps updated to final URLs.
- [ ] Post-cutover `seo-drift.ts --diff` clean and 12-month redirect retention owner assigned.

## Routing

- Crawl/bot/canonical verification → `technical`; post-cutover baseline diff & algorithm attribution → `drift`; anchor/link-farm due diligence → `links`; GSC Change of Address & drop tracking → `gsc`; AI citation URL checks → `aeo`.

## Sources

- Synthesized from operator migration/penalty-transfer playbooks (Sections 2, 3, 5, zero paid upsells) and `seo-drift.ts` / `aeo-audit.ts` tooling.
