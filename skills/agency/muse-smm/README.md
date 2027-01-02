# 📣 muse-smm — Organic Social Department

The organic social department head: one skill, thirteen modes — strategy, calendar, content, community, influencer, ugc, analytics, creator-vetting, postiz, carousel, x, audit, social-intel. Platform-native strategy, viral carousels, X account growth, and multi-channel publishing.

## Install

```bash
npx skills add harshsinghmp/muse-skills --skill muse-smm
```

## Use

Describe the task in plain language; the frontmatter triggers discovery:

```text
Build a 30-day organic social calendar for our bakery's Instagram and TikTok.
```

```text
Design an influencer and UGC program to launch our new skincare line.
```

## Modes

| Mode | Request it with | Deliverable |
|:---|:---|:---|
| **strategy** | organic social strategy | Strategy: platform fit, positioning, content pillars, objectives. |
| **calendar** | editorial calendar / cadence | Calendar: cadence, themes, formats, and asset slots. |
| **content** | writing posts and captions | Content: platform-native hooks, captions, carousels, and scripts. |
| **community** | community management | Community: response playbooks, DMs, and community building. |
| **influencer** | influencer collaboration | Influencer: creator fit, briefs, disclosure, and measurement. |
| **ugc** | UGC pipeline | UGC: source, license, and reuse user content on brand channels and ads. |
| **analytics** | social performance reporting | Analytics: platform metrics, reporting, and the iteration loop. |
| **postiz** | schedule via postiz / social automation | Postiz: automated multi-channel dispatch across 28+ channels via API/CLI. |
| **carousel** | viral carousel generator | Carousel: 6-slide 9:16 narrative carousels via Gemini/Upload-Post plus Track B 4:5 X Editorial Monograph decks via `templates/x-monograph.html` and `scripts/render-monograph.ts`, validated by `scripts/aspect-ratio-guard.ts`. |
| **x** | grow an X account | X: storefront audit, For You algorithm leverage, content archetypes, cold-start playbook, engagement strategy, monetization pyramid. |
| **audit** | audit social channels | Audit: content consistency, style compliance, and engagement diagnostics. |
| **creator-vetting** | Influencer & Creator Evaluation Protocol | [references/creator-vetting.md](references/creator-vetting.md) |
| **social-intel** | Multi-Platform Social Intelligence & Trend Harvesting | [references/social-intel.md](references/social-intel.md) |

### Specialized References

- `social-intel.md`: Agent Reach zero-cost social listening, sentiment harvesting, and viral hook extraction across X, Reddit, and YouTube transcripts.

## How it works

1. **Intake** — the department gate in SKILL.md Quick Reference.
2. **Mode resolution** — thirteen mode per run; only its reference loads (token-efficient).
3. **Execute** — the mode playbook in `references/`.
4. **Gate** — verification checklist before delivery.

## License

[Apache-2.0](../../../LICENSE) ([NOTICE](../../../NOTICE))
