import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(REPO_ROOT, "skills/agency/muse-content");
const read = (rel: string) => fs.readFileSync(path.join(CONTENT_DIR, rel), "utf8");

function assertContainsAll(content: string, needles: string[]): void {
  for (const needle of needles) {
    expect(content).toContain(needle);
  }
}

describe("muse-content copywriting upgrade (Threads + @dailycopywriting + X distillations)", () => {
  test("copy.md carries the 15-asset formula map, PDP exception, proof invariants, and craft rules", () => {
    const copy = read("references/copy.md");
    expect(copy).not.toContain("Advitation / Advantage");
    expect(copy).toContain("Agitation / Advantage");

    assertContainsAll(copy, [
      "PROBLEM-PROMISE-PROOF-BENEFITS-CTA",
      "WHAT IS IT → WILL IT FIT ME → WHEN DOES IT ARRIVE → WHAT IF I HATE IT",
      "FEATURE → BENEFIT → EMOTION → CTA",
      "KEYWORD → PAIN POINT → SOLUTION → CTA",
      "HOOK → INSIGHT → EXAMPLE → TAKEAWAY → CTA",
      "HOOK → PROBLEM → CURIOSITY → SOLUTION → CTA",
      "REMINDER → OBJECTION → PROOF → INCENTIVE → CTA",
      "ORIGIN → CHALLENGE → TURNING POINT → MISSION → VISION",
      "GREETING → EXPECTATION → VALUE → NEXT STEP",
      "REMINDER → BENEFIT → URGENCY → CTA",
      "PERSONALIZATION → PAIN → VALUE → PROOF → CTA",
      "PROBLEM → PROCESS → RESULT → PROOF → LESSON",
      "PROBLEM → PROOF OF PROBLEM → SOLUTION",
      "Compact ACC (short ads & cards)",
      "Direct-Response 9-Component Anatomy",
      "Audience Lifestyle & Customer-Journey Framing Matrix",
      "Lived-Moment Translation",
      "6 Tactical Copy Craft Rules",
      "Lead With the Best Part",
      "Use Your Customer's Language (VoC Mining)",
      "Tune 4 Binary Voice Sliders",
      "Upgrade Weak Verbs",
      "Frameworks Are Invisible Rails, Not Templates",
      "Positioning Before Tactics",
      "MAYA Principle",
      "12 Behavioral Persuasion Levers",
      "Never fake scarcity",
      "Inline Proof Placement",
      "Peer-Matched Proof",
      "One Consistent Proof Anchor Across the Journey",
      "Product-Page Return Friction Rule",
      "Cross-Journey Message Match",
      "Downstream Metric Rule",
      "https://www.threads.com/share/FUlc3CKYI",
      "@chasehunterdimond/post/DhkcPLzBF4g",
      "@dailycopywriting",
    ]);
  });

  test("email, case-study, launch, blog, audit, video, vsl, and ugc modes integrate distilled rules", () => {
    assertContainsAll(read("references/email.md"), [
      "GREETING → EXPECTATION → VALUE → NEXT STEP",
      "HOOK → STORY → INSIGHT → ACTION",
      "PERSONALIZATION → PAIN → VALUE → PROOF → CTA",
      "REMINDER → BENEFIT → URGENCY → CTA",
      "New customers → trust",
      "Existing customers → value",
      "Loyal customers → exclusivity",
      "proof anchor",
      "lead with the best part",
      "never skip proof",
    ]);

    assertContainsAll(read("references/case-study.md"), [
      "PROBLEM → PROCESS → RESULT → PROOF → LESSON",
      "peer-matched stories",
      "starting point right beside the result",
      "confounders",
      "one canonical proof anchor",
      "@daniljuk_dasha",
    ]);

    assertContainsAll(read("references/launch.md"), [
      "positioning before tactics",
      "zero fake scarcity",
      "new → trust",
      "existing → value",
      "loyal → exclusivity",
      "cross-journey message match and one proof anchor",
      "downstream conversion metric",
    ]);

    assertContainsAll(read("references/blog.md"), [
      "Lead With the Best Part",
      "inline proof directly next to claims",
      "VoC language",
      "4 binary voice sliders",
      "template sameness",
    ]);

    assertContainsAll(read("references/audit.md"), [
      "Conversion & Copywriting Gates",
      "Proof not skipped",
      "Proof placement & peer match",
      "Cross-journey message & proof-anchor match",
      "PDP buyer-friction sequence",
      "Case study baseline & confounders",
      "Authentic urgency/scarcity only",
      "Template sameness",
    ]);

    assertContainsAll(read("references/video.md"), [
      "HOOK → PROBLEM → CURIOSITY → SOLUTION → CTA",
      "lived moment or avoided friction",
      "single verified proof anchor",
    ]);

    assertContainsAll(read("references/vsl.md"), [
      "Proof of Problem",
      "peer-matched customer stories",
      "starting-point baseline beside the result",
      "authentic urgency/scarcity",
    ]);

    assertContainsAll(read("references/ugc.md"), [
      "peer-matched proof",
      "cross-journey message match",
      "authentic urgency only",
      "Lived-Moment & VoC Phrasing",
    ]);
  });

  test("SKILL.md preserves version 2.1.0 and 14 modes while adding conversion spine", () => {
    const skill = read("SKILL.md");
    expect(skill).toContain("version: 2.1.0");
    expect(skill.match(/^\|\s*\*\*[a-z-]+\*\*\s*\|/gm)?.length ?? 0).toBe(14);
    assertContainsAll(skill, [
      "positioning locked before tactics",
      "Proof is never skipped",
      "Cross-journey message match",
      "4-question buyer-friction sequence",
      "lived-moment outcomes",
      "template-sameness",
    ]);
  });

  test("ordered procedures in modified modes maintain unique sequential step numbers", () => {
    for (const rel of [
      "references/email.md",
      "references/case-study.md",
      "references/launch.md",
      "references/blog.md",
    ]) {
      const steps = read(rel)
        .split("\n")
        .map((line) => line.match(/^(\d+)\.\s/))
        .filter(Boolean)
        .map((match) => Number(match?.[1]));
      expect(steps.length, rel).toBeGreaterThan(0);
      expect(new Set(steps).size, rel).toBe(steps.length);
      expect(steps, rel).toEqual(steps.map((_, idx) => idx + 1));
    }
  });

  test("X batch 1 distillations land cleanly across muse-content modes", () => {
    assertContainsAll(read("references/copy.md"), [
      "12-Question Copy Brief",
      "8-Bucket VoC Matrix",
      "Market Sophistication Ladder",
      "Identity 3-Level Ladder",
      "7 Silent Buyer Questions",
      "Backward Induction Drafting Order",
      "The 10 Testable Behavioral Copy Laws",
      "Pratfall Effect",
      "Precision Effect",
      "Von Restorff (Swap Test)",
      "Harry Dry's 3 Line Tests",
      "AIDA Sentence-Labeling Edit",
      "Sell Out of the Alternatives",
    ]);

    assertContainsAll(read("references/email.md"), [
      "8-Job Sequence Spine",
      "Halbert's A-Pile rule",
      "backward induction",
      "copywriting bribes",
      "5-part structure",
    ]);

    assertContainsAll(read("references/case-study.md"), [
      "6-part business story beats",
      "Contrast Effect",
      "Pratfall Effect",
      "relive, don't report",
      "ugly exact numbers",
      "stack 3+ distinct proof receipts",
    ]);

    assertContainsAll(read("references/audit.md"), [
      "Harry Dry 3-Test & Swap Test",
      "AIDA sentence-label check",
      "Blind Skeptical `BUYER` Gate",
      "NEEDS INFO",
    ]);

    assertContainsAll(read("references/video.md"), [
      "speed to topic in 1–2s",
      "mute test",
      "second-best point first and best point second",
    ]);

    assertContainsAll(read("references/ugc.md"), ["mute test", "3 Nods Rule", "4.0–4.7★", "tiny exact first step"]);

    assertContainsAll(read("references/vsl.md"), [
      "ugly exact numbers",
      "Pratfall Effect",
      "real checkable reason",
      "outcome + timeline guarantee",
    ]);
  });

  test("X batch 2 distillations land cleanly across muse-content modes", () => {
    assertContainsAll(read("references/copy.md"), [
      "The 3 Cs of a Hook",
      "3 Ps Long-Form Intro",
      "15 Evergreen Hook Shapes",
      "Click-vs-Hold Diagnostic",
      "Landing-Page Hero & Above-the-Fold Field Guide (11 Proven Patterns)",
      "What/How + End-Result Split H1",
      "Challenge Question Above Button",
      '3-Step "How It Works"',
      "Hero PAS + Zero-Risk Microcopy",
      "Data-Backed Friction Reduction in H1",
      "Live Recency Demand Counter Above CTA",
      "Buzzword-to-Data Purge",
      "Clever AND Clear Visual Pun",
      "Bold Hook + Plain Category Explanation",
      "Interactive Claim-Your-Step CTA",
      "Customer Quote as Hero Subheadline",
      "High-Intent Ad Landing Page Minimalism (7-Block Paid-Traffic Order)",
      "7 Things to Delete Today",
      "1 Page Per Promise, Not Per Ad",
      "Mobile-Data Phone Test & Fix-Order Triage",
    ]);

    assertContainsAll(read("references/video.md"), [
      "non-redundant stacking",
      "5 visual hook techniques",
      "70/20/10 Format Testing",
      "Click-vs-Hold Diagnostic",
    ]);

    assertContainsAll(read("references/ugc.md"), ["non-redundant tri-layer stacking", "5 visual hook techniques"]);

    assertContainsAll(read("references/audit.md"), [
      "Ad-to-Page Minimalism & Fix-Order Triage",
      "7 deletions cleared",
      "mobile-data phone test",
    ]);
  });
});
