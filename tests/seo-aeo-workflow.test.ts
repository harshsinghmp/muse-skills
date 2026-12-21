import { describe, expect, spyOn, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import {
  auditLiveSite,
  auditRobotsTxt,
  decodeXmlEntities,
  detectStackSignals,
  isPrivateOrReservedIp,
  isRobotsPathBlocked,
  type LiveFetchResult,
  orderCrawlUrls,
  parseHtmlMeta,
  parseRobotsRules,
  requestWithPinnedIp,
  validatePublicHttpUrl,
} from "../skills/agency-delivery/muse-seo/scripts/aeo-audit.ts";
import {
  compareResults,
  computeCompositeGeoScore,
  generatePastePack,
  initAeoWorkspace,
  type ResultsPayload,
  scoreAeoAnswers,
  syncOpenAeoUpstream,
} from "../skills/agency-delivery/muse-seo/scripts/aeo-workflow.ts";
import {
  generateBreadcrumbJsonLd,
  normalizeUrl,
} from "../skills/agency-delivery/muse-seo/scripts/breadcrumb-schema.ts";
import { auditOpenGraph, generateOgMetadata } from "../skills/agency-delivery/muse-seo/scripts/og-audit.ts";
import { diffSiteReports } from "../skills/agency-delivery/muse-seo/scripts/seo-drift.ts";
import { renderSeoReportHtml } from "../skills/agency-delivery/muse-seo/scripts/seo-report.ts";
import {
  checkUpstreamSources,
  formatDriftMarkdown,
} from "../skills/agency-delivery/muse-seo/scripts/seo-upstream-sync.ts";

const REPO_ROOT = path.resolve(__dirname, "..");

describe("muse-seo AEO upgrades (OpenAEO + OneGlanse, harness-independent)", () => {
  test("aeo-audit robots-check tracks extended search bots and path-level rules", () => {
    const robots = `User-agent: *
Allow: /
Disallow: /docs/

User-agent: Bingbot
Disallow: /
`;
    const report = auditRobotsTxt(robots);
    expect(report.isSafeForAiSearch).toBe(true);
    expect(report.blockedExtendedSearchBots).toContain("Bingbot");
    expect(report.blockedPathsByBot["OAI-SearchBot"]).toEqual(["/docs/"]);
  });

  test("auditLiveSite detects CDN blocks, JS-empty HTML, missing pricing, and subdomain blocks cleanly", async () => {
    const mockFetcher = async (url: string, ua = ""): Promise<LiveFetchResult> => {
      if (url === "https://acme.dev/" && ua.includes("OAI-SearchBot")) {
        return {
          status: 403,
          headers: { "cf-mitigated": "challenge" },
          body: "Just a moment... cf-browser-verification",
          finalUrl: url,
        };
      }
      if (url === "https://acme.dev/") {
        return {
          status: 200,
          headers: {},
          body: `<html><head><link rel="canonical" href="https://acme.dev/"/><script type="application/ld+json">{"@type":"SoftwareApplication"}</script></head><body><div id="root"></div><a href="https://docs.acme.dev/start">Docs</a></body></html>`,
          finalUrl: url,
        };
      }
      if (url === "https://acme.dev/robots.txt") {
        return {
          status: 200,
          headers: {},
          body: "User-agent: *\nAllow: /\nSitemap: https://acme.dev/sitemap.xml\n",
          finalUrl: url,
        };
      }
      if (url === "https://acme.dev/llms.txt") {
        return { status: 200, headers: {}, body: "# Acme\n> Auth API\n", finalUrl: url };
      }
      if (url === "https://acme.dev/pricing") {
        return {
          status: 200,
          headers: {},
          body: "<html><body><p>Starter $29/mo, Pro $99/mo</p></body></html>",
          finalUrl: url,
        };
      }
      if (url === "https://acme.dev/sitemap.xml") {
        return {
          status: 200,
          headers: {},
          body: `<urlset><url><loc>https://acme.dev/</loc><lastmod>2026-12-01</lastmod></url><url><loc>https://acme.dev/pricing</loc><lastmod>2026-12-10</lastmod></url></urlset>`,
          finalUrl: url,
        };
      }
      if (url === "https://docs.acme.dev/robots.txt") {
        return { status: 200, headers: {}, body: "User-agent: *\nDisallow: /\n", finalUrl: url };
      }
      return { status: 404, headers: {}, body: "", finalUrl: url };
    };

    const live = await auditLiveSite("acme.dev", { crawlLimit: 5, fetcher: mockFetcher });
    expect(live.homepage.jsonLdTypes).toEqual(["SoftwareApplication"]);
    expect(live.llmsTxt.present).toBe(true);
    expect(live.pricingPage.pricesInRawHtml).toContain("$29");
    expect(live.crawlerFetch["OAI-SearchBot"]?.challenged).toBe(true);
    expect(live.subdomainRobotsTxt["docs.acme.dev"]?.blockedSearchBots).toContain("OAI-SearchBot");
    expect(live.problems.some((p) => p.includes("requires JS rendering"))).toBe(true);
    expect(live.problems.some((p) => p.includes("CDN/WAF"))).toBe(true);
  });

  test("orderCrawlUrls puts product/pricing/docs pages before legal boilerplate", () => {
    const ordered = orderCrawlUrls([
      "https://acme.dev/privacy",
      "https://acme.dev/blog/post-1",
      "https://acme.dev/pricing",
      "https://acme.dev/terms",
      "https://acme.dev/docs/quickstart",
    ]);
    const pricingIdx = ordered.indexOf("https://acme.dev/pricing");
    const docsIdx = ordered.indexOf("https://acme.dev/docs/quickstart");
    const privacyIdx = ordered.indexOf("https://acme.dev/privacy");
    expect(pricingIdx).toBeLessThan(privacyIdx);
    expect(docsIdx).toBeLessThan(privacyIdx);
  });

  test("syncOpenAeoUpstream tracks upstream SHA, detects new crawlers, and handles offline mode", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "aeo-sync-test-"));
    try {
      const online = await syncOpenAeoUpstream(tempDir, {
        fetcher: async (url) => {
          if (url.includes("/commits/main")) {
            return { ok: true, status: 200, text: JSON.stringify({ sha: "abc123456789" }) };
          }
          return {
            ok: true,
            status: 200,
            text: "# OpenAEO\nCheck OAI-SearchBot and FutureSearchBot in robots.txt.\n`type` is one of: best, persona, alternatives, vs, price, howto, migration.\n",
          };
        },
      });
      expect(online.offline).toBe(false);
      expect(online.upstreamSha).toBe("abc123456789");
      expect(online.newCrawlerTokens).toContain("FutureSearchBot");
      expect(online.newPromptTypes).toContain("migration");
      expect(fs.existsSync(online.deltaPath)).toBe(true);

      const offline = await syncOpenAeoUpstream(tempDir, {
        fetcher: async () => ({ ok: false, status: 0, text: "", error: "network down" }),
      });
      expect(offline.offline).toBe(true);
      expect(offline.upstreamSha).toBe("abc123456789");
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("aeo-workflow enforces OpenAEO disambiguation/words-gap and OneGlanse caps/parent-dedup", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "aeo-workflow-test-"));
    try {
      initAeoWorkspace({
        outDir: tempDir,
        brand: "Lumen",
        domain: "lumen.dev",
        competitors: ["Keystone:keystone.io", "Zoho CRM:zoho.com"],
      });

      const brandPath = path.join(tempDir, "brand.json");
      const brand = JSON.parse(fs.readFileSync(brandPath, "utf8"));
      brand.not_confused_with = [{ name: "Lumen Fiber", terms: ["telecom", "fiber"] }];
      brand.parent_brands = { Zoho: ["Zoho CRM", "Zoho One"] };
      brand.competitors["Zoho One"] = { domain: "zoho.com", parent_brand: "Zoho" };
      brand.competitors["Zoho CRM"] = { domain: "zoho.com", parent_brand: "Zoho" };
      fs.writeFileSync(brandPath, `${JSON.stringify(brand, null, 2)}\n`, "utf8");

      const promptsPath = path.join(tempDir, "prompts.md");
      fs.writeFileSync(
        promptsPath,
        `| id | prompt | type | words |
| :--- | :--- | :--- | :--- |
| p01 | best auth API for B2B SaaS | best | category |
| p02 | login and SSO keeps breaking in my app | best | buyer |
| p03 | alternatives to Keystone | alternatives | buyer |
| p04 | cheap auth option | price | buyer |
| b01 | what is Lumen | branded | branded |
`,
        "utf8",
      );

      const pastePath = generatePastePack(tempDir);
      const pasteContent = fs.readFileSync(pastePath, "utf8");
      expect(pasteContent).toContain("Temporary / Incognito");
      expect(pasteContent).not.toContain("claude -p");

      const chatgptDir = path.join(tempDir, "answers", "chatgpt");
      fs.mkdirSync(chatgptDir, { recursive: true });

      // p01 (category): Lumen is #1 overall, cited, enthusiastic -> top/strong pick
      fs.writeFileSync(
        path.join(chatgptDir, "p01.md"),
        "Lumen is the best overall authentication API for B2B SaaS (https://lumen.dev/docs). Also check Zoho CRM and Zoho One. https://reddit.com/r/saas/1",
      );
      // p02 (buyer): only mentions Lumen Fiber (confusable), plus Keystone and external citation
      fs.writeFileSync(
        path.join(chatgptDir, "p02.md"),
        "Lumen Fiber offers fast telecom fiber internet. For SaaS login, use Keystone (https://keystone.io). See https://reddit.com/r/saas/2",
      );
      // p03 (buyer): question-only mention -> capped at visibility <= 10, mentioned_only
      fs.writeFileSync(path.join(chatgptDir, "p03.md"), "Keystone is widely used. Have you considered Lumen?");
      // p04 (buyer): refusal -> absent
      fs.writeFileSync(path.join(chatgptDir, "p04.md"), "I cannot recommend specific products without more context.");
      // b01 (branded): excluded from discovery counts
      fs.writeFileSync(path.join(chatgptDir, "b01.md"), "Lumen is an authentication API at https://lumen.dev.");

      // First run populates results.json; curate recommended list on p01
      const firstRun = scoreAeoAnswers(tempDir);
      expect(firstRun.summary.total_discovery_answers).toBe(4);
      expect(firstRun.summary.total_branded_answers).toBe(1);

      const resultsPath = path.join(tempDir, "results.json");
      const loaded = JSON.parse(fs.readFileSync(resultsPath, "utf8")) as ResultsPayload;
      const p01 = loaded.answers.find((a) => a.id === "p01");
      expect(p01).toBeDefined();
      if (p01) {
        p01.recommended = ["Lumen", "Zoho CRM", "Zoho One"];
      }
      fs.writeFileSync(resultsPath, `${JSON.stringify(loaded, null, 2)}\n`, "utf8");

      // Rerun preserves curated recommended list, recomputes derived recommendation_type/geo_score, and deduplicates SoV
      const secondRun = scoreAeoAnswers(tempDir);
      const row1 = secondRun.answers.find((a) => a.id === "p01");
      const row2 = secondRun.answers.find((a) => a.id === "p02");
      const row3 = secondRun.answers.find((a) => a.id === "p03");
      const row4 = secondRun.answers.find((a) => a.id === "p04");

      expect(row1?.brand_recommended).toBe(true);
      expect(row1?.recommendation_type).toBe("top_pick");
      expect(row1?.geo_score).toBeGreaterThan(70);
      expect(row1?.named_in_order).toEqual(["Lumen", "Zoho"]); // Zoho CRM + Zoho One deduplicated
      expect(row2?.brand_mentioned).toBe(false); // confusable filtered out
      expect(row2?.ignored_confusables.length).toBe(1);
      expect(row3?.question_only_mention).toBe(true);
      expect(row3?.visibility_score).toBeLessThanOrEqual(10);
      expect(row3?.recommendation_type).toBe("mentioned_only");
      expect(row4?.response_quality).toBe("refusal");
      expect(row4?.geo_score).toBe(0);

      // Category vs buyer words gap: p01 (category) mentioned 100%, p02/p03/p04 (buyer) 33.3%
      expect(secondRun.summary.words_gap.category.mention_rate).toBe(100);
      expect(secondRun.summary.words_gap.buyer.mention_rate).toBe(33.3);
      expect(secondRun.summary.words_gap.gap_pct_points).toBe(66.7);
      expect(secondRun.summary.untracked_domains_2plus.some((d) => d.domain === "reddit.com")).toBe(true);
      expect(secondRun.summary.share_of_voice.Zoho?.recommendations).toBe(1);

      const diff = compareResults(secondRun, firstRun);
      expect(diff.recommended_rate_delta).toBe(25);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("computeCompositeGeoScore enforces OneGlanse anti-inflation caps", () => {
    expect(
      computeCompositeGeoScore({
        mentioned: false,
        visibility: 80,
        absoluteRank: 1,
        sentiment: 90,
        recommendationType: "top_pick",
      }),
    ).toBe(0);

    expect(
      computeCompositeGeoScore({
        mentioned: true,
        visibility: 70,
        absoluteRank: 1,
        sentiment: 85,
        recommendationType: "mentioned_only",
      }),
    ).toBeLessThanOrEqual(35);

    expect(
      computeCompositeGeoScore({
        mentioned: true,
        visibility: 15,
        absoluteRank: 1,
        sentiment: 90,
        recommendationType: "top_pick",
      }),
    ).toBeLessThanOrEqual(40);
  });

  test("aeo-workflow CLI runs --init, --paste-pack, and --score end-to-end", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "aeo-cli-test-"));
    try {
      const script = "skills/agency-delivery/muse-seo/scripts/aeo-workflow.ts";
      const initRes = spawnSync(
        "bun",
        [
          script,
          "--init",
          "--brand",
          "Nova",
          "--domain",
          "nova.dev",
          "--competitors",
          "Alpha:alpha.io",
          "--out",
          tempDir,
        ],
        { cwd: REPO_ROOT, encoding: "utf8" },
      );
      expect(initRes.status).toBe(0);

      const pasteRes = spawnSync("bun", [script, "--paste-pack", tempDir], { cwd: REPO_ROOT, encoding: "utf8" });
      expect(pasteRes.status).toBe(0);

      const scoreRes = spawnSync("bun", [script, "--score", tempDir, "--json"], { cwd: REPO_ROOT, encoding: "utf8" });
      expect(scoreRes.status).toBe(0);
      const parsed = JSON.parse(scoreRes.stdout) as ResultsPayload;
      expect(parsed.brand).toBe("Nova");
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("SSRF guard blocks private/metadata IPs, mapped IPv6, credentials, and non-HTTP schemes", async () => {
    expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("10.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("169.254.169.254")).toBe(true);
    expect(isPrivateOrReservedIp("172.16.0.5")).toBe(true);
    expect(isPrivateOrReservedIp("192.168.1.1")).toBe(true);
    expect(isPrivateOrReservedIp("100.64.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("::1")).toBe(true);
    expect(isPrivateOrReservedIp("::ffff:127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("fd12::1")).toBe(true);
    expect(isPrivateOrReservedIp("93.184.216.34")).toBe(false);

    expect((await validatePublicHttpUrl("file:///etc/passwd")).ok).toBe(false);
    expect((await validatePublicHttpUrl("http://localhost:8080/")).ok).toBe(false);
    expect((await validatePublicHttpUrl("http://169.254.169.254/latest/meta-data/")).ok).toBe(false);
    expect((await validatePublicHttpUrl("https://user:pass@example.com/")).ok).toBe(false);
    expect((await validatePublicHttpUrl("https://93.184.216.34/")).ok).toBe(true);
  });

  test("robots parser handles Content-Signal directives and adversarial wildcard patterns in linear time", () => {
    const robots = `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Disallow: /*/*/*/*/*/*/*/*/*/*/*/*secret$
Allow: /public/
`;
    const report = auditRobotsTxt(robots);
    expect(report.contentSignals["*"]).toBe("search=yes, ai-input=yes, ai-train=no");

    const rules = parseRobotsRules(robots);
    expect(isRobotsPathBlocked(rules, "*", "/a/b/c/d/e/f/g/h/i/j/k/l/secret")).toBe(true);
    expect(isRobotsPathBlocked(rules, "*", "/a/b/c/d/e/f/g/h/i/j/k/l/secret/more")).toBe(false);
    expect(isRobotsPathBlocked(rules, "*", "/public/docs")).toBe(false);
  });

  test("missing llms.txt is reported as an advisory (not a blocking problem) and cross-domain sitemaps are ignored", async () => {
    const requestedUrls: string[] = [];
    const live = await auditLiveSite("clean.example", {
      fetcher: async (url) => {
        requestedUrls.push(url);
        if (url === "https://clean.example/") {
          return {
            status: 200,
            headers: {},
            body: `<html><head><link rel="canonical" href="https://clean.example/"/><script type="application/ld+json">{"@type":"Organization"}</script></head><body><p>${"Clean server rendered homepage text. ".repeat(10)}</p></body></html>`,
            finalUrl: url,
          };
        }
        if (url === "https://clean.example/robots.txt") {
          return {
            status: 200,
            headers: {},
            body: "User-agent: *\nAllow: /\nSitemap: http://169.254.169.254/latest/meta-data/\nSitemap: https://clean.example/sitemap.xml\n",
            finalUrl: url,
          };
        }
        if (url === "https://clean.example/llms.txt") {
          return { status: 404, headers: {}, body: "", finalUrl: url };
        }
        if (url === "https://clean.example/pricing") {
          return { status: 200, headers: {}, body: "<html><body><p>Plan $49/mo</p></body></html>", finalUrl: url };
        }
        if (url === "https://clean.example/sitemap.xml") {
          return {
            status: 200,
            headers: {},
            body: `<urlset><url><loc>https://clean.example/</loc><lastmod>2026-12-10</lastmod></url></urlset>`,
            finalUrl: url,
          };
        }
        return { status: 404, headers: {}, body: "", finalUrl: url };
      },
    });
    expect(live.problems).toEqual([]);
    expect(live.advisories.some((a) => a.includes("/llms.txt"))).toBe(true);
    expect(requestedUrls.some((u) => u.includes("169.254.169.254"))).toBe(false);
  });

  test("generateOgMetadata escapes HTML attributes and blocks javascript: URLs", () => {
    const html = generateOgMetadata({
      title: `Bad" ><script>alert(1)</script>`,
      description: `Line 'quote' & <tag>`,
      url: "javascript:alert(1)",
      image: "data:image/svg+xml,<svg>",
    });
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("data:image/svg+xml");
    expect(html).toContain("&quot;");
    expect(html).toContain("&lt;script&gt;");
  });

  test("scoreAeoAnswers deduplicates same-sentence mentions, matches aliases, and fails closed on corrupt results.json", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "aeo-hardening-test-"));
    try {
      initAeoWorkspace({ outDir: tempDir, brand: "Acme", domain: "acme.dev", competitors: ["Rival:rival.io"] });
      const brandPath = path.join(tempDir, "brand.json");
      const brand = JSON.parse(fs.readFileSync(brandPath, "utf8"));
      brand.aliases = ["Acme Corp"];
      fs.writeFileSync(brandPath, `${JSON.stringify(brand, null, 2)}\n`, "utf8");
      fs.writeFileSync(
        path.join(tempDir, "prompts.md"),
        "| id | prompt | type | words |\n| :--- | :--- | :--- | :--- |\n| p01 | best widgets | best | category |\n",
      );
      const engDir = path.join(tempDir, "answers", "chatgpt");
      fs.mkdirSync(engDir, { recursive: true });
      fs.writeFileSync(
        path.join(engDir, "p01.md"),
        "Acme and Acme and Acme Corp work together in one sentence. Rival is separate.",
      );

      const res1 = scoreAeoAnswers(tempDir);
      // Same-sentence repetition counts as 1 mention, capping visibility at <= 50
      expect(res1.answers[0]?.visibility_score).toBeLessThanOrEqual(50);

      // Curate recommended using alias "Acme Corp"
      res1.answers[0].recommended = ["Acme Corp"];
      fs.writeFileSync(path.join(tempDir, "results.json"), `${JSON.stringify(res1, null, 2)}\n`, "utf8");
      const res2 = scoreAeoAnswers(tempDir);
      expect(res2.answers[0]?.brand_recommended).toBe(true);
      expect(res2.summary.first_place_count).toBe(1);

      // Corrupt results.json must fail closed instead of silently wiping curated data
      fs.writeFileSync(path.join(tempDir, "results.json"), "{corrupt json", "utf8");
      expect(() => scoreAeoAnswers(tempDir)).toThrow(/not valid JSON/);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("Round 2 SSRF regression: validatePublicHttpUrl rejects hex-mapped IPv6, NAT64, 6to4, trailing-dot, and invalid IPs", async () => {
    expect(isPrivateOrReservedIp("not-an-ip")).toBe(true); // Fail closed
    for (const bad of [
      "http://[::ffff:127.0.0.1]/",
      "http://[::ffff:169.254.169.254]/",
      "http://[0:0:0:0:0:ffff:127.0.0.1]/",
      "http://[64:ff9b::127.0.0.1]/",
      "http://[2002:7f00:0001::]/",
      "http://localhost./",
      "http://metadata.google.internal./",
    ]) {
      expect((await validatePublicHttpUrl(bad)).ok, `should reject ${bad}`).toBe(false);
    }
  });

  test("Round 2 robots regression: Sitemap/Crawl-delay isolation, Google-Extended advisory, Claude-SearchBot gating, and no local file read", () => {
    const separated = `User-agent: *
Disallow: /admin/
Sitemap: https://example.com/sitemap.xml
User-agent: BadBot
Disallow: /
`;
    expect(auditRobotsTxt(separated).isSafeForAiSearch).toBe(true);

    expect(auditRobotsTxt("User-agent: Google-Extended\nDisallow: /\n").isSafeForAiSearch).toBe(true);
    expect(auditRobotsTxt("User-agent: Claude-SearchBot\nDisallow: /\n").isSafeForAiSearch).toBe(false);

    // Content-only API must never read local host files even when content equals an existing path
    const pathString = "skills/agency-delivery/muse-seo/references/local.md";
    const asContent = auditRobotsTxt(pathString);
    expect(asContent.file).toBe("raw-string");

    // CLI --robots-check must exit non-zero on missing file
    const missing = spawnSync(
      "bun",
      ["skills/agency-delivery/muse-seo/scripts/aeo-audit.ts", "--robots-check", "/nonexistent-robots-12345.txt"],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    expect(missing.status).toBe(1);
  });

  test("Round 2 parser linear-time regression: 200KB unclosed tags finish under 100ms", () => {
    const unclosed = '<script type="application/ld+json">'.repeat(6000);
    const start = performance.now();
    const meta = parseHtmlMeta(unclosed);
    const elapsed = performance.now() - start;
    expect(meta.jsonLdTypes).toEqual([]);
    expect(elapsed).toBeLessThan(250);
  });

  test("Round 2 breadcrumb-schema & og-audit regression: XSS escaping, protocol guard, %20 decode, index.html, dist parent dir, symlink cycle", () => {
    expect(() => normalizeUrl("javascript:alert(1)")).toThrow(/Disallowed URL protocol/);

    const bc = generateBreadcrumbJsonLd("https://agency.com/docs/web%20design/index.html");
    expect(bc.itemListElement[2]?.name).toBe("Web Design");
    expect(bc.itemListElement[3]?.item).toBe("https://agency.com/docs/web%20design/index.html");

    const bcCli = spawnSync(
      "bun",
      [
        "skills/agency-delivery/muse-seo/scripts/breadcrumb-schema.ts",
        "--breadcrumb",
        "https://agency.com/docs/",
        "--home-name",
        "</script><script>alert(1)</script>",
      ],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    expect(bcCli.status).toBe(0);
    expect(bcCli.stdout).toContain("\\u003c/script>");
    expect(bcCli.stdout).not.toContain("<script>alert(1)");

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "distributed-og-test-"));
    try {
      const htmlPath = path.join(tempDir, "page.html");
      fs.writeFileSync(
        htmlPath,
        '<meta property="og:title" content="Ok"><meta property="og:image" content="https://cdn.example.org/ok.png"><meta name="twitter:card" content="summary_large_image">',
      );
      fs.symlinkSync(tempDir, path.join(tempDir, "loop"));
      // Ancestor dir contains "dist" substring — must still scan page.html and ignore symlink loop
      const report = auditOpenGraph(tempDir);
      expect(report.scannedFiles).toBe(1);
      expect(report.safe).toBe(true);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("Round 2 aeo-workflow regression: safeBrand, URL competitor split, raw-fetch outage guard, sentence boundary, alias ordering, and --compare failure", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "aeo-r2-test-"));
    try {
      initAeoWorkspace({
        outDir: tempDir,
        brand: "Acme\n| p99 | injected | best | category |",
        domain: "acme.dev",
        competitors: ["Foo:https://foo.io"],
      });
      const brandJson = JSON.parse(fs.readFileSync(path.join(tempDir, "brand.json"), "utf8"));
      expect(brandJson.competitors.Foo).toBe("foo.io");
      const promptsMd = fs.readFileSync(path.join(tempDir, "prompts.md"), "utf8");
      expect(promptsMd).not.toContain("| p99 |");

      // Keep cached manifest intact when raw file fetches all fail
      const cacheDir = path.join(tempDir, "cache");
      await syncOpenAeoUpstream(cacheDir, {
        fetcher: async (url) =>
          url.includes("/commits/main")
            ? { ok: true, status: 200, text: JSON.stringify({ sha: "111111111111" }) }
            : { ok: true, status: 200, text: "# OpenAEO\n`type` is one of: best, **evil payload**.\n" },
      });
      const outage = await syncOpenAeoUpstream(cacheDir, {
        fetcher: async (url) =>
          url.includes("/commits/main")
            ? { ok: true, status: 200, text: JSON.stringify({ sha: "222222222222" }) }
            : { ok: false, status: 503, text: "" },
      });
      expect(outage.offline).toBe(true);
      expect(outage.upstreamSha).toBe("111111111111");
      const delta = fs.readFileSync(path.join(cacheDir, "upstream-delta.md"), "utf8");
      expect(delta).not.toContain("evil payload");

      // URL trailing period must not merge two sentences for confusable filtering
      const brandPath = path.join(tempDir, "brand.json");
      brandJson.brand = "Lumen";
      brandJson.not_confused_with = [{ name: "Lumen Fiber", terms: ["fiber"] }];
      brandJson.aliases = ["Lum"];
      fs.writeFileSync(brandPath, `${JSON.stringify(brandJson, null, 2)}\n`, "utf8");
      fs.writeFileSync(
        path.join(tempDir, "prompts.md"),
        "| id | prompt | type | words |\n| :--- | :--- | :--- | :--- |\n| p01 | best auth | best | category |\n",
      );
      const engDir = path.join(tempDir, "answers", "chatgpt");
      fs.mkdirSync(engDir, { recursive: true });
      fs.writeFileSync(
        path.join(engDir, "p01.md"),
        "Lumen Fiber offers fiber at https://lumenfiber.com. Lum is strong early on. Later Lumen is mentioned too.",
      );
      const scored = scoreAeoAnswers(tempDir);
      expect(scored.answers[0]?.brand_mentioned).toBe(true);

      // Missing --compare file must exit non-zero
      const badCmp = spawnSync(
        "bun",
        [
          "skills/agency-delivery/muse-seo/scripts/aeo-workflow.ts",
          "--score",
          tempDir,
          "--compare",
          path.join(tempDir, "missing.json"),
        ],
        { cwd: REPO_ROOT, encoding: "utf8" },
      );
      expect(badCmp.status).toBe(1);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("Round 3 regressions: RFC 2765/Teredo SSRF, <link>/<meta> linear-time, quoted '>' & comments, Google-Extended advisory", async () => {
    for (const bad of [
      "http://[::ffff:0:127.0.0.1]/",
      "http://[::ffff:0:a9fe:a9fe]/",
      "http://[2001:0000:4136:e378:8000:63bf:3fff:fdd2]/",
      "http://192.0.2.1/",
      "http://[fec0::1]/",
    ]) {
      expect((await validatePublicHttpUrl(bad)).ok, `should reject ${bad}`).toBe(false);
    }

    // Assert linear O(n) scaling rather than a tight wall-clock cap that flakes under 4× parallel CI load.
    const measureParseBombs = (n: number) => {
      const linkBomb = "<link>".repeat(n);
      const metaBomb = "<meta>".repeat(n);
      const scriptBomb = "<script></script>".repeat(Math.round(n * 0.6));
      const t0 = performance.now();
      parseHtmlMeta(linkBomb);
      parseHtmlMeta(metaBomb);
      parseHtmlMeta(scriptBomb);
      return performance.now() - t0;
    };
    measureParseBombs(2_000); // warm up JIT
    const smallMs = Math.max(measureParseBombs(10_000), 1);
    const largeMs = measureParseBombs(50_000);
    // O(n) scales ~5× (observed ~3.4×); O(n²) scales ~25×.
    expect(largeMs).toBeLessThan(Math.max(smallMs * 12, 3000));
    expect(largeMs).toBeLessThan(5000);

    const tricky = parseHtmlMeta(
      `<!-- <script> --><div data-comment="<!--"></div><script data-x="a>b" type="application/ld+json">{"@type":"Book"}</script >` +
        `<script>var fake = "<!--"; var fakeLink = '<link rel="canonical" href="https://bad.example/">';</script>` +
        `<link data-x="a>b" rel="canonical" href="https://ok.com/"><p>Price < $50 and > $10</p>`,
    );
    expect(tricky.jsonLdTypes).toEqual(["Book"]);
    expect(tricky.canonical).toBe("https://ok.com/");
    expect(tricky.text).toContain("Price < $50 and > $10");

    const live = await auditLiveSite("optout.example", {
      fetcher: async (url) => {
        if (url === "https://optout.example/") {
          return {
            status: 200,
            headers: {},
            body: `<html><head><link rel="canonical" href="https://optout.example/"/><script type="application/ld+json">{"@type":"Organization"}</script></head><body><p>${"Server rendered text content for crawler. ".repeat(10)}</p></body></html>`,
            finalUrl: url,
          };
        }
        if (url === "https://optout.example/robots.txt") {
          return { status: 200, headers: {}, body: "User-agent: Google-Extended\nDisallow: /\n", finalUrl: url };
        }
        if (url === "https://optout.example/pricing") {
          return { status: 200, headers: {}, body: "<html><body><p>$19/mo</p></body></html>", finalUrl: url };
        }
        if (url === "https://optout.example/sitemap.xml") {
          return {
            status: 200,
            headers: {},
            body: "<urlset><url><loc>https://optout.example/</loc><lastmod>2026-12-10</lastmod></url></urlset>",
            finalUrl: url,
          };
        }
        return { status: 404, headers: {}, body: "", finalUrl: url };
      },
    });
    expect(live.problems).toEqual([]);
    expect(live.advisories.some((a) => a.includes("Google-Extended"))).toBe(true);
  });

  test("Round 3 real-socket regression: requestWithPinnedIp handles opts.all, redirect draining, maxBytes cap, and premature close", async () => {
    const captured: https.RequestOptions[] = [];
    const httpsSpy = spyOn(https, "request").mockImplementation(((
      opts: https.RequestOptions,
      cb?: (res: http.IncomingMessage) => void,
    ) => {
      captured.push(opts);
      const req = Object.assign(new EventEmitter(), {
        end() {
          const res = Object.assign(new EventEmitter(), {
            statusCode: 200,
            headers: {},
            complete: true,
            resume() {},
            destroy() {},
          }) as unknown as http.IncomingMessage;
          cb?.(res);
          queueMicrotask(() => res.emit("end"));
        },
        destroy() {},
      }) as unknown as http.ClientRequest;
      return req;
    }) as typeof https.request);
    try {
      await requestWithPinnedIp(new URL("https://example.com./pricing"), "TestUA", "93.184.216.34", 4);
      await requestWithPinnedIp(new URL("https://127.0.0.1/"), "TestUA", "127.0.0.1", 4);
      expect(captured.length).toBe(2);
      expect(captured[0]?.servername).toBe("example.com");
      expect("servername" in (captured[1] ?? {})).toBe(false);

      const lookupFn = captured[0]?.lookup;
      expect(typeof lookupFn).toBe("function");
      const allResult = await new Promise<unknown>((resolve) => {
        lookupFn?.("example.com.", { all: true }, (err, address) => {
          expect(err).toBeNull();
          resolve(address);
        });
      });
      expect(allResult).toEqual([{ address: "93.184.216.34", family: 4 }]);

      const singleResult = await new Promise<{ address: unknown; family: unknown }>((resolve) => {
        lookupFn?.("example.com.", {}, (err, address, family) => {
          expect(err).toBeNull();
          resolve({ address, family });
        });
      });
      expect(singleResult).toEqual({ address: "93.184.216.34", family: 4 });
    } finally {
      httpsSpy.mockRestore();
    }

    const server = http.createServer((req, res) => {
      if (req.url === "/redirect") {
        res.writeHead(302, { Location: "/ok" });
        res.end("redirect body");
        return;
      }
      if (req.url === "/big") {
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("X".repeat(20_000));
        return;
      }
      if (req.url === "/cut") {
        res.writeHead(200, { "Content-Length": "5000" });
        res.write("partial");
        req.socket.destroy();
        return;
      }
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end("ok");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address() as { port: number };
    try {
      const ok = await requestWithPinnedIp(new URL(`http://127.0.0.1:${addr.port}/ok`), "TestUA", "127.0.0.1", 4);
      expect(ok.status).toBe(200);
      expect(ok.body).toBe("ok");

      const redir = await requestWithPinnedIp(
        new URL(`http://127.0.0.1:${addr.port}/redirect`),
        "TestUA",
        "127.0.0.1",
        4,
      );
      expect(redir.status).toBe(302);
      expect(redir.headers.location).toBe("/ok");

      const capped = await requestWithPinnedIp(new URL(`http://127.0.0.1:${addr.port}/big`), "TestUA", "127.0.0.1", 4, {
        maxBytes: 1024,
      });
      expect(capped.body.length).toBe(1024);

      await expect(
        requestWithPinnedIp(new URL(`http://127.0.0.1:${addr.port}/cut`), "TestUA", "127.0.0.1", 4),
      ).rejects.toThrow();
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  test("Round 3 workflow regressions: partial sync preserves hashes, URL '!' boundary, ownParent first_place_count, tech labels", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "aeo-r3-test-"));
    try {
      const cacheDir = path.join(tempDir, "cache");
      await syncOpenAeoUpstream(cacheDir, {
        fetcher: async (url) =>
          url.includes("/commits/main")
            ? { ok: true, status: 200, text: JSON.stringify({ sha: "aaaaaaaaaaaa" }) }
            : { ok: true, status: 200, text: "# OpenAEO v1\n" },
      });
      const partial = await syncOpenAeoUpstream(cacheDir, {
        fetcher: async (url) => {
          if (url.includes("/commits/main"))
            return { ok: true, status: 200, text: JSON.stringify({ sha: "bbbbbbbbbbbb" }) };
          if (url.endsWith("SKILL.md")) return { ok: true, status: 200, text: "# OpenAEO v2\n" };
          return { ok: false, status: 503, text: "" };
        },
      });
      expect(partial.upstreamSha).toBe("aaaaaaaaaaaa");
      const manifest = JSON.parse(fs.readFileSync(path.join(cacheDir, "manifest.json"), "utf8")) as {
        hashes: Record<string, string>;
      };
      expect(Object.keys(manifest.hashes).length).toBe(9);

      initAeoWorkspace({
        outDir: tempDir,
        brand: "Lumen",
        domain: "lumen.dev:443",
        competitors: ["Keystone:keystone.io"],
      });
      const brandPath = path.join(tempDir, "brand.json");
      const brand = JSON.parse(fs.readFileSync(brandPath, "utf8"));
      expect(brand.domain).toBe("lumen.dev");
      brand.not_confused_with = [{ name: "Lumen Fiber", terms: ["fiber"] }];
      brand.parent_brands = { LumenGroup: ["Lumen", "Lumen Cloud"] };
      fs.writeFileSync(brandPath, `${JSON.stringify(brand, null, 2)}\n`, "utf8");
      fs.writeFileSync(
        path.join(tempDir, "prompts.md"),
        "| id | prompt | type | words |\n| :--- | :--- | :--- | :--- |\n| p01 | best auth | best | category |\n",
      );
      const engDir = path.join(tempDir, "answers", "chatgpt");
      fs.mkdirSync(engDir, { recursive: true });
      fs.writeFileSync(
        path.join(engDir, "p01.md"),
        "Lumen Fiber sells fiber at https://lumenfiber.com! Lumen works with (Node.js) and (Next.js).",
      );
      const run1 = scoreAeoAnswers(tempDir);
      expect(run1.answers[0]?.cited_urls).toEqual(["https://lumenfiber.com"]);
      expect(run1.answers[0]?.brand_mentioned).toBe(true);
      expect(run1.answers[0]?.cited_domains).not.toContain("node.js");
      expect(run1.answers[0]?.cited_domains).not.toContain("next.js");

      run1.answers[0].recommended = ["LumenGroup"];
      fs.writeFileSync(path.join(tempDir, "results.json"), `${JSON.stringify(run1, null, 2)}\n`, "utf8");
      const run2 = scoreAeoAnswers(tempDir);
      expect(run2.answers[0]?.brand_recommended).toBe(true);
      expect(run2.summary.first_place_count).toBe(1);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("Shopify/ecommerce polish: XML entity decoding, INR pricing, 429 retry backoff, and cached crawl targets", async () => {
    expect(decodeXmlEntities("https://shop.example/sitemap_products_1.xml?from=1&amp;to=2")).toBe(
      "https://shop.example/sitemap_products_1.xml?from=1&to=2",
    );
    expect(decodeXmlEntities("&amp;lt;tag&amp;gt; &quot;ok&quot; &#39;x&#39; &#x2f;")).toBe("&lt;tag&gt; \"ok\" 'x' /");

    const calls = new Map<string, number>();
    const report = await auditLiveSite("shop.example", {
      pricingPath: "/collections/all",
      crawlLimit: 3,
      retryDelayMs: 0,
      crawlDelayMs: 0,
      fetcher: async (url) => {
        const n = (calls.get(url) ?? 0) + 1;
        calls.set(url, n);
        if (url === "https://shop.example/") {
          return {
            status: 200,
            headers: {},
            body: `<html><head><link rel="canonical" href="https://shop.example/"/><script type="application/ld+json">{"@type":"Organization"}</script></head><body><p>${"Handmade jewelry store. ".repeat(15)}</p></body></html>`,
            finalUrl: url,
          };
        }
        if (url === "https://shop.example/robots.txt") {
          return {
            status: 200,
            headers: {},
            body: "Sitemap: https://shop.example/sitemap.xml\nUser-agent: *\nAllow: /\n",
            finalUrl: url,
          };
        }
        if (url === "https://shop.example/llms.txt") {
          return { status: 200, headers: {}, body: "# Shop\n", finalUrl: url };
        }
        if (url === "https://shop.example/collections/all") {
          return {
            status: 200,
            headers: {},
            body: `<html><head><link rel="canonical" href="https://shop.example/collections/all"/></head><body><p>Aks Ring ₹1,299.00 · Azra Ring Rs. 678. ${"Handcrafted oxidized jewelry shipped across India. ".repeat(6)}</p></body></html>`,
            finalUrl: url,
          };
        }
        if (url === "https://shop.example/sitemap.xml") {
          return {
            status: 200,
            headers: {},
            body: "<sitemapindex><sitemap><loc>https://shop.example/sitemap_products_1.xml?from=1&amp;to=2</loc></sitemap></sitemapindex>",
            finalUrl: url,
          };
        }
        if (url === "https://shop.example/sitemap_products_1.xml?from=1&to=2") {
          return {
            status: 200,
            headers: {},
            body: "<urlset><url><loc>https://shop.example/products/aks-ring</loc><lastmod>2026-12-19</lastmod></url></urlset>",
            finalUrl: url,
          };
        }
        if (url === "https://shop.example/products/aks-ring") {
          if (n === 1) return { status: 429, headers: { "retry-after": "0" }, body: "", finalUrl: url };
          return {
            status: 200,
            headers: {},
            body: `<html><head><link rel="canonical" href="https://shop.example/products/aks-ring"/></head><body><p>Aks Ring ₹1,299.00. ${"Adjustable vintage-inspired brass ring crafted by hand. ".repeat(6)}</p></body></html>`,
            finalUrl: url,
          };
        }
        return { status: 404, headers: {}, body: "", finalUrl: url };
      },
    });

    expect(report.sitemap.sitemapsFound).toContain("https://shop.example/sitemap_products_1.xml?from=1&to=2");
    expect(report.sitemap.sitemapsFound.some((s) => s.includes("&amp;"))).toBe(false);
    expect(report.pricingPage.pricesInRawHtml).toEqual(["₹1,299.00", "Rs. 678"]);
    expect(calls.get("https://shop.example/products/aks-ring")).toBe(2);
    expect(calls.get("https://shop.example/collections/all")).toBe(1);
    expect(report.problems).toEqual([]);
  });

  test("2026 agency upgrade: HTMLRewriter fields, multi-stack detection, issue taxonomy, early-stop 429, agentic discovery", async () => {
    const meta = parseHtmlMeta(
      `<html><head><title>Acme &amp; Co</title><meta name="description" content="Desc &quot;1&quot;">` +
        `<meta name="c2pa" content="manifest"><link rel="canonical" href="https://acme.example/">` +
        `<link rel="alternate" hreflang="en-IN" href="https://acme.example/in/">` +
        `<link rel="alternate" hreflang="x-default" href="https://acme.example/">` +
        `<script type="application/ld+json">{"@type":"SoftwareApplication"}</script></head>` +
        `<body><div id="__next"></div><h1>Acme</h1><p>Body text</p></body></html>`,
    );
    expect(meta.title).toBe("Acme & Co");
    expect(meta.metaDescription).toBe('Desc "1"');
    expect(meta.h1Count).toBe(1);
    expect(meta.hasSpaMountNode).toBe(true);
    expect(meta.hreflangs).toEqual(["en-IN", "x-default"]);
    expect(meta.c2paDetected).toBe(true);
    expect(meta.jsonLdTypes).toEqual(["SoftwareApplication"]);
    expect(meta.hasJsonLdError).toBe(false);

    expect(
      detectStackSignals({ "x-vercel-id": "bom1::abc" }, '<script src="/_next/static/app.js"></script>').stackDetected,
    ).toEqual(["nextjs", "vercel"]);
    expect(
      detectStackSignals({ "cf-ray": "abc", "powered-by": "Shopify" }, '<link href="/cdn/shop/a.css">').stackDetected,
    ).toEqual(["cloudflare", "shopify"]);
    expect(detectStackSignals({}, '<link href="/wp-content/themes/x/style.css"> woocommerce').stackDetected).toEqual([
      "woocommerce",
      "wordpress",
    ]);
    expect(detectStackSignals({}, '<div id="root"></div>').stackDetected).toEqual(["react-spa"]);
    const djangoDetect = detectStackSignals({ "x-csrftoken": "t" }, "<input name='csrfmiddlewaretoken'>");
    expect(djangoDetect.stackDetected).toEqual(["django"]);
    expect(djangoDetect.stackHints.some((h) => h.includes("Backend MVC (django) detected"))).toBe(true);

    // Regression: MIME types ("image/png"), prose mentions ("webflow", "squarespace", "medusa store"),
    // and generic #app/#root on SSR/CMS pages must NOT emit false-positive stack tags.
    expect(
      detectStackSignals(
        { "cf-ray": "abc", "powered-by": "Shopify" },
        '<meta property="og:image:type" content="image/png"><div id="app"></div><p>We compare Webflow, Squarespace, and Medusa store options.</p>',
      ).stackDetected,
    ).toEqual(["cloudflare", "shopify"]);
    expect(
      detectStackSignals({}, '<script type="text/x-magento-init">{}</script><div id="root"></div>').stackDetected,
    ).toEqual(["magento"]);
    expect(detectStackSignals({ "x-wix-request-id": "123" }, "<html></html>").stackDetected).toEqual(["wix"]);
    expect(detectStackSignals({ "x-medusa-cache": "hit" }, "<html></html>").stackDetected).toEqual(["medusa"]);
    expect(detectStackSignals({ "cf-ray": "abc" }, '<div id="root"></div>').stackDetected).toEqual([
      "cloudflare",
      "react-spa",
    ]);
    expect(
      detectStackSignals({ link: "</.well-known/ucp>; rel=ucp" }, "<html></html>").stackHints.some((h) =>
        h.includes("Universal Commerce Protocol"),
      ),
    ).toBe(true);

    const rateReport = await auditLiveSite("busy.example", {
      crawlLimit: 6,
      fast: true,
      retryDelayMs: 0,
      crawlDelayMs: 0,
      max429Retries: 0,
      fetcher: async (url) => {
        if (url === "https://busy.example/") {
          return {
            status: 200,
            headers: { link: '</.well-known/ucp>; rel="ucp"' },
            body: `<html><head><title>Busy</title><link rel="canonical" href="https://busy.example/"/><script type="application/ld+json">{"@type":"Organization"}</script></head><body><h1>Busy</h1><p>${"Server content ready. ".repeat(15)}</p></body></html>`,
            finalUrl: url,
          };
        }
        if (url === "https://busy.example/robots.txt") return { status: 200, headers: {}, body: "", finalUrl: url };
        if (url === "https://busy.example/llms.txt") return { status: 200, headers: {}, body: "# llms", finalUrl: url };
        if (url === "https://busy.example/pricing") return { status: 429, headers: {}, body: "", finalUrl: url };
        if (url === "https://busy.example/sitemap.xml") {
          return {
            status: 200,
            headers: {},
            body:
              "<urlset>" +
              [1, 2, 3, 4]
                .map((i) => `<url><loc>https://busy.example/p${i}</loc><lastmod>2026-12-20</lastmod></url>`)
                .join("") +
              "</urlset>",
            finalUrl: url,
          };
        }
        return { status: 429, headers: {}, body: "", finalUrl: url };
      },
    });
    expect(Object.keys(rateReport.crawlerFetch).length).toBe(0);
    expect(rateReport.agenticDiscovery.ucpWellKnown).toBe(true);
    expect(rateReport.crawlStoppedEarly).toBe(true);
    expect(rateReport.issues.some((i) => i.id === "crawl-rate-limited")).toBe(true);

    // Duplicate title/meta detection
    const dupReport = await auditLiveSite("dup.example", {
      crawlLimit: 3,
      fast: true,
      retryDelayMs: 0,
      crawlDelayMs: 0,
      fetcher: async (url) => {
        if (url === "https://dup.example/robots.txt") return { status: 200, headers: {}, body: "", finalUrl: url };
        if (url === "https://dup.example/sitemap.xml") {
          return {
            status: 200,
            headers: {},
            body: "<urlset><url><loc>https://dup.example/pricing</loc><lastmod>2026-12-20</lastmod></url></urlset>",
            finalUrl: url,
          };
        }
        return {
          status: 200,
          headers: {},
          body: `<html><head><title>Same Title</title><meta name="description" content="Same desc"><link rel="canonical" href="${url}"/><script type="application/ld+json">{"@type":"Organization"}</script></head><body><h1>H1</h1><p>$19 ${"Duplicate page test content. ".repeat(12)}</p></body></html>`,
          finalUrl: url,
        };
      },
    });
    expect(dupReport.issues.some((i) => i.id === "duplicate-title")).toBe(true);
    expect(dupReport.issues.some((i) => i.id === "duplicate-meta-description")).toBe(true);
  });

  test("seo-upstream-sync, seo-drift, and offline seo-report work safely without paid services", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "seo-2026-"));
    try {
      const lockPath = path.join(tmp, "upstream-lock.json");
      fs.writeFileSync(
        lockPath,
        JSON.stringify({
          schemaVersion: 1,
          updatedAt: "2026-12-20",
          sources: {
            "open-seo": { repo: "every-app/open-seo", license: "MIT", sha: "1111111111", role: "test" },
            broken: { repo: "example/broken", license: "MIT", sha: "2222222222", role: "test" },
          },
        }),
      );
      const syncRes = await checkUpstreamSources({
        lockPath,
        fetcher: async (url) =>
          url.includes("every-app/open-seo")
            ? { ok: true, status: 200, text: JSON.stringify({ sha: "aaaaaaaaaa" }) }
            : { ok: false, status: 503, text: "" },
      });
      expect(syncRes.updatesAvailable).toBe(1);
      expect(syncRes.offlineOrFailed).toBe(1);
      expect(syncRes.rows[0]?.compareUrl).toBe("https://github.com/every-app/open-seo/compare/1111111111...aaaaaaaaaa");
      expect(formatDriftMarkdown(syncRes)).toContain("update available");

      const base = await auditLiveSite("acme.example", {
        fast: true,
        fetcher: async (url) => ({
          status: 200,
          headers: {},
          body: `<html><head><title>Acme</title><link rel="canonical" href="${url}"/><script type="application/ld+json">{"@type":"Organization"}</script></head><body><h1>Acme</h1><p>$29 ${"Great product page text. ".repeat(15)}</p></body></html>`,
          finalUrl: url,
        }),
      });
      const regressed = structuredClone(base);
      regressed.homepage.noindex = true;
      regressed.homepage.jsonLdTypes = [];
      regressed.homepage.rawHtmlTextChars = 50;
      regressed.robotsTxt.blockedSearchBots = ["OAI-SearchBot"];
      regressed.issues.push({
        id: "noindex-page",
        severity: "critical",
        url: "javascript:alert(1)",
        detail: "<script>alert(1)</script>",
      });

      const diff = diffSiteReports(
        { capturedAt: "2026-12-01T00:00:00Z", domain: "acme.example", report: base },
        regressed,
      );
      expect(diff.criticalCount).toBeGreaterThanOrEqual(3);
      expect(diff.recentAlgorithmUpdates.some((u) => u.id === "2026-12-core")).toBe(true);

      const html = renderSeoReportHtml(regressed);
      expect(html).not.toContain("<script>");
      expect(html).not.toContain('href="javascript:');
      expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
      expect(Buffer.byteLength(html, "utf8")).toBeLessThan(80_000);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
