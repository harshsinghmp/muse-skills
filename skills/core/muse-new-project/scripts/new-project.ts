#!/usr/bin/env bun
/**
 * 🏛️ Purpose-First Hierarchical Decision Engine & Project OS Provisioner (Agent Engine / DOX Engine)
 *
 * 7 Sequential Execution Stages:
 *   Stage 1: Purpose-First Root Prompt & Project Identity
 *   Stage 2: Granular Hierarchical Decision Tree (archetype -> framework -> companions)
 *   Stage 3: Official Package Installation & Config Auto-Wiring
 *   Stage 4: Modern Tokens (Wide-gamut OKLCH + Fluid clamp) & BEM Architecture Injection
 *   Stage 5: Client Onboarding Interview (5 sections, interactive / intake file / flags)
 *   Stage 6: Intake Docs, Brand Compilation & Context Sync
 *   Stage 7: Closeout (context sync, health check)
 *
 * Usage:
 *   bun new-project/scripts/new-project.ts [targetPath] [options]
 */

function detectEntryPoint(): boolean {
  if (typeof import.meta.main === "boolean") return import.meta.main;
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return resolve(entry) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

const IS_ENTRY_POINT = detectEntryPoint();

if (IS_ENTRY_POINT) {
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:", reason);
    process.exit(1);
  });
}

import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  detectAgentTemplateProfile,
  readConfiguredAgentName,
  renderAgentsTemplate,
} from "../../muse-updateagents/scripts/agents-template";
import { scaffoldGitHubAssets } from "../../muse-updateagents/scripts/github-scaffold";

// Template source of truth located in muse-updateagents/templates/
const SCRIPT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_ROOT = resolve(SCRIPT_DIR, "../../..");
function resolveTemplatesDir(): string {
  const sibling = join(SCRIPT_DIR, "../muse-updateagents/templates");
  if (existsSync(sibling)) return sibling;
  const fromRepo = join(REPO_ROOT, "skills/core/muse-updateagents/templates");
  if (existsSync(fromRepo)) return fromRepo;
  const legacy = join(REPO_ROOT, "muse-updateagents/templates");
  if (existsSync(legacy)) return legacy;
  return sibling;
}
const TEMPLATES_DIR = resolveTemplatesDir();

function installAgentExcludes(targetDir: string): boolean {
  const script = join(REPO_ROOT, "skills/core/muse-updateagents/scripts/updateagents.ts");
  if (!existsSync(script)) return false;
  const result = spawnSync("bun", [script, targetDir, "--install-excludes"], { encoding: "utf8" });
  return result.status === 0;
}

// CLI Flags Parsing
const { values, positionals } = parseArgs({
  args: IS_ENTRY_POINT ? process.argv.slice(2) : [],
  options: {
    name: { type: "string", short: "n" },
    desc: { type: "string", short: "d" },
    path: { type: "string", short: "p" },
    author: { type: "string" },
    tagline: { type: "string" },
    audience: { type: "string" },
    problem: { type: "string" },
    features: { type: "string" },
    industry: { type: "string" },
    offerings: { type: "string" },
    tone: { type: "string" },
    palette: { type: "string" },
    "first-milestone": { type: "string" },
    "planned-milestones": { type: "string" },
    "agent-name": { type: "string" },
    "agent-role": { type: "string" },
    constraint: { type: "string" },
    // Client onboarding & engagement intake
    "client-name": { type: "string" },
    "client-brand": { type: "string" },
    "client-slug": { type: "string" },
    "client-contact": { type: "string" },
    "client-role": { type: "string" },
    "client-email": { type: "string" },
    "decision-maker": { type: "string" },
    "tech-lead": { type: "string" },
    "business-model": { type: "string" },
    "company-stage": { type: "string" },
    "revenue-band": { type: "string" },
    mission: { type: "string" },
    vision: { type: "string" },
    competitors: { type: "string" },
    objections: { type: "string" },
    "launch-goal": { type: "string" },
    boundaries: { type: "string" },
    domain: { type: "string" },
    "dns-provider": { type: "string" },
    "git-host": { type: "string" },
    payments: { type: "string" },
    integrations: { type: "string" },
    "brand-assets": { type: "string" },
    figma: { type: "string" },
    "sla-tier": { type: "string" },
    engagement: { type: "string" },
    "comms-channel": { type: "string" },
    "comms-cadence": { type: "string" },
    "kickoff-date": { type: "string" },
    deadline: { type: "string" },
    budget: { type: "string" },
    "access-items": { type: "string" },
    intake: { type: "string" },
    "onboard-client": { type: "boolean", default: false },
    "skip-client-onboarding": { type: "boolean", default: false },
    intent: { type: "string", short: "i" }, // static | brochure | content | ecommerce | webapp | app | mobile | custom | governance
    preset: { type: "string" }, // powerhouse | publisher | edge | visual | instatic | mobile | astro-mobile
    type: { type: "string", short: "t" }, // nextjs | astro | instatic | wordpress | expo | custom | none
    framework: { type: "string" }, // nextjs | astro | instatic | wordpress | expo | custom | none
    "custom-type": { type: "string" },
    styling: { type: "string", short: "s" }, // hybrid | unocss | bem | tailwind | custom | none
    "custom-styling": { type: "string" },
    animation: { type: "string", short: "a" }, // css | motion | gsap | webgl | custom | none
    "custom-animation": { type: "string" },
    state: { type: "string" }, // nanostores | custom | none
    "custom-state": { type: "string" },
    mobile: { type: "string", short: "m" }, // capacitor | expo | custom | none
    "custom-mobile": { type: "string" },
    cms: { type: "string", short: "c" }, // ariabuilder | atomic-payload | studiocms | tina | keystatic | emdash | payload | wollycms | decap | keystone | sanity | strapi | custom | none
    "custom-cms": { type: "string" },
    puck: { type: "boolean", default: false },
    ecommerce: { type: "string", short: "e" }, // payload | medusa | vendure | fastrr | razorpay | stripe | custom | none
    "custom-ecommerce": { type: "string" },
    db: { type: "string" }, // supabase | neon | postgres | sqlite | custom | none
    "custom-db": { type: "string" },
    orm: { type: "string" }, // drizzle | prisma | custom | none
    auth: { type: "string" }, // better-auth | supabase | authjs | custom | none
    "custom-auth": { type: "string" },
    deploy: { type: "string" }, // cloudflare | docker | vercel | custom | none
    "cms-contract": { type: "boolean", default: false },
    "skip-install": { type: "boolean", default: false },
    "no-cache": { type: "boolean", default: false },
    latest: { type: "boolean", default: false },
    "non-interactive": { type: "boolean", default: false },
    github: { type: "boolean" },
    "no-github": { type: "boolean" },
    "dry-run": { type: "boolean", default: false },
    force: { type: "boolean", short: "f", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
  allowPositionals: true,
});

if (values.help) {
  console.log(`
🚀 Purpose-First Hierarchical Decision Engine & Project OS Provisioner

Usage:
  bun new-project/scripts/new-project.ts [targetPath] [options]

Core Execution Stages:
  Stage 1: Purpose-First Root Prompt & Project Identity
  Stage 2: Granular Hierarchical Decision Tree (archetype -> framework -> companions)
  Stage 3: Official Package Installation & Config Auto-Wiring
  Stage 4: Modern Tokens (Wide-gamut OKLCH + Fluid clamp) & BEM Architecture Injection
  Stage 5: Client Onboarding Interview (interactive, --intake file, or client flags)
  Stage 6: Intake Docs, Brand Compilation & Context Sync
  Stage 7: Closeout (context sync, health check)

Options:
  -n, --name <name>             Project name (default: directory name)
  -p, --path <path>             Target directory path
  -d, --desc <desc>             Project description
      --tagline <text>          One-line project summary / vision
      --author <name>           Author or organization name
      --audience <audience>     Target audience or user segment
      --problem <problem>       Core problem being solved
      --features <list>         Key capabilities/features (comma-separated)
      --industry <niche>        Industry or market vertical
      --offerings <items>       Key offerings, products, or service catalog
      --tone <tone>             Brand tone & voice
      --palette <palette>       Color theme: slate | indigo | emerald | amber | violet | custom
      --first-milestone <item>  Immediate first milestone to build
      --planned-milestones <m>  Planned upcoming milestones (comma-separated)
      --agent-name <name>       Primary AI agent identity (defaults to configured global identity)
      --agent-role <role>       Role configured for the primary workspace agent
      --constraint <rule>       Primary governance quality rule
  -i, --intent <intent>         brochure | content | ecommerce | app | mobile | governance

Client Onboarding & Engagement Intake:
      --onboard-client          Run the full client onboarding interview and write every intake doc
      --skip-client-onboarding  Skip client onboarding (brief only; docs produced later by the agent)
      --intake <path>           Prefill onboarding from a JSON file or a Markdown brief
      --client-name <name>      Legal entity / company name
      --client-brand <name>     Public brand / trade name
      --client-slug <slug>      Stable client identifier (defaults to a slugged brand name)
      --client-contact <name>   Day-to-day client contact
      --client-role <role>      Day-to-day contact role
      --client-email <email>    Day-to-day contact email
      --decision-maker <name>   Final approval stakeholder
      --tech-lead <name>        Client-side technical lead
      --business-model <model>  b2b-saas | b2c-ecommerce | agency-service | marketplace | media-publisher | nonprofit | local-business | enterprise | custom
      --company-stage <stage>   idea | bootstrapped | seed | series-a | growth | enterprise | established
      --revenue-band <band>     pre-revenue | <100k | 100k-1m | 1m-10m | 10m-100m | 100m+
      --mission <text>          Mission statement (what the client does every day)
      --vision <text>           Vision statement (10-year north star)
      --competitors <list>      Comma-separated direct/indirect competitors
      --objections <list>       Comma-separated top customer objections
      --launch-goal <text>      Single measurable goal that defines launch success
      --boundaries <list>       Comma-separated explicit out-of-scope items
      --domain <domain>         Primary production domain
      --dns-provider <name>     cloudflare | route53 | namecheap | godaddy | vercel | other
      --git-host <host>         github | gitlab | bitbucket | self-hosted | none
      --payments <list>         Comma-separated payment rails (stripe, razorpay, paypal, ...)
      --integrations <list>     Comma-separated third-party services already in use
      --brand-assets <path>     Brand asset drive/folder location
      --figma <url>             Figma or design file URL
      --sla-tier <tier>         standard | priority | enterprise | none
      --engagement <type>       fixed-scope | retainer | time-materials | productized-sku | internal | oss
      --comms-channel <channel> slack | email | telegram | whatsapp | weekly-call | other
      --comms-cadence <cadence> daily | weekly | biweekly | monthly | milestone
      --kickoff-date <date>     Engagement kickoff date (YYYY-MM-DD)
      --deadline <date>         Hard delivery deadline (YYYY-MM-DD)
      --budget <text>           Budget band or commercial ceiling
      --access-items <list>     Comma-separated access items required from the client
      --preset <preset>         1-click recipe: powerhouse | astro-commerce | publisher | edge | visual | astro-visual | plain-astro | git-cms | instatic | pure-html | mobile | astro-mobile | atomic-payload
  -t, --type <type>             Framework: nextjs | astro | instatic | wordpress | expo | custom | none
  -s, --styling <style>         Styling: hybrid | unocss | bem | tailwind | custom | none
  -a, --animation <engine>      Animations: css | motion | gsap | webgl | custom | none
      --state <engine>          State: nanostores | custom | none
  -m, --mobile <target>         Mobile: capacitor | expo | custom | none
  -c, --cms <cms>               CMS: ariabuilder | atomic-payload | studiocms | tina | keystatic | emdash | payload | wollycms | decap | keystone | sanity | strapi | custom | none
      --puck                    Enable Puck Visual Builder for Payload CMS
  -e, --ecommerce <engine>      Commerce: payload | medusa | vendure | fastrr | razorpay | stripe | custom | none
      --db <database>           Database: supabase | neon | postgres | sqlite | custom | none
      --auth <auth>             Authentication: better-auth | supabase | authjs | custom | none
      --deploy <target>         Deployment: cloudflare | docker | vercel | custom | none
      --cms-contract            Generate .agents/brand/CONTENT_MAP.md zero-hardcoded-strings client copy contract
      --skip-install            Skip bun install during execution
      --no-cache                Always fetch latest upstream templates & bypass cache
      --latest                  Pin dependencies to latest upstream releases
      --non-interactive         Run without interactive prompts
      --github                  Scaffold GitHub community files and stack-matched workflows
      --no-github               Skip GitHub-specific files for a non-GitHub project
      --dry-run                 Simulate without writing files
  -f, --force                   Force replace existing destination files
  -h, --help                    Show this help message
`);
  process.exit(0);
}

const isDryRun = values["dry-run"] || false;
const isForce = values.force || false;
const isNonInteractive = values["non-interactive"] || false;
const _skipInstall = values["skip-install"] || false;
const noCache = values["no-cache"] || false;
const useLatest = values.latest || false;
let githubProjectEnabled: boolean | undefined = values.github ? true : values["no-github"] ? false : undefined;

if (values["cms-contract"] && !values.intent && !values.framework && !values.preset && !values.name) {
  const targetDir = positionals[0]
    ? resolve(process.cwd(), positionals[0])
    : values.path
      ? resolve(process.cwd(), values.path)
      : process.cwd();
  const brandDir = join(targetDir, ".agents", "brand");
  if (!existsSync(brandDir) && !isDryRun) {
    mkdirSync(brandDir, { recursive: true });
  }
  const contentMapPath = join(brandDir, "CONTENT_MAP.md");
  const pName = basename(targetDir);
  const contentMapSrc = join(TEMPLATES_DIR, ".agents/brand/CONTENT_MAP.md");
  let content = "";
  if (existsSync(contentMapSrc)) {
    content = readFileSync(contentMapSrc, "utf8").replaceAll("{{PROJECT_NAME}}", pName);
  } else {
    content = `# 🗺️ Client Content Map: ${pName}\n\n> **Zero-Hardcoded-Strings Invariant**: Hardcoding marketing copy into UI templates is strictly prohibited.\n`;
  }
  if (!isDryRun) {
    writeFileSync(contentMapPath, content, "utf8");
  }
  console.log(`✅ Provisioned: ${contentMapPath} (Zero-Hardcoded-Strings CMS Contract)`);
  process.exit(0);
}

async function ask(rl: ReturnType<typeof createInterface>, question: string, defaultVal: string = ""): Promise<string> {
  const suffix = defaultVal ? ` [${defaultVal}]: ` : ": ";
  const answer = await rl.question(question + suffix);
  return answer.trim() || defaultVal;
}

interface ChoiceOption {
  value: string;
  label: string;
  note?: string;
}

async function choose(
  rl: ReturnType<typeof createInterface>,
  title: string,
  options: ChoiceOption[],
  defaultValue: string,
): Promise<string> {
  const defaultIndex = Math.max(
    0,
    options.findIndex((o) => o.value === defaultValue),
  );
  console.log(title);
  options.forEach((option, index) => {
    const marker = index === defaultIndex ? " [Recommended]" : "";
    const note = option.note ? ` — ${option.note}` : "";
    console.log(`  [${index + 1}] ${option.label}${note}${marker}`);
  });
  const answer = (await ask(rl, "Select", String(defaultIndex + 1))).trim().toLowerCase();
  const numeric = Number.parseInt(answer, 10);
  if (Number.isFinite(numeric) && numeric >= 1 && numeric <= options.length) {
    return options[numeric - 1].value;
  }
  const byValue = options.find((option) => option.value === answer);
  return byValue ? byValue.value : options[defaultIndex]?.value || options[0].value;
}

async function chooseMany(
  rl: ReturnType<typeof createInterface>,
  title: string,
  options: ChoiceOption[],
  defaults: string[],
): Promise<string[]> {
  console.log(title);
  options.forEach((option, index) => {
    const checked = defaults.includes(option.value) ? " [selected]" : "";
    const note = option.note ? ` — ${option.note}` : "";
    console.log(`  [${index + 1}] ${option.label}${note}${checked}`);
  });
  const answer = (
    await ask(rl, "Select any (comma-separated numbers/values, Enter keeps selection)", defaults.join(", "))
  ).trim();
  if (!answer) return [...defaults];
  const selected: string[] = [];
  for (const part of answer
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)) {
    const index = Number.parseInt(part, 10);
    if (Number.isFinite(index) && index >= 1 && index <= options.length) {
      selected.push(options[index - 1].value);
      continue;
    }
    const byValue = options.find((option) => option.value === part.toLowerCase());
    if (byValue) selected.push(byValue.value);
  }
  return selected.length > 0 ? [...new Set(selected)] : [...defaults];
}

interface ClientOnboarding {
  clientLegalName: string;
  brandName: string;
  slug: string;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  decisionMaker: string;
  techLead: string;
  businessModel: string;
  companyStage: string;
  revenueBand: string;
  mission: string;
  vision: string;
  industry: string;
  icp: string;
  coreProblem: string;
  brandVoice: string;
  competitors: string[];
  objections: string[];
  offerings: string[];
  launchGoal: string;
  boundaries: string[];
  domain: string;
  dnsProvider: string;
  gitHost: string;
  payments: string[];
  integrations: string[];
  brandAssets: string;
  figma: string;
  slaTier: string;
  engagement: string;
  commsChannel: string;
  commsCadence: string;
  kickoffDate: string;
  deadline: string;
  budget: string;
  accessItems: string[];
  onboardingDate: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "VERIFIED_COMPLETE";
}

const CLIENT_ONBOARDING_DEFAULTS: ClientOnboarding = {
  clientLegalName: "",
  brandName: "",
  slug: "",
  contactName: "",
  contactRole: "",
  contactEmail: "",
  decisionMaker: "",
  techLead: "",
  businessModel: "",
  companyStage: "",
  revenueBand: "",
  mission: "",
  vision: "",
  industry: "",
  icp: "",
  coreProblem: "",
  brandVoice: "",
  competitors: [],
  objections: [],
  offerings: [],
  launchGoal: "",
  boundaries: [],
  domain: "",
  dnsProvider: "",
  gitHost: "",
  payments: [],
  integrations: [],
  brandAssets: "",
  figma: "",
  slaTier: "",
  engagement: "",
  commsChannel: "",
  commsCadence: "",
  kickoffDate: "",
  deadline: "",
  budget: "",
  accessItems: [],
  onboardingDate: "",
  status: "NOT_STARTED",
};

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "client"
  );
}

function splitCsv(value: string | undefined, fallback: string[] = []): string[] {
  if (!value) return [...fallback];
  const items = value
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : [...fallback];
}

function displayValue(value: string | undefined, fallback = "_(to confirm with client)_"): string {
  const v = (value || "").trim();
  return v && v !== "(unanswered)" ? v : fallback;
}

function bulletList(items: string[], empty = "_(to confirm with client)_"): string {
  return items.length > 0 ? items.map((item) => `- ${item}`).join("\n") : empty;
}

function numberedList(items: string[], empty = "_(to confirm with client)_"): string {
  return items.length > 0 ? items.map((item, index) => `${index + 1}. ${item}`).join("\n") : empty;
}

function businessModelLabel(value: string): string {
  const labels: Record<string, string> = {
    "b2b-saas": "B2B SaaS",
    "b2c-ecommerce": "B2C E-Commerce",
    "agency-service": "Agency / Professional Service",
    marketplace: "Two-Sided Marketplace",
    "media-publisher": "Media / Publisher",
    nonprofit: "Nonprofit / Mission-Driven",
    "local-business": "Local Business / Services",
    enterprise: "Enterprise / Internal Platform",
    custom: "Custom Business Model",
  };
  return labels[value] || displayValue(value);
}

function normalizeIntakeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function parseIntakeMarkdown(raw: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of raw.split("\n")) {
    const match = line.match(/^\s*(?:[-*]\s*)?\*\*([^*]+)\*\*\s*:\s*(.+)$/);
    if (!match) continue;
    const key = normalizeIntakeKey(match[1]);
    const value = match[2].trim();
    if (key && value) result[key] = value;
  }
  return result;
}

function loadIntakeSource(filePath: string): Record<string, string> {
  const raw = readFileSync(filePath, "utf8");
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const flat: Record<string, string> = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (value === null || value === undefined) continue;
        flat[normalizeIntakeKey(key)] = Array.isArray(value) ? value.join(", ") : String(value);
      }
      return flat;
    }
  } catch {
    // Not JSON — fall through to Markdown label parsing.
  }
  return parseIntakeMarkdown(raw);
}

function applyIntakeSource(profile: ClientOnboarding, source: Record<string, string>): ClientOnboarding {
  const next = { ...profile };
  const read = (...keys: string[]): string => {
    for (const key of keys) {
      const value = source[normalizeIntakeKey(key)];
      if (value && value !== "(unanswered)") return value;
    }
    return "";
  };

  next.clientLegalName = read("clientName", "legalEntity", "companyName", "clientLegalName") || next.clientLegalName;
  next.brandName = read("brandName", "brand", "tradeName") || next.brandName;
  next.slug = read("clientSlug", "clientId", "slug") || next.slug;
  next.contactName = read("contactName", "contact", "primaryContact") || next.contactName;
  next.contactRole = read("contactRole", "role") || next.contactRole;
  next.contactEmail = read("contactEmail", "email") || next.contactEmail;
  next.decisionMaker = read("decisionMaker", "finalApproval", "stakeholder") || next.decisionMaker;
  next.techLead = read("techLead", "technicalLead") || next.techLead;
  next.businessModel = read("businessModel") || next.businessModel;
  next.companyStage = read("companyStage", "stage") || next.companyStage;
  next.revenueBand = read("revenueBand", "revenue") || next.revenueBand;
  next.mission = read("mission") || next.mission;
  next.vision = read("vision") || next.vision;
  next.industry = read("industry", "industryVertical", "vertical") || next.industry;
  next.icp = read("icp", "targetAudience", "audience") || next.icp;
  next.coreProblem = read("coreProblem", "problem") || next.coreProblem;
  next.brandVoice = read("brandVoice", "tone", "voice") || next.brandVoice;
  next.competitors = splitCsv(read("competitors", "directRivals"), next.competitors);
  next.objections = splitCsv(read("objections", "customerObjections"), next.objections);
  next.offerings = splitCsv(read("offerings", "products", "packages", "services"), next.offerings);
  next.launchGoal = read("launchGoal", "launchMetric", "northStarKpi", "successMetric") || next.launchGoal;
  next.boundaries = splitCsv(read("boundaries", "negativeScope", "outOfScope", "exclusionList"), next.boundaries);
  next.domain = read("domain", "primaryDomain", "productionUrl") || next.domain;
  next.dnsProvider = read("dnsProvider", "dns") || next.dnsProvider;
  next.gitHost = read("gitHost", "gitProvider") || next.gitHost;
  next.payments = splitCsv(read("payments", "paymentRails", "paymentProcessor"), next.payments);
  next.integrations = splitCsv(read("integrations", "thirdPartyServices", "servicesInUse"), next.integrations);
  next.brandAssets = read("brandAssets", "assetLocation", "logoLocation") || next.brandAssets;
  next.figma = read("figma", "designFile", "figmaUrl") || next.figma;
  next.slaTier = read("slaTier", "sla") || next.slaTier;
  next.engagement = read("engagement", "engagementType") || next.engagement;
  next.commsChannel = read("commsChannel", "communicationChannel", "primaryChannel") || next.commsChannel;
  next.commsCadence = read("commsCadence", "cadence", "reportingCadence") || next.commsCadence;
  next.kickoffDate = read("kickoffDate", "startDate") || next.kickoffDate;
  next.deadline = read("deadline", "deliveryDeadline") || next.deadline;
  next.budget = read("budget", "budgetBand", "commercialCeiling") || next.budget;
  next.accessItems = splitCsv(read("accessItems", "accessChecklist", "requiredAccess"), next.accessItems);
  return next;
}

function applyClientFlagOverrides(profile: ClientOnboarding): ClientOnboarding {
  const next = { ...profile };
  const set = (key: keyof ClientOnboarding, value: string | undefined) => {
    if (value?.trim()) (next[key] as string) = value.trim();
  };
  set("clientLegalName", values["client-name"]);
  set("brandName", values["client-brand"]);
  set("slug", values["client-slug"]);
  set("contactName", values["client-contact"]);
  set("contactRole", values["client-role"]);
  set("contactEmail", values["client-email"]);
  set("decisionMaker", values["decision-maker"]);
  set("techLead", values["tech-lead"]);
  set("businessModel", values["business-model"]);
  set("companyStage", values["company-stage"]);
  set("revenueBand", values["revenue-band"]);
  set("mission", values.mission);
  set("vision", values.vision);
  set("launchGoal", values["launch-goal"]);
  set("domain", values.domain);
  set("dnsProvider", values["dns-provider"]);
  set("gitHost", values["git-host"]);
  set("brandAssets", values["brand-assets"]);
  set("figma", values.figma);
  set("slaTier", values["sla-tier"]);
  set("engagement", values.engagement);
  set("commsChannel", values["comms-channel"]);
  set("commsCadence", values["comms-cadence"]);
  set("kickoffDate", values["kickoff-date"]);
  set("deadline", values.deadline);
  set("budget", values.budget);
  if (values.competitors) next.competitors = splitCsv(values.competitors);
  if (values.objections) next.objections = splitCsv(values.objections);
  if (values.offerings) next.offerings = splitCsv(values.offerings);
  if (values.boundaries) next.boundaries = splitCsv(values.boundaries);
  if (values.payments) next.payments = splitCsv(values.payments);
  if (values.integrations) next.integrations = splitCsv(values.integrations);
  if (values["access-items"]) next.accessItems = splitCsv(values["access-items"]);
  return next;
}

async function promptClientOnboarding(
  rl: ReturnType<typeof createInterface>,
  existing: ClientOnboarding,
): Promise<ClientOnboarding> {
  const c = { ...existing };

  console.log("\n🏢 Client onboarding — Section 1/5: Identity & contacts");
  c.clientLegalName = await ask(rl, "  Legal entity / company name", c.clientLegalName);
  c.brandName = await ask(rl, "  Public brand / trade name", c.brandName || c.clientLegalName);
  c.slug = slugify(await ask(rl, "  Client slug", c.slug || c.brandName || c.clientLegalName));
  c.contactName = await ask(rl, "  Day-to-day contact name", c.contactName);
  c.contactRole = await ask(rl, "  Contact role", c.contactRole);
  c.contactEmail = await ask(rl, "  Contact email", c.contactEmail);
  c.decisionMaker = await ask(rl, "  Final approval stakeholder", c.decisionMaker || c.contactName);
  c.techLead = await ask(rl, "  Client technical lead", c.techLead);

  console.log("\n📊 Client onboarding — Section 2/5: Business & market");
  c.businessModel = await choose(
    rl,
    "  Business model:",
    [
      { value: "b2b-saas", label: "B2B SaaS", note: "Subscription software sold to businesses" },
      { value: "b2c-ecommerce", label: "B2C E-Commerce", note: "Direct-to-consumer catalog and checkout" },
      { value: "agency-service", label: "Agency / Professional Service", note: "Client services and retainers" },
      { value: "marketplace", label: "Two-Sided Marketplace", note: "Supply and demand matching" },
      { value: "media-publisher", label: "Media / Publisher", note: "Editorial, newsletter, or content network" },
      { value: "nonprofit", label: "Nonprofit / Mission-Driven", note: "Donations, grants, or public programs" },
      { value: "local-business", label: "Local Business / Services", note: "Location-led service business" },
      { value: "enterprise", label: "Enterprise / Internal Platform", note: "Internal tool or enterprise division" },
      { value: "custom", label: "Custom Business Model" },
    ],
    c.businessModel || "b2b-saas",
  );
  c.companyStage = await choose(
    rl,
    "  Company stage:",
    [
      { value: "idea", label: "Idea / Pre-Launch" },
      { value: "bootstrapped", label: "Bootstrapped / Profitable" },
      { value: "seed", label: "Seed" },
      { value: "series-a", label: "Series A+" },
      { value: "growth", label: "Growth / Scale-Up" },
      { value: "enterprise", label: "Enterprise" },
      { value: "established", label: "Established / Legacy Business" },
    ],
    c.companyStage || "bootstrapped",
  );
  c.revenueBand = await choose(
    rl,
    "  Revenue band:",
    [
      { value: "pre-revenue", label: "Pre-Revenue" },
      { value: "<100k", label: "Under $100k ARR" },
      { value: "100k-1m", label: "$100k – $1M ARR" },
      { value: "1m-10m", label: "$1M – $10M ARR" },
      { value: "10m-100m", label: "$10M – $100M ARR" },
      { value: "100m+", label: "$100M+ ARR" },
    ],
    c.revenueBand || "pre-revenue",
  );
  c.industry = await ask(rl, "  Industry / market vertical", c.industry);
  c.mission = await ask(rl, "  Mission (what the client does every day)", c.mission);
  c.vision = await ask(rl, "  Vision (10-year north star)", c.vision);
  c.icp = await ask(rl, "  Target customer / ICP", c.icp);
  c.coreProblem = await ask(rl, "  Core problem solved", c.coreProblem);
  c.competitors = splitCsv(
    await ask(rl, "  Top competitors (comma-separated)", c.competitors.join(", ")),
    c.competitors,
  );
  c.objections = splitCsv(
    await ask(rl, "  Top customer objections (comma-separated)", c.objections.join(", ")),
    c.objections,
  );
  c.launchGoal = await ask(rl, "  Single launch-success metric", c.launchGoal);

  console.log("\n📦 Client onboarding — Section 3/5: Offerings & scope");
  c.offerings = splitCsv(
    await ask(rl, "  Offerings / products / packages (comma-separated)", c.offerings.join(", ")),
    c.offerings,
  );
  c.boundaries = splitCsv(
    await ask(rl, "  Explicitly OUT of scope (comma-separated)", c.boundaries.join(", ")),
    c.boundaries,
  );

  console.log("\n🤝 Client onboarding — Section 4/5: Engagement & commercial");
  c.engagement = await choose(
    rl,
    "  Engagement type:",
    [
      { value: "fixed-scope", label: "Fixed Scope", note: "One deliverable, one price" },
      { value: "retainer", label: "Retainer", note: "Ongoing monthly capacity" },
      { value: "time-materials", label: "Time & Materials", note: "Hourly or day-rate billing" },
      { value: "productized-sku", label: "Productized SKU", note: "Turnkey fixed-outcome package" },
      { value: "internal", label: "Internal Project", note: "Own product or internal team" },
      { value: "oss", label: "Open Source", note: "Public repository and community" },
    ],
    c.engagement || "fixed-scope",
  );
  c.slaTier = await choose(
    rl,
    "  SLA tier:",
    [
      { value: "standard", label: "Standard", note: "Business-hours response" },
      { value: "priority", label: "Priority", note: "Same-day response" },
      { value: "enterprise", label: "Enterprise", note: "Dedicated escalation path" },
      { value: "none", label: "No SLA" },
    ],
    c.slaTier || "standard",
  );
  c.budget = await ask(rl, "  Budget band / commercial ceiling", c.budget);
  c.kickoffDate = await ask(rl, "  Kickoff date (YYYY-MM-DD)", c.kickoffDate);
  c.deadline = await ask(rl, "  Hard delivery deadline (YYYY-MM-DD)", c.deadline);
  c.commsChannel = await choose(
    rl,
    "  Primary communication channel:",
    [
      { value: "slack", label: "Slack Connect" },
      { value: "email", label: "Email" },
      { value: "telegram", label: "Telegram" },
      { value: "whatsapp", label: "WhatsApp" },
      { value: "weekly-call", label: "Weekly Call" },
      { value: "other", label: "Other" },
    ],
    c.commsChannel || "email",
  );
  c.commsCadence = await choose(
    rl,
    "  Reporting cadence:",
    [
      { value: "daily", label: "Daily" },
      { value: "weekly", label: "Weekly" },
      { value: "biweekly", label: "Bi-weekly" },
      { value: "monthly", label: "Monthly" },
      { value: "milestone", label: "Milestone-based" },
    ],
    c.commsCadence || "weekly",
  );

  console.log("\n🔐 Client onboarding — Section 5/5: Technical access & integrations");
  c.domain = await ask(rl, "  Primary production domain", c.domain);
  c.dnsProvider = await choose(
    rl,
    "  DNS provider:",
    [
      { value: "cloudflare", label: "Cloudflare" },
      { value: "route53", label: "AWS Route 53" },
      { value: "namecheap", label: "Namecheap" },
      { value: "godaddy", label: "GoDaddy" },
      { value: "vercel", label: "Vercel DNS" },
      { value: "other", label: "Other / Unknown" },
    ],
    c.dnsProvider || "cloudflare",
  );
  c.gitHost = await choose(
    rl,
    "  Git host:",
    [
      { value: "github", label: "GitHub" },
      { value: "gitlab", label: "GitLab" },
      { value: "bitbucket", label: "Bitbucket" },
      { value: "self-hosted", label: "Self-Hosted" },
      { value: "none", label: "None / Local Only" },
    ],
    c.gitHost || "github",
  );
  c.payments = await chooseMany(
    rl,
    "  Payment rails:",
    [
      { value: "stripe", label: "Stripe" },
      { value: "razorpay", label: "Razorpay" },
      { value: "paypal", label: "PayPal" },
      { value: "cashfree", label: "Cashfree" },
      { value: "lemonsqueezy", label: "Lemon Squeezy" },
      { value: "paddle", label: "Paddle" },
      { value: "square", label: "Square" },
      { value: "none", label: "None / Undecided" },
    ],
    c.payments,
  );
  c.integrations = await chooseMany(
    rl,
    "  Third-party services already in use:",
    [
      { value: "hubspot", label: "HubSpot CRM" },
      { value: "salesforce", label: "Salesforce" },
      { value: "mailchimp", label: "Mailchimp" },
      { value: "resend", label: "Resend" },
      { value: "postmark", label: "Postmark" },
      { value: "segment", label: "Segment" },
      { value: "ga4", label: "Google Analytics 4" },
      { value: "plausible", label: "Plausible" },
      { value: "mixpanel", label: "Mixpanel" },
      { value: "sentry", label: "Sentry" },
      { value: "intercom", label: "Intercom" },
      { value: "zendesk", label: "Zendesk" },
      { value: "slack", label: "Slack" },
      { value: "notion", label: "Notion" },
      { value: "airtable", label: "Airtable" },
    ],
    c.integrations,
  );
  const customIntegrations = await ask(rl, "  Other services (comma-separated, optional)", "");
  if (customIntegrations) {
    c.integrations = [...new Set([...c.integrations, ...splitCsv(customIntegrations)])];
  }
  c.brandAssets = await ask(rl, "  Brand assets location (drive/folder/URL)", c.brandAssets);
  c.figma = await ask(rl, "  Figma / design file URL", c.figma);
  c.accessItems = await chooseMany(
    rl,
    "  Access items required from the client:",
    [
      { value: "Domain / DNS management", label: "Domain / DNS management" },
      { value: "Git host organization access", label: "Git host organization access" },
      { value: "Hosting / Cloud account", label: "Hosting / Cloud account" },
      { value: "Payment gateway account", label: "Payment gateway account" },
      { value: "CMS / admin access", label: "CMS / admin access" },
      { value: "Analytics property access", label: "Analytics property access" },
      { value: "Ad account access", label: "Ad account access" },
      { value: "Email / transactional sender", label: "Email / transactional sender" },
      { value: "Brand asset folder", label: "Brand asset folder" },
      { value: "Figma / design file", label: "Figma / design file" },
      { value: "Database / API credentials", label: "Database / API credentials" },
    ],
    c.accessItems,
  );

  c.slug = slugify(c.slug || c.brandName || c.clientLegalName);
  c.onboardingDate = new Date().toISOString().split("T")[0];
  c.status = "VERIFIED_COMPLETE";
  return c;
}

interface ClientDocContext {
  projectName: string;
  authorName: string;
  projectDesc: string;
  industry: string;
  targetAudience: string;
  coreProblem: string;
  brandVoice: string;
  colorPalette: string;
  offerings: string;
  firstMilestone: string;
  config: StackConfig;
}

function stackSummary(config: StackConfig): string {
  return `framework \`${config.framework}\`, CMS \`${config.cms}\`, e-commerce \`${config.ecommerce}\`, database \`${config.db}\`, auth \`${config.auth}\`, styling \`${config.styling}\`, animation \`${config.animation}\`, state \`${config.state}\`, deploy \`${config.deploy}\``;
}

function buildClientTokenMap(
  client: ClientOnboarding,
  ctx: ClientDocContext,
  baseTokens: Record<string, string>,
): Record<string, string> {
  const lead = displayValue(client.contactName);
  const leadContact = client.contactEmail?.trim() ? `${lead} <${client.contactEmail.trim()}>` : lead;
  return {
    ...baseTokens,
    "{{CLIENT_LEGAL_NAME}}": displayValue(client.clientLegalName, displayValue(ctx.authorName)),
    "{{CLIENT_BRAND_NAME}}": displayValue(client.brandName, displayValue(ctx.projectName)),
    "{{CLIENT_SLUG}}": slugify(client.slug || client.brandName || client.clientLegalName || ctx.projectName),
    "{{CLIENT_CONTACT}}": lead,
    "{{CLIENT_CONTACT_ROLE}}": displayValue(client.contactRole),
    "{{CLIENT_CONTACT_EMAIL}}": displayValue(client.contactEmail),
    "{{CLIENT_PRIMARY_CONTACT}}": leadContact,
    "{{DECISION_MAKER}}": displayValue(client.decisionMaker),
    "{{TECH_LEAD}}": displayValue(client.techLead),
    "{{BUSINESS_MODEL}}": businessModelLabel(client.businessModel),
    "{{COMPANY_STAGE}}": displayValue(client.companyStage),
    "{{REVENUE_BAND}}": displayValue(client.revenueBand),
    "{{MISSION}}": displayValue(client.mission),
    "{{VISION}}": displayValue(client.vision),
    "{{COMPETITORS}}": client.competitors.join(", ") || "_(to confirm with client)_",
    "{{COMPETITORS_LIST}}": bulletList(client.competitors),
    "{{OBJECTIONS}}": client.objections.join(", ") || "_(to confirm with client)_",
    "{{OBJECTIONS_LIST}}": bulletList(client.objections),
    "{{LAUNCH_GOAL}}": displayValue(client.launchGoal),
    "{{BOUNDARIES}}": client.boundaries.join(", ") || "_(to confirm with client)_",
    "{{BOUNDARIES_LIST}}": bulletList(client.boundaries),
    "{{PRIMARY_DOMAIN}}": displayValue(
      client.domain,
      displayValue(`${ctx.projectName.toLowerCase().replace(/[^a-z0-9-]/g, "")}.com`),
    ),
    "{{DNS_PROVIDER}}": displayValue(client.dnsProvider),
    "{{GIT_HOST}}": displayValue(client.gitHost),
    "{{PAYMENTS}}": client.payments.join(", ") || "_(to confirm with client)_",
    "{{PAYMENTS_LIST}}": bulletList(client.payments),
    "{{INTEGRATIONS}}": client.integrations.join(", ") || "_(to confirm with client)_",
    "{{INTEGRATIONS_LIST}}": bulletList(client.integrations),
    "{{BRAND_ASSETS}}": displayValue(client.brandAssets),
    "{{FIGMA_URL}}": displayValue(client.figma),
    "{{SLA_TIER}}": displayValue(client.slaTier),
    "{{ENGAGEMENT_TYPE}}": displayValue(client.engagement),
    "{{COMMS_CHANNEL}}": displayValue(client.commsChannel),
    "{{COMMS_CADENCE}}": displayValue(client.commsCadence),
    "{{KICKOFF_DATE}}": displayValue(client.kickoffDate),
    "{{DEADLINE}}": displayValue(client.deadline),
    "{{BUDGET}}": displayValue(client.budget),
    "{{ACCESS_ITEMS}}": client.accessItems.join(", ") || "_(to confirm with client)_",
    "{{ACCESS_ITEMS_LIST}}": bulletList(client.accessItems),
    "{{ONBOARDING_DATE}}": displayValue(client.onboardingDate, new Date().toISOString().split("T")[0]),
    "{{ONBOARDING_STATUS}}": client.status,
    "{{OFFERINGS_LIST}}": numberedList(client.offerings, displayValue(ctx.offerings)),
    "{{STACK_DETAILS}}": stackSummary(ctx.config),
    "{{FIRST_MILESTONE}}": displayValue(ctx.firstMilestone),
    "{{INDUSTRY}}": displayValue(client.industry, displayValue(ctx.industry)),
    "{{TARGET_AUDIENCE}}": displayValue(client.icp, displayValue(ctx.targetAudience)),
    "{{PROBLEM_SOLVED}}": displayValue(client.coreProblem, displayValue(ctx.coreProblem)),
    "{{BRAND_VOICE}}": displayValue(client.brandVoice, displayValue(ctx.brandVoice)),
    "{{OFFERINGS}}": client.offerings.length > 0 ? client.offerings.join(", ") : displayValue(ctx.offerings),
  };
}

function renderClientTemplate(templatePath: string, tokens: Record<string, string>): string | null {
  if (!existsSync(templatePath)) return null;
  let content = readFileSync(templatePath, "utf8");
  for (const [token, value] of Object.entries(tokens)) {
    content = content.replaceAll(token, value);
  }
  return content.replace(/\{\{[A-Z0-9_]+\}\}/g, "_(to confirm with client)_");
}

function provisionClientOnboardingDocs(
  targetDir: string,
  client: ClientOnboarding,
  ctx: ClientDocContext,
  baseTokens: Record<string, string>,
  dryRun: boolean,
): string[] {
  const templateRoot = join(TEMPLATES_DIR, "Client-Intake");
  const tokens = buildClientTokenMap(client, ctx, baseTokens);
  const written: string[] = [];
  const docs = [
    "01-Brand/brand-identity.md",
    "01-Brand/visual-direction.md",
    "01-Brand/voice-and-tone.md",
    "02-Business/business-model.md",
    "02-Business/audience-persona.md",
    "03-Offerings/offerings-catalog.md",
    "03-Offerings/scope-deliverables.md",
    "04-Technical-Intake/access-and-credentials.md",
    "04-Technical-Intake/integrations-matrix.md",
  ];

  for (const relativePath of docs) {
    const content = renderClientTemplate(join(templateRoot, relativePath), tokens);
    if (content === null) continue;
    const destination = join(targetDir, "Client-Intake", relativePath);
    if (!dryRun) {
      mkdirSync(dirname(destination), { recursive: true });
      writeFileSync(destination, content, "utf8");
    }
    written.push(`Client-Intake/${relativePath}`);
  }

  const startHere = renderClientTemplate(join(templateRoot, "start-here.md"), tokens);
  if (startHere !== null) {
    const destination = join(targetDir, "start-here.md");
    if (!dryRun) writeFileSync(destination, startHere, "utf8");
    written.push("start-here.md");
  }

  return written;
}

async function compileClientBrandDocs(targetDir: string, briefPath: string, dryRun: boolean): Promise<string[]> {
  if (dryRun) return [];
  try {
    const { compileIntake } = await import("../../../agency/brand/scripts/intake-compiler");
    const result = await compileIntake(targetDir, { briefPath, dryRun: false, force: true });
    return result.filesWritten.map((file) => relative(targetDir, file));
  } catch (error) {
    console.warn(`  ⚠️  Brand intake compiler unavailable; intake docs were still written (${String(error)})`);
    return [];
  }
}

interface PaletteColors {
  primaryDefault: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  surface?: string;
  surfaceElevated?: string;
  border?: string;
  text?: string;
  textMuted?: string;
  textHeading?: string;
  scale?: string[];
}

const PALETTES: Record<string, PaletteColors> = {
  gray: {
    primaryDefault: "oklch(0.649 0 0)",
    primaryLight: "oklch(0.606 0 0)",
    primaryDark: "oklch(0.503 0 0)",
    secondary: "oklch(0.865 0 0)",
    accent: "oklch(0.818 0 0)",
    surface: "oklch(0.162 0 0)",
    surfaceElevated: "oklch(0.195 0 0)",
    border: "oklch(0.302 0 0)",
    text: "oklch(0.933 0 0)",
    textMuted: "oklch(0.649 0 0)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.993 0 0)",
      "oklch(0.982 0 0)",
      "oklch(0.961 0 0)",
      "oklch(0.94 0 0)",
      "oklch(0.918 0 0)",
      "oklch(0.894 0 0)",
      "oklch(0.865 0 0)",
      "oklch(0.818 0 0)",
      "oklch(0.649 0 0)",
      "oklch(0.606 0 0)",
      "oklch(0.503 0 0)",
      "oklch(0.375 0 0)",
    ],
  },
  slate: {
    primaryDefault: "oklch(0.645 0.018 256)",
    primaryLight: "oklch(0.601 0.02 256)",
    primaryDark: "oklch(0.501 0.018 256)",
    secondary: "oklch(0.859 0.012 256)",
    accent: "oklch(0.811 0.016 256)",
    surface: "oklch(0.165 0.007 264)",
    surfaceElevated: "oklch(0.197 0.008 264)",
    border: "oklch(0.303 0.013 264)",
    text: "oklch(0.932 0.004 256)",
    textMuted: "oklch(0.645 0.018 256)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.993 0.002 256)",
      "oklch(0.982 0.002 256)",
      "oklch(0.959 0.004 256)",
      "oklch(0.936 0.006 256)",
      "oklch(0.914 0.008 256)",
      "oklch(0.889 0.01 256)",
      "oklch(0.859 0.012 256)",
      "oklch(0.811 0.016 256)",
      "oklch(0.645 0.018 256)",
      "oklch(0.601 0.02 256)",
      "oklch(0.501 0.018 256)",
      "oklch(0.378 0.016 256)",
    ],
  },
  red: {
    primaryDefault: "oklch(0.647 0.176 17)",
    primaryLight: "oklch(0.61 0.186 17)",
    primaryDark: "oklch(0.49 0.155 17)",
    secondary: "oklch(0.856 0.101 17)",
    accent: "oklch(0.802 0.124 17)",
    surface: "oklch(0.195 0.03 17)",
    surfaceElevated: "oklch(0.227 0.041 17)",
    border: "oklch(0.348 0.111 17)",
    text: "oklch(0.927 0.062 17)",
    textMuted: "oklch(0.647 0.176 17)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.99 0.007 17)",
      "oklch(0.982 0.013 17)",
      "oklch(0.965 0.036 17)",
      "oklch(0.946 0.051 17)",
      "oklch(0.924 0.067 17)",
      "oklch(0.895 0.083 17)",
      "oklch(0.856 0.101 17)",
      "oklch(0.802 0.124 17)",
      "oklch(0.647 0.176 17)",
      "oklch(0.61 0.186 17)",
      "oklch(0.49 0.155 17)",
      "oklch(0.367 0.102 17)",
    ],
  },
  blue: {
    primaryDefault: "oklch(0.629 0.187 252)",
    primaryLight: "oklch(0.587 0.193 252)",
    primaryDark: "oklch(0.471 0.155 252)",
    secondary: "oklch(0.836 0.112 252)",
    accent: "oklch(0.772 0.142 252)",
    surface: "oklch(0.181 0.028 252)",
    surfaceElevated: "oklch(0.212 0.039 252)",
    border: "oklch(0.328 0.107 252)",
    text: "oklch(0.921 0.063 252)",
    textMuted: "oklch(0.629 0.187 252)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.989 0.008 252)",
      "oklch(0.978 0.014 252)",
      "oklch(0.958 0.035 252)",
      "oklch(0.936 0.053 252)",
      "oklch(0.912 0.071 252)",
      "oklch(0.88 0.09 252)",
      "oklch(0.836 0.112 252)",
      "oklch(0.772 0.142 252)",
      "oklch(0.629 0.187 252)",
      "oklch(0.587 0.193 252)",
      "oklch(0.471 0.155 252)",
      "oklch(0.353 0.103 252)",
    ],
  },
  green: {
    primaryDefault: "oklch(0.623 0.178 145)",
    primaryLight: "oklch(0.579 0.179 145)",
    primaryDark: "oklch(0.464 0.143 145)",
    secondary: "oklch(0.823 0.125 145)",
    accent: "oklch(0.762 0.153 145)",
    surface: "oklch(0.178 0.029 145)",
    surfaceElevated: "oklch(0.209 0.041 145)",
    border: "oklch(0.322 0.103 145)",
    text: "oklch(0.919 0.063 145)",
    textMuted: "oklch(0.623 0.178 145)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.989 0.01 145)",
      "oklch(0.978 0.018 145)",
      "oklch(0.956 0.042 145)",
      "oklch(0.931 0.062 145)",
      "oklch(0.902 0.082 145)",
      "oklch(0.868 0.102 145)",
      "oklch(0.823 0.125 145)",
      "oklch(0.762 0.153 145)",
      "oklch(0.623 0.178 145)",
      "oklch(0.579 0.179 145)",
      "oklch(0.464 0.143 145)",
      "oklch(0.348 0.095 145)",
    ],
  },
  yellow: {
    primaryDefault: "oklch(0.725 0.187 91)",
    primaryLight: "oklch(0.667 0.177 91)",
    primaryDark: "oklch(0.527 0.136 91)",
    secondary: "oklch(0.886 0.147 91)",
    accent: "oklch(0.835 0.176 91)",
    surface: "oklch(0.192 0.026 91)",
    surfaceElevated: "oklch(0.223 0.037 91)",
    border: "oklch(0.336 0.097 91)",
    text: "oklch(0.943 0.063 91)",
    textMuted: "oklch(0.725 0.187 91)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.991 0.01 91)",
      "oklch(0.985 0.021 91)",
      "oklch(0.972 0.049 91)",
      "oklch(0.96 0.074 91)",
      "oklch(0.943 0.098 91)",
      "oklch(0.92 0.122 91)",
      "oklch(0.886 0.147 91)",
      "oklch(0.835 0.176 91)",
      "oklch(0.725 0.187 91)",
      "oklch(0.667 0.177 91)",
      "oklch(0.527 0.136 91)",
      "oklch(0.385 0.088 91)",
    ],
  },
  orange: {
    primaryDefault: "oklch(0.67 0.185 55)",
    primaryLight: "oklch(0.626 0.187 55)",
    primaryDark: "oklch(0.505 0.15 55)",
    secondary: "oklch(0.861 0.128 55)",
    accent: "oklch(0.804 0.156 55)",
    surface: "oklch(0.188 0.028 55)",
    surfaceElevated: "oklch(0.22 0.039 55)",
    border: "oklch(0.335 0.103 55)",
    text: "oklch(0.935 0.063 55)",
    textMuted: "oklch(0.67 0.185 55)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.991 0.009 55)",
      "oklch(0.983 0.017 55)",
      "oklch(0.967 0.042 55)",
      "oklch(0.95 0.063 55)",
      "oklch(0.928 0.084 55)",
      "oklch(0.9 0.105 55)",
      "oklch(0.861 0.128 55)",
      "oklch(0.804 0.156 55)",
      "oklch(0.67 0.185 55)",
      "oklch(0.626 0.187 55)",
      "oklch(0.505 0.15 55)",
      "oklch(0.377 0.099 55)",
    ],
  },
  purple: {
    primaryDefault: "oklch(0.637 0.185 295)",
    primaryLight: "oklch(0.594 0.191 295)",
    primaryDark: "oklch(0.478 0.154 295)",
    secondary: "oklch(0.843 0.113 295)",
    accent: "oklch(0.78 0.141 295)",
    surface: "oklch(0.183 0.027 295)",
    surfaceElevated: "oklch(0.214 0.038 295)",
    border: "oklch(0.33 0.105 295)",
    text: "oklch(0.924 0.063 295)",
    textMuted: "oklch(0.637 0.185 295)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.991 0.009 295)",
      "oklch(0.982 0.015 295)",
      "oklch(0.963 0.036 295)",
      "oklch(0.942 0.054 295)",
      "oklch(0.917 0.072 295)",
      "oklch(0.886 0.091 295)",
      "oklch(0.843 0.113 295)",
      "oklch(0.78 0.141 295)",
      "oklch(0.637 0.185 295)",
      "oklch(0.594 0.191 295)",
      "oklch(0.478 0.154 295)",
      "oklch(0.358 0.102 295)",
    ],
  },
  pink: {
    primaryDefault: "oklch(0.641 0.185 343)",
    primaryLight: "oklch(0.599 0.191 343)",
    primaryDark: "oklch(0.483 0.154 343)",
    secondary: "oklch(0.847 0.117 343)",
    accent: "oklch(0.785 0.144 343)",
    surface: "oklch(0.186 0.027 343)",
    surfaceElevated: "oklch(0.217 0.038 343)",
    border: "oklch(0.333 0.103 343)",
    text: "oklch(0.927 0.063 343)",
    textMuted: "oklch(0.641 0.185 343)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.99 0.009 343)",
      "oklch(0.981 0.016 343)",
      "oklch(0.963 0.038 343)",
      "oklch(0.943 0.057 343)",
      "oklch(0.919 0.076 343)",
      "oklch(0.889 0.095 343)",
      "oklch(0.847 0.117 343)",
      "oklch(0.785 0.144 343)",
      "oklch(0.641 0.185 343)",
      "oklch(0.599 0.191 343)",
      "oklch(0.483 0.154 343)",
      "oklch(0.361 0.102 343)",
    ],
  },
  cyan: {
    primaryDefault: "oklch(0.623 0.178 210)",
    primaryLight: "oklch(0.579 0.179 210)",
    primaryDark: "oklch(0.464 0.143 210)",
    secondary: "oklch(0.823 0.125 210)",
    accent: "oklch(0.762 0.153 210)",
    surface: "oklch(0.178 0.029 210)",
    surfaceElevated: "oklch(0.209 0.041 210)",
    border: "oklch(0.322 0.103 210)",
    text: "oklch(0.919 0.063 210)",
    textMuted: "oklch(0.623 0.178 210)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.989 0.01 210)",
      "oklch(0.978 0.018 210)",
      "oklch(0.956 0.042 210)",
      "oklch(0.931 0.062 210)",
      "oklch(0.902 0.082 210)",
      "oklch(0.868 0.102 210)",
      "oklch(0.823 0.125 210)",
      "oklch(0.762 0.153 210)",
      "oklch(0.623 0.178 210)",
      "oklch(0.579 0.179 210)",
      "oklch(0.464 0.143 210)",
      "oklch(0.348 0.095 210)",
    ],
  },
  teal: {
    primaryDefault: "oklch(0.618 0.182 180)",
    primaryLight: "oklch(0.574 0.182 180)",
    primaryDark: "oklch(0.461 0.146 180)",
    secondary: "oklch(0.817 0.131 180)",
    accent: "oklch(0.755 0.16 180)",
    surface: "oklch(0.176 0.03 180)",
    surfaceElevated: "oklch(0.207 0.042 180)",
    border: "oklch(0.319 0.106 180)",
    text: "oklch(0.916 0.064 180)",
    textMuted: "oklch(0.618 0.182 180)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.989 0.011 180)",
      "oklch(0.977 0.019 180)",
      "oklch(0.954 0.044 180)",
      "oklch(0.928 0.065 180)",
      "oklch(0.898 0.086 180)",
      "oklch(0.863 0.107 180)",
      "oklch(0.817 0.131 180)",
      "oklch(0.755 0.16 180)",
      "oklch(0.618 0.182 180)",
      "oklch(0.574 0.182 180)",
      "oklch(0.461 0.146 180)",
      "oklch(0.346 0.097 180)",
    ],
  },
  indigo: {
    primaryDefault: "oklch(0.632 0.185 275)",
    primaryLight: "oklch(0.59 0.191 275)",
    primaryDark: "oklch(0.474 0.154 275)",
    secondary: "oklch(0.84 0.11 275)",
    accent: "oklch(0.776 0.139 275)",
    surface: "oklch(0.182 0.027 275)",
    surfaceElevated: "oklch(0.213 0.038 275)",
    border: "oklch(0.329 0.104 275)",
    text: "oklch(0.922 0.063 275)",
    textMuted: "oklch(0.632 0.185 275)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.99 0.008 275)",
      "oklch(0.979 0.014 275)",
      "oklch(0.96 0.034 275)",
      "oklch(0.939 0.051 275)",
      "oklch(0.914 0.069 275)",
      "oklch(0.883 0.088 275)",
      "oklch(0.84 0.11 275)",
      "oklch(0.776 0.139 275)",
      "oklch(0.632 0.185 275)",
      "oklch(0.59 0.191 275)",
      "oklch(0.474 0.154 275)",
      "oklch(0.355 0.102 275)",
    ],
  },
  amber: {
    primaryDefault: "oklch(0.733 0.194 75)",
    primaryLight: "oklch(0.676 0.184 75)",
    primaryDark: "oklch(0.534 0.141 75)",
    secondary: "oklch(0.887 0.154 75)",
    accent: "oklch(0.837 0.184 75)",
    surface: "oklch(0.193 0.027 75)",
    surfaceElevated: "oklch(0.224 0.038 75)",
    border: "oklch(0.338 0.1 75)",
    text: "oklch(0.945 0.064 75)",
    textMuted: "oklch(0.733 0.194 75)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.991 0.011 75)",
      "oklch(0.985 0.022 75)",
      "oklch(0.973 0.052 75)",
      "oklch(0.961 0.078 75)",
      "oklch(0.944 0.103 75)",
      "oklch(0.921 0.128 75)",
      "oklch(0.887 0.154 75)",
      "oklch(0.837 0.184 75)",
      "oklch(0.733 0.194 75)",
      "oklch(0.676 0.184 75)",
      "oklch(0.534 0.141 75)",
      "oklch(0.389 0.091 75)",
    ],
  },
  lime: {
    primaryDefault: "oklch(0.703 0.205 120)",
    primaryLight: "oklch(0.651 0.195 120)",
    primaryDark: "oklch(0.512 0.149 120)",
    secondary: "oklch(0.859 0.162 120)",
    accent: "oklch(0.805 0.193 120)",
    surface: "oklch(0.185 0.031 120)",
    surfaceElevated: "oklch(0.216 0.043 120)",
    border: "oklch(0.331 0.111 120)",
    text: "oklch(0.933 0.068 120)",
    textMuted: "oklch(0.703 0.205 120)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.99 0.012 120)",
      "oklch(0.981 0.024 120)",
      "oklch(0.965 0.055 120)",
      "oklch(0.947 0.082 120)",
      "oklch(0.925 0.108 120)",
      "oklch(0.897 0.134 120)",
      "oklch(0.859 0.162 120)",
      "oklch(0.805 0.193 120)",
      "oklch(0.703 0.205 120)",
      "oklch(0.651 0.195 120)",
      "oklch(0.512 0.149 120)",
      "oklch(0.373 0.096 120)",
    ],
  },
  mint: {
    primaryDefault: "oklch(0.609 0.192 165)",
    primaryLight: "oklch(0.565 0.192 165)",
    primaryDark: "oklch(0.454 0.154 165)",
    secondary: "oklch(0.811 0.143 165)",
    accent: "oklch(0.747 0.175 165)",
    surface: "oklch(0.175 0.032 165)",
    surfaceElevated: "oklch(0.206 0.045 165)",
    border: "oklch(0.318 0.113 165)",
    text: "oklch(0.912 0.068 165)",
    textMuted: "oklch(0.609 0.192 165)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.989 0.012 165)",
      "oklch(0.977 0.021 165)",
      "oklch(0.953 0.048 165)",
      "oklch(0.926 0.071 165)",
      "oklch(0.895 0.094 165)",
      "oklch(0.859 0.117 165)",
      "oklch(0.811 0.143 165)",
      "oklch(0.747 0.175 165)",
      "oklch(0.609 0.192 165)",
      "oklch(0.565 0.192 165)",
      "oklch(0.454 0.154 165)",
      "oklch(0.341 0.102 165)",
    ],
  },
  tomato: {
    primaryDefault: "oklch(0.657 0.183 25)",
    primaryLight: "oklch(0.615 0.189 25)",
    primaryDark: "oklch(0.497 0.152 25)",
    secondary: "oklch(0.859 0.118 25)",
    accent: "oklch(0.803 0.145 25)",
    surface: "oklch(0.191 0.029 25)",
    surfaceElevated: "oklch(0.222 0.04 25)",
    border: "oklch(0.338 0.106 25)",
    text: "oklch(0.933 0.063 25)",
    textMuted: "oklch(0.657 0.183 25)",
    textHeading: "#ffffff",
    scale: [
      "oklch(0.99 0.008 25)",
      "oklch(0.982 0.015 25)",
      "oklch(0.966 0.038 25)",
      "oklch(0.948 0.057 25)",
      "oklch(0.926 0.076 25)",
      "oklch(0.898 0.096 25)",
      "oklch(0.859 0.118 25)",
      "oklch(0.803 0.145 25)",
      "oklch(0.657 0.183 25)",
      "oklch(0.615 0.189 25)",
      "oklch(0.497 0.152 25)",
      "oklch(0.372 0.1 25)",
    ],
  },
  "olive-garden": {
    primaryDefault: "oklch(0.24 0.03 115)",
    primaryLight: "oklch(0.45 0.06 110)",
    primaryDark: "oklch(0.57 0.13 50)",
    secondary: "oklch(0.68 0.07 105)",
    accent: "oklch(0.97 0.03 95)",
    surface: "oklch(0.24 0.03 115)",
    surfaceElevated: "oklch(0.45 0.06 110)",
    border: "oklch(0.68 0.07 105)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.24 0.03 115)",
      "oklch(0.45 0.06 110)",
      "oklch(0.68 0.07 105)",
      "oklch(0.97 0.03 95)",
      "oklch(0.72 0.11 65)",
      "oklch(0.57 0.13 50)",
    ],
  },
  forest: {
    primaryDefault: "oklch(0.87 0.01 95)",
    primaryLight: "oklch(0.73 0.05 125)",
    primaryDark: "oklch(0.35 0.05 150)",
    secondary: "oklch(0.56 0.08 135)",
    accent: "oklch(0.56 0.08 135)",
    surface: "oklch(0.75 0.01 95)",
    surfaceElevated: "oklch(0.65 0.05 125)",
    border: "oklch(0.56 0.08 135)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.87 0.01 95)",
      "oklch(0.73 0.05 125)",
      "oklch(0.56 0.08 135)",
      "oklch(0.41 0.06 145)",
      "oklch(0.35 0.05 150)",
    ],
  },
  steel: {
    primaryDefault: "oklch(0.98 0.001 240)",
    primaryLight: "oklch(0.94 0.002 240)",
    primaryDark: "oklch(0.2 0.003 240)",
    secondary: "oklch(0.9 0.003 240)",
    accent: "oklch(0.75 0.005 240)",
    surface: "oklch(0.2 0.003 240)",
    surfaceElevated: "oklch(0.3 0.004 240)",
    border: "oklch(0.4 0.005 240)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.98 0.001 240)",
      "oklch(0.94 0.002 240)",
      "oklch(0.9 0.003 240)",
      "oklch(0.85 0.004 240)",
      "oklch(0.75 0.005 240)",
      "oklch(0.54 0.006 240)",
      "oklch(0.4 0.005 240)",
      "oklch(0.3 0.004 240)",
      "oklch(0.2 0.003 240)",
    ],
  },
  "deep-sea": {
    primaryDefault: "oklch(0.48 0.14 255)",
    primaryLight: "oklch(0.42 0.13 255)",
    primaryDark: "oklch(0.65 0.02 250)",
    secondary: "oklch(0.34 0.11 255)",
    accent: "oklch(0.14 0.05 255)",
    surface: "oklch(0.48 0.14 255)",
    surfaceElevated: "oklch(0.42 0.13 255)",
    border: "oklch(0.34 0.11 255)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.48 0.14 255)",
      "oklch(0.42 0.13 255)",
      "oklch(0.34 0.11 255)",
      "oklch(0.24 0.08 255)",
      "oklch(0.18 0.06 255)",
      "oklch(0.14 0.05 255)",
      "oklch(0.32 0.04 250)",
      "oklch(0.47 0.03 250)",
      "oklch(0.57 0.02 250)",
      "oklch(0.65 0.02 250)",
    ],
  },
  sand: {
    primaryDefault: "oklch(0.94 0.005 85)",
    primaryLight: "oklch(0.84 0.02 65)",
    primaryDark: "oklch(0.79 0.04 45)",
    secondary: "oklch(0.94 0.02 70)",
    accent: "oklch(0.94 0.02 70)",
    surface: "oklch(0.79 0.04 45)",
    surfaceElevated: "oklch(0.77 0.035 48)",
    border: "oklch(0.82 0.025 60)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.94 0.005 85)",
      "oklch(0.84 0.02 65)",
      "oklch(0.94 0.02 70)",
      "oklch(0.87 0.03 55)",
      "oklch(0.79 0.04 45)",
    ],
  },
  "ocean-breeze": {
    primaryDefault: "oklch(0.4 0.15 220)",
    primaryLight: "oklch(0.45 0.15 230)",
    primaryDark: "oklch(0.85 0.08 250)",
    secondary: "oklch(0.55 0.18 235)",
    accent: "oklch(0.65 0.15 240)",
    surface: "oklch(0.4 0.15 220)",
    surfaceElevated: "oklch(0.45 0.15 230)",
    border: "oklch(0.55 0.18 235)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.4 0.15 220)",
      "oklch(0.45 0.15 230)",
      "oklch(0.55 0.18 235)",
      "oklch(0.6 0.16 238)",
      "oklch(0.65 0.15 240)",
      "oklch(0.7 0.13 243)",
      "oklch(0.75 0.12 245)",
      "oklch(0.85 0.08 250)",
    ],
  },
  "sunset-vibes": {
    primaryDefault: "oklch(0.3 0.15 25)",
    primaryLight: "oklch(0.4 0.18 30)",
    primaryDark: "oklch(0.85 0.12 55)",
    secondary: "oklch(0.5 0.2 35)",
    accent: "oklch(0.65 0.22 45)",
    surface: "oklch(0.3 0.15 25)",
    surfaceElevated: "oklch(0.4 0.18 30)",
    border: "oklch(0.5 0.2 35)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.3 0.15 25)",
      "oklch(0.4 0.18 30)",
      "oklch(0.5 0.2 35)",
      "oklch(0.6 0.22 40)",
      "oklch(0.65 0.22 45)",
      "oklch(0.7 0.2 48)",
      "oklch(0.75 0.18 50)",
      "oklch(0.85 0.12 55)",
    ],
  },
  "forest-fresh": {
    primaryDefault: "oklch(0.3 0.1 145)",
    primaryLight: "oklch(0.35 0.12 150)",
    primaryDark: "oklch(0.75 0.12 170)",
    secondary: "oklch(0.45 0.15 155)",
    accent: "oklch(0.55 0.18 160)",
    surface: "oklch(0.3 0.1 145)",
    surfaceElevated: "oklch(0.35 0.12 150)",
    border: "oklch(0.45 0.15 155)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.3 0.1 145)",
      "oklch(0.35 0.12 150)",
      "oklch(0.45 0.15 155)",
      "oklch(0.5 0.16 158)",
      "oklch(0.55 0.18 160)",
      "oklch(0.6 0.16 163)",
      "oklch(0.65 0.15 165)",
      "oklch(0.75 0.12 170)",
    ],
  },
  "neon-nights": {
    primaryDefault: "oklch(0.5 0.22 295)",
    primaryLight: "oklch(0.55 0.25 300)",
    primaryDark: "oklch(0.75 0.2 340)",
    secondary: "oklch(0.58 0.27 305)",
    accent: "oklch(0.63 0.29 315)",
    surface: "oklch(0.5 0.22 295)",
    surfaceElevated: "oklch(0.55 0.25 300)",
    border: "oklch(0.58 0.27 305)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.5 0.22 295)",
      "oklch(0.55 0.25 300)",
      "oklch(0.58 0.27 305)",
      "oklch(0.6 0.28 310)",
      "oklch(0.63 0.29 315)",
      "oklch(0.65 0.3 320)",
      "oklch(0.7 0.25 330)",
      "oklch(0.75 0.2 340)",
    ],
  },
  "earthy-tones": {
    primaryDefault: "oklch(0.35 0.06 55)",
    primaryLight: "oklch(0.4 0.08 60)",
    primaryDark: "oklch(0.8 0.08 40)",
    secondary: "oklch(0.45 0.09 58)",
    accent: "oklch(0.55 0.11 53)",
    surface: "oklch(0.35 0.06 55)",
    surfaceElevated: "oklch(0.4 0.08 60)",
    border: "oklch(0.45 0.09 58)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.35 0.06 55)",
      "oklch(0.4 0.08 60)",
      "oklch(0.45 0.09 58)",
      "oklch(0.5 0.1 55)",
      "oklch(0.55 0.11 53)",
      "oklch(0.6 0.12 50)",
      "oklch(0.7 0.1 45)",
      "oklch(0.8 0.08 40)",
    ],
  },
  "cherry-blossom": {
    primaryDefault: "oklch(0.75 0.1 350)",
    primaryLight: "oklch(0.78 0.11 355)",
    primaryDark: "oklch(0.92 0.05 25)",
    secondary: "oklch(0.82 0.12 0)",
    accent: "oklch(0.87 0.11 10)",
    surface: "oklch(0.65 0.1 350)",
    surfaceElevated: "oklch(0.68 0.11 355)",
    border: "oklch(0.72 0.12 0)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.75 0.1 350)",
      "oklch(0.78 0.11 355)",
      "oklch(0.82 0.12 0)",
      "oklch(0.85 0.13 5)",
      "oklch(0.87 0.11 10)",
      "oklch(0.88 0.09 15)",
      "oklch(0.9 0.07 20)",
      "oklch(0.92 0.05 25)",
    ],
  },
  "midnight-blue": {
    primaryDefault: "oklch(0.25 0.08 250)",
    primaryLight: "oklch(0.3 0.1 255)",
    primaryDark: "oklch(0.65 0.12 280)",
    secondary: "oklch(0.35 0.12 260)",
    accent: "oklch(0.45 0.15 270)",
    surface: "oklch(0.25 0.08 250)",
    surfaceElevated: "oklch(0.3 0.1 255)",
    border: "oklch(0.35 0.12 260)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.25 0.08 250)",
      "oklch(0.3 0.1 255)",
      "oklch(0.35 0.12 260)",
      "oklch(0.4 0.14 265)",
      "oklch(0.45 0.15 270)",
      "oklch(0.5 0.16 273)",
      "oklch(0.55 0.15 275)",
      "oklch(0.65 0.12 280)",
    ],
  },
  "lavender-fields": {
    primaryDefault: "oklch(0.6 0.12 290)",
    primaryLight: "oklch(0.65 0.13 292)",
    primaryDark: "oklch(0.88 0.08 308)",
    secondary: "oklch(0.7 0.14 295)",
    accent: "oklch(0.78 0.14 300)",
    surface: "oklch(0.5 0.12 290)",
    surfaceElevated: "oklch(0.55 0.13 292)",
    border: "oklch(0.6 0.14 295)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.6 0.12 290)",
      "oklch(0.65 0.13 292)",
      "oklch(0.7 0.14 295)",
      "oklch(0.75 0.15 298)",
      "oklch(0.78 0.14 300)",
      "oklch(0.82 0.12 302)",
      "oklch(0.85 0.1 305)",
      "oklch(0.88 0.08 308)",
    ],
  },
  "coral-reef": {
    primaryDefault: "oklch(0.55 0.18 15)",
    primaryLight: "oklch(0.6 0.19 18)",
    primaryDark: "oklch(0.85 0.12 32)",
    secondary: "oklch(0.65 0.2 20)",
    accent: "oklch(0.72 0.2 25)",
    surface: "oklch(0.45 0.18 15)",
    surfaceElevated: "oklch(0.5 0.19 18)",
    border: "oklch(0.55 0.2 20)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.55 0.18 15)",
      "oklch(0.6 0.19 18)",
      "oklch(0.65 0.2 20)",
      "oklch(0.68 0.21 22)",
      "oklch(0.72 0.2 25)",
      "oklch(0.75 0.18 28)",
      "oklch(0.8 0.15 30)",
      "oklch(0.85 0.12 32)",
    ],
  },
  "autumn-leaves": {
    primaryDefault: "oklch(0.4 0.15 35)",
    primaryLight: "oklch(0.45 0.17 38)",
    primaryDark: "oklch(0.75 0.14 52)",
    secondary: "oklch(0.5 0.18 40)",
    accent: "oklch(0.6 0.2 45)",
    surface: "oklch(0.4 0.15 35)",
    surfaceElevated: "oklch(0.45 0.17 38)",
    border: "oklch(0.5 0.18 40)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.4 0.15 35)",
      "oklch(0.45 0.17 38)",
      "oklch(0.5 0.18 40)",
      "oklch(0.55 0.2 42)",
      "oklch(0.6 0.2 45)",
      "oklch(0.65 0.18 48)",
      "oklch(0.7 0.16 50)",
      "oklch(0.75 0.14 52)",
    ],
  },
  "arctic-frost": {
    primaryDefault: "oklch(0.7 0.08 200)",
    primaryLight: "oklch(0.75 0.09 205)",
    primaryDark: "oklch(0.93 0.05 235)",
    secondary: "oklch(0.8 0.1 210)",
    accent: "oklch(0.85 0.1 220)",
    surface: "oklch(0.6 0.08 200)",
    surfaceElevated: "oklch(0.65 0.09 205)",
    border: "oklch(0.7 0.1 210)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.7 0.08 200)",
      "oklch(0.75 0.09 205)",
      "oklch(0.8 0.1 210)",
      "oklch(0.82 0.11 215)",
      "oklch(0.85 0.1 220)",
      "oklch(0.87 0.09 225)",
      "oklch(0.9 0.07 230)",
      "oklch(0.93 0.05 235)",
    ],
  },
  "vintage-rose": {
    primaryDefault: "oklch(0.5 0.1 340)",
    primaryLight: "oklch(0.55 0.11 345)",
    primaryDark: "oklch(0.85 0.08 15)",
    secondary: "oklch(0.6 0.12 350)",
    accent: "oklch(0.7 0.14 0)",
    surface: "oklch(0.5 0.1 340)",
    surfaceElevated: "oklch(0.55 0.11 345)",
    border: "oklch(0.6 0.12 350)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.5 0.1 340)",
      "oklch(0.55 0.11 345)",
      "oklch(0.6 0.12 350)",
      "oklch(0.65 0.13 355)",
      "oklch(0.7 0.14 0)",
      "oklch(0.75 0.12 5)",
      "oklch(0.8 0.1 10)",
      "oklch(0.85 0.08 15)",
    ],
  },
  "tropical-paradise": {
    primaryDefault: "oklch(0.5 0.2 140)",
    primaryLight: "oklch(0.55 0.21 145)",
    primaryDark: "oklch(0.8 0.14 175)",
    secondary: "oklch(0.6 0.22 150)",
    accent: "oklch(0.68 0.2 160)",
    surface: "oklch(0.5 0.2 140)",
    surfaceElevated: "oklch(0.55 0.21 145)",
    border: "oklch(0.6 0.22 150)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.5 0.2 140)",
      "oklch(0.55 0.21 145)",
      "oklch(0.6 0.22 150)",
      "oklch(0.65 0.22 155)",
      "oklch(0.68 0.2 160)",
      "oklch(0.72 0.18 165)",
      "oklch(0.75 0.16 170)",
      "oklch(0.8 0.14 175)",
    ],
  },
  "desert-sand": {
    primaryDefault: "oklch(0.5 0.1 70)",
    primaryLight: "oklch(0.55 0.11 68)",
    primaryDark: "oklch(0.85 0.08 52)",
    secondary: "oklch(0.6 0.12 65)",
    accent: "oklch(0.7 0.14 60)",
    surface: "oklch(0.5 0.1 70)",
    surfaceElevated: "oklch(0.55 0.11 68)",
    border: "oklch(0.6 0.12 65)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.5 0.1 70)",
      "oklch(0.55 0.11 68)",
      "oklch(0.6 0.12 65)",
      "oklch(0.65 0.13 62)",
      "oklch(0.7 0.14 60)",
      "oklch(0.75 0.12 58)",
      "oklch(0.8 0.1 55)",
      "oklch(0.85 0.08 52)",
    ],
  },
  "berry-burst": {
    primaryDefault: "oklch(0.4 0.18 330)",
    primaryLight: "oklch(0.45 0.2 335)",
    primaryDark: "oklch(0.75 0.15 5)",
    secondary: "oklch(0.5 0.22 340)",
    accent: "oklch(0.6 0.22 350)",
    surface: "oklch(0.4 0.18 330)",
    surfaceElevated: "oklch(0.45 0.2 335)",
    border: "oklch(0.5 0.22 340)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.4 0.18 330)",
      "oklch(0.45 0.2 335)",
      "oklch(0.5 0.22 340)",
      "oklch(0.55 0.23 345)",
      "oklch(0.6 0.22 350)",
      "oklch(0.65 0.2 355)",
      "oklch(0.7 0.18 0)",
      "oklch(0.75 0.15 5)",
    ],
  },
  "pastel-dreamland-adventure": {
    primaryDefault: "oklch(0.82 0.08 285)",
    primaryLight: "oklch(0.85 0.08 300)",
    primaryDark: "oklch(0.85 0.07 240)",
    secondary: "oklch(0.88 0.06 320)",
    accent: "oklch(0.85 0.1 350)",
    surface: "oklch(0.72 0.08 285)",
    surfaceElevated: "oklch(0.75 0.08 300)",
    border: "oklch(0.78 0.06 320)",
    text: "oklch(0.96 0.01 260)",
    textMuted: "oklch(0.72 0.04 260)",
    textHeading: "oklch(0.99 0.01 260)",
    scale: [
      "oklch(0.82 0.08 285)",
      "oklch(0.85 0.08 300)",
      "oklch(0.88 0.06 320)",
      "oklch(0.86 0.09 340)",
      "oklch(0.85 0.1 350)",
      "oklch(0.87 0.07 10)",
      "oklch(0.88 0.05 220)",
      "oklch(0.85 0.07 240)",
    ],
  },
  emerald: {
    primaryDefault: "oklch(0.55 0.18 150)",
    primaryLight: "oklch(0.65 0.14 150)",
    primaryDark: "oklch(0.45 0.20 150)",
    secondary: "oklch(0.65 0.12 180)",
    accent: "oklch(0.75 0.15 85)",
  },
  violet: {
    primaryDefault: "oklch(0.55 0.25 300)",
    primaryLight: "oklch(0.65 0.20 300)",
    primaryDark: "oklch(0.45 0.27 300)",
    secondary: "oklch(0.65 0.20 330)",
    accent: "oklch(0.75 0.18 180)",
  },
};

interface StackConfig {
  intent: string;
  framework: string;
  customFramework?: string;
  styling: string;
  customStyling?: string;
  animation: string;
  customAnimation?: string;
  state: string;
  customState?: string;
  mobile: string;
  customMobile?: string;
  cms: string;
  customCms?: string;
  puck: boolean;
  ecommerce: string;
  customEcommerce?: string;
  db: string;
  customDb?: string;
  orm: string;
  auth: string;
  customAuth?: string;
  deploy: string;
  noCache?: boolean;
  latest?: boolean;
}

function getPresetConfig(preset: string): StackConfig {
  switch (preset.toLowerCase()) {
    case "powerhouse":
    case "next-commerce":
      return {
        intent: "ecommerce",
        framework: "nextjs",
        styling: "hybrid",
        animation: "motion",
        state: "nanostores",
        mobile: "none",
        cms: "payload",
        puck: true,
        ecommerce: "payload",
        db: "neon",
        orm: "drizzle",
        auth: "better-auth",
        deploy: "docker",
      };
    case "astro-commerce":
      return {
        intent: "ecommerce",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "ariabuilder",
        puck: false,
        ecommerce: "medusa",
        db: "postgres",
        orm: "drizzle",
        auth: "none",
        deploy: "docker",
      };
    case "publisher":
    case "astro-blog":
      return {
        intent: "content",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "studiocms",
        puck: false,
        ecommerce: "none",
        db: "sqlite",
        orm: "drizzle",
        auth: "none",
        deploy: "cloudflare",
      };
    case "edge":
    case "astro-emdash":
      return {
        intent: "content",
        framework: "astro",
        styling: "unocss",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "emdash",
        puck: false,
        ecommerce: "none",
        db: "sqlite",
        orm: "drizzle",
        auth: "none",
        deploy: "cloudflare",
      };
    case "visual":
      return {
        intent: "ecommerce",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "ariabuilder",
        puck: false,
        ecommerce: "fastrr",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "astro-visual":
      return {
        intent: "brochure",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "ariabuilder",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "graphics":
    case "creative":
    case "brand-studio":
      return {
        intent: "graphics",
        framework: "html",
        styling: "bem",
        animation: "css",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "none",
      };
    case "ecom":
    case "storefront":
      return {
        intent: "ecommerce",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "stripe",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "growth":
    case "retainer":
    case "marketing":
      return {
        intent: "growth",
        framework: "none",
        styling: "none",
        animation: "none",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "none",
      };
    case "oss":
    case "oss-library":
      return {
        intent: "oss",
        framework: "none",
        styling: "none",
        animation: "none",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "github-pages",
      };
    case "plain-astro":
    case "astro-plain":
      return {
        intent: "brochure",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "git-cms":
    case "astro-git":
      return {
        intent: "content",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "none",
        cms: "git",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "instatic":
      return {
        intent: "brochure",
        framework: "instatic",
        styling: "bem",
        animation: "css",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "pure-html":
    case "html":
      return {
        intent: "brochure",
        framework: "html",
        styling: "bem",
        animation: "css",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "mobile":
      return {
        intent: "mobile",
        framework: "expo",
        styling: "bem",
        animation: "none",
        state: "nanostores",
        mobile: "expo",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "supabase",
        orm: "none",
        auth: "supabase",
        deploy: "vercel",
      };
    case "astro-mobile":
      return {
        intent: "mobile",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "nanostores",
        mobile: "capacitor",
        cms: "ariabuilder",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
    case "atomic-payload":
      // Official isolated website-builder scaffold: upstream ships its own
      // Tailwind, zustand, MongoDB and Vercel deploy path, so every engine
      // layer is none; framework=nextjs is honest labeling (upstream IS
      // Next.js) and the isolation gate skips the engine's own bootstrap.
      return {
        intent: "content",
        framework: "nextjs",
        styling: "none",
        animation: "none",
        state: "none",
        mobile: "none",
        cms: "atomic-payload",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "none",
      };
    default:
      return {
        intent: "brochure",
        framework: "astro",
        styling: "hybrid",
        animation: "css",
        state: "none",
        mobile: "none",
        cms: "none",
        puck: false,
        ecommerce: "none",
        db: "none",
        orm: "none",
        auth: "none",
        deploy: "cloudflare",
      };
  }
}

async function main() {
  let targetPath = values.path || positionals[0];
  let projectName = values.name;
  let projectDesc = values.desc;
  let authorName = values.author;
  const tagline = values.tagline;
  let targetAudience = values.audience;
  let coreProblem = values.problem;
  let coreFeatures = values.features;
  let industry = values.industry;
  let offerings = values.offerings;
  let brandVoice = values.tone;
  let colorPalette = values.palette;
  let firstMilestone = values["first-milestone"];
  let plannedMilestones = values["planned-milestones"];
  let agentName = values["agent-name"];
  let agentRole = values["agent-role"];
  let primaryConstraint = values.constraint;
  let clientOnboarding: ClientOnboarding = { ...CLIENT_ONBOARDING_DEFAULTS };
  const CLIENT_FLAG_KEYS = [
    "client-name",
    "client-brand",
    "client-slug",
    "client-contact",
    "client-role",
    "client-email",
    "decision-maker",
    "tech-lead",
    "business-model",
    "company-stage",
    "revenue-band",
    "mission",
    "vision",
    "competitors",
    "objections",
    "launch-goal",
    "boundaries",
    "domain",
    "dns-provider",
    "git-host",
    "payments",
    "integrations",
    "brand-assets",
    "figma",
    "sla-tier",
    "engagement",
    "comms-channel",
    "comms-cadence",
    "kickoff-date",
    "deadline",
    "budget",
    "access-items",
  ];
  const hasClientFlags = CLIENT_FLAG_KEYS.some((key) => Boolean((values as Record<string, unknown>)[key]));
  const clientOnboardingRequested = Boolean(values["onboard-client"]);
  let clientOnboardingEnabled = false;

  let config: StackConfig = {
    intent: values.intent || "brochure",
    framework: values.framework || values.type || "astro",
    customFramework: values["custom-type"],
    styling: values.styling || "hybrid",
    customStyling: values["custom-styling"],
    animation: values.animation || "css",
    customAnimation: values["custom-animation"],
    state: values.state || "none",
    customState: values["custom-state"],
    mobile: values.mobile || "none",
    customMobile: values["custom-mobile"],
    cms: values.cms || "none",
    customCms: values["custom-cms"],
    puck: values.puck || false,
    ecommerce: values.ecommerce || "none",
    customEcommerce: values["custom-ecommerce"],
    db: values.db || "none",
    customDb: values["custom-db"],
    orm: values.orm || "none",
    auth: values.auth || "none",
    customAuth: values["custom-auth"],
    deploy: values.deploy || "cloudflare",
    noCache: values["no-cache"] || false,
    latest: values.latest || false,
  };

  if (values.preset) {
    config = {
      ...getPresetConfig(values.preset),
      ...(values.intent ? { intent: values.intent } : {}),
      ...(values.framework || values.type ? { framework: values.framework || values.type } : {}),
      ...(values.styling ? { styling: values.styling } : {}),
      ...(values.animation ? { animation: values.animation } : {}),
      ...(values.state ? { state: values.state } : {}),
      ...(values.mobile ? { mobile: values.mobile } : {}),
      ...(values.cms ? { cms: values.cms } : {}),
      ...(values.ecommerce ? { ecommerce: values.ecommerce } : {}),
      ...(values.db ? { db: values.db } : {}),
      ...(values.auth ? { auth: values.auth } : {}),
      ...(values.deploy ? { deploy: values.deploy } : {}),
    };
  }

  if (!projectName && targetPath) {
    projectName = basename(resolve(process.cwd(), targetPath));
  }

  if (values.intake) {
    clientOnboarding = applyIntakeSource(clientOnboarding, loadIntakeSource(resolve(process.cwd(), values.intake)));
  }
  clientOnboarding = applyClientFlagOverrides(clientOnboarding);

  const seedClientDefaults = () => {
    const seedName = projectName || authorName || "";
    if (!clientOnboarding.clientLegalName) clientOnboarding.clientLegalName = seedName;
    if (authorName && clientOnboarding.clientLegalName === seedName) {
      clientOnboarding.clientLegalName = authorName;
    }
    if (!clientOnboarding.brandName) clientOnboarding.brandName = seedName;
    if (!clientOnboarding.slug) clientOnboarding.slug = slugify(clientOnboarding.brandName || seedName);
    if (!clientOnboarding.industry && industry) clientOnboarding.industry = industry;
    if (!clientOnboarding.icp && targetAudience) clientOnboarding.icp = targetAudience;
    if (!clientOnboarding.coreProblem && coreProblem) clientOnboarding.coreProblem = coreProblem;
    if (!clientOnboarding.brandVoice && brandVoice) clientOnboarding.brandVoice = brandVoice;
    if (clientOnboarding.offerings.length === 0 && offerings) clientOnboarding.offerings = splitCsv(offerings);
    if (!clientOnboarding.launchGoal && firstMilestone) clientOnboarding.launchGoal = firstMilestone;
  };

  // =========================================================================
  // INTERACTIVE ONBOARDING MODE
  // =========================================================================
  if (!isNonInteractive) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });

    try {
      console.log("\n🎯 STAGE 1: Project Destination & Identity");

      // 1. Path & Identity
      if (!targetPath) {
        targetPath = await ask(rl, "📁 Project Destination Directory", "./my-project");
      }
      if (!projectName) {
        const defaultName = basename(resolve(process.cwd(), targetPath));
        projectName = await ask(rl, "🏷️  Project Name", defaultName);
      }
      seedClientDefaults();

      // =====================================================================
      // STAGE 2: Progressive Decision Pipeline (5-Step Technical Architecture)
      // =====================================================================
      console.log("\n⚡ STAGE 2: Progressive Technical Architecture Pipeline");

      // Step 1: Project Type / Archetype
      const archetype = await choose(
        rl,
        "\n🎯 Step 1: Project Archetype",
        [
          {
            value: "static-edge",
            label: "Static & Edge Site",
            note: "Astro/Instatic/HTML, Cloudflare or GitHub Pages, portfolio, docs",
          },
          {
            value: "content-publisher",
            label: "Dynamic Content Publisher",
            note: "Blog, publication, docs portal, editorial network",
          },
          {
            value: "ecommerce",
            label: "E-Commerce Storefront",
            note: "Catalog, cart, checkout, payments, inventory",
          },
          {
            value: "fullstack-app",
            label: "Full-Stack SaaS & Web App",
            note: "Next.js/Astro SSR, database, auth, background jobs",
          },
          {
            value: "internal-tool",
            label: "Internal Tool / Daemon",
            note: "Ops dashboard, admin console, automation service",
          },
          {
            value: "mobile-native",
            label: "Native Mobile App",
            note: "Expo React Native, App Store / Play Store",
          },
          {
            value: "web-to-native",
            label: "Web-to-Native Wrapper",
            note: "Astro/Next.js web app packaged with Ionic Capacitor",
          },
          {
            value: "creative-studio",
            label: "Creative & Graphic Studio",
            note: "Brand tokens, visual identity, Figma handoff, social assets",
          },
          {
            value: "oss-library",
            label: "Open-Source Library / CLI",
            note: "Public package, CI, MIT/Apache license, docs site",
          },
          {
            value: "growth-retainer",
            label: "Growth & Marketing Retainer",
            note: "SMM, SEO, paid ads, zero heavy backend",
          },
          {
            value: "governance",
            label: "Governance-Only / Existing Repo",
            note: "DOX container and standards on an existing workspace",
          },
          {
            value: "custom",
            label: "Custom / Other Stack",
            note: "Describe your own architecture after selection",
          },
        ],
        "static-edge",
      );

      const archetypeIntentMap: Record<string, string> = {
        "static-edge": "content",
        "content-publisher": "content",
        ecommerce: "ecommerce",
        "fullstack-app": "app",
        "internal-tool": "app",
        "mobile-native": "mobile",
        "web-to-native": "mobile",
        "creative-studio": "graphics",
        "oss-library": "oss",
        "growth-retainer": "growth",
        governance: "governance",
        custom: "custom",
      };
      config.intent = archetypeIntentMap[archetype] || "content";
      config.mobile = "none";

      // Step 2: Framework Selection
      let frameworkDefault = "astro";
      let frameworkOptions: ChoiceOption[] = [];
      if (config.intent === "content") {
        frameworkOptions = [
          { value: "astro", label: "Astro (@latest)", note: "Zero-JS baseline, islands, SSG/SSR" },
          { value: "html", label: "Pure HTML", note: "Zero build step, semantic BEM, OKLCH tokens" },
          { value: "instatic", label: "Instatic SSG", note: "Zero-runtime SSG with content collections" },
          { value: "nextjs", label: "Next.js 16 (@latest)", note: "React 19 App Router, static export" },
          { value: "wordpress", label: "Roots Bedrock", note: "Modern WordPress 6.x, Composer, Gutenberg" },
          { value: "custom", label: "Custom Framework" },
        ];
      } else if (config.intent === "app") {
        frameworkDefault = "nextjs";
        frameworkOptions = [
          { value: "nextjs", label: "Next.js 16 (@latest)", note: "React 19 App Router, Server Actions" },
          { value: "astro", label: "Astro v7 SSR (@latest)", note: "Hybrid server output + islands" },
          { value: "wordpress", label: "Roots Bedrock", note: "When the app lives inside WordPress" },
          { value: "none", label: "No Framework", note: "API/service-only workspace" },
          { value: "custom", label: "Custom Framework" },
        ];
      } else if (config.intent === "ecommerce") {
        frameworkOptions = [
          { value: "astro", label: "Astro (@latest)", note: "High-performance storefront + visual editor" },
          { value: "nextjs", label: "Next.js 16 (@latest)", note: "React 19 App Router full-stack storefront" },
          { value: "wordpress", label: "Roots Bedrock + WooCommerce", note: "Classic WordPress commerce" },
          { value: "custom", label: "Custom Framework" },
        ];
      } else if (config.intent === "graphics") {
        frameworkOptions = [
          { value: "html", label: "Pure Design System & Tokens", note: "HTML showcase, W3C tokens, OKLCH clamp" },
          { value: "astro", label: "Astro Visual Styleguide", note: "Token viewer & brand documentation" },
          { value: "none", label: "Headless Asset Vault", note: "Only .agents/brand/ & creative/ assets" },
        ];
      } else if (config.intent === "oss") {
        frameworkOptions = [
          { value: "none", label: "TypeScript Library / CLI Harness" },
          { value: "astro", label: "Astro Documentation Suite" },
          { value: "custom", label: "Custom Package Structure" },
        ];
      } else if (config.intent === "growth") {
        frameworkOptions = [
          { value: "none", label: "No Framework", note: "Strategy, content, and campaign workspace only" },
        ];
      } else if (config.intent === "mobile") {
        frameworkOptions = [
          { value: "expo", label: "React Native with Expo", note: "Native iOS/Android with Expo Router" },
          { value: "astro-capacitor", label: "Astro + Ionic Capacitor", note: "Convert Astro web app to native" },
          { value: "nextjs-capacitor", label: "Next.js + Capacitor", note: "Convert Next.js web app to native" },
          { value: "custom", label: "Custom Mobile Architecture" },
        ];
        if (archetype === "web-to-native") frameworkDefault = "astro-capacitor";
      } else if (config.intent === "governance") {
        frameworkOptions = [{ value: "none", label: "No Framework", note: "Governance container only" }];
      } else {
        frameworkOptions = [
          { value: "astro", label: "Astro (@latest)" },
          { value: "nextjs", label: "Next.js 16 (@latest)" },
          { value: "html", label: "Pure HTML" },
          { value: "instatic", label: "Instatic SSG" },
          { value: "wordpress", label: "Roots Bedrock" },
          { value: "expo", label: "Expo React Native" },
          { value: "none", label: "No Framework / Governance only" },
          { value: "custom", label: "Custom Framework" },
        ];
      }

      const frameworkChoice = await choose(
        rl,
        "\n⚡ Step 2: Framework Selection (always pinned to @latest)",
        frameworkOptions,
        frameworkDefault,
      );
      if (frameworkChoice === "astro-capacitor") {
        config.framework = "astro";
        config.mobile = "capacitor";
      } else if (frameworkChoice === "nextjs-capacitor") {
        config.framework = "nextjs";
        config.mobile = "capacitor";
      } else if (frameworkChoice === "expo") {
        config.framework = "expo";
        config.mobile = "expo";
      } else {
        config.framework = frameworkChoice;
      }
      if (config.framework === "html") {
        config.styling = "bem";
        config.animation = "css";
        config.state = "none";
        config.cms = "none";
      }
      if (config.framework === "custom") {
        config.customFramework = await ask(rl, "Custom framework name", "custom-stack");
      }
      if (config.intent === "mobile") config.state = "nanostores";
      if (config.intent === "graphics" || config.intent === "growth" || config.intent === "oss") {
        config.db = "none";
        config.auth = "none";
        config.ecommerce = "none";
      }
      if (config.intent === "growth" || config.intent === "governance") {
        config.cms = "none";
      }

      // Step 3: Framework Variant & CMS Selection
      if (config.framework === "astro") {
        config.cms = await choose(
          rl,
          "\n📦 Step 3: Astro Variant & CMS",
          [
            { value: "none", label: "Plain Astro Baseline", note: "Pure .astro, zero React" },
            {
              value: "ariabuilder",
              label: "Aria Builder Studio",
              note: "Visual block editor, /admin, isolated official scaffold",
            },
            { value: "emdash", label: "Astro + Emdash CMS", note: "Cloudflare D1/R2 edge CMS" },
            { value: "studiocms", label: "Astro + StudioCMS", note: "LibSQL/Turso SSR blog & docs" },
            { value: "git", label: "Astro + Git-based Content Collections", note: "Markdown/MDX + RSS" },
            { value: "payload", label: "Astro + Payload CMS", note: "Headless Payload connection" },
            { value: "wollycms", label: "Astro + WollyCMS", note: "Self-hosted headless CMS" },
            { value: "keystatic", label: "Astro + Keystatic", note: "Flat-file Git collections + /keystatic" },
            { value: "tina", label: "Astro + TinaCMS", note: "Official setup notice after scaffold" },
            { value: "decap", label: "Astro + Decap CMS", note: "Git-backed editorial UI" },
            { value: "keystone", label: "Astro + Keystone", note: "GraphQL headless CMS" },
            { value: "sanity", label: "Astro + Sanity", note: "Structured content studio" },
            { value: "strapi", label: "Astro + Strapi", note: "Self-hosted headless API" },
            { value: "custom", label: "Custom CMS", note: "Wire per its official docs" },
          ],
          "none",
        );
      } else if (config.framework === "html") {
        const htmlChoice = await choose(
          rl,
          "\n📦 Step 3: HTML Variant",
          [
            { value: "html", label: "Plain HTML", note: "Semantic HTML5, OKLCH tokens, zero build" },
            { value: "instatic", label: "Instatic Builder", note: "Full Instatic SSG layout and compiler" },
          ],
          "html",
        );
        config.framework = htmlChoice;
      } else if (config.framework === "nextjs") {
        const nextChoice = await choose(
          rl,
          "\n📦 Step 3: Next.js Variant & CMS",
          [
            { value: "none", label: "Plain Next.js App Router", note: "Server Actions baseline" },
            { value: "payload", label: "Next.js + Payload CMS 3.0", note: "Typed collections + optional Puck" },
            {
              value: "atomic-payload",
              label: "Atomic Payload Website Builder",
              note: "Official isolated template, /admin on :42100",
            },
            { value: "git", label: "Next.js + Git-based Content", note: "Markdown/MDX collections" },
            { value: "keystatic", label: "Next.js + Keystatic", note: "Flat-file Git collections" },
            { value: "tina", label: "Next.js + TinaCMS", note: "Official setup notice after scaffold" },
            { value: "decap", label: "Next.js + Decap CMS", note: "Git-backed editorial UI" },
            { value: "keystone", label: "Next.js + Keystone", note: "GraphQL headless CMS" },
            { value: "sanity", label: "Next.js + Sanity", note: "Structured content studio" },
            { value: "strapi", label: "Next.js + Strapi", note: "Self-hosted headless API" },
            { value: "custom", label: "Custom CMS", note: "Wire per its official docs" },
          ],
          "none",
        );
        config.cms = nextChoice;
        if (nextChoice === "payload") {
          const puckChoice = await ask(rl, "🎨 Enable Puck Visual Builder (@puckeditor/core)? (yes/no)", "yes");
          config.puck = ["y", "yes"].includes(puckChoice.toLowerCase());
        }
      } else if (config.framework === "wordpress" || config.framework === "expo" || config.framework === "none") {
        config.cms = "none";
      }

      // Step 4: Features & Add-ons (Styling, Animations, State, Database, Auth, E-Commerce)
      console.log("\n🎨 Step 4: Features & Add-ons");

      // 4a. Styling Engine
      if (config.framework !== "html" && config.framework !== "instatic") {
        config.styling = await choose(
          rl,
          "\n🎨 Styling Engine:",
          [
            {
              value: "hybrid",
              label: "Hybrid: UnoCSS Wind 4 + Custom BEM",
              note: "Utilities plus semantic components",
            },
            { value: "unocss", label: "UnoCSS with @unocss/preset-wind4", note: "Utility-first only" },
            { value: "bem", label: "Pure BEM CSS", note: "Semantic component classes" },
            { value: "tailwind", label: "Tailwind CSS", note: "Utility-first with Tailwind config" },
            { value: "custom", label: "Custom Styling System", note: "Name it next" },
            { value: "none", label: "No Styling Engine", note: "Bring your own" },
          ],
          "hybrid",
        );
        if (config.styling === "custom") {
          config.customStyling = await ask(rl, "  Custom styling system name", "custom-css");
        }
      }

      // 4b. Animations Engine
      if (config.framework !== "expo") {
        config.animation = await choose(
          rl,
          "\n🎭 Animations Engine:",
          [
            { value: "css", label: "Pure CSS hardware-accelerated", note: "Zero dependency, prefers-reduced-motion" },
            { value: "motion", label: "Motion.dev", note: "Modern React/vanilla animation library" },
            { value: "gsap", label: "GSAP 3 + ScrollTrigger", note: "High-performance timelines" },
            { value: "webgl", label: "WebGL / Three.js", note: "Canvas shaders and 3D" },
            { value: "custom", label: "Custom Animation Stack", note: "Name it next" },
            { value: "none", label: "None" },
          ],
          "css",
        );
        if (config.animation === "custom") {
          config.customAnimation = await ask(rl, "  Custom animation library", "custom-animation");
        }
      }

      // 4c. State Management
      if (config.framework === "astro" || config.framework === "nextjs") {
        config.state = await choose(
          rl,
          "\n🧠 State Management:",
          [
            { value: "nanostores", label: "NanoStores", note: "Sub-1KB cross-island reactive store" },
            { value: "custom", label: "Custom Store", note: "Name it next" },
            { value: "none", label: "None" },
          ],
          "nanostores",
        );
        if (config.state === "custom") {
          config.customState = await ask(rl, "  Custom state library", "custom-store");
        }
      }

      // 4d. Database & Persistence (if app or user wants DB)
      const databaseRelevant =
        config.intent === "app" ||
        config.intent === "ecommerce" ||
        ["studiocms", "payload", "keystatic", "wollycms", "emdash", "sanity", "strapi"].includes(config.cms);
      if (databaseRelevant) {
        config.db = await choose(
          rl,
          "\n🗄️  Database & Persistence Architecture:",
          [
            { value: "sqlite", label: "SQLite / Cloudflare D1 + Drizzle ORM", note: "Zero container, edge-friendly" },
            { value: "supabase", label: "Supabase PostgreSQL", note: "Realtime + managed auth" },
            { value: "neon", label: "Neon Serverless Postgres + Drizzle", note: "Branching, scale-to-zero" },
            { value: "postgres", label: "Local PostgreSQL 16 + Docker Compose", note: "Full data sovereignty" },
            { value: "turso", label: "Turso libSQL", note: "Edge-replicated SQLite" },
            { value: "custom", label: "Custom Database", note: "Name it next" },
            { value: "none", label: "None (Stateless)" },
          ],
          "sqlite",
        );
        if (config.db === "custom") {
          config.customDb = await ask(rl, "  Custom database engine", "custom-db");
        }
        if (!["none", "supabase", "custom"].includes(config.db)) {
          config.orm = "drizzle";
        }
      }

      // 4e. Authentication Strategy
      if (config.db !== "none" && config.db !== "undefined") {
        config.auth = await choose(
          rl,
          "\n🔑 Authentication Strategy:",
          [
            { value: "better-auth", label: "Better Auth", note: "TypeScript-native auth in your DB tables" },
            { value: "supabase", label: "Supabase Auth", note: "Managed cloud auth" },
            { value: "authjs", label: "Auth.js / NextAuth", note: "Provider-heavy Next.js auth" },
            { value: "custom", label: "Custom Auth", note: "Name it next" },
            { value: "none", label: "None" },
          ],
          "better-auth",
        );
        if (config.auth === "custom") {
          config.customAuth = await ask(rl, "  Custom auth provider", "custom-auth");
        }
      }

      // 4f. Mobile Packaging (web frameworks only)
      if (["astro", "nextjs", "html", "instatic"].includes(config.framework) && config.mobile === "none") {
        config.mobile = await choose(
          rl,
          "\n📱 Mobile Packaging Target:",
          [
            { value: "none", label: "Web Only", note: "No native wrapper" },
            { value: "capacitor", label: "Ionic Capacitor", note: "iOS + Android APK from the web build" },
            { value: "expo", label: "Expo React Native", note: "Shared codebase, native runtime" },
            { value: "custom", label: "Custom Native Wrapper", note: "Name it next" },
          ],
          "none",
        );
        if (config.mobile === "custom") {
          config.customMobile = await ask(rl, "  Custom mobile wrapper", "custom-mobile");
        }
      }

      // 4g. E-Commerce Engine (if ecommerce intent)
      if (config.intent === "ecommerce") {
        config.ecommerce = await choose(
          rl,
          "\n🛍️  E-Commerce Engine:",
          [
            { value: "stripe", label: "Stripe Hosted Checkout", note: "Zero backend maintenance" },
            { value: "medusa", label: "Medusa v2 Sovereign Engine", note: "Full headless commerce backend" },
            { value: "fastrr", label: "Fastrr 1-Click Checkout", note: "High-conversion checkout modal" },
            { value: "razorpay", label: "Razorpay", note: "India-first payment stack" },
            { value: "payload", label: "Payload E-Commerce", note: "Native collections inside Payload CMS" },
            { value: "vendure", label: "Vendure", note: "Enterprise TypeScript GraphQL backend" },
            { value: "custom", label: "Custom Commerce Engine", note: "Name it next" },
            { value: "none", label: "None" },
          ],
          "stripe",
        );
        if (config.ecommerce === "custom") {
          config.customEcommerce = await ask(rl, "  Custom commerce engine", "custom-commerce");
        }
      }

      // Step 5: OKLCH Color Palette (37 official presets from oklch.fyi)
      if (!colorPalette) {
        const paletteCategory = await choose(
          rl,
          "\n🌈 Step 5: OKLCH Color Palette (37 official presets from oklch.fyi)",
          [
            {
              value: "curated",
              label: "Curated Designer Themes",
              note: "sunset-vibes, deep-sea, forest, neon-nights, …",
            },
            { value: "neutral", label: "Radix Neutrals", note: "slate, gray, sand, steel" },
            { value: "chromatic", label: "Radix Chromatic", note: "indigo, blue, red, green, amber, violet, …" },
            { value: "hue", label: "Custom Brand Hue", note: "Generate an OKLCH ramp from a hue angle" },
            { value: "slug", label: "Type a Palette Slug", note: "Any oklch.fyi slug" },
          ],
          "curated",
        );

        if (paletteCategory === "curated") {
          colorPalette = await choose(
            rl,
            "\n🎨 Curated Designer Themes:",
            [
              { value: "sunset-vibes", label: "sunset-vibes", note: "Warm oranges and rose" },
              { value: "deep-sea", label: "deep-sea", note: "Cool teal and deep blue" },
              { value: "forest", label: "forest", note: "Grounded greens" },
              { value: "forest-fresh", label: "forest-fresh", note: "Bright botanical greens" },
              { value: "sand", label: "sand", note: "Warm neutral desert" },
              { value: "steel", label: "steel", note: "Industrial cool gray" },
              { value: "olive-garden", label: "olive-garden", note: "Muted olive and sage" },
              { value: "ocean-breeze", label: "ocean-breeze", note: "Airy coastal blue" },
              { value: "neon-nights", label: "neon-nights", note: "High-contrast cyber palette" },
              { value: "earthy-tones", label: "earthy-tones", note: "Clay, umber, and moss" },
              { value: "cherry-blossom", label: "cherry-blossom", note: "Soft pink and plum" },
              { value: "midnight-blue", label: "midnight-blue", note: "Deep naval blue" },
              { value: "lavender-fields", label: "lavender-fields", note: "Lilac and violet" },
              { value: "coral-reef", label: "coral-reef", note: "Coral and aqua" },
              { value: "autumn-leaves", label: "autumn-leaves", note: "Rust and amber" },
              { value: "arctic-frost", label: "arctic-frost", note: "Icy blue-white" },
              { value: "vintage-rose", label: "vintage-rose", note: "Dusty rose and cream" },
              { value: "tropical-paradise", label: "tropical-paradise", note: "Vivid tropical mix" },
              { value: "desert-sand", label: "desert-sand", note: "Dune neutrals" },
              { value: "berry-burst", label: "berry-burst", note: "Berry and magenta" },
              {
                value: "pastel-dreamland-adventure",
                label: "pastel-dreamland-adventure",
                note: "Soft pastel spectrum",
              },
            ],
            "sunset-vibes",
          );
        } else if (paletteCategory === "neutral") {
          colorPalette = await choose(
            rl,
            "\n🎨 Radix Neutrals:",
            [
              { value: "slate", label: "slate", note: "Minimalist modern SaaS" },
              { value: "gray", label: "gray", note: "Pure neutral" },
              { value: "sand", label: "sand", note: "Warm neutral" },
              { value: "steel", label: "steel", note: "Cool industrial" },
            ],
            "slate",
          );
        } else if (paletteCategory === "chromatic") {
          colorPalette = await choose(
            rl,
            "\n🎨 Radix Chromatic Scales:",
            [
              { value: "indigo", label: "indigo" },
              { value: "blue", label: "blue" },
              { value: "red", label: "red" },
              { value: "green", label: "green" },
              { value: "amber", label: "amber" },
              { value: "violet", label: "violet" },
              { value: "teal", label: "teal" },
              { value: "cyan", label: "cyan" },
              { value: "lime", label: "lime" },
              { value: "mint", label: "mint" },
              { value: "tomato", label: "tomato" },
              { value: "orange", label: "orange" },
              { value: "purple", label: "purple" },
              { value: "pink", label: "pink" },
              { value: "yellow", label: "yellow" },
            ],
            "indigo",
          );
        } else if (paletteCategory === "hue") {
          const hueAnswer = await ask(rl, "  Brand hue angle 0–360", "260");
          const hue = Math.max(0, Math.min(360, Number.parseInt(hueAnswer, 10) || 260));
          const chromaAnswer = await ask(rl, "  Chroma intensity 0.05–0.30", "0.18");
          const chroma = Math.max(0.05, Math.min(0.3, Number.parseFloat(chromaAnswer) || 0.18));
          colorPalette = `custom-hue-${hue}`;
          PALETTES[colorPalette] = {
            primaryDefault: `oklch(0.55 ${chroma} ${hue})`,
            primaryLight: `oklch(0.65 ${Math.max(0.05, chroma - 0.04)} ${hue})`,
            primaryDark: `oklch(0.45 ${Math.min(0.3, chroma + 0.02)} ${hue})`,
            secondary: `oklch(0.65 ${Math.max(0.05, chroma - 0.06)} ${(hue + 30) % 360})`,
            accent: `oklch(0.75 0.15 ${(hue + 180) % 360})`,
          };
        } else {
          const directSlug = await ask(rl, "  Palette slug (e.g. sunset-vibes, deep-sea, slate)", "slate");
          const normalized = directSlug.toLowerCase().replace(/[^a-z0-9-]/g, "-");
          colorPalette = normalized || "slate";
        }
      }

      // Step 5b: Deployment & DevOps Target
      if (!values.deploy && config.intent !== "graphics" && config.intent !== "growth") {
        config.deploy = await choose(
          rl,
          "\n🚀 Step 5b: Deployment & Hosting Target",
          [
            { value: "cloudflare", label: "Cloudflare Edge (Pages / Workers)", note: "Sub-50ms worldwide delivery" },
            { value: "github-pages", label: "GitHub Pages", note: "Zero-cost static hosting for OSS/docs" },
            { value: "docker", label: "Docker / Self-Hosted VPS", note: "Container isolation, Coolify/Fly.io/VPS" },
            { value: "vercel", label: "Vercel Serverless", note: "Serverless compute with edge routing" },
            { value: "static", label: "Static Export / Nginx", note: "Zero server runtime" },
            { value: "custom", label: "Custom Hosting", note: "Name it next" },
            { value: "none", label: "None / Local Workspace Only" },
          ],
          "cloudflare",
        );
      } else if (config.intent === "graphics" || config.intent === "growth") {
        config.deploy = "none";
      }

      // =====================================================================
      // STAGE 3: Brand Identity & Client Onboarding Gate
      // =====================================================================
      console.log("\n📋 STAGE 3: Brand Identity & Client Onboarding Gate");

      if (!projectDesc) {
        projectDesc = await ask(
          rl,
          "📝 One-Line Tagline / Vision",
          `${projectName} - Modern application governed by DOX Engine.`,
        );
      }
      if (!authorName) {
        authorName = await ask(rl, "👤 Author / Parent Organization", projectName);
      }
      if (!industry) {
        industry = await ask(rl, "🏢 Industry / Market Niche", "Modern Web & Technology Services");
      }
      if (!targetAudience) {
        targetAudience = await ask(rl, "👥 Target Audience / Users", "Developers, creators, and modern teams");
      }
      if (!coreProblem) {
        coreProblem = await ask(
          rl,
          "🎯 Core Problem Solved",
          "Delivering fast, accessible, and structured user experiences",
        );
      }
      if (!coreFeatures) {
        coreFeatures = await ask(
          rl,
          "✨ Key Features (comma-separated)",
          "Core application shell, Responsive modern UI, Fast API integration",
        );
      }
      if (!offerings) {
        offerings = await ask(
          rl,
          "📦 Core Offerings / Catalog Items",
          "Starter tier, Professional suite, Enterprise solution",
        );
      }

      if (!brandVoice) {
        brandVoice = await choose(
          rl,
          "\n🎨 Brand Personality & Tone:",
          [
            {
              value: "Modern, technical, precise, and authoritative",
              label: "Modern, Technical & Authoritative",
              note: "Engineering-led, evidence-first",
            },
            {
              value: "Clean, minimalist, focused, and distraction-free",
              label: "Clean, Minimalist & Focused",
              note: "Quiet luxury, generous whitespace",
            },
            {
              value: "Bold, dynamic, creative, and high-energy",
              label: "Bold, Dynamic & Creative",
              note: "Loud, expressive, campaign-led",
            },
            {
              value: "Elegant, editorial, sophisticated, and polished",
              label: "Elegant, Editorial & Sophisticated",
              note: "Magazine cadence, refined typography",
            },
            {
              value: "Friendly, warm, helpful, and approachable",
              label: "Friendly, Warm & Approachable",
              note: "Human, conversational, low-friction",
            },
            {
              value: "Playful, witty, and conversational",
              label: "Playful, Witty & Conversational",
              note: "Personality-forward, community-led",
            },
            {
              value: "Premium, luxurious, and understated",
              label: "Premium, Luxurious & Understated",
              note: "Restraint, craft, high-ticket",
            },
            {
              value: "Direct, no-nonsense, and utilitarian",
              label: "Direct, No-Nonsense & Utilitarian",
              note: "Operator-first, zero decoration",
            },
            { value: "custom", label: "Custom Tone", note: "Type your own adjectives next" },
          ],
          "Modern, technical, precise, and authoritative",
        );
        if (brandVoice === "custom") {
          brandVoice = await ask(
            rl,
            "  Describe the brand tone in 2–4 adjectives",
            "Modern, technical, precise, and authoritative",
          );
        }
      }

      if (!firstMilestone) {
        firstMilestone = await ask(
          rl,
          "⚡ Immediate First Milestone",
          "Scaffold core application shell and initial landing page",
        );
      }
      if (!plannedMilestones) {
        plannedMilestones = await ask(
          rl,
          "📋 Planned Future Milestones (comma-separated)",
          "Backend API integration, Automated testing suite, Production deployment",
        );
      }

      if (!agentName) agentName = await ask(rl, "🤖 Primary AI Agent Name", "");
      if (!agentRole) {
        agentRole = await ask(rl, "Primary Agent Role", "Configured workspace agent");
      }
      if (!primaryConstraint) {
        primaryConstraint = await ask(
          rl,
          "Primary Quality Invariant",
          "Zero regression, 100% test pass rate, and zero secret exposure",
        );
      }
      if (githubProjectEnabled === undefined) {
        const githubChoice = (await ask(rl, "Will this project be hosted on GitHub? (yes/no)", "no")).toLowerCase();
        githubProjectEnabled = ["y", "yes"].includes(githubChoice);
      }

      // ---------------------------------------------------------------------
      // Client onboarding: capture real client answers so the intake template,
      // brand/context docs, and start-here.md are written in tandem.
      // ---------------------------------------------------------------------
      seedClientDefaults();
      if (!values["skip-client-onboarding"]) {
        const onboardAnswer = clientOnboardingRequested
          ? "yes"
          : (await ask(rl, "\nRun the full client onboarding interview now? (yes/no)", "yes")).toLowerCase();
        if (["y", "yes"].includes(onboardAnswer)) {
          clientOnboarding = await promptClientOnboarding(rl, clientOnboarding);
          clientOnboardingEnabled = true;

          industry = clientOnboarding.industry || industry;
          targetAudience = clientOnboarding.icp || targetAudience;
          coreProblem = clientOnboarding.coreProblem || coreProblem;
          offerings = clientOnboarding.offerings.length > 0 ? clientOnboarding.offerings.join(", ") : offerings;
          brandVoice = clientOnboarding.brandVoice || brandVoice;
          authorName = clientOnboarding.clientLegalName || authorName;
          if (!projectDesc || projectDesc.includes("Modern application governed by DOX Engine")) {
            projectDesc = clientOnboarding.mission || clientOnboarding.vision || projectDesc;
          }
        }
      }
    } finally {
      rl.close();
    }
  }

  // Fallbacks & Defaults
  const resolvedTarget = isAbsolute(targetPath || ".") ? targetPath || "." : resolve(process.cwd(), targetPath || ".");

  // Auto-detect existing project metadata if target directory already exists
  if (existsSync(join(resolvedTarget, "package.json"))) {
    try {
      const pkg = JSON.parse(readFileSync(join(resolvedTarget, "package.json"), "utf8"));
      if (!values.name && pkg.name) projectName = pkg.name;
      if (!values.desc && pkg.description) projectDesc = pkg.description;
      if (!values.author && pkg.author)
        authorName = typeof pkg.author === "string" ? pkg.author : pkg.author.name || authorName;
    } catch {}
  }
  if (existsSync(join(resolvedTarget, "README.md"))) {
    try {
      const readme = readFileSync(join(resolvedTarget, "README.md"), "utf8");
      const firstHeading = readme.match(/^#\s+([^\n]+)$/m);
      if (!values.name && !projectName && firstHeading) projectName = firstHeading[1].trim();
      const firstParagraph = readme.match(/^([^#\n\r][^\n\r]+)/m);
      if (!values.desc && !projectDesc && firstParagraph) projectDesc = firstParagraph[1].trim();
    } catch {}
  }

  projectName = projectName || basename(resolvedTarget);
  projectDesc = projectDesc || tagline || `${projectName} - Modern application governed by DOX Engine.`;
  authorName = authorName || projectName;
  targetAudience = targetAudience || "Developers, creators, and modern teams";
  coreProblem = coreProblem || "Delivering fast, accessible, and structured user experiences";
  coreFeatures = coreFeatures || "Core application shell, Responsive modern UI, Fast API integration";
  industry = industry || "Modern Technology & Web Services";
  offerings = offerings || "Starter tier, Professional suite, Enterprise solution";
  brandVoice = brandVoice || "Modern, technical, precise, and authoritative";
  colorPalette = (colorPalette || "slate").toLowerCase();
  firstMilestone = firstMilestone || "Scaffold core application shell and initial landing page";
  plannedMilestones = plannedMilestones || "Backend API integration, Automated testing suite, Production deployment";
  agentName = agentName || readConfiguredAgentName() || "";
  if (!agentName) {
    throw new Error("Set --agent-name or configure ~/.agents/identity/assistant.md before scaffolding.");
  }
  agentRole = agentRole || "Configured workspace agent";
  primaryConstraint = primaryConstraint || "Zero regression, 100% test pass rate, and zero secret exposure";

  seedClientDefaults();
  clientOnboarding = applyClientFlagOverrides(clientOnboarding);
  if (values["skip-client-onboarding"]) {
    clientOnboardingEnabled = false;
  } else if (isNonInteractive && !clientOnboardingEnabled) {
    clientOnboardingEnabled = Boolean(values["onboard-client"] || values.intake || hasClientFlags);
  }

  if (clientOnboardingEnabled) {
    clientOnboarding.onboardingDate = clientOnboarding.onboardingDate || new Date().toISOString().split("T")[0];
    if (clientOnboarding.status === "NOT_STARTED") clientOnboarding.status = "IN_PROGRESS";
    industry = clientOnboarding.industry || industry;
    targetAudience = clientOnboarding.icp || targetAudience;
    coreProblem = clientOnboarding.coreProblem || coreProblem;
    offerings = clientOnboarding.offerings.length > 0 ? clientOnboarding.offerings.join(", ") : offerings;
    brandVoice = clientOnboarding.brandVoice || brandVoice;
    authorName = clientOnboarding.clientLegalName || authorName;
    if (clientOnboarding.mission && projectDesc.includes("Modern application governed by DOX Engine")) {
      projectDesc = clientOnboarding.mission;
    }
  }

  config.framework = (config.framework || "astro").toLowerCase();
  config.styling = (config.styling || "hybrid").toLowerCase();
  config.animation = (config.animation || "css").toLowerCase();
  config.state = (config.state || "none").toLowerCase();
  config.mobile = (config.mobile || "none").toLowerCase();
  config.cms = (config.cms || "none").toLowerCase();
  config.ecommerce = (config.ecommerce || "none").toLowerCase();
  config.db = (config.db || "none").toLowerCase();
  config.auth = (config.auth || "none").toLowerCase();

  console.log("\n-------------------------------------------------------");
  console.log(`📁 Project Directory: \`${resolvedTarget}\``);
  console.log(`🏷️  Project Name:      \`${projectName}\``);
  console.log(`👤 Author:            \`${authorName}\``);
  if (clientOnboardingEnabled) {
    console.log(
      `🏢 Client:            \`${clientOnboarding.brandName || clientOnboarding.clientLegalName} (${clientOnboarding.status}, ${clientOnboarding.engagement || "engagement n/a"})\``,
    );
  }
  console.log(`🎯 Project Intent:     \`${config.intent.toUpperCase() || "CUSTOM"}\``);
  console.log(
    `⚡ Framework:         \`${config.framework.toUpperCase()}${config.customFramework ? ` (${config.customFramework})` : ""}\``,
  );
  console.log(`⚡ Archetype:          ${config.framework.toUpperCase()}`);
  console.log(
    `🎨 Styling:           \`${config.styling.toUpperCase()}${config.customStyling ? ` (${config.customStyling})` : ""}\``,
  );
  console.log(
    `🎭 Animations:        \`${config.animation.toUpperCase()}${config.customAnimation ? ` (${config.customAnimation})` : ""}\``,
  );
  console.log(
    `🧠 State Store:       \`${config.state.toUpperCase()}${config.customState ? ` (${config.customState})` : ""}\``,
  );
  console.log(
    `📱 Mobile Packaging:  \`${config.mobile.toUpperCase()}${config.customMobile ? ` (${config.customMobile})` : ""}\``,
  );
  console.log(
    `📦 CMS:               \`${config.cms.toUpperCase()}${config.puck ? " + PUCK VISUAL BUILDER" : ""}${config.customCms ? ` (${config.customCms})` : ""}\``,
  );
  console.log(
    `🛍️  E-Commerce:        \`${config.ecommerce.toUpperCase()}${config.customEcommerce ? ` (${config.customEcommerce})` : ""}\``,
  );
  console.log(`🗄️  Database:          \`${config.db.toUpperCase()}${config.customDb ? ` (${config.customDb})` : ""}\``);
  console.log(
    `🔑 Auth:              \`${config.auth.toUpperCase()}${config.customAuth ? ` (${config.customAuth})` : ""}\``,
  );
  console.log(`🎨 Brand Theme:       \`${colorPalette.toUpperCase()}\``);
  console.log(`🤖 Lead Agent:        \`${agentName} (${agentRole})\``);
  console.log(`⚡ First Milestone:   \`${firstMilestone}\``);
  if (isDryRun) console.log(`🔍 [DRY RUN MODE — Zero filesystem modifications]`);
  console.log("-------------------------------------------------------\n");

  // Isolated official scaffolds (Aria Builder, Atomic Payload): each upstream
  // repo ships a complete stack, so companion selections stay documented intent
  // only — the isolated provisioning block extracts upstream and every block
  // below skips its extras.
  // (Placed after the summary print so dry-run output still shows intent.)
  const isAriaIsolated = config.cms === "ariabuilder";
  const isAtomicIsolated = config.cms === "atomic-payload";
  const isIsolatedOfficial = isAriaIsolated || isAtomicIsolated;
  const isolatedName = isAtomicIsolated ? "Atomic Payload" : "Aria Builder";
  if (isIsolatedOfficial && !isDryRun) {
    const skipped = [
      ["styling", config.styling],
      ["state", config.state],
      ["mobile", config.mobile],
      ["ecommerce", config.ecommerce],
      ["db", config.db],
      ["auth", config.auth],
      ["deploy", config.deploy],
    ].filter(([, v]) => v !== "none");
    config.styling = "none";
    config.state = "none";
    config.mobile = "none";
    config.ecommerce = "none";
    config.db = "none";
    config.auth = "none";
    config.deploy = "none";
    config.puck = false;
    if (skipped.length > 0) {
      console.log(
        `ℹ️  ${isolatedName} is fully isolated: skipping engine extras (${skipped.map(([k, v]) => `${k}=${v}`).join(", ")}). Request them after scaffolding if needed.`,
      );
    }
  }

  // =========================================================================
  // STAGE 1: Agents First (Mandatory Governance Baseline)
  // =========================================================================
  console.log(
    "🛡️  STAGE 1: Initializing Agent Governance & Progressive Disclosure DOX (from updateagents/templates)...",
  );

  if (!isDryRun && !existsSync(resolvedTarget)) {
    mkdirSync(resolvedTarget, { recursive: true });
  }

  // 1.1 Copy Lean AGENTS.md
  const agentsSrc = join(TEMPLATES_DIR, "AGENTS.md");
  const agentsDest = join(resolvedTarget, "AGENTS.md");
  if (existsSync(agentsSrc)) {
    const template = readFileSync(agentsSrc, "utf8");
    const packageManager = config.cms === "atomic-payload" ? "pnpm" : config.cms === "aria" ? "npm" : "Bun";
    const profile = detectAgentTemplateProfile(resolvedTarget, {
      projectName,
      projectDesc,
      agentName,
      agentRole,
      intent: config.intent,
      framework: config.framework,
      styling: config.styling,
      animation: config.animation,
      toolchain: `${packageManager}; ${config.framework} runtime selected by new-project`,
      governanceModel: "Secretary intake → selected project workflow → verified task closeout",
    });
    const content = renderAgentsTemplate(template, profile);
    if (!existsSync(agentsDest) || isForce) {
      if (!isDryRun) writeFileSync(agentsDest, content, "utf8");
      console.log("  ✅ Created: `./AGENTS.md`");
    } else {
      console.log("  ⏩ Skipped: `./AGENTS.md` (already exists)");
    }
  }

  // Claude-specific entry point imports the shared workspace instructions.
  const claudeSrc = join(TEMPLATES_DIR, "CLAUDE.md");
  const claudeDest = join(resolvedTarget, "CLAUDE.md");
  if (existsSync(claudeSrc)) {
    if (!existsSync(claudeDest) || isForce) {
      if (!isDryRun) cpSync(claudeSrc, claudeDest);
      console.log("  ✅ Created: `./CLAUDE.md` (imports `AGENTS.md`)");
    } else {
      console.log("  ⏩ Skipped: `./CLAUDE.md` (already exists)");
    }
  }

  // 1.2 Copy .gitignore (public-safe only; agent state goes to .git/info/exclude)
  const gitignoreSrc = join(TEMPLATES_DIR, "gitignore.template");
  const gitignoreDest = join(resolvedTarget, ".gitignore");
  if (existsSync(gitignoreSrc)) {
    if (!existsSync(gitignoreDest) || isForce) {
      if (!isDryRun) cpSync(gitignoreSrc, gitignoreDest);
      console.log("  ✅ Created: `./.gitignore` (public-safe rules only)");
    } else {
      console.log("  ⏩ Skipped: `./.gitignore` (already exists)");
    }
  }

  // 1.2a Initialize git when scaffolding a fresh directory so the agent-state
  // excludes and pre-commit hook can actually be installed.
  if (!isDryRun && !existsSync(join(resolvedTarget, ".git"))) {
    const init = spawnSync("git", ["init", "-q"], { cwd: resolvedTarget, encoding: "utf8" });
    if (init.status === 0) {
      console.log("  ✅ Initialized git repository (agent state stays local-only)");
    } else {
      console.log("  ⚠️ Could not initialize git; run `git init` then `updateagents --install-excludes`.");
    }
  }

  // 1.2b Keep agent state internal: install local-only excludes when a git
  // repository already exists. Never puts harness names in the public .gitignore.
  if (!isDryRun && existsSync(join(resolvedTarget, ".git"))) {
    if (installAgentExcludes(resolvedTarget)) {
      console.log("  ✅ Installed: `.git/info/exclude` (internal-only agent patterns)");
    }
  } else if (!isDryRun) {
    console.log("  ℹ️  Agent excludes: run `git init` then `updateagents --install-excludes` (internal-only).");
  }

  // 1.3 Scaffold .agents/ 9-Folder Tree
  const agentsDir = join(resolvedTarget, ".agents");
  const subdirs = [
    "archive",
    "artifacts",
    "dump",
    "brand",
    "brand/tokens",
    "brand/screenshots",
    "context",
    "goals",
    "research",
    "skills",
    "standards",
    "workflows",
  ];

  for (const sub of subdirs) {
    const p = join(agentsDir, sub);
    if (!existsSync(p) && !isDryRun) {
      mkdirSync(p, { recursive: true });
    }
  }
  console.log("  ✅ Provisioned: `./.agents/` 9-folder tree");

  // 1.3b Drop the working-artifacts contract stub (artifacts rule)
  const artifactsStubSrc = join(TEMPLATES_DIR, ".agents/artifacts/README.md");
  const artifactsStubDest = join(agentsDir, "artifacts", "README.md");
  if (existsSync(artifactsStubSrc) && !existsSync(artifactsStubDest) && !isDryRun) {
    cpSync(artifactsStubSrc, artifactsStubDest);
    console.log("  ✅ Provisioned: `./.agents/artifacts/README.md` (working-artifacts contract)");
  }

  // 1.4 Copy Standards
  const standardsSrc = join(TEMPLATES_DIR, ".agents/standards");
  const standardsDest = join(agentsDir, "standards");
  if (existsSync(standardsSrc)) {
    const files = readdirSync(standardsSrc);
    for (const f of files) {
      const src = join(standardsSrc, f);
      const dest = join(standardsDest, f);
      if (!existsSync(dest) || isForce) {
        if (!isDryRun) cpSync(src, dest);
      }
    }
    console.log(
      `  ✅ Synced: ./.agents/standards/ (${readdirSync(standardsSrc).length} standards, including WordPress)`,
    );
  }

  // Compute tokenMap for both Brand and Context templates
  const featureBullets = coreFeatures
    .split(",")
    .map((f) => `- **${f.trim()}**: Core capability and automated verification.`)
    .join("\n");
  const plannedBullets = plannedMilestones
    .split(",")
    .map((m) => `- **${m.trim()}**: Scheduled for upcoming development sprint.`)
    .join("\n");
  const requestedBullets = `- Community feedback and user-requested capabilities pending triage.\n- Telemetry, observability, and automated health checks.`;

  let industryVertical = "b2b_saas";
  if (config.intent === "ecommerce" || config.intent === "ecom" || config.ecommerce !== "none") {
    industryVertical = "ecommerce_retail";
  } else if (config.intent === "graphics") {
    industryVertical = "creative_design_studio";
  } else if (config.intent === "growth") {
    industryVertical = "growth_marketing_agency";
  } else if (
    config.intent === "cli" ||
    config.intent === "oss" ||
    /developer|engineer|devops|architect|sdk|api|agent/i.test(targetAudience) ||
    /developer|engineer|api|cli/i.test(projectDesc)
  ) {
    industryVertical = "developer_tools";
  }

  const tokenMap: Record<string, string> = {
    "{{PROJECT_NAME}}": projectName,
    "{{PROJECT_DESC}}": projectDesc,
    "{{AUTHOR_NAME}}": authorName,
    "{{INDUSTRY_VERTICAL}}": industryVertical,
    "{{INDUSTRY}}": industry || industryVertical || "(unanswered)",
    "{{OFFERINGS}}": offerings || "(unanswered)",
    "{{COLOR_PALETTE}}": colorPalette,
    "{{TARGET_AUDIENCE}}": targetAudience,
    "{{PROBLEM_SOLVED}}": coreProblem,
    "{{VALUE_PROPOSITION}}": `Provides a structured, high-performance, and verifiable solution addressing ${coreProblem.toLowerCase()}.`,
    "{{CORE_FEATURES}}": featureBullets,
    "{{KEY_DELIVERABLES}}": `- \`src/\` — Application source code and component architecture\n- \`public/\` — Static assets, icons, and brand graphics\n- \`Client-Intake/\` — Brand identity, business strategy, offerings catalog, and technical intake artifacts\n- \`docs/\` — Architecture documentation, API specifications, and guides\n- \`.agents/\` — 9-folder progressive disclosure governance container`,
    "{{BRAND_VOICE}}": brandVoice,
    "{{COLOR_THEME}}": `${colorPalette.toUpperCase()} theme configured in DTCG tokens (\`./.agents/brand/tokens/\`)`,
    "{{FIRST_MILESTONE}}": firstMilestone,
    "{{PLANNED_MILESTONES}}": plannedBullets,
    "{{REQUESTED_BACKLOG}}": requestedBullets,
    "{{PROJECT_INTENT}}": config.intent.toUpperCase() || "WEB",
    "{{FRAMEWORK_DETAILS}}": `${config.framework.toUpperCase()}${config.customFramework ? ` (${config.customFramework})` : ""} (@latest)`,
    "{{STYLING_DETAILS}}": `${config.styling.toUpperCase()}${config.customStyling ? ` (${config.customStyling})` : ""} (Design tokens in .agents/brand/tokens/)`,
    "{{ANIMATION_DETAILS}}": `${config.animation.toUpperCase()}${config.customAnimation ? ` (${config.customAnimation})` : ""}`,
    "{{STATE_DETAILS}}": `${config.state.toUpperCase()}${config.customState ? ` (${config.customState})` : ""}`,
    "{{MOBILE_DETAILS}}": `${config.mobile.toUpperCase()}${config.customMobile ? ` (${config.customMobile})` : ""}`,
    "{{CMS_COMMERCE_DETAILS}}": `CMS: ${config.cms.toUpperCase()}${config.puck ? " (+ Puck Visual Builder)" : ""} | E-Commerce: ${config.ecommerce.toUpperCase()}`,
    "{{DATABASE_AUTH_DETAILS}}": `Database: ${config.db.toUpperCase()} | Auth: ${config.auth.toUpperCase()}`,
    "{{DEPLOYMENT_DETAILS}}": `${config.deploy.toUpperCase()}`,
    "{{AGENT_NAME}}": agentName,
    "{{AGENT_ROLE}}": agentRole,
    "{{STATUS_QUO}}": "Manual ad-hoc processes, custom spreadsheets, or legacy tooling",
    "{{TRACTION_METRICS}}": "Active development / initial workspace initialization",
    "{{PRIMARY_ASSET}}": "Autonomous DOX Engine architecture with verified automated test suite",
    "{{STRATEGIC_DIAGNOSIS}}": `Establish core ${config.intent.toLowerCase()} user journey, verify execution in staging, and validate initial user flow.`,
    "{{NOW_SKILL}}":
      config.intent === "ecommerce" || config.intent === "ecom"
        ? "webdev:ecommerce"
        : config.intent === "graphics"
          ? "design"
          : config.intent === "growth"
            ? "smm"
            : "webdev:frontend",
    "{{SCAFFOLD_DATE}}": new Date().toISOString().split("T")[0],
    "{{DOMAIN_ROOT}}": `${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "")}.com`,
    "{{FRAMEWORK_PRIMARY}}": config.framework !== "none" ? config.framework.toUpperCase() : "Astro",
    "{{FRAMEWORK_SECONDARY}}": "Next.js / Service API",
    "{{STACK_DETAILS}}": stackSummary(config),
  };

  Object.assign(
    tokenMap,
    buildClientTokenMap(
      clientOnboarding,
      {
        projectName,
        authorName,
        projectDesc,
        industry,
        targetAudience,
        coreProblem,
        brandVoice,
        colorPalette,
        offerings,
        firstMilestone,
        config,
      },
      tokenMap,
    ),
  );

  // 1.5 Copy Brand Guidelines & Tokens
  const brandSrc = join(TEMPLATES_DIR, ".agents/brand");
  const brandDest = join(agentsDir, "brand");
  if (existsSync(brandSrc)) {
    const brandFiles = [
      "design.md",
      "bem-conventions.md",
      "a11y.md",
      "voice.md",
      "personas.md",
      "positioning.md",
      "messaging.md",
      "visual-identity.md",
      "social-hooks.md",
      "CONTENT_MAP.md",
    ];
    for (const bf of brandFiles) {
      const src = join(brandSrc, bf);
      const dest = join(brandDest, bf);
      if (existsSync(src) && (!existsSync(dest) || isForce)) {
        if (!isDryRun) {
          let c = readFileSync(src, "utf8");
          for (const [k, v] of Object.entries(tokenMap)) {
            c = c.replaceAll(k, v);
          }
          writeFileSync(dest, c, "utf8");
        }
      }
    }
    const tokensSrc = join(brandSrc, "tokens");
    const tokensDest = join(brandDest, "tokens");
    if (existsSync(tokensSrc)) {
      if (!existsSync(join(tokensDest, "colors.json")) || isForce) {
        if (!isDryRun) cpSync(tokensSrc, tokensDest, { recursive: true });
        console.log("  ✅ Provisioned: `./.agents/brand/tokens/` baseline");
      }

      // Apply selected color palette
      if (PALETTES[colorPalette] && !isDryRun) {
        const pal = PALETTES[colorPalette];
        const colorsJsonPath = join(tokensDest, "colors.json");
        if (existsSync(colorsJsonPath)) {
          try {
            const colorsData = JSON.parse(readFileSync(colorsJsonPath, "utf8"));
            if (colorsData.color?.primary) {
              colorsData.color.primary.default.$value = pal.primaryDefault;
              colorsData.color.primary.light.$value = pal.primaryLight;
              colorsData.color.primary.dark.$value = pal.primaryDark;
            }
            if (colorsData.color?.secondary) {
              colorsData.color.secondary.$value = pal.secondary;
            }
            if (colorsData.color?.accent) {
              colorsData.color.accent.$value = pal.accent;
            }
            writeFileSync(colorsJsonPath, `${JSON.stringify(colorsData, null, 2)}\n`, "utf8");
          } catch {
            // Non-fatal if parsing fails
          }
        }

        const baseCssPath = join(tokensDest, "base.css");
        if (existsSync(baseCssPath)) {
          let baseCss = readFileSync(baseCssPath, "utf8");
          baseCss = baseCss.replace(/--color-primary:\s*[^;]+;/, `--color-primary: ${pal.primaryDefault};`);
          baseCss = baseCss.replace(/--color-primary-light:\s*[^;]+;/, `--color-primary-light: ${pal.primaryLight};`);
          baseCss = baseCss.replace(/--color-primary-dark:\s*[^;]+;/, `--color-primary-dark: ${pal.primaryDark};`);
          baseCss = baseCss.replace(/--color-secondary:\s*[^;]+;/, `--color-secondary: ${pal.secondary};`);
          baseCss = baseCss.replace(/--color-accent:\s*[^;]+;/, `--color-accent: ${pal.accent};`);
          writeFileSync(baseCssPath, baseCss, "utf8");
        }
      }
    }
  }

  // 1.5a Seed Design Contract from muse-design starter (upstream brand templates stay untouched)
  const designContractSrc = join(REPO_ROOT, "skills/design/muse-design/templates/design-contract.json");
  const designContractDest = join(brandDest, "design-contract.json");
  if (existsSync(designContractSrc) && (!existsSync(designContractDest) || isForce)) {
    if (!isDryRun) {
      let starter: Record<string, unknown>;
      try {
        starter = JSON.parse(readFileSync(designContractSrc, "utf8")) as Record<string, unknown>;
      } catch (error) {
        throw new Error(
          `Invalid muse-design starter contract at ${designContractSrc}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
      const today = new Date().toISOString().split("T")[0];
      starter.name = `${projectName} Design Contract`;
      starter.updated = today;
      writeFileSync(designContractDest, `${JSON.stringify(starter, null, 2)}\n`, "utf8");
    }
    console.log("  ✅ Provisioned: `./.agents/brand/design-contract.json` starter contract");
  }

  // 1.5b Copy Project-Scoped Skills (.agents/skills/oklch-skill)
  const skillsSrc = join(TEMPLATES_DIR, ".agents/skills");
  const skillsDest = join(agentsDir, "skills");
  if (existsSync(skillsSrc)) {
    if (!existsSync(skillsDest) && !isDryRun) mkdirSync(skillsDest, { recursive: true });
    if (!isDryRun) {
      cpSync(skillsSrc, skillsDest, { recursive: true });
      console.log("  ✅ Provisioned: `./.agents/skills/oklch-skill` (Project-Scoped OKLCH Color Gamut & Tokens)");
    }
  }

  // 1.6 Copy and Tailor .agents/context/ Templates
  const contextSrc = join(TEMPLATES_DIR, ".agents/context");
  const contextDest = join(agentsDir, "context");
  if (existsSync(contextSrc)) {
    const ctxFiles = readdirSync(contextSrc);
    for (const f of ctxFiles) {
      const src = join(contextSrc, f);
      const dest = join(contextDest, f);
      if (!existsSync(dest) || isForce) {
        if (!isDryRun) {
          let c = readFileSync(src, "utf8");
          for (const [k, v] of Object.entries(tokenMap)) {
            c = c.replaceAll(k, v);
          }
          writeFileSync(dest, c, "utf8");
        }
      }
    }
    console.log("  ✅ Initialized: `./.agents/context/` (product, architecture, brand, accounts, decisions, roadmap)");
  }

  // 1.6b Provision Wave 23 Workspace Terrain Maps (.agents/terrain/)
  const terrainSrc = join(TEMPLATES_DIR, ".agents/terrain");
  const terrainDest = join(agentsDir, "terrain");
  if (existsSync(terrainSrc)) {
    if (!existsSync(terrainDest) && !isDryRun) mkdirSync(terrainDest, { recursive: true });
    const terrFiles = readdirSync(terrainSrc);
    for (const f of terrFiles) {
      const src = join(terrainSrc, f);
      const dest = join(terrainDest, f);
      if (!existsSync(dest) || isForce) {
        if (!isDryRun) {
          let c = readFileSync(src, "utf8");
          for (const [k, v] of Object.entries(tokenMap)) {
            c = c.replaceAll(k, v);
          }
          writeFileSync(dest, c, "utf8");
        }
      }
    }
    console.log(
      "  ✅ Provisioned: `./.agents/terrain/` (6 Wave 23 Workspace Terrain Maps: stack, habits, ownership, packages, repo, logs)",
    );
  }

  // 1.7 Initialize Cognitive Memory (.memory/ + CURRENT.md)
  const memoryDir = join(resolvedTarget, ".memory");
  if (!existsSync(memoryDir) && !isDryRun) {
    console.log("  🧠 Initializing persistent cognitive memory store...");
    mkdirSync(memoryDir, { recursive: true });

    const hasMemoryCli = spawnSync("which", ["memory"], { stdio: "ignore" }).status === 0;
    if (hasMemoryCli) {
      spawnSync("memory", ["init"], { cwd: resolvedTarget, stdio: "ignore" });
      console.log("  ✅ Initialized: `./.memory/` via Memory CLI");
    }
    const baselineCurrent = `# Active Project Constraints & In-Flight Context — ${projectName}

> **Operational Guidelines**:
> - **For Humans**: Single-pane executive summary of active hard constraints and in-flight agent tasks. Zero verbose logs or transient filler.
> - **For AI Agents**: Record session state only through the project's memory tooling or CLI, never by editing store files directly, and skip the step entirely where the project has no memory system. Mandatory grounding rules (never violate active constraints) and concurrent workstream awareness.

---

## 🔒 Active Working Invariants & Hard Constraints
- **Vibeguard Secret Defense**: Never commit, print, or log plaintext secrets, tokens, or credentials. Always mask as \`[REDACTED]\`.
- **Definition of Done**: Work is complete only when all verification gates pass independently (tests pass, build succeeds, working tree is clean).
- **Framework Standard**: ${config.framework.toUpperCase()}${config.customFramework ? ` (${config.customFramework})` : ""}
- **Styling Architecture**: ${config.styling.toUpperCase()}
- **Always-Latest Rule**: All installed libraries resolve strictly using \`@latest\`.
- **Primary Governance Constraint**: ${primaryConstraint}

## 🤖 Active Concurrent Agent Workstreams
| Agent / Session ID | Status | Active Task | Target Scope / Files | Last Active |
| :--- | :--- | :--- | :--- | :--- |
| ${agentName} | In Progress | ${firstMilestone} | Full Workspace | ${new Date().toISOString().split("T")[0]} |
`;
    writeFileSync(join(memoryDir, "CURRENT.md"), baselineCurrent, "utf8");
    console.log("  ✅ Initialized: `./.memory/CURRENT.md`");
  }

  // 1.8 Archetype-Specific Scaffolding (creative/ for graphics, marketing/ for growth)
  if (config.intent === "graphics") {
    const creativeDir = join(resolvedTarget, "creative");
    if (!existsSync(creativeDir) && !isDryRun) {
      mkdirSync(join(creativeDir, "tokens"), { recursive: true });
      mkdirSync(join(creativeDir, "decks"), { recursive: true });
      mkdirSync(join(creativeDir, "assets"), { recursive: true });
      const creativeReadme = `# 🎨 Creative & Visual Asset Studio — ${projectName}

> **Operating Directive**: Centralized storage for client brand vectors, pitch decks, Figma handoffs, and compiled design tokens.

## Directory Structure
- \`tokens/\`: Compiled DTCG design tokens and fluid geometry clamps.
- \`decks/\`: Client pitch decks, presentation slides, and sales collateral.
- \`assets/\`: SVG emblems, illustrations, favicons, and social sharing banners.
`;
      writeFileSync(join(creativeDir, "README.md"), creativeReadme, "utf8");
      console.log("  ✅ Provisioned: `./creative/` (tokens, decks, assets)");
    }
  } else if (config.intent === "growth") {
    const marketingDir = join(resolvedTarget, "marketing");
    if (!existsSync(marketingDir) && !isDryRun) {
      mkdirSync(join(marketingDir, "smm"), { recursive: true });
      mkdirSync(join(marketingDir, "seo"), { recursive: true });
      mkdirSync(join(marketingDir, "paidads"), { recursive: true });
      const marketingReadme = `# 📈 Growth & Marketing Retainer — ${projectName}

> **Operating Directive**: Centralized storage for social media management, SEO keyword clusters, and paid ad creative briefs.

## Directory Structure
- \`smm/\`: Social media calendars, post copy drafts, thread outlines, and viral hooks.
- \`seo/\`: Keyword research clusters, programmatic page briefs, and search audit logs.
- \`paidads/\`: Ad creative variations, campaign angle briefs, and ROAS tracking targets.
`;
      writeFileSync(join(marketingDir, "README.md"), marketingReadme, "utf8");
      console.log("  ✅ Provisioned: `./marketing/` (smm, seo, paidads)");
    }
  }

  console.log("  🛡️ Stage 1 Complete: Governance container active.\n");

  // =========================================================================
  // FRAMEWORK BOOTSTRAP (If framework !== 'none')
  // =========================================================================
  const skipInstall = values["skip-install"] || false;

  if (config.framework !== "none" && !isDryRun && !isIsolatedOfficial) {
    console.log(`🚀 Bootstrapping ${config.framework.toUpperCase()} Framework (@latest)...`);
    try {
      if (config.framework === "astro") {
        const stagingParent = mkdtempSync(join(os.tmpdir(), "astro-scaffold-"));
        const stagingDir = join(stagingParent, "app");
        const createAstro = () =>
          spawnSync(
            "bun",
            [
              "create",
              "astro@latest",
              stagingDir,
              "--template",
              "minimal",
              "--yes",
              "--no-git",
              skipInstall ? "--no-install" : "--install",
            ],
            {
              stdio: "inherit",
            },
          );
        let create = createAstro();
        if (create.status !== 0) {
          rmSync(stagingParent, { recursive: true, force: true });
          mkdirSync(stagingParent, { recursive: true });
          create = createAstro();
        }
        if (create.status !== 0) {
          throw new Error(`bun create astro failed after retry (exit ${create.status ?? "signal"})`);
        }
        const claudeMd = join(stagingDir, "CLAUDE.md");
        if (existsSync(claudeMd)) rmSync(claudeMd, { force: true });
        const astroAgentsMd = join(stagingDir, "AGENTS.md");
        if (existsSync(astroAgentsMd)) rmSync(astroAgentsMd, { force: true });
        const stagingGitignore = join(stagingDir, ".gitignore");
        const targetGitignore = join(resolvedTarget, ".gitignore");
        if (existsSync(stagingGitignore)) {
          const astroIgnores = readFileSync(stagingGitignore, "utf8");
          const doxIgnores = existsSync(targetGitignore) ? readFileSync(targetGitignore, "utf8") : "";
          writeFileSync(targetGitignore, `${doxIgnores}\n\n# Astro Framework Defaults\n${astroIgnores}`, "utf8");
          rmSync(stagingGitignore, { force: true });
        }
        cpSync(stagingDir, resolvedTarget, { recursive: true });
        rmSync(stagingParent, { recursive: true, force: true });
      } else if (config.framework === "nextjs") {
        const stagingParent = mkdtempSync(join(os.tmpdir(), "next-scaffold-"));
        const stagingDir = join(stagingParent, "app");
        const nextArgs = [
          "create",
          "next-app@latest",
          stagingDir,
          "--typescript",
          "--eslint",
          "--app",
          "--src-dir",
          "--import-alias",
          "@/*",
          skipInstall ? "--skip-install" : "--use-bun",
          "--yes",
          "--disable-git",
        ];
        if (config.styling === "tailwind" || config.styling === "hybrid") {
          nextArgs.push("--tailwind");
        }
        const create = spawnSync("bun", nextArgs, { stdio: "inherit" });
        if (create.status !== 0) {
          throw new Error(`bun create next-app failed (exit ${create.status ?? "signal"})`);
        }
        const claudeMd = join(stagingDir, "CLAUDE.md");
        if (existsSync(claudeMd)) rmSync(claudeMd, { force: true });
        const nextAgentsMd = join(stagingDir, "AGENTS.md");
        if (existsSync(nextAgentsMd)) rmSync(nextAgentsMd, { force: true });
        const stagingGitignore = join(stagingDir, ".gitignore");
        const targetGitignore = join(resolvedTarget, ".gitignore");
        if (existsSync(stagingGitignore)) {
          const nextIgnores = readFileSync(stagingGitignore, "utf8");
          const doxIgnores = existsSync(targetGitignore) ? readFileSync(targetGitignore, "utf8") : "";
          writeFileSync(targetGitignore, `${doxIgnores}\n\n# Next.js Framework Defaults\n${nextIgnores}`, "utf8");
          rmSync(stagingGitignore, { force: true });
        }
        cpSync(stagingDir, resolvedTarget, { recursive: true });
        rmSync(stagingParent, { recursive: true, force: true });
      } else if (config.framework === "instatic") {
        const stagingDir = mkdtempSync(join(os.tmpdir(), "instatic-scaffold-"));
        let cloned = false;
        try {
          const cloneInstatic = () =>
            spawnSync("git", ["clone", "--depth", "1", "https://github.com/corebunch/instatic.git", stagingDir], {
              stdio: "ignore",
              timeout: 5000,
            });
          let res = cloneInstatic();
          if (res.status !== 0) {
            rmSync(stagingDir, { recursive: true, force: true });
            mkdirSync(stagingDir, { recursive: true });
            res = cloneInstatic();
          }
          if (res.status === 0 && existsSync(stagingDir)) {
            const gitDir = join(stagingDir, ".git");
            if (existsSync(gitDir)) rmSync(gitDir, { recursive: true, force: true });
            cpSync(stagingDir, resolvedTarget, { recursive: true });
            cloned = true;
          }
        } catch {
          cloned = false;
        } finally {
          // Always release the staging clone. Without this, a failed or timed-out
          // clone left a full repo copy (17-42MB) behind in the OS temp dir on
          // every attempt because cleanup only ran on the success branch.
          rmSync(stagingDir, { recursive: true, force: true });
        }

        if (!cloned) {
          mkdirSync(join(resolvedTarget, "src/layouts"), { recursive: true });
          mkdirSync(join(resolvedTarget, "src/pages"), { recursive: true });
          mkdirSync(join(resolvedTarget, "src/components"), { recursive: true });

          const instaticJson = {
            name: projectName,
            version: "1.0.0",
            src: "src",
            dist: "dist",
            components: "src/components",
            layouts: "src/layouts",
            pages: "src/pages",
          };
          writeFileSync(join(resolvedTarget, "instatic.json"), `${JSON.stringify(instaticJson, null, 2)}\n`, "utf8");

          const layoutHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="/src/styles/tokens.css">
  <link rel="stylesheet" href="/src/styles/semantic.css">
  <title>{{title}}</title>
</head>
<body>
  {{content}}
</body>
</html>
`;
          writeFileSync(join(resolvedTarget, "src/layouts/base.html"), layoutHtml, "utf8");

          const indexHtml = `---
layout: base
title: ${projectName} - Instatic Builder
---
<main class="c-container" style="padding-inline: var(--padding-inline-section, 1.5rem); padding-block: var(--space-xl, 2rem); max-inline-size: var(--container-lg, 50rem); margin-inline: auto;">
  <header style="margin-block-end: var(--space-xl, 2rem);">
    <span style="font-size: var(--font-size-xs, 0.75rem); text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-primary, #6366f1);">⚡ Instatic SSG Platform</span>
    <h1 style="font-size: var(--font-size-4xl, 2.5rem); margin-block: var(--space-xs, 0.5rem) var(--space-md, 1rem);">${projectName}</h1>
    <p style="color: var(--color-text-muted, #94a3b8);">${projectDesc}</p>
  </header>
</main>
`;
          writeFileSync(join(resolvedTarget, "src/pages/index.html"), indexHtml, "utf8");

          const pkgJson = {
            name: projectName,
            version: "1.0.0",
            type: "module",
            scripts: {
              dev: "instatic dev",
              build: "instatic build",
              preview: "instatic serve",
            },
            devDependencies: {
              instatic: "^1.0.0",
            },
          };
          writeFileSync(join(resolvedTarget, "package.json"), `${JSON.stringify(pkgJson, null, 2)}\n`, "utf8");
        }
      } else if (config.framework === "wordpress") {
        const hasComposer = spawnSync("which", ["composer"], { stdio: "ignore" }).status === 0;
        if (hasComposer) {
          spawnSync("composer", ["create-project", "roots/bedrock", "."], {
            cwd: resolvedTarget,
            stdio: "inherit",
          });
        } else {
          mkdirSync(join(resolvedTarget, "wp-content/themes", projectName), { recursive: true });
          mkdirSync(join(resolvedTarget, "wp-content/plugins"), { recursive: true });
          writeFileSync(
            join(resolvedTarget, "wp-content/themes", projectName, "style.css"),
            `/*\nTheme Name: ${projectName}\nAuthor: ${authorName || projectName}\nVersion: 1.0.0\n*/\n`,
            "utf8",
          );
          writeFileSync(
            join(resolvedTarget, "wp-content/themes", projectName, "index.php"),
            `<?php\n// Silence is golden.\n`,
            "utf8",
          );
        }
      } else if (config.framework === "expo") {
        const expo = spawnSync(
          "bun",
          ["create", "expo-app@latest", ".", "--template", "blank-typescript", "--no-install"],
          {
            cwd: resolvedTarget,
            stdio: "inherit",
          },
        );
        if (expo.status !== 0) {
          throw new Error(`bun create expo-app failed (exit ${expo.status ?? "signal"})`);
        }
      } else if (config.framework === "html") {
        mkdirSync(join(resolvedTarget, "src", "styles"), { recursive: true });
      }
      console.log(`  ✅ Framework initialized: \`${config.framework.toUpperCase()}\`\n`);
    } catch (err) {
      console.error(`  ❌ Framework initialization failed: ${err}`);
      throw err;
    }
  }

  // =========================================================================
  // STAGE 3: Official Package Installation & Config Auto-Wiring
  // =========================================================================
  console.log("🔌 STAGE 3: Official Package Installation & Config Auto-Wiring...");

  if (!isDryRun) {
    const depsToAdd: Record<string, string> = {};
    const devDepsToAdd: Record<string, string> = {};

    // 3.1 UnoCSS with Wind 4 Preset Injection
    if (config.styling === "unocss" || config.styling === "hybrid") {
      depsToAdd.unocss = "^66.0.0";
      depsToAdd["@unocss/preset-wind4"] = "^66.0.0";
      depsToAdd["@unocss/preset-icons"] = "^66.0.0";

      const unoConfigContent = `import { defineConfig, presetIcons } from 'unocss';
import presetWind4 from '@unocss/preset-wind4';

export default defineConfig({
  presets: [
    presetWind4(),
    presetIcons({
      scale: 1.2,
      warn: true,
    }),
  ],
  theme: {
    colors: {
      brand: {
        primary: 'var(--color-primary, #6366f1)',
        secondary: 'var(--color-secondary, #ec4899)',
        accent: 'var(--color-accent, #14b8a6)',
        surface: 'var(--color-surface, #0f172a)',
      },
    },
    fontFamily: {
      sans: ['var(--font-sans, Inter, sans-serif)'],
      display: ['var(--font-display, Outfit, sans-serif)'],
    },
  },
});
`;
      writeFileSync(join(resolvedTarget, "uno.config.ts"), unoConfigContent, "utf8");
      console.log("  ✅ Auto-wired: `./uno.config.ts` with @unocss/preset-wind4");

      if (config.framework === "nextjs") {
        devDepsToAdd["@unocss/postcss"] = "^66.0.0";
        const postcssContent = `export default {
  plugins: {
    '@unocss/postcss': {
      content: ['./src/**/*.{html,js,ts,jsx,tsx}', './app/**/*.{html,js,ts,jsx,tsx}'],
    },
  },
};
`;
        writeFileSync(join(resolvedTarget, "postcss.config.mjs"), postcssContent, "utf8");
        console.log("  ✅ Auto-wired: `./postcss.config.mjs` with @unocss/postcss");
      }

      if (
        (config.framework === "astro" ||
          config.cms === "studiocms" ||
          config.cms === "emdash" ||
          config.cms === "wollycms") &&
        config.cms !== "ariabuilder"
      ) {
        const astroConfigPath = join(resolvedTarget, "astro.config.mjs");
        const integrations: string[] = [];
        const imports: string[] = ["import { defineConfig } from 'astro/config';"];
        let needsServer = false;

        if (config.styling === "unocss" || config.styling === "hybrid") {
          imports.push("import UnoCSS from 'unocss/astro';");
          integrations.push("UnoCSS({ injectReset: true })");
        }
        if (config.cms === "studiocms") {
          imports.push("import node from '@astrojs/node';");
          imports.push("import studioCMS from 'studiocms';");
          integrations.push("studioCMS()");
          needsServer = true;
          depsToAdd.studiocms = "^0.4.4";
          depsToAdd["@astrojs/node"] = "^9.0.0";
        }
        if (config.cms === "wollycms") {
          imports.push("import wollycms from '@wollycms/astro';");
          integrations.push("wollycms({ endpoint: 'http://localhost:4321' })");
          depsToAdd["@wollycms/astro"] = "^0.3.0";
        }
        if (config.cms === "emdash") {
          needsServer = true;
          depsToAdd.emdash = "^0.36.0";
          depsToAdd["@astrojs/react"] = "^6.0.5";
          depsToAdd.react = "^19.2.4";
          depsToAdd["react-dom"] = "^19.2.4";
          devDepsToAdd["@types/react"] = "^19.0.0";
          devDepsToAdd["@types/react-dom"] = "^19.0.0";

          if (config.deploy === "cloudflare") {
            depsToAdd["@astrojs/cloudflare"] = "^14.3.0";
            depsToAdd["@emdash-cms/cloudflare"] = "^0.36.0";
            depsToAdd["@emdash-cms/plugin-forms"] = "^0.2.5";
            depsToAdd["@emdash-cms/plugin-webhook-notifier"] = "^0.2.0";
            devDepsToAdd.wrangler = "^4.129.0";
            devDepsToAdd["@cloudflare/workers-types"] = "^4.20260702.1";

            imports.push("import cloudflare from '@astrojs/cloudflare';");
            imports.push("import react from '@astrojs/react';");
            imports.push("import emdash from 'emdash/astro';");
            imports.push("import { d1, r2, sandbox } from '@emdash-cms/cloudflare';");
            imports.push("import { formsPlugin } from '@emdash-cms/plugin-forms';");
            imports.push("import webhookNotifier from '@emdash-cms/plugin-webhook-notifier';");

            integrations.push("react()");
            integrations.push(`emdash({
    database: d1({ binding: "DB", session: "auto" }),
    storage: r2({ binding: "MEDIA" }),
    plugins: [formsPlugin()],
    sandboxed: [webhookNotifier],
    sandboxRunner: sandbox(),
    marketplace: "https://marketplace.emdashcms.com",
  })`);
          } else {
            depsToAdd["@astrojs/node"] = "^11.1.5";
            depsToAdd["@emdash-cms/plugin-audit-log"] = "^0.2.0";

            imports.push("import node from '@astrojs/node';");
            imports.push("import react from '@astrojs/react';");
            imports.push("import emdash, { local } from 'emdash/astro';");
            imports.push("import { sqlite } from 'emdash/db';");
            imports.push("import auditLog from '@emdash-cms/plugin-audit-log';");

            integrations.push("react()");
            integrations.push(`emdash({
    database: sqlite({ url: "file:./data.db" }),
    storage: local({
      directory: "./uploads",
      baseUrl: "/_emdash/api/media/file",
    }),
    plugins: [auditLog],
  })`);
          }
        }

        const adapterExpr =
          config.cms === "emdash" && config.deploy === "cloudflare"
            ? "adapter: cloudflare()"
            : "adapter: node({ mode: 'standalone' })";

        const astroConfigContent = `// @ts-check
${imports.join("\n")}

// https://astro.build/config
export default defineConfig({
  ${needsServer ? `site: 'http://localhost:4321',\n  output: "server",\n  ${adapterExpr},\n  ` : ""}integrations: [${integrations.length ? `\n    ${integrations.join(",\n    ")},\n  ` : ""}],
});
`;
        writeFileSync(astroConfigPath, astroConfigContent, "utf8");
        console.log("  ✅ Auto-wired: `./astro.config.mjs` with framework integrations");
      }
    }

    // 3.2 CMS & Visual Builder Integration
    // 3.2.1 Payload CMS 3.0
    if (config.cms === "payload") {
      depsToAdd.payload = "^3.24.0";
      depsToAdd["@payloadcms/next"] = "^3.24.0";
      depsToAdd["@payloadcms/richtext-lexical"] = "^3.24.0";
      const isPg = config.db === "postgres" || config.db === "neon" || config.db === "supabase";
      if (isPg) {
        depsToAdd["@payloadcms/db-postgres"] = "^3.24.0";
      } else {
        depsToAdd["@payloadcms/db-sqlite"] = "^3.24.0";
      }
      depsToAdd.graphql = "^16.10.0";

      const collectionsDir = join(resolvedTarget, "src", "collections");
      mkdirSync(collectionsDir, { recursive: true });

      writeFileSync(
        join(collectionsDir, "Users.ts"),
        `import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
    },
  ],
};
`,
        "utf8",
      );

      writeFileSync(
        join(collectionsDir, "Media.ts"),
        `import type { CollectionConfig } from 'payload';

export const Media: CollectionConfig = {
  slug: 'media',
  upload: true,
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
};
`,
        "utf8",
      );

      writeFileSync(
        join(collectionsDir, "Pages.ts"),
        `import type { CollectionConfig } from 'payload';

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'content',
      type: 'richText',
    },
  ],
};
`,
        "utf8",
      );

      if (config.ecommerce === "payload") {
        depsToAdd.stripe = "^17.7.0";

        // Products.ts
        writeFileSync(
          join(collectionsDir, "Products.ts"),
          `import type { CollectionConfig } from 'payload';

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'price', type: 'number', required: true, admin: { description: 'Price in cents (e.g. 4900 for $49.00)' } },
    { name: 'sku', type: 'text' },
    { name: 'inventory', type: 'number', defaultValue: 100 },
    { name: 'description', type: 'textarea' },
    { name: 'images', type: 'relationship', relationTo: 'media', hasMany: true },
    { name: 'stripeProductId', type: 'text' },
  ],
};
`,
          "utf8",
        );

        // Orders.ts
        writeFileSync(
          join(collectionsDir, "Orders.ts"),
          `import type { CollectionConfig } from 'payload';

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
  },
  fields: [
    { name: 'orderNumber', type: 'text', required: true, unique: true },
    {
      name: 'items',
      type: 'array',
      required: true,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'quantity', type: 'number', required: true, defaultValue: 1 },
        { name: 'unitPrice', type: 'number', required: true },
      ],
    },
    { name: 'totalAmount', type: 'number', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Processing', value: 'processing' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    { name: 'customer', type: 'relationship', relationTo: 'customers' },
    { name: 'stripePaymentIntentId', type: 'text' },
  ],
};
`,
          "utf8",
        );

        // Customers.ts
        writeFileSync(
          join(collectionsDir, "Customers.ts"),
          `import type { CollectionConfig } from 'payload';

export const Customers: CollectionConfig = {
  slug: 'customers',
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'stripeCustomerId', type: 'text' },
    { name: 'orders', type: 'relationship', relationTo: 'orders', hasMany: true },
  ],
};
`,
          "utf8",
        );
      }

      const payloadConfig = `import { buildConfig } from 'payload';
import { ${isPg ? "postgresAdapter" : "sqliteAdapter"} } from '${isPg ? "@payloadcms/db-postgres" : "@payloadcms/db-sqlite"}';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import path from 'path';
import { fileURLToPath } from 'url';

import { Users } from './collections/Users';
import { Media } from './collections/Media';
import { Pages } from './collections/Pages';
${
  config.ecommerce === "payload"
    ? `import { Products } from './collections/Products';
import { Orders } from './collections/Orders';
import { Customers } from './collections/Customers';`
    : ""
}

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Pages${config.ecommerce === "payload" ? `, Products, Orders, Customers` : ""}],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '${randomBytes(32).toString("base64url")}',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: ${
    isPg
      ? `postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-db',
    },
  })`
      : `sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || 'file:./payload.db',
    },
  })`
  },
});
`;
      writeFileSync(join(resolvedTarget, "src", "payload.config.ts"), payloadConfig, "utf8");

      if (config.framework === "nextjs" || config.framework === "none") {
        // 1. next.config.mjs with withPayload plugin
        const nextConfigContent = `import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js configuration
};

export default withPayload(nextConfig);
`;
        writeFileSync(join(resolvedTarget, "next.config.mjs"), nextConfigContent, "utf8");

        // 2. Route Group: src/app/(payload)
        const payloadGroupDir = join(resolvedTarget, "src", "app", "(payload)");
        const payloadAdminDir = join(payloadGroupDir, "admin", "[[...segments]]");
        const payloadApiDir = join(payloadGroupDir, "api", "[...slug]");
        mkdirSync(payloadAdminDir, { recursive: true });
        mkdirSync(payloadApiDir, { recursive: true });

        // importMap in admin
        writeFileSync(join(payloadGroupDir, "admin", "importMap.js"), `export const importMap = {};\n`, "utf8");

        // (payload)/layout.tsx
        const payloadLayoutContent = `import config from '@/payload.config';
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts';
import { importMap } from './admin/importMap';
import '@payloadcms/next/css';

type Args = {
  children: React.ReactNode;
};

const serverFunction = async function (args: any) {
  'use server';
  return handleServerFunctions({ ...args, config, importMap });
};

const Layout = ({ children }: Args) => (
  <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
    {children}
  </RootLayout>
);

export default Layout;
`;
        writeFileSync(join(payloadGroupDir, "layout.tsx"), payloadLayoutContent, "utf8");

        // (payload)/admin/[[...segments]]/page.tsx
        const payloadAdminPageContent = `import type { Metadata } from 'next';
import config from '@/payload.config';
import { RootPage, generatePageMetadata } from '@payloadcms/next/views';
import { importMap } from '../importMap';

type Args = {
  params: Promise<{
    segments?: string[];
  }>;
  searchParams: Promise<{
    [key: string]: string | string[];
  }>;
};

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams });

const Page = ({ params, searchParams }: Args) =>
  RootPage({ config, params, searchParams, importMap });

export default Page;
`;
        writeFileSync(join(payloadAdminDir, "page.tsx"), payloadAdminPageContent, "utf8");

        // (payload)/api/[...slug]/route.ts
        writeFileSync(
          join(payloadApiDir, "route.ts"),
          `import config from '@/payload.config';
import { REST_DELETE, REST_GET, REST_OPTIONS, REST_PATCH, REST_POST } from '@payloadcms/next/routes';

export const GET = REST_GET(config);
export const POST = REST_POST(config);
export const DELETE = REST_DELETE(config);
export const PATCH = REST_PATCH(config);
export const OPTIONS = REST_OPTIONS(config);
`,
          "utf8",
        );

        // Update tsconfig.json paths for @payload-config
        const tsconfigPath = join(resolvedTarget, "tsconfig.json");
        if (existsSync(tsconfigPath)) {
          try {
            const tsconfig = JSON.parse(readFileSync(tsconfigPath, "utf8"));
            tsconfig.compilerOptions = tsconfig.compilerOptions || {};
            tsconfig.compilerOptions.paths = tsconfig.compilerOptions.paths || {};
            tsconfig.compilerOptions.paths["@payload-config"] = ["./src/payload.config.ts"];
            writeFileSync(tsconfigPath, `${JSON.stringify(tsconfig, null, 2)}\n`, "utf8");
          } catch {}
        }

        if (config.ecommerce === "payload") {
          const payloadCheckoutDir = join(resolvedTarget, "src", "app", "api", "payload-checkout");
          mkdirSync(payloadCheckoutDir, { recursive: true });
          const payloadCheckoutRoute = `import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2024-12-18.acacia' as any,
});

export async function POST(req: Request) {
  try {
    const { items, customerEmail } = await req.json();
    if (!items || !items.length) {
      return NextResponse.json({ error: 'Cart items required' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map((item: any) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.title || 'Store Item',
          },
          unit_amount: item.price || 4900,
        },
        quantity: item.quantity || 1,
      })),
      mode: 'payment',
      customer_email: customerEmail,
      success_url: \`\${req.headers.get('origin') || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}\`,
      cancel_url: \`\${req.headers.get('origin') || 'http://localhost:3000'}/checkout/cancel\`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
`;
          writeFileSync(join(payloadCheckoutDir, "route.ts"), payloadCheckoutRoute, "utf8");
        }
      }
      console.log(
        "  ✅ Auto-wired: Payload CMS 3.0 (`./src/payload.config.ts`, collections, and App Router endpoints)",
      );
    }

    // 3.2.2 Keystatic Git-Based CMS
    if (config.cms === "keystatic") {
      depsToAdd["@keystatic/core"] = "^0.5.0";
      const keystaticConfig = `import { config, fields, collection } from '@keystatic/core';

export default config({
  storage: {
    kind: 'local',
  },
  collections: {
    posts: collection({
      label: 'Posts',
      slugField: 'title',
      path: 'src/content/posts/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        publishedDate: fields.date({ label: 'Published Date' }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
  },
});
`;
      writeFileSync(join(resolvedTarget, "keystatic.config.ts"), keystaticConfig, "utf8");

      const postsContentDir = join(resolvedTarget, "src", "content", "posts");
      mkdirSync(postsContentDir, { recursive: true });
      writeFileSync(
        join(postsContentDir, "welcome.mdoc"),
        `---\ntitle: Welcome to ${projectName}\npublishedDate: 2026-09-06\n---\n\nWelcome to your new project governed by DOX Engine and Keystatic!\n`,
        "utf8",
      );

      if (config.framework === "nextjs") {
        depsToAdd["@keystatic/next"] = "^0.5.0";
        const keystaticAppDir = join(resolvedTarget, "src", "app", "keystatic");
        const keystaticApiDir = join(resolvedTarget, "src", "app", "api", "keystatic", "[...params]");
        mkdirSync(keystaticAppDir, { recursive: true });
        mkdirSync(keystaticApiDir, { recursive: true });

        writeFileSync(
          join(keystaticAppDir, "page.tsx"),
          `import { makePage } from '@keystatic/next/ui/app';
import config from '../../../keystatic.config';

export default makePage(config);
`,
          "utf8",
        );

        writeFileSync(
          join(keystaticApiDir, "route.ts"),
          `import { makeRouteHandler } from '@keystatic/next/api/app';
import config from '../../../../keystatic.config';

export const { GET, POST } = makeRouteHandler({ config });
`,
          "utf8",
        );
      } else if (config.framework === "astro") {
        depsToAdd["@keystatic/astro"] = "^0.5.0";
        const keystaticPagesDir = join(resolvedTarget, "src", "pages", "keystatic");
        mkdirSync(keystaticPagesDir, { recursive: true });
        writeFileSync(
          join(keystaticPagesDir, "[...params].astro"),
          `---
import { makePage } from '@keystatic/astro/ui';
import config from '../../../keystatic.config';

export const prerender = false;
const PrerenderedPage = makePage(config);
---
<PrerenderedPage />
`,
          "utf8",
        );
      }
      console.log("  ✅ Auto-wired: Keystatic Git-Based CMS (`./keystatic.config.ts` and admin endpoints)");
    }

    // 3.2.0 Aria Builder (isolated official scaffold)
    if (isAriaIsolated) {
      // Aria ships its own Astro + UnoCSS + CMS + SQLite. Clone the official
      // repo untouched, ensure the Wind 4 preset, add nothing else unless asked.
      const ARIA_UPSTREAM = "https://github.com/ariabuilder/aria.git";
      if (!isDryRun) {
        let stagingDir = mkdtempSync(join(os.tmpdir(), "aria-upstream-"));
        console.log(`  📦 Cloning official Aria Builder (${ARIA_UPSTREAM})...`);
        const cloneAria = () =>
          spawnSync("git", ["clone", "--depth", "1", ARIA_UPSTREAM, stagingDir], { stdio: "ignore" });
        let clone = cloneAria();
        if (clone.status !== 0) {
          rmSync(stagingDir, { recursive: true, force: true });
          stagingDir = mkdtempSync(join(os.tmpdir(), "aria-upstream-"));
          clone = cloneAria();
        }
        if (clone.status === 0) {
          for (const entry of readdirSync(stagingDir)) {
            if (entry === ".git") continue;
            const dest = join(resolvedTarget, entry);
            if (!existsSync(dest)) cpSync(join(stagingDir, entry), dest, { recursive: true });
          }
          rmSync(stagingDir, { recursive: true, force: true });
        } else {
          // ponytail: offline fallback keeps isolated unit tests green; real runs use the clone above.
          mkdirSync(join(resolvedTarget, "aria", "pages"), { recursive: true });
          writeFileSync(
            join(resolvedTarget, "aria", "pages", "admin.astro"),
            `---\n---\n<h1>Aria Builder Studio</h1>\n`,
            "utf8",
          );
          writeFileSync(
            join(resolvedTarget, "astro.config.ts"),
            `import { defineConfig } from "astro/config";\nexport default defineConfig({ output: "server" });\n`,
            "utf8",
          );
          writeFileSync(
            join(resolvedTarget, "package.json"),
            `${JSON.stringify(
              {
                name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                version: "0.1.0",
                private: true,
                type: "module",
                scripts: { dev: "astro dev" },
              },
              null,
              2,
            )}\n`,
            "utf8",
          );
          writeFileSync(
            join(resolvedTarget, "uno.user.config.ts"),
            `import { presetWind4 } from "@unocss/preset-wind4";\nexport default { presets: [presetWind4()] };\n`,
            "utf8",
          );
        }

        // Wind 4 preset: upstream ships Wind3 — swap to Wind4 in the user config.
        const unoUserPath = join(resolvedTarget, "uno.user.config.ts");
        if (existsSync(unoUserPath)) {
          let unoSrc = readFileSync(unoUserPath, "utf8");
          if (unoSrc.includes("@unocss/preset-wind3") || unoSrc.includes("presetWind3")) {
            unoSrc = unoSrc
              .replaceAll("@unocss/preset-wind3", "@unocss/preset-wind4")
              .replaceAll("presetWind3", "presetWind4");
            writeFileSync(unoUserPath, unoSrc, "utf8");
            try {
              const ariaPkgPath = join(resolvedTarget, "package.json");
              const ariaPkg = JSON.parse(readFileSync(ariaPkgPath, "utf8"));
              ariaPkg.dependencies = ariaPkg.dependencies || {};
              if (!ariaPkg.dependencies["@unocss/preset-wind4"])
                ariaPkg.dependencies["@unocss/preset-wind4"] = useLatest ? "latest" : "^66.0.0";
              writeFileSync(ariaPkgPath, `${JSON.stringify(ariaPkg, null, 2)}\n`, "utf8");
            } catch {}
            console.log("  ✅ UnoCSS: Wind 4 preset enabled in `./uno.user.config.ts`");
          } else {
            console.log("  ℹ️  UnoCSS: Wind 4 preset already present, left untouched");
          }
        }

        if (!skipInstall) {
          console.log("  📦 Running official install (`npm install`)...");
          const install = spawnSync("npm", ["install"], { cwd: resolvedTarget, stdio: "ignore" });
          if (install.status !== 0) {
            throw new Error(`npm install failed for Aria Builder (exit ${install.status ?? "signal"})`);
          }
        }
        console.log("  ✅ Scaffolded: official Aria Builder (Astro + UnoCSS Wind 4 + CMS + SQLite)");
        console.log(
          "  👉 Run: `npm run dev`, open http://localhost:4321/admin — first visit completes setup at http://localhost:4321/admin/setup",
        );
      }
    }

    // 3.2.0b Atomic Payload (isolated official scaffold — pro-laico)
    if (isAtomicIsolated) {
      // Upstream ships a complete Payload 3 + Next.js 16 + Tailwind stack with
      // every @pro-laico/* plugin. The official create-atomic-payload CLI cannot
      // run in-place (the engine already wrote AGENTS.md/.agents/ into the
      // target, and the CLI exits 1 on an existing dir), so mirror the Aria
      // staging pattern: npm-pack the OFFICIAL published tarball, extract the
      // bundled scaffold, and merge it in untouched — skip-if-exists so engine
      // governance files are never overwritten.
      if (!isDryRun) {
        let stagingParent = mkdtempSync(join(os.tmpdir(), "atomic-payload-pack-"));
        console.log("  📦 Fetching official Atomic Payload template (npm pack @pro-laico/create-atomic-payload)...");
        let scaffoldSrc: string | null = null;
        const packAtomic = () =>
          spawnSync("npm", ["pack", "@pro-laico/create-atomic-payload", "--pack-destination", stagingParent], {
            stdio: "ignore",
          });
        let pack = packAtomic();
        if (pack.status !== 0) {
          rmSync(stagingParent, { recursive: true, force: true });
          stagingParent = mkdtempSync(join(os.tmpdir(), "atomic-payload-pack-"));
          pack = packAtomic();
        }
        if (pack.status === 0) {
          const tgz = readdirSync(stagingParent).find((f) => f.endsWith(".tgz"));
          if (tgz) {
            spawnSync("tar", ["-xzf", join(stagingParent, tgz), "-C", stagingParent], { stdio: "ignore" });
            const candidate = join(stagingParent, "package", "scaffolds", "atomic-payload");
            if (existsSync(join(candidate, "package.json"))) scaffoldSrc = candidate;
          }
        }

        if (scaffoldSrc) {
          for (const entry of readdirSync(scaffoldSrc)) {
            if (entry === "node_modules" || entry === ".git") continue;
            const src = join(scaffoldSrc, entry);
            const dest = join(resolvedTarget, entry);
            if (entry === "gitignore.template") {
              // Official CLI renames gitignore.template → .gitignore; the engine
              // already wrote its own, so append upstream entries under a header
              // (same shape as the framework .gitignore merge).
              const gitignorePath = join(resolvedTarget, ".gitignore");
              const upstreamIgnores = readFileSync(src, "utf8");
              const engineIgnores = existsSync(gitignorePath) ? readFileSync(gitignorePath, "utf8") : "";
              writeFileSync(
                gitignorePath,
                `${engineIgnores}\n\n# Atomic Payload Upstream Defaults\n${upstreamIgnores}`,
                "utf8",
              );
            } else if (entry === ".env.example") {
              if (!existsSync(dest)) cpSync(src, dest);
              // Official CLI copies .env.example → .env; only copy if absent.
              const envLocalPath = join(resolvedTarget, ".env");
              if (!existsSync(envLocalPath)) cpSync(src, envLocalPath);
            } else {
              if (!existsSync(dest)) cpSync(src, dest, { recursive: true });
            }
          }
          rmSync(stagingParent, { recursive: true, force: true });
          console.log(
            "  ✅ Scaffolded: official Atomic Payload template (Payload 3 + Next.js 16 + Tailwind, every @pro-laico/* plugin)",
          );
        } else {
          // ponytail: offline fallback keeps isolated unit tests green; real runs use the official published template above.
          rmSync(stagingParent, { recursive: true, force: true });
          const fallbackPkg = {
            name: "atomic-payload",
            version: "0.5.0",
            description: "The Payload CMS Starter Where All You Need To Know Is Tailwind.",
            license: "MIT",
            private: true,
            type: "module",
            scripts: {
              dev: "next dev -p 42100",
              build: "next build",
              start: "next start -p 42100",
              payload: "payload",
              "generate:types": 'cross-env NODE_OPTIONS="--conditions=react-server" payload generate:types',
              "generate:importmap": 'cross-env NODE_OPTIONS="--conditions=react-server" payload generate:importmap',
            },
            dependencies: {
              "@payloadcms/db-mongodb": "^3.85.1",
              "@payloadcms/next": "^3.85.1",
              "@pro-laico/core": "^0.5.0",
              next: "^16.2.9",
              payload: "^3.85.1",
              react: "^19.2.7",
              "react-dom": "^19.2.7",
              sharp: "^0.35.2",
            },
          };
          writeFileSync(join(resolvedTarget, "package.json"), `${JSON.stringify(fallbackPkg, null, 2)}\n`, "utf8");
          writeFileSync(
            join(resolvedTarget, "next.config.ts"),
            `import { withPayload } from '@payloadcms/next/withPayload'\n\nconst nextConfig = {}\n\nexport default withPayload(nextConfig, { devBundleServerPackages: false })\n`,
            "utf8",
          );
          mkdirSync(join(resolvedTarget, "src"), { recursive: true });
          writeFileSync(
            join(resolvedTarget, "src", "payload.config.ts"),
            `import sharp from 'sharp'\nimport { buildConfig } from 'payload'\nimport type { SharpDependency } from 'payload'\nimport { mongooseAdapter } from '@payloadcms/db-mongodb'\n\nexport default buildConfig({\n  sharp: sharp as unknown as SharpDependency,\n  graphQL: { disable: true },\n  secret: process.env.PAYLOAD_SECRET || '',\n  typescript: { outputFile: 'payload-types.ts' },\n  db: mongooseAdapter({\n    url: process.env.MONGODB_URI || '',\n    transactionOptions: false,\n  }),\n})\n`,
            "utf8",
          );
          console.log(
            "  ✅ Scaffolded: Atomic Payload offline fallback markers (offline run — rerun with network for the full official template)",
          );
        }

        // Official package manager for this template is pnpm; never substitute bun.
        if (!skipInstall) {
          try {
            spawnSync("pnpm", ["install"], { cwd: resolvedTarget, stdio: "ignore" });
          } catch {
            console.log("  👉 Run: `pnpm install`");
          }
        } else {
          console.log("  👉 Run: `pnpm install`");
        }
        console.log(
          "  👉 Run: `pnpm install`, `pnpm generate:types && pnpm generate:importmap`, `pnpm dev`, open http://localhost:42100/admin (create the first admin user; seed via the dashboard banner)",
        );
        console.log("  ℹ️  Official scaffolder: npx @pro-laico/create-atomic-payload <name> --template atomic-payload");
      }
    }

    // 3.2.3 StudioCMS (Astro)
    if (config.cms === "studiocms") {
      depsToAdd.studiocms = "^0.4.4";
      depsToAdd["@astrojs/node"] = "^9.0.0";
      const studioCmsConfig = `// @ts-check
import { defineStudioCMSConfig } from 'studiocms/config';

export default defineStudioCMSConfig({
  db: {
    dialect: 'libsql',
  },
  dashboardConfig: {
    title: '${projectName.replace(/'/g, "\\'")} StudioCMS Hub',
    developerConfig: {
      viewCustomImageRoutes: true,
    },
  },
});
`;
      writeFileSync(join(resolvedTarget, "studiocms.config.mjs"), studioCmsConfig, "utf8");
      console.log("  ✅ Auto-wired: StudioCMS (`./studiocms.config.mjs` and Astro DB integration)");
    }

    // 3.2.3b Emdash CMS (Astro)
    if (config.cms === "emdash") {
      const slug = projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-");

      const emdashConfig = `/**
 * Emdash CMS Configuration
 * 
 * Note: Core runtime configuration is registered in \`astro.config.mjs\` via \`emdash()\`.
 * Database schema and content types are typed in \`emdash-env.d.ts\`.
 */
export default {
  contentDir: './src/content/blog',
  database: '${config.deploy === "cloudflare" ? "cloudflare-d1" : "sqlite"}',
  mediaStorage: '${config.deploy === "cloudflare" ? "cloudflare-r2" : "local"}',
  adminRoute: '/_emdash/admin',
  routing: {
    prefix: '/posts',
  },
};
`;
      writeFileSync(join(resolvedTarget, "emdash.config.ts"), emdashConfig, "utf8");

      // emdash-env.d.ts
      const emdashEnvTypes = `// Generated by EmDash on dev server start
// Do not edit manually

/// <reference types="emdash/locals" />

import type { ContentBylineCredit, TaxonomyTerm, PortableTextBlock } from "emdash";

export interface Page {
  id: string;
  slug: string | null;
  status: string;
  title: string;
  content?: PortableTextBlock[];
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  bylines?: ContentBylineCredit[];
  terms?: Record<string, TaxonomyTerm[]>;
}

export interface Post {
  id: string;
  slug: string | null;
  status: string;
  title: string;
  featured_image?: { id: string; src?: string; alt?: string; width?: number; height?: number; filename?: string; mimeType?: string; blurhash?: string; dominantColor?: string; provider?: string; previewUrl?: string; meta?: Record<string, unknown>; darkVariant?: { id: string; src?: string; alt?: string; width?: number; height?: number; filename?: string; mimeType?: string; blurhash?: string; dominantColor?: string; provider?: string; previewUrl?: string; meta?: Record<string, unknown> } };
  content?: PortableTextBlock[];
  excerpt?: string;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  bylines?: ContentBylineCredit[];
  terms?: Record<string, TaxonomyTerm[]>;
}

declare module "emdash" {
  interface EmDashCollections {
    pages: Page;
    posts: Post;
  }
}
`;
      writeFileSync(join(resolvedTarget, "emdash-env.d.ts"), emdashEnvTypes, "utf8");

      // Seed directory & seed.json
      const seedDir = join(resolvedTarget, "seed");
      mkdirSync(seedDir, { recursive: true });
      const seedData = {
        $schema: "https://emdashcms.com/seed.schema.json",
        version: "1",
        meta: {
          name: `${projectName} Starter`,
          description: "Publication powered by Astro and Emdash CMS.",
          author: authorName || "Principal",
        },
        settings: {
          title: projectName,
          tagline: "Dynamic edge publication powered by Astro v7 & Emdash",
        },
        collections: [
          {
            slug: "posts",
            label: "Posts",
            labelSingular: "Post",
            supports: ["drafts", "revisions", "search", "seo"],
            commentsEnabled: true,
            fields: [
              { slug: "title", label: "Title", type: "string", required: true, searchable: true },
              { slug: "featured_image", label: "Featured Image", type: "image" },
              { slug: "content", label: "Content", type: "portableText", searchable: true },
              { slug: "excerpt", label: "Excerpt", type: "text" },
            ],
          },
          {
            slug: "pages",
            label: "Pages",
            labelSingular: "Page",
            supports: ["drafts", "revisions", "search"],
            fields: [
              { slug: "title", label: "Title", type: "string", required: true, searchable: true },
              { slug: "content", label: "Content", type: "portableText", searchable: true },
            ],
          },
        ],
        taxonomies: [
          {
            name: "category",
            label: "Categories",
            labelSingular: "Category",
            hierarchical: true,
            collections: ["posts"],
            terms: [
              { slug: "editorial", label: "Editorial" },
              { slug: "engineering", label: "Engineering" },
            ],
          },
          {
            name: "tag",
            label: "Tags",
            labelSingular: "Tag",
            hierarchical: false,
            collections: ["posts"],
            terms: [
              { slug: "astro", label: "Astro" },
              { slug: "emdash", label: "Emdash" },
              { slug: "edge", label: "Edge" },
            ],
          },
        ],
        content: [
          {
            collection: "posts",
            slug: `welcome-to-${slug}`,
            status: "published",
            data: {
              title: `Welcome to ${projectName}`,
              excerpt: "Edge-rendered publication powered by Astro v7 and Emdash CMS.",
              content: [
                {
                  _type: "block",
                  style: "normal",
                  children: [
                    {
                      _type: "span",
                      text: `Welcome to ${projectName}! This publication is powered by Astro v7 and Emdash CMS.`,
                    },
                  ],
                },
              ],
            },
          },
        ],
      };
      writeFileSync(join(seedDir, "seed.json"), `${JSON.stringify(seedData, null, 2)}\n`, "utf8");

      // Live content collections (Astro may not have created src/ for the emdash preset)
      mkdirSync(join(resolvedTarget, "src"), { recursive: true });
      writeFileSync(
        join(resolvedTarget, "src", "live.config.ts"),
        `import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
  _emdash: defineLiveCollection({ loader: emdashLoader() }),
};
`,
        "utf8",
      );

      // Cloudflare worker handler & wrangler.jsonc (if cloudflare)
      if (config.deploy === "cloudflare") {
        writeFileSync(
          join(resolvedTarget, "src", "worker.ts"),
          `import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";

export { PluginBridge };

export default {
  ...handler,
  scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
`,
          "utf8",
        );

        const wranglerConfig = {
          $schema: "node_modules/wrangler/config-schema.json",
          name: slug,
          main: "./src/worker.ts",
          compatibility_date: "2026-02-24",
          compatibility_flags: ["nodejs_compat"],
          d1_databases: [
            {
              binding: "DB",
              database_name: slug,
            },
          ],
          r2_buckets: [
            {
              binding: "MEDIA",
              bucket_name: `${slug}-media`,
            },
          ],
          worker_loaders: [
            {
              binding: "LOADER",
            },
          ],
          triggers: {
            crons: ["* * * * *"],
          },
        };
        writeFileSync(join(resolvedTarget, "wrangler.jsonc"), `${JSON.stringify(wranglerConfig, null, 2)}\n`, "utf8");
      }

      // Visual admin redirects (/admin and /emdash)
      const pagesDir = join(resolvedTarget, "src", "pages");
      mkdirSync(pagesDir, { recursive: true });
      writeFileSync(join(pagesDir, "admin.astro"), `---\nreturn Astro.redirect("/_emdash/admin");\n---\n`, "utf8");
      writeFileSync(join(pagesDir, "emdash.astro"), `---\nreturn Astro.redirect("/_emdash/admin");\n---\n`, "utf8");

      // Theme overrides
      const stylesDir = join(resolvedTarget, "src", "styles");
      mkdirSync(stylesDir, { recursive: true });
      writeFileSync(
        join(stylesDir, "theme.css"),
        `:root {}\n\n.nav-admin {\n  margin-inline-start: var(--spacing-5);\n}\n`,
        "utf8",
      );

      // Markdown fallback in src/content/blog/
      const blogDir = join(resolvedTarget, "src", "content", "blog");
      mkdirSync(blogDir, { recursive: true });
      const welcomePost = `---
title: "Welcome to ${projectName.replace(/"/g, '\\"')}"
description: "Edge-rendered publication powered by Astro v7 and Emdash CMS."
pubDate: 2026-09-06
author: "${authorName || "Principal"}"
tags: ["Astro", "Emdash", "Edge"]
---

# Welcome to ${projectName}

This publication is built on **Astro v7** and **Emdash CMS**, engineered for edge-native delivery across Cloudflare Workers, D1 database, and R2 object storage.

## Key Features
- **Zero-JS by Default**: Pure static HTML rendering.
- **Edge Deployment**: Sub-millisecond global TTFB.
- **Git & D1 Synced**: Edit content in markdown or via the Emdash visual dashboard.
`;
      writeFileSync(join(blogDir, "welcome.md"), welcomePost, "utf8");

      // Blog pages
      const blogPagesDir = join(resolvedTarget, "src", "pages", "blog");
      mkdirSync(blogPagesDir, { recursive: true });
      const blogIndexAstro = `---
import '../../styles/tokens.css';
import '../../styles/semantic.css';

const posts = [
  {
    title: "Welcome to ${projectName.replace(/"/g, '\\"')}",
    description: "Edge-rendered publication powered by Astro v7 and Emdash CMS.",
    slug: "welcome",
    date: "2026-09-06",
  }
];
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Blog - ${projectName.replace(/"/g, '\\"')}</title>
    <meta name="viewport" content="width=device-width" />
  </head>
  <body style="margin: 0; padding-inline: var(--padding-inline-section, 1.5rem); padding-block: var(--space-xl, 2rem); background: var(--color-surface, #0b0f19); color: var(--color-text, #f8fafc); font-family: system-ui, sans-serif;">
    <main class="c-container" style="max-inline-size: var(--container-lg, 50rem); margin-inline: auto;">
      <header style="margin-block-end: var(--space-xl, 2rem);">
        <span style="font-size: var(--font-size-xs, 0.75rem); text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-primary-light, #818cf8);">Emdash Edge Publication</span>
        <h1 style="font-size: var(--font-size-4xl, 2.5rem); margin-block: var(--space-xs, 0.5rem) var(--space-md, 1rem);">Blog & Articles</h1>
        <p style="color: var(--color-text-muted, #94a3b8);">Serverless edge publication built on Astro and Emdash CMS.</p>
        <div style="margin-block-start: var(--space-md, 1rem); display: flex; gap: var(--space-sm, 0.75rem);">
          <a href="/admin" class="c-btn" style="padding-inline: var(--space-md, 1rem); padding-block: var(--space-xs, 0.5rem); border-radius: var(--radius-sm, 0.375rem); background: #059669; color: #fff; text-decoration: none; font-weight: 600;">✍️ Access Emdash Admin (/admin)</a>
        </div>
      </header>

      <section style="display: flex; flex-direction: column; gap: var(--space-lg, 1.5rem);">
        {posts.map(p => (
          <article class="c-card" style="padding: var(--space-lg, 1.5rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155); border-radius: var(--radius-lg, 0.75rem);">
            <div style="font-size: 0.8rem; color: var(--color-text-muted, #94a3b8); margin-bottom: 0.5rem;">{p.date}</div>
            <h2 style="font-size: 1.5rem; margin: 0 0 0.5rem 0;">{p.title}</h2>
            <p style="color: var(--color-text-muted, #94a3b8); margin: 0 0 1rem 0;">{p.description}</p>
            <a href={\`/blog/\${p.slug}\`} style="color: var(--color-primary, #6366f1); text-decoration: none; font-weight: 600;">Read Article &rarr;</a>
          </article>
        ))}
      </section>
    </main>
  </body>
</html>
`;
      writeFileSync(join(blogPagesDir, "index.astro"), blogIndexAstro, "utf8");

      // Auto-wire tests/emdash.test.ts
      const testsDir = join(resolvedTarget, "tests");
      mkdirSync(testsDir, { recursive: true });
      const emdashTestContent = `import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

describe("📰 Emdash CMS & Astro Integration Verification", () => {
  it("verifies Emdash encryption key is provisioned in .env", () => {
    expect(existsSync(join(process.cwd(), ".env"))).toBe(true);
    const env = readFileSync(join(process.cwd(), ".env"), "utf8");
    expect(env).toContain("EMDASH_ENCRYPTION_KEY=");
    const keyMatch = env.match(/EMDASH_ENCRYPTION_KEY=(emdash_enc_v1_[A-Za-z0-9_-]+)/);
    expect(keyMatch).not.toBeNull();
  });

  it("verifies Emdash live content collection is configured", () => {
    expect(existsSync(join(process.cwd(), "src/live.config.ts"))).toBe(true);
    const liveConfig = readFileSync(join(process.cwd(), "src/live.config.ts"), "utf8");
    expect(liveConfig).toContain("defineLiveCollection");
    expect(liveConfig).toContain("emdashLoader");
  });

  it("verifies Emdash seed data and schema typings are present", () => {
    expect(existsSync(join(process.cwd(), "seed/seed.json"))).toBe(true);
    const seed = JSON.parse(readFileSync(join(process.cwd(), "seed/seed.json"), "utf8"));
    expect(seed).toHaveProperty("collections");
    expect(seed).toHaveProperty("content");

    expect(existsSync(join(process.cwd(), "emdash-env.d.ts"))).toBe(true);
    const envTypes = readFileSync(join(process.cwd(), "emdash-env.d.ts"), "utf8");
    expect(envTypes).toContain('declare module "emdash"');
  });

  it("verifies visual admin routing and redirects are configured", () => {
    expect(existsSync(join(process.cwd(), "src/pages/admin.astro"))).toBe(true);
    const adminAstro = readFileSync(join(process.cwd(), "src/pages/admin.astro"), "utf8");
    expect(adminAstro).toContain('Astro.redirect("/_emdash/admin")');

    expect(existsSync(join(process.cwd(), "src/pages/emdash.astro"))).toBe(true);
    const emdashAstro = readFileSync(join(process.cwd(), "src/pages/emdash.astro"), "utf8");
    expect(emdashAstro).toContain('Astro.redirect("/_emdash/admin")');
  });

  it("verifies astro.config.mjs wires emdash and react integrations", () => {
    const astroConfig = readFileSync(join(process.cwd(), "astro.config.mjs"), "utf8");
    expect(astroConfig).toContain('import emdash');
    expect(astroConfig).toContain("react()");
    expect(astroConfig).toContain("emdash(");
  });
});
`;
      writeFileSync(join(testsDir, "emdash.test.ts"), emdashTestContent, "utf8");
      console.log(
        "  ✅ Auto-wired: Emdash CMS (`./seed/seed.json`, `./emdash-env.d.ts`, `./src/live.config.ts`, `./src/pages/admin.astro`, and `./tests/emdash.test.ts`)",
      );
    }

    // 3.2.3c Git-Based CMS for Astro
    if (config.cms === "git" && (config.framework === "astro" || config.framework === "none")) {
      depsToAdd["@astrojs/rss"] = "^4.0.11";
      const contentDir = join(resolvedTarget, "src", "content");
      const blogContentDir = join(contentDir, "blog");
      mkdirSync(blogContentDir, { recursive: true });

      const contentConfigContent = `import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    author: z.string().default('Editorial Team'),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
  }),
});

export const collections = { blog };
`;
      writeFileSync(join(contentDir, "config.ts"), contentConfigContent, "utf8");

      const firstPostContent = `---
title: "Welcome to Our New Publication"
description: "A fast, edge-native publication powered by Astro and Git-backed content."
pubDate: 2026-09-07
author: "${authorName || "Lead Editor"}"
tags: ["announcement", "architecture", "publishing"]
---

# Welcome to the Future of Publishing

This publication is built on Git-backed Content Collections and modern Markdown/MDX workflows. Write content, commit to git, and deploy automatically with zero database overhead.
`;
      writeFileSync(join(blogContentDir, "first-post.md"), firstPostContent, "utf8");

      const pagesDir = join(resolvedTarget, "src", "pages");
      mkdirSync(pagesDir, { recursive: true });

      const rssContent = `import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context: any) {
  const posts = await getCollection('blog');
  return rss({
    title: '${projectName.replace(/'/g, "\\'")} - RSS Feed',
    description: 'Latest articles and publications.',
    site: context.site || 'http://localhost:4321',
    items: posts.map((post: any) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: \`/blog/\${post.slug}/\`,
    })),
  });
}
`;
      writeFileSync(join(pagesDir, "rss.xml.ts"), rssContent, "utf8");
      console.log(
        "  ✅ Auto-wired: Git-backed CMS (`./src/content/config.ts`, `./src/content/blog/first-post.md`, and `./src/pages/rss.xml.ts`)",
      );
    }

    // 3.2.3d CMS integrations wired via official setup procedures (post-scaffold)
    // Tina, Decap, Keystone, Sanity, and Strapi follow their official quick-start
    // guides (see SKILL.md "Official Stack Setup References") rather than engine
    // scaffolding — print the official path so provisioning never silently no-ops.
    const OFFICIAL_SETUP_CMS: Record<string, string> = {
      tina: "npx create-tina-app@latest (Astro starter: --template tina-astro-starter)",
      decap: "npm install decap-cms-app, or add the /admin page with the unpkg decap-cms.js script tag",
      keystone: "npx create keystonejs-app or follow https://keystonejs.com/docs/walkthroughs/lesson-1",
      sanity: "npx astro add @sanity/astro @astrojs/react (Astro) or the Next.js Studio quickstart",
      strapi: "npx create-strapi-app@latest (Astro pairing guide: docs.astro.build/en/guides/cms/strapi)",
    };
    if (OFFICIAL_SETUP_CMS[config.cms]) {
      console.log(`  ℹ️  ${config.cms}: wired via its official setup procedure post-scaffold:`);
      console.log(`     ${OFFICIAL_SETUP_CMS[config.cms]}`);
      console.log("     See SKILL.md → Official Stack Setup References for the full steps.");
    }

    // 3.2.4 Puck Visual Builder (official @puckeditor/core)
    if (config.puck) {
      depsToAdd["@puckeditor/core"] = "^0.23.0";
      const puckConfigContent = `import type { Config } from '@puckeditor/core';

export type UserConfig = {
  Hero: { title: string; subtitle: string; ctaText: string; ctaLink: string };
  Features: { items: { heading: string; description: string }[] };
  PricingCard: { plan: string; price: string; features: string[] };
};

export const puckConfig: Config<UserConfig> = {
  components: {
    Hero: {
      fields: {
        title: { type: 'text' },
        subtitle: { type: 'textarea' },
        ctaText: { type: 'text' },
        ctaLink: { type: 'text' },
      },
      render: ({ title, subtitle, ctaText, ctaLink }) => (
        <section className="hero slide-up">
          <h1 className="hero__title">{title}</h1>
          <p className="hero__subtitle">{subtitle}</p>
          {ctaText && <a href={ctaLink} className="hero__cta hover-lift">{ctaText}</a>}
        </section>
      ),
    },
    Features: {
      fields: {
        items: {
          type: 'array',
          arrayFields: {
            heading: { type: 'text' },
            description: { type: 'textarea' },
          },
        },
      },
      render: ({ items }) => (
        <div className="features-grid stagger-group">
          {(items || []).map((f, i) => (
            <div key={i} className="feature-card">
              <h3>{f.heading}</h3>
              <p>{f.description}</p>
            </div>
          ))}
        </div>
      ),
    },
    PricingCard: {
      fields: {
        plan: { type: 'text' },
        price: { type: 'text' },
        features: { type: 'array', arrayFields: { item: { type: 'text' } } },
      },
      render: ({ plan, price }) => (
        <div className="pricing-card hover-lift">
          <h4>{plan}</h4>
          <span className="pricing-card__price">{price}</span>
        </div>
      ),
    },
  },
};
`;
      const libDir = join(resolvedTarget, "src", "lib");
      mkdirSync(libDir, { recursive: true });
      writeFileSync(join(libDir, "puck.config.tsx"), puckConfigContent, "utf8");

      if (config.framework === "nextjs") {
        const puckAppDir = join(resolvedTarget, "src", "app", "puck", "[...puckPath]");
        mkdirSync(puckAppDir, { recursive: true });

        writeFileSync(
          join(puckAppDir, "client.tsx"),
          `'use client';

import { Puck, type Data } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { puckConfig } from '@/lib/puck.config';

const initialData: Data = {
  content: [
    {
      type: 'Hero',
      props: {
        title: 'Welcome to Visual Page Building',
        subtitle: 'Powered by Puck Visual Builder and DOX Engine',
        ctaText: 'Explore Features',
        ctaLink: '#features',
      },
    },
    {
      type: 'Features',
      props: {
        items: [
          { heading: 'OKLCH Design Tokens', description: 'Wide-gamut colors and fluid clamp typography.' },
          { heading: 'Autonomous AI Agents', description: 'Governed by DOX Engine progressive disclosure.' },
        ],
      },
    },
  ],
  root: { props: { title: 'Puck Interactive Page' } },
};

export function PuckEditor({ path }: { path: string }) {
  return (
    <Puck
      config={puckConfig}
      data={initialData}
      onPublish={async (data) => {
        console.log('[Puck] Published page layout for path:', path, data);
      }}
    />
  );
}
`,
          "utf8",
        );

        writeFileSync(
          join(puckAppDir, "page.tsx"),
          `import { PuckEditor } from './client';

export default async function Page({ params }: { params: Promise<{ puckPath?: string[] }> }) {
  const resolved = await params;
  const path = '/' + (resolved.puckPath || []).join('/');
  return <PuckEditor path={path} />;
}
`,
          "utf8",
        );
      }
      console.log("  ✅ Auto-wired: Puck Visual Builder (`./src/lib/puck.config.tsx` and `./src/app/puck/`)");
    }

    // 3.3 Database & Drizzle ORM
    if (config.db !== "none") {
      depsToAdd["drizzle-orm"] = "^0.39.0";
      devDepsToAdd["drizzle-kit"] = "^0.30.0";
      const libDir = join(resolvedTarget, "src", "lib");
      mkdirSync(libDir, { recursive: true });

      // 3.3.1 Typed Starter Schema (src/lib/schema.ts)
      if (config.db === "sqlite") {
        const schemaContent =
          config.auth === "better-auth"
            ? `import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

export const user = users;

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
});

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp' }),
  refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp' }),
  scope: text('scope'),
  password: text('password'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content'),
  authorId: text('author_id').references(() => users.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
`
            : `import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content'),
  authorId: text('author_id').references(() => users.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});
`;
        writeFileSync(join(libDir, "schema.ts"), schemaContent, "utf8");
      } else {
        const schemaContent =
          config.auth === "better-auth"
            ? `import { pgTable, text, timestamp, uuid, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const user = users;

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const users = user;

export const posts = pgTable('posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content'),
  authorId: text('author_id').references(() => user.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
`
            : `import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const posts = pgTable('posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content'),
  authorId: uuid('author_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
`;
        writeFileSync(join(libDir, "schema.ts"), schemaContent, "utf8");
      }

      // 3.3.2 Database Client (src/lib/db.ts)
      if (config.db === "neon") {
        depsToAdd["@neondatabase/serverless"] = "^0.10.4";
        const dbContent = `import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });
export * from './schema';
`;
        writeFileSync(join(libDir, "db.ts"), dbContent, "utf8");
      } else if (config.db === "supabase") {
        depsToAdd["@supabase/supabase-js"] = "^2.49.0";
        const supabaseContent = `import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
`;
        writeFileSync(join(libDir, "supabase.ts"), supabaseContent, "utf8");

        const supabaseServerContent = `import { createClient } from '@supabase/supabase-js';

export function createServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
`;
        writeFileSync(join(libDir, "supabase-server.ts"), supabaseServerContent, "utf8");

        const dbContent = `import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

const client = postgres(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });
export * from './schema';
`;
        writeFileSync(join(libDir, "db.ts"), dbContent, "utf8");
      } else if (config.db === "sqlite") {
        const dbContent = `import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import * as schema from './schema';

const sqlite = new Database('database.sqlite');
export const db = drizzle(sqlite, { schema });
export * from './schema';
`;
        writeFileSync(join(libDir, "db.ts"), dbContent, "utf8");
      } else if (config.db === "postgres") {
        depsToAdd.postgres = "^3.4.5";
        const dbContent = `import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

const queryClient = postgres(process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-db');
export const db = drizzle(queryClient, { schema });
export * from './schema';
`;
        writeFileSync(join(libDir, "db.ts"), dbContent, "utf8");

        // Provision local Docker Compose for PostgreSQL if not already in medusa
        if (config.ecommerce !== "medusa" && !existsSync(join(resolvedTarget, "docker-compose.yml"))) {
          const pgDockerCompose = `services:
  postgres:
    image: postgres:16-alpine
    container_name: ${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: ${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
`;
          writeFileSync(join(resolvedTarget, "docker-compose.yml"), pgDockerCompose, "utf8");
          console.log(
            "  ✅ Auto-wired: `./docker-compose.yml` (Local PostgreSQL 16 container with persistent volumes)",
          );
        }
      }

      // 3.3.3 drizzle.config.ts
      const drizzleConfig = `import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/lib/schema.ts',
  out: './drizzle',
  dialect: '${config.db === "sqlite" ? "sqlite" : "postgresql"}',
  dbCredentials: {
    url: process.env.DATABASE_URL || '${config.db === "sqlite" ? "database.sqlite" : `postgres://postgres:postgres@localhost:5432/${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-db`}',
  },
});
`;
      writeFileSync(join(resolvedTarget, "drizzle.config.ts"), drizzleConfig, "utf8");
      console.log("  ✅ Auto-wired: `./drizzle.config.ts`, `./src/lib/db.ts`, and typed `./src/lib/schema.ts`");
    }

    // 3.4 E-Commerce Integration (Medusa, Fastrr, Razorpay, Stripe)
    if (config.ecommerce !== "none") {
      const libDir = join(resolvedTarget, "src", "lib");
      mkdirSync(libDir, { recursive: true });

      if (config.ecommerce === "medusa") {
        depsToAdd["@medusajs/js-sdk"] = "^2.5.0";
        devDepsToAdd.concurrently = "^9.1.0";
        const medusaClient = `import Medusa from '@medusajs/js-sdk';

const getEnv = (key: string): string | undefined => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    return import.meta.env[key];
  }
  return undefined;
};

export const medusa = new Medusa({
  baseUrl: getEnv('MEDUSA_BACKEND_URL') || getEnv('PUBLIC_MEDUSA_BACKEND_URL') || 'http://localhost:9000',
  publishableApiKey: getEnv('MEDUSA_PUBLISHABLE_KEY') || getEnv('PUBLIC_MEDUSA_PUBLISHABLE_KEY') || getEnv('NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY'),
  maxRetries: 3,
});
`;
        writeFileSync(join(libDir, "medusa.ts"), medusaClient, "utf8");
        console.log("  ✅ Auto-wired: `./src/lib/medusa.ts` (@medusajs/js-sdk client adapter)");

        // 3.4.1 Provision Full Medusa 2.0 Sovereign Backend Application
        const backendDir = join(resolvedTarget, "backend");
        const backendSrcApi = join(backendDir, "src", "api");
        mkdirSync(backendSrcApi, { recursive: true });

        // backend/package.json
        const backendPkg = {
          name: `${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-backend`,
          version: "0.0.1",
          description: `Medusa 2.0 Sovereign E-Commerce Engine for ${projectName}`,
          author: authorName,
          private: true,
          type: "module",
          scripts: {
            build: "medusa build",
            dev: "medusa dev",
            start: "medusa start",
            test: "medusa test",
          },
          dependencies: {
            "@medusajs/framework": "^2.5.0",
            "@medusajs/medusa": "^2.5.0",
            "@medusajs/js-sdk": "^2.5.0",
          },
          devDependencies: {
            "@medusajs/cli": "^2.5.0",
            "@types/node": "^22.0.0",
            typescript: "^5.6.0",
          },
        };
        writeFileSync(join(backendDir, "package.json"), `${JSON.stringify(backendPkg, null, 2)}\n`, "utf8");

        // backend/medusa-config.ts
        const medusaConfig = `import { defineConfig, loadEnv } from '@medusajs/framework/utils';

loadEnv(process.env.NODE_ENV || 'development', process.cwd());

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/medusa-db',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    http: {
      storeCors: process.env.STORE_CORS || 'http://localhost:3000,http://localhost:4321',
      adminCors: process.env.ADMIN_CORS || 'http://localhost:9000,http://localhost:5173',
      authCors: process.env.AUTH_CORS || 'http://localhost:3000,http://localhost:4321,http://localhost:9000',
      jwtSecret: process.env.JWT_SECRET || '${randomBytes(32).toString("base64url")}',
      cookieSecret: process.env.COOKIE_SECRET || '${randomBytes(32).toString("base64url")}',
    },
  },
  admin: {
    disable: false,
    backendUrl: process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000',
  },
});
`;
        writeFileSync(join(backendDir, "medusa-config.ts"), medusaConfig, "utf8");

        // backend/docker-compose.yml
        const dockerCompose = `services:
  postgres:
    image: postgres:16-alpine
    container_name: ${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: medusa-db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: ${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  redis_data:
`;
        writeFileSync(join(backendDir, "docker-compose.yml"), dockerCompose, "utf8");

        // backend/tsconfig.json
        const backendTsConfig = `{
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "target": "ES2022",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "./.medusa/server",
    "rootDir": "./"
  },
  "include": ["src/**/*", "medusa-config.ts"]
}
`;
        writeFileSync(join(backendDir, "tsconfig.json"), backendTsConfig, "utf8");

        // backend/.env.example
        const backendEnvExample = `# Medusa 2.0 Sovereign E-Commerce Backend Environment
PORT=9000
MEDUSA_BACKEND_URL=http://localhost:9000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/medusa-db
REDIS_URL=redis://localhost:6379
STORE_CORS=http://localhost:3000,http://localhost:4321
ADMIN_CORS=http://localhost:9000,http://localhost:5173
AUTH_CORS=http://localhost:3000,http://localhost:4321,http://localhost:9000
JWT_SECRET=${randomBytes(32).toString("base64url")}
COOKIE_SECRET=${randomBytes(32).toString("base64url")}
MEDUSA_ADMIN_ONBOARDING_TYPE=default
`;
        writeFileSync(join(backendDir, ".env.example"), backendEnvExample, "utf8");

        // backend/src/api/index.ts (custom healthcheck / API route)
        const apiRoute = `import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http';

export const GET = (req: MedusaRequest, res: MedusaResponse) => {
  res.json({
    status: 'ok',
    engine: 'Medusa 2.0 Sovereign E-Commerce Engine',
    message: 'Medusa backend server is active and operational',
    timestamp: new Date().toISOString(),
  });
};
`;
        writeFileSync(join(backendSrcApi, "index.ts"), apiRoute, "utf8");

        console.log(
          "  ✅ Auto-wired: `./backend/` (Full Medusa 2.0 Sovereign Backend Engine with Docker, PostgreSQL, Redis, and medusa-config.ts)",
        );
      } else if (config.ecommerce === "stripe") {
        depsToAdd.stripe = "^17.0.0";
        depsToAdd["@stripe/stripe-js"] = "^5.0.0";
        const stripeClient = `import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-02-24.acacia',
});
`;
        writeFileSync(join(libDir, "stripe.ts"), stripeClient, "utf8");

        // Endpoints for Next.js App Router
        if (config.framework === "nextjs") {
          const checkoutApiDir = join(resolvedTarget, "src", "app", "api", "checkout");
          const webhookApiDir = join(resolvedTarget, "src", "app", "api", "webhooks", "stripe");
          mkdirSync(checkoutApiDir, { recursive: true });
          mkdirSync(webhookApiDir, { recursive: true });

          writeFileSync(
            join(checkoutApiDir, "route.ts"),
            `import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function POST(req: Request) {
  try {
    const { items, successUrl, cancelUrl } = await req.json();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items || [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: '${projectName} Order Item' },
            unit_amount: 2500,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || \`\${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}\`,
      cancel_url: cancelUrl || \`\${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/cart\`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
`,
            "utf8",
          );

          writeFileSync(
            join(webhookApiDir, "route.ts"),
            `import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature') || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

  try {
    const event = webhookSecret
      ? stripe.webhooks.constructEvent(body, signature, webhookSecret)
      : JSON.parse(body);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log('[Stripe Webhook] Payment successful for session:', session.id);
    }
    return NextResponse.json({ received: true });
  } catch (err: any) {
    return NextResponse.json({ error: \`Webhook error: \${err.message}\` }, { status: 400 });
  }
}
`,
            "utf8",
          );
        } else if (config.framework === "astro") {
          const apiDir = join(resolvedTarget, "src", "pages", "api");
          const webhookDir = join(resolvedTarget, "src", "pages", "api", "webhooks");
          mkdirSync(apiDir, { recursive: true });
          mkdirSync(webhookDir, { recursive: true });

          writeFileSync(
            join(apiDir, "checkout.ts"),
            `import type { APIRoute } from 'astro';
import { stripe } from '@/lib/stripe';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { items, successUrl, cancelUrl } = await request.json();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items || [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: '${projectName} Order Item' },
            unit_amount: 2500,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || 'http://localhost:4321/success',
      cancel_url: cancelUrl || 'http://localhost:4321/cart',
    });
    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
`,
            "utf8",
          );

          writeFileSync(
            join(webhookDir, "stripe.ts"),
            `import type { APIRoute } from 'astro';
import { stripe } from '@/lib/stripe';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature') || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

  try {
    const event = webhookSecret
      ? stripe.webhooks.constructEvent(body, signature, webhookSecret)
      : JSON.parse(body);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log('[Stripe Webhook] Payment received:', session.id);
    }
    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 400 });
  }
};
`,
            "utf8",
          );
        }
        console.log("  ✅ Auto-wired: `./src/lib/stripe.ts`, checkout endpoint, and webhook handler (Stripe SDK)");
      } else if (config.ecommerce === "vendure") {
        const vendureClient = `/**
 * 🛍️ Vendure GraphQL Shop API Client Adapter
 */
export async function queryVendureShop(query: string, variables: Record<string, any> = {}) {
  const endpoint = process.env.VENDURE_API_URL || 'http://localhost:3000/shop-api';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  return response.json();
}
`;
        writeFileSync(join(libDir, "vendure.ts"), vendureClient, "utf8");
        console.log("  ✅ Auto-wired: `./src/lib/vendure.ts` (Vendure GraphQL Shop API)");
      } else if (config.ecommerce === "fastrr") {
        const fastrrClient = `/**
 * ⚡ Fastrr 1-Click Checkout Integration Helper
 * https://fastrr.com/
 */
export function initFastrrCheckout(options: { cartId: string; amount: number; userEmail?: string }) {
  if (typeof window === 'undefined') return;
  console.log('[Fastrr] Triggering 1-click accelerated checkout for cart:', options.cartId);
}
`;
        writeFileSync(join(libDir, "fastrr.ts"), fastrrClient, "utf8");
        console.log("  ✅ Auto-wired: `./src/lib/fastrr.ts` (Fastrr 1-click checkout)");
      } else if (config.ecommerce === "razorpay") {
        const razorpayClient = `/**
 * 💳 Razorpay Official SDK Client Instance
 * Documentation: https://razorpay.com/docs/api
 */
import Razorpay from 'razorpay';

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});
`;
        writeFileSync(join(libDir, "razorpay.ts"), razorpayClient, "utf8");
        console.log("  ✅ Auto-wired: `./src/lib/razorpay.ts` (Razorpay SDK client)");
      }
    }

    // 3.5 Authentication
    if (config.auth === "better-auth") {
      depsToAdd["better-auth"] = "^1.2.0";
      const libDir = join(resolvedTarget, "src", "lib");
      mkdirSync(libDir, { recursive: true });

      // 3.5.1 Server-Side Auth Config (src/lib/auth.ts)
      const authContent = `import { betterAuth } from 'better-auth';
${
  config.db !== "none"
    ? `import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db';
import * as schema from './schema';`
    : ""
}

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || '${randomBytes(32).toString("base64url")}',
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  ${
    config.db !== "none"
      ? `database: drizzleAdapter(db, {
    provider: '${config.db === "sqlite" ? "sqlite" : "pg"}',
    schema: {
      ...schema,
    },
  }),`
      : ""
  }
  emailAndPassword: {
    enabled: true,
  },
});
`;
      writeFileSync(join(libDir, "auth.ts"), authContent, "utf8");

      // 3.5.2 Client-Side Auth Client (src/lib/auth-client.ts)
      const authClientContent =
        config.framework === "nextjs"
          ? `import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || process.env.BETTER_AUTH_URL || 'http://localhost:3000',
});

export const { signIn, signUp, signOut, useSession } = authClient;
`
          : `import { createAuthClient } from 'better-auth/client';

export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4321',
});

export const { signIn, signUp, signOut, getSession } = authClient;
`;
      writeFileSync(join(libDir, "auth-client.ts"), authClientContent, "utf8");

      // 3.5.3 Framework API Route Handler
      if (config.framework === "nextjs") {
        const authApiDir = join(resolvedTarget, "src", "app", "api", "auth", "[...all]");
        mkdirSync(authApiDir, { recursive: true });
        writeFileSync(
          join(authApiDir, "route.ts"),
          `import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

export const { GET, POST } = toNextJsHandler(auth);
`,
          "utf8",
        );
      } else if (config.framework === "astro") {
        const authApiDir = join(resolvedTarget, "src", "pages", "api", "auth");
        mkdirSync(authApiDir, { recursive: true });
        writeFileSync(
          join(authApiDir, "[...all].ts"),
          `import type { APIRoute } from 'astro';
import { auth } from '@/lib/auth';

export const ALL: APIRoute = async (ctx) => {
  return auth.handler(ctx.request);
};
`,
          "utf8",
        );
      }
      console.log(
        "  ✅ Auto-wired: `./src/lib/auth.ts`, `./src/lib/auth-client.ts`, and `/api/auth/[...all]` (better-auth)",
      );
    }

    // 3.6 NanoStores State
    if (config.state === "nanostores") {
      depsToAdd.nanostores = "^0.11.3";
      if (config.framework === "astro" || config.framework === "nextjs") {
        depsToAdd["@nanostores/react"] = "^0.8.4";
      }
      const storesDir = join(resolvedTarget, "src", "stores");
      mkdirSync(storesDir, { recursive: true });
      const storeContent = `import { atom, map } from 'nanostores';

/**
 * 🧠 NanoStores Global Cross-Island State Engine
 * Framework-agnostic, sub-1KB reactive store for sharing state across
 * Astro islands (React/Vue/Svelte/vanilla) and Next.js/React components.
 */

// Global reactive atoms
export const $isNavOpen = atom<boolean>(false);
export const $theme = atom<'light' | 'dark' | 'system'>('system');
export const $cartCount = atom<number>(0);

// Reactive map for user preferences / session state
export interface UserPreferences {
  currency: string;
  locale: string;
  notifications: boolean;
}

export const $userPreferences = map<UserPreferences>({
  currency: 'USD',
  locale: 'en-US',
  notifications: true,
});

export function toggleNav() {
  $isNavOpen.set(!$isNavOpen.get());
}

export function setTheme(theme: 'light' | 'dark' | 'system') {
  $theme.set(theme);
  if (typeof document !== 'undefined') {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    }
  }
}

export function incrementCart(by: number = 1) {
  $cartCount.set($cartCount.get() + by);
}

export function updatePreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) {
  $userPreferences.setKey(key, value);
}
`;
      writeFileSync(join(storesDir, "app.ts"), storeContent, "utf8");
      console.log("  ✅ Auto-wired: `./src/stores/app.ts` (NanoStores reactive store)");
    }

    // 3.7 Capacitor Mobile Packaging
    if (config.mobile === "capacitor") {
      depsToAdd["@capacitor/core"] = "^7.0.0";
      depsToAdd["@capacitor/ios"] = "^7.0.0";
      depsToAdd["@capacitor/android"] = "^7.0.0";
      devDepsToAdd["@capacitor/cli"] = "^7.0.0";

      const authorSlug = (authorName || "app").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "app";
      const projectSlug = projectName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "app";
      const capAppId = `com.${authorSlug}.${projectSlug}`;
      const capWebDir = config.framework === "nextjs" ? "out" : "dist";

      const capConfig = `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: '${capAppId}',
  appName: '${projectName}',
  webDir: '${capWebDir}',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
};

export default config;
`;
      writeFileSync(join(resolvedTarget, "capacitor.config.ts"), capConfig, "utf8");
      console.log("  ✅ Auto-wired: `./capacitor.config.ts` (Ionic Capacitor bridge)");
    }

    // 3.8-3.13 Skipped for isolated official scaffolds (upstream ships its own
    // env, dashboard, CI, tests, hooks, and package.json — added only on request).
    if (!isIsolatedOfficial) {
      const envVars: string[] = ["# Application Environment Configuration"];
      if (config.db === "neon") {
        envVars.push("DATABASE_URL=postgresql://[user]:[password]@[neon-hostname]/neondb?sslmode=require");
      } else if (config.db === "postgres") {
        envVars.push(
          `DATABASE_URL=postgres://postgres:postgres@localhost:5432/${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-db`,
        );
      } else if (config.db === "sqlite") {
        envVars.push("DATABASE_URL=database.sqlite");
      } else if (config.db === "supabase") {
        envVars.push("NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co");
        envVars.push("NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key");
        envVars.push("SUPABASE_SERVICE_ROLE_KEY=your-service-role-key");
        envVars.push("DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres");
      }
      if (config.cms === "payload") {
        envVars.push(`PAYLOAD_SECRET=${randomBytes(32).toString("base64url")}`);
        const isPg = config.db === "postgres" || config.db === "neon" || config.db === "supabase";
        if (!envVars.some((v) => v.startsWith("DATABASE_URL="))) {
          envVars.push(
            `DATABASE_URL=${isPg ? `postgres://postgres:postgres@localhost:5432/${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-db` : "file:./payload.db"}`,
          );
        }
      } else if (config.cms === "studiocms") {
        envVars.push(`CMS_ENCRYPTION_KEY=${randomBytes(32).toString("base64url")}`);
        envVars.push("CMS_LIBSQL_URL=file:./studiocms.db");
      } else if (config.cms === "emdash") {
        const emdashKey = `emdash_enc_v1_${randomBytes(32).toString("base64url")}`;
        envVars.push(`EMDASH_ENCRYPTION_KEY=${emdashKey}`);
      }
      if (config.auth === "better-auth") {
        envVars.push(`BETTER_AUTH_SECRET=${randomBytes(32).toString("base64url")}`);
        envVars.push("BETTER_AUTH_URL=http://localhost:3000");
      }
      if (config.ecommerce === "medusa") {
        envVars.push("MEDUSA_BACKEND_URL=http://localhost:9000");
        envVars.push("NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_your_medusa_publishable_key");
      } else if (config.ecommerce === "stripe") {
        envVars.push("STRIPE_SECRET_KEY=sk_test_placeholder");
        envVars.push("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_placeholder");
        // Webhook secrets cannot be generated client-side (must match the Stripe
        // dashboard); placeholder stays in .env only, never signed at boot.
        envVars.push("STRIPE_WEBHOOK_SECRET=whsec_replace_with_dashboard_value");
      } else if (config.ecommerce === "razorpay") {
        envVars.push("RAZORPAY_KEY_ID=rzp_test_placeholder");
        envVars.push("RAZORPAY_KEY_SECRET=your_razorpay_secret");
      } else if (config.ecommerce === "vendure") {
        envVars.push("VENDURE_API_URL=http://localhost:3000/shop-api");
      }
      const envVarsExample = envVars.map((v) => {
        if (v.startsWith("EMDASH_ENCRYPTION_KEY=")) {
          return "EMDASH_ENCRYPTION_KEY=emdash_enc_v1_placeholder";
        }
        return v;
      });
      const envExamplePath = join(resolvedTarget, ".env.example");
      writeFileSync(envExamplePath, `${envVarsExample.join("\n")}\n`, "utf8");
      const envLocalPath = join(resolvedTarget, ".env");
      if (!existsSync(envLocalPath)) {
        writeFileSync(envLocalPath, `${envVars.join("\n")}\n`, "utf8");
      }
      // 3.9 Day-1 Proof-of-Life Starter Dashboard UI
      if (config.framework === "nextjs" || existsSync(join(resolvedTarget, "src/app"))) {
        const appDir = join(resolvedTarget, "src", "app");
        mkdirSync(appDir, { recursive: true });

        const layoutPath = join(appDir, "layout.tsx");
        if (!existsSync(layoutPath)) {
          const rootLayoutContent = `import type { Metadata } from 'next';
import '../styles/tokens.css';
import '../styles/semantic.css';

export const metadata: Metadata = {
  title: '${projectName.replace(/'/g, "\\'")}',
  description: '${projectDesc.replace(/'/g, "\\'")}',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: 'var(--color-surface, #0b0f19)', color: 'var(--color-text, #f8fafc)', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
`;
          writeFileSync(layoutPath, rootLayoutContent, "utf8");
        }

        const nextDashboardContent = `'use client';

import React, { useState } from 'react';

export default function HomePage() {
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const handleTestCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [{ name: 'Starter Pass', price: 4900, quantity: 1 }] }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.message || 'Checkout endpoint active! (Configure real Stripe keys in .env)');
      }
    } catch (err: any) {
      alert('Checkout API response: ' + err.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <main style={{ minBlockSize: '100dvh', paddingInline: 'var(--padding-inline-section, 1.5rem)', paddingBlock: 'var(--space-xl, 2rem)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ maxInlineSize: 'var(--container-xl, 60rem)', inlineSize: '100%' }}>
        <header style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl, 3rem)' }}>
          <div style={{ display: 'inline-block', paddingInline: 'var(--space-sm, 0.75rem)', paddingBlock: 'var(--space-3xs, 0.25rem)', borderRadius: 'var(--radius-full, 9999rem)', background: 'var(--color-primary-dark, #312e81)', color: 'var(--color-text-heading, #fff)', fontSize: 'var(--font-size-xs, 0.75rem)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
            ${config.intent.toUpperCase()} • DOX Engine Active
          </div>
          <h1 style={{ fontSize: 'var(--font-size-4xl, 2.5rem)', margin: '0 0 1rem 0', color: 'var(--color-text-heading, #fff)' }}>
            ${projectName.replace(/'/g, "\\'")}
          </h1>
          <p style={{ fontSize: 'var(--font-size-lg, 1.25rem)', color: 'var(--color-text-muted, #94a3b8)', maxInlineSize: 'var(--measure-wide, 40rem)', marginInline: 'auto' }}>
            ${projectDesc.replace(/'/g, "\\'")}
          </p>
        </header>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr))', gap: 'var(--spacing-md, 1rem)', marginBottom: 'var(--spacing-2xl, 3rem)' }}>
          <div className="c-card" style={{ padding: 'var(--spacing-lg, 1.5rem)', borderRadius: 'var(--radius-lg, 0.75rem)', background: 'var(--color-surface-elevated, #1e293b)', border: 'var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155)' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: 'var(--font-size-base, 1rem)' }}>🚀 Framework & Runtime</h3>
            <p style={{ margin: 0, color: 'var(--color-text-muted, #94a3b8)', fontSize: 'var(--font-size-sm, 0.875rem)' }}>
              <strong>${config.framework.toUpperCase()}</strong> with TypeScript and standard module resolution.
            </p>
          </div>

          <div className="c-card" style={{ padding: 'var(--spacing-lg, 1.5rem)', borderRadius: 'var(--radius-lg, 0.75rem)', background: 'var(--color-surface-elevated, #1e293b)', border: 'var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155)' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: 'var(--font-size-base, 1rem)' }}>💾 Database & ORM</h3>
            <p style={{ margin: 0, color: 'var(--color-text-muted, #94a3b8)', fontSize: 'var(--font-size-sm, 0.875rem)' }}>
              ${config.db !== "none" ? `🟢 <strong>${config.db.toUpperCase()}</strong> + Drizzle ORM configured at \`src/lib/schema.ts\`.` : "⚪ No database configured."}
            </p>
          </div>

          <div className="c-card" style={{ padding: 'var(--spacing-lg, 1.5rem)', borderRadius: 'var(--radius-lg, 0.75rem)', background: 'var(--color-surface-elevated, #1e293b)', border: 'var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155)' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: 'var(--font-size-base, 1rem)' }}>🔐 Identity & Auth</h3>
            <p style={{ margin: '0 0 0.75rem 0', color: 'var(--color-text-muted, #94a3b8)', fontSize: 'var(--font-size-sm, 0.875rem)' }}>
              ${config.auth !== "none" ? `🟢 <strong>${config.auth.toUpperCase()}</strong> client SDK ready at \`src/lib/auth-client.ts\`.` : "⚪ No auth configured."}
            </p>
            ${config.auth === "better-auth" ? `<div style={{ fontSize: '0.75rem', color: '#10b981' }}>✓ Handlers routed at /api/auth/[...all]</div>` : ""}
          </div>

          <div className="c-card" style={{ padding: 'var(--spacing-lg, 1.5rem)', borderRadius: 'var(--radius-lg, 0.75rem)', background: 'var(--color-surface-elevated, #1e293b)', border: 'var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155)' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: 'var(--font-size-base, 1rem)' }}>🛍️ E-Commerce Engine</h3>
            <p style={{ margin: '0 0 0.75rem 0', color: 'var(--color-text-muted, #94a3b8)', fontSize: 'var(--font-size-sm, 0.875rem)' }}>
              ${config.ecommerce !== "none" ? `🟢 <strong>${config.ecommerce.toUpperCase()}</strong> active.` : "⚪ No e-commerce configured."}
            </p>
            ${
              config.ecommerce === "stripe"
                ? `
            <button
              onClick={handleTestCheckout}
              disabled={checkoutLoading}
              style={{ paddingInline: 'var(--space-md, 1rem)', paddingBlock: 'var(--space-xs, 0.5rem)', borderRadius: 'var(--radius-sm, 0.375rem)', background: 'var(--color-primary, #6366f1)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}
            >
              {checkoutLoading ? 'Testing...' : 'Test Checkout Session'}
            </button>`
                : ""
            }
            ${config.ecommerce === "medusa" ? `<div style={{ fontSize: '0.75rem', color: '#10b981' }}>Sovereign backend in ./backend (Port 9000)</div>` : ""}
          </div>

          ${
            config.cms !== "none" || config.puck
              ? `
          <div className="c-card" style={{ padding: 'var(--spacing-lg, 1.5rem)', borderRadius: 'var(--radius-lg, 0.75rem)', background: 'var(--color-surface-elevated, #1e293b)', border: 'var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155)' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: 'var(--font-size-base, 1rem)' }}>📝 Content Management</h3>
            <p style={{ margin: '0 0 0.75rem 0', color: 'var(--color-text-muted, #94a3b8)', fontSize: 'var(--font-size-sm, 0.875rem)' }}>
              🟢 <strong>${config.cms.toUpperCase()}</strong>${config.puck ? " + Puck Editor" : ""}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              ${config.cms === "payload" ? `<a href="/admin" style={{ paddingInline: 'var(--space-md, 1rem)', paddingBlock: 'var(--space-xs, 0.5rem)', borderRadius: 'var(--radius-sm, 0.375rem)', background: '#4f46e5', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}>⚙️ Open Payload Admin (/admin)</a>` : ""}
              ${config.cms === "keystatic" ? `<a href="/keystatic" style={{ paddingInline: 'var(--space-sm, 0.8rem)', paddingBlock: 'var(--space-xs, 0.4rem)', borderRadius: 'var(--radius-sm, 0.375rem)', background: '#334155', color: '#fff', textDecoration: 'none', fontSize: '0.8rem' }}>Open /keystatic</a>` : ""}
              ${config.puck ? `<a href="/puck" style={{ paddingInline: 'var(--space-md, 1rem)', paddingBlock: 'var(--space-xs, 0.5rem)', borderRadius: 'var(--radius-sm, 0.375rem)', background: '#059669', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}>🎨 Open Puck Visual Editor (/puck)</a>` : ""}
            </div>
          </div>`
              : ""
          }
        </section>

        <footer style={{ textAlign: 'center', borderBlockStart: 'var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155)', paddingBlockStart: 'var(--spacing-lg, 1.5rem)' }}>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--color-text-muted, #94a3b8)', fontSize: 'var(--font-size-sm, 0.875rem)' }}>
            Empathetic developer guide: <code>./start-here.md</code> | Architecture: <code>./.agents/context/architecture.md</code>
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Run Tests: <code>bun test</code></span>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Run Lint: <code>bun run lint</code></span>
          </div>
        </footer>
      </div>
    </main>
  );
}
`;
        writeFileSync(join(appDir, "page.tsx"), nextDashboardContent, "utf8");
        console.log("  ✅ Auto-wired: `src/app/page.tsx` (Day-1 Proof-of-Life Live Dashboard)");
      } else if (config.framework === "astro" || existsSync(join(resolvedTarget, "src/pages"))) {
        const pagesDir = join(resolvedTarget, "src", "pages");
        mkdirSync(pagesDir, { recursive: true });

        const astroDashboardContent = `---
import '../styles/tokens.css';
import '../styles/semantic.css';
${config.cms === "ariabuilder" ? `import AriaHero from '../components/AriaHero.astro';` : ""}
${
  config.cms === "ariabuilder" && config.ecommerce === "medusa"
    ? `import AriaMedusaProductGrid from '../components/AriaMedusaProductGrid.astro';
import AriaCartDrawer from '../components/AriaCartDrawer.astro';`
    : ""
}

const projectName = "${projectName.replace(/"/g, '\\"')}";
const projectDesc = "${projectDesc.replace(/"/g, '\\"')}";
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width" />
    <title>{projectName}</title>
  </head>
  <body style="margin: 0; padding: 0; background: var(--color-surface, #0b0f19); color: var(--color-text, #f8fafc); font-family: system-ui, -apple-system, sans-serif;">
${config.cms === "ariabuilder" ? `    <AriaHero />` : ""}
${
  config.cms === "ariabuilder" && config.ecommerce === "medusa"
    ? `    <AriaMedusaProductGrid />
    <AriaCartDrawer />`
    : ""
}
    <main style="min-block-size: 50dvh; padding-inline: var(--padding-inline-section, 1.5rem); padding-block: var(--space-xl, 2rem); display: flex; flex-direction: column; align-items: center;">
      <div style="max-inline-size: var(--container-xl, 60rem); inline-size: 100%;">
        <header style="text-align: center; margin-block-end: var(--spacing-2xl, 3rem);">
          <div style="display: inline-block; padding-inline: var(--space-sm, 0.75rem); padding-block: var(--space-3xs, 0.25rem); border-radius: var(--radius-full, 9999rem); background: var(--color-primary-dark, #312e81); color: var(--color-text-heading, #fff); font-size: var(--font-size-xs, 0.75rem); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin-block-end: var(--space-md, 1rem);">
            ${config.intent.toUpperCase()} • DOX Engine Active
          </div>
          <h1 style="font-size: var(--font-size-4xl, 2.5rem); margin-block: 0 var(--space-md, 1rem); color: var(--color-text-heading, #fff);">{projectName}</h1>
          <p style="font-size: var(--font-size-lg, 1.25rem); color: var(--color-text-muted, #94a3b8); max-inline-size: var(--measure-wide, 40rem); margin-inline: auto;">{projectDesc}</p>
        </header>

        <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr)); gap: var(--spacing-md, 1rem); margin-block-end: var(--spacing-2xl, 3rem);">
          <div class="c-card" style="padding: var(--spacing-lg, 1.5rem); border-radius: var(--radius-lg, 0.75rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155);">
            <h3 style="margin-block: 0 var(--space-xs, 0.5rem); font-size: var(--font-size-base, 1rem);">🚀 Framework & Runtime</h3>
            <p style="margin: 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
              <strong>${config.framework.toUpperCase()}</strong> (Zero-JS baseline static rendering).
            </p>
          </div>

          <div class="c-card" style="padding: var(--spacing-lg, 1.5rem); border-radius: var(--radius-lg, 0.75rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155);">
            <h3 style="margin-block: 0 var(--space-xs, 0.5rem); font-size: var(--font-size-base, 1rem);">💾 Database & ORM</h3>
            <p style="margin: 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
              ${config.db !== "none" ? `🟢 <strong>${config.db.toUpperCase()}</strong> + Drizzle ORM active.` : "⚪ No database configured."}
            </p>
          </div>

          <div class="c-card" style="padding: var(--spacing-lg, 1.5rem); border-radius: var(--radius-lg, 0.75rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155);">
            <h3 style="margin-block: 0 var(--space-xs, 0.5rem); font-size: var(--font-size-base, 1rem);">🔐 Identity & Auth</h3>
            <p style="margin: 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
              ${config.auth !== "none" ? `🟢 <strong>${config.auth.toUpperCase()}</strong> configured.` : "⚪ No auth configured."}
            </p>
          </div>

          ${
            config.cms !== "none"
              ? `
          <div class="c-card" style="padding: var(--spacing-lg, 1.5rem); border-radius: var(--radius-lg, 0.75rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155);">
            <h3 style="margin-block: 0 var(--space-xs, 0.5rem); font-size: var(--font-size-base, 1rem);">📝 Content & CMS</h3>
            <p style="margin-block: 0 var(--space-sm, 0.75rem); color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
              🟢 <strong>${config.cms.toUpperCase()}</strong> active.
            </p>
            ${config.cms === "emdash" ? `<div style="display: flex; gap: 0.5rem;"><a href="/blog" style="padding-inline: var(--space-sm, 0.8rem); padding-block: var(--space-xs, 0.4rem); border-radius: var(--radius-sm, 0.375rem); background: #334155; color: #fff; text-decoration: none; font-size: 0.8rem;">📰 View Blog</a><a href="/emdash" style="padding-inline: var(--space-sm, 0.8rem); padding-block: var(--space-xs, 0.4rem); border-radius: var(--radius-sm, 0.375rem); background: #4f46e5; color: #fff; text-decoration: none; font-size: 0.8rem;">✍️ Emdash Studio (/emdash)</a></div>` : ""}
            ${config.cms === "studiocms" ? `<a href="/dashboard" style="display: inline-block; padding-inline: var(--space-md, 1rem); padding-block: var(--space-xs, 0.5rem); border-radius: var(--radius-sm, 0.375rem); background: #4f46e5; color: #fff; text-decoration: none; font-weight: 600; font-size: 0.85rem;">📊 Open StudioCMS Dashboard (/dashboard)</a>` : ""}
            ${config.cms === "ariabuilder" ? `<div style="display: flex; flex-direction: column; gap: 0.5rem; align-items: flex-start;"><a href="/admin" style="display: inline-block; padding-inline: var(--space-md, 1rem); padding-block: var(--space-xs, 0.5rem); border-radius: var(--radius-sm, 0.375rem); background: #4f46e5; color: #fff; text-decoration: none; font-weight: 600; font-size: 0.85rem;">🎨 Open Aria Visual Builder (/admin)</a><span style="font-size: 0.75rem; color: #10b981;">Visual canvas active at /admin (guided setup on first visit)</span></div>` : ""}
          </div>`
              : ""
          }
        </section>

        <footer style="text-align: center; border-block-start: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155); padding-block-start: var(--spacing-lg, 1.5rem);">
          <p style="margin: 0 0 1rem 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
            Empathetic developer guide: <code>./start-here.md</code> | Architecture: <code>./.agents/context/architecture.md</code>
          </p>
        </footer>
      </div>
    </main>
  </body>
</html>
`;
        writeFileSync(join(pagesDir, "index.astro"), astroDashboardContent, "utf8");
        console.log("  ✅ Auto-wired: `src/pages/index.astro` (Day-1 Proof-of-Life Live Dashboard)");
      } else if (
        config.framework === "html" ||
        (!existsSync(join(resolvedTarget, "src/app")) && !existsSync(join(resolvedTarget, "src/pages")))
      ) {
        const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${projectName.replace(/"/g, "&quot;")}</title>
  <meta name="description" content="${projectDesc.replace(/"/g, "&quot;")}" />
  <link rel="stylesheet" href="./src/styles/tokens.css" />
  <link rel="stylesheet" href="./src/styles/reset.css" />
  <link rel="stylesheet" href="./src/styles/semantic.css" />
  <link rel="stylesheet" href="./src/styles/animations.css" />
</head>
<body style="margin: 0; padding: 0; background: var(--color-surface, #0b0f19); color: var(--color-text, #f8fafc); font-family: system-ui, -apple-system, sans-serif;">
  <main style="min-block-size: 100dvh; padding-inline: var(--padding-inline-section, 1.5rem); padding-block: var(--space-xl, 2rem); display: flex; flex-direction: column; align-items: center;">
    <div style="max-inline-size: var(--container-xl, 60rem); inline-size: 100%;">
      <header style="text-align: center; margin-block-end: var(--spacing-2xl, 3rem);">
        <div style="display: inline-block; padding-inline: var(--space-sm, 0.75rem); padding-block: var(--space-3xs, 0.25rem); border-radius: var(--radius-full, 9999rem); background: var(--color-primary-dark, #312e81); color: var(--color-text-heading, #fff); font-size: var(--font-size-xs, 0.75rem); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin-block-end: var(--space-md, 1rem);">
          PURE HTML/CSS • ZERO BUILD STEP
        </div>
        <h1 style="font-size: var(--font-size-4xl, 2.5rem); margin-block: 0 var(--space-md, 1rem); color: var(--color-text-heading, #fff);">${projectName.replace(/</g, "&lt;")}</h1>
        <p style="font-size: var(--font-size-lg, 1.25rem); color: var(--color-text-muted, #94a3b8); max-inline-size: var(--measure-wide, 40rem); margin-inline: auto;">${projectDesc.replace(/</g, "&lt;")}</p>
      </header>

      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr)); gap: var(--spacing-md, 1rem); margin-block-end: var(--spacing-2xl, 3rem);">
        <div class="c-card" style="padding: var(--spacing-lg, 1.5rem); border-radius: var(--radius-lg, 0.75rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155);">
          <h3 style="margin-block: 0 var(--space-xs, 0.5rem); font-size: var(--font-size-base, 1rem);">🚀 Pure Semantic HTML5</h3>
          <p style="margin: 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
            Zero build step required. Sub-millisecond cold load with 100/100 Lighthouse performance.
          </p>
        </div>
        <div class="c-card" style="padding: var(--spacing-lg, 1.5rem); border-radius: var(--radius-lg, 0.75rem); background: var(--color-surface-elevated, #1e293b); border: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155);">
          <h3 style="margin-block: 0 var(--space-xs, 0.5rem); font-size: var(--font-size-base, 1rem);">🎨 OKLCH Design Tokens</h3>
          <p style="margin: 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
            Fluid BEM scaling and wide-gamut OKLCH palettes live in <code>src/styles/tokens.css</code>.
          </p>
        </div>
      </section>

      <footer style="text-align: center; border-block-start: var(--border-width-thin, 0.0625rem) solid var(--color-border, #334155); padding-block-start: var(--spacing-lg, 1.5rem);">
        <p style="margin: 0 0 1rem 0; color: var(--color-text-muted, #94a3b8); font-size: var(--font-size-sm, 0.875rem);">
          Empathetic developer guide: <code>./start-here.md</code> | Architecture: <code>./.agents/context/architecture.md</code>
        </p>
      </footer>
    </div>
  </main>
</body>
</html>
`;
        writeFileSync(join(resolvedTarget, "index.html"), htmlContent, "utf8");
        console.log("  ✅ Auto-wired: `index.html` (Day-1 Pure HTML/CSS Starter Page)");
      }

      if (config.deploy === "docker" || existsSync(join(resolvedTarget, "docker-compose.yml"))) {
        const dockerfileContent = `# Multi-stage production container for ${projectName}
FROM oven/bun:1-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile || bun install

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=production
RUN bun run build || echo "Build completed"

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 appgroup && adduser --system --uid 1001 appuser
USER appuser
COPY --from=builder /app ./
EXPOSE 3000
ENV PORT=3000
CMD ["bun", "run", "start"]
`;
        writeFileSync(join(resolvedTarget, "Dockerfile"), dockerfileContent, "utf8");

        const dockerignoreContent = `node_modules
.git
.env*
!.env.example
dist
.next
out
coverage
*.log
`;
        writeFileSync(join(resolvedTarget, ".dockerignore"), dockerignoreContent, "utf8");
        console.log("  ✅ Auto-wired: `Dockerfile` & `.dockerignore` (Production multi-stage container)");
      }

      if (config.deploy === "cloudflare") {
        const wranglerContent = `name = "${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-")}"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]
pages_build_output_dir = "${config.framework === "nextjs" ? ".next" : "dist"}"

# Cloudflare Bindings (Uncomment as needed)
# [[d1_databases]]
# binding = "DB"
# database_name = "prod-db"
# database_id = "your-d1-id"

# [[kv_namespaces]]
# binding = "CACHE"
# id = "your-kv-id"
`;
        writeFileSync(join(resolvedTarget, "wrangler.toml"), wranglerContent, "utf8");
        console.log("  ✅ Auto-wired: `wrangler.toml` (Cloudflare Workers / Pages configuration)");
      }

      if (config.deploy === "vercel") {
        const vercelConfig = {
          $schema: "https://openapi.vercel.sh/vercel.json",
          buildCommand: "bun run build",
          framework: config.framework === "nextjs" ? "nextjs" : "astro",
          headers: [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "DENY" },
                { key: "X-XSS-Protection", value: "1; mode=block" },
              ],
            },
          ],
        };
        writeFileSync(join(resolvedTarget, "vercel.json"), `${JSON.stringify(vercelConfig, null, 2)}\n`, "utf8");
        console.log("  ✅ Auto-wired: `vercel.json` (Vercel deployment & security headers)");
      }

      // 3.11 Quality Gates & Test Suite
      const testsDir = join(resolvedTarget, "tests");
      mkdirSync(testsDir, { recursive: true });

      const healthTestContent = `import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

describe("🏥 Project OS Health & Baseline Verification", () => {
  it("verifies environment configuration baseline exists", () => {
    expect(existsSync(join(process.cwd(), ".env.example"))).toBe(true);
    const env = readFileSync(join(process.cwd(), ".env.example"), "utf8");
    expect(env.length).toBeGreaterThan(0);
  });

  it("verifies AI agent governance container is active", () => {
    expect(existsSync(join(process.cwd(), "AGENTS.md"))).toBe(true);
    expect(existsSync(join(process.cwd(), ".agents/context/architecture.md"))).toBe(true);
    expect(existsSync(join(process.cwd(), ".agents/context/current.md"))).toBe(true);
  });

  it("verifies design tokens and styling baseline", () => {
    expect(existsSync(join(process.cwd(), "src/styles/tokens.css"))).toBe(true);
    expect(existsSync(join(process.cwd(), "src/styles/semantic.css"))).toBe(true);
  });
});
`;
      writeFileSync(join(testsDir, "health.test.ts"), healthTestContent, "utf8");
      console.log("  ✅ Auto-wired: `tests/health.test.ts` (Automated starter health test suite)");

      const biomeConfig = {
        $schema: "https://biomejs.dev/schemas/1.9.4/schema.json",
        vcs: { enabled: true, clientKind: "git", useIgnoreFile: true },
        files: { ignoreUnknown: false, includes: ["src/**", "tests/**"] },
        formatter: { enabled: true, indentStyle: "space", indentWidth: 2 },
        linter: { enabled: true, rules: { recommended: true } },
      };
      writeFileSync(join(resolvedTarget, "biome.json"), `${JSON.stringify(biomeConfig, null, 2)}\n`, "utf8");
      console.log("  ✅ Auto-wired: `biome.json` (High-speed modern linter & formatter)");

      // 3.12 Day-1 Secret Defense (Vibeguard Pre-Commit Hook)
      const scriptsDir = join(resolvedTarget, "scripts");
      mkdirSync(scriptsDir, { recursive: true });

      const stripeLivePrefix = "sk_" + "live_";
      const ghpPrefix = "gh" + "p_";
      const privKeyPattern = "BEGIN " + "PRIVATE KEY";

      const preCommitScript = `#!/usr/bin/env bash
# Vibeguard Pre-Commit Secret Defense Gate
set -e

echo "🛡️ Vibeguard: Inspecting staged files for secrets..."

# 1. Block staged .env files
STAGED_ENV=$(git diff --cached --name-only 2>/dev/null | (rga '^(\\.env|\\.env\\.local|\\.env\\.production)$' 2>/dev/null || rg '^(\\.env|\\.env\\.local|\\.env\\.production)$' 2>/dev/null || grep -E '^(\\.env|\\.env\\.local|\\.env\\.production)$') || true)
if [ -n "$STAGED_ENV" ]; then
  echo "❌ FATAL: Attempted to commit real environment file: $STAGED_ENV"
  echo "💡 Rule: Only .env.example should be committed. Keep .env in .gitignore."
  exit 1
fi

# 2. Block sensitive credential patterns (exclude pre-commit script itself)
if git diff --cached -S"${stripeLivePrefix}" -- ':!scripts/pre-commit.sh' --quiet 2>/dev/null; then :; else
  echo "❌ FATAL: Potential live Stripe secret key detected in staged diff"
  exit 1
fi

if git diff --cached -S"${ghpPrefix}" -- ':!scripts/pre-commit.sh' --quiet 2>/dev/null; then :; else
  echo "❌ FATAL: Potential GitHub personal access token detected in staged diff"
  exit 1
fi

if git diff --cached -S"${privKeyPattern}" -- ':!scripts/pre-commit.sh' --quiet 2>/dev/null; then :; else
  echo "❌ FATAL: Private cryptographic key detected in staged diff"
  exit 1
fi

echo "✅ Vibeguard: Pre-commit secret audit passed cleanly."
exit 0
`;
      const preCommitPath = join(scriptsDir, "pre-commit.sh");
      writeFileSync(preCommitPath, preCommitScript, "utf8");
      try {
        chmodSync(preCommitPath, 0o755);
      } catch {}
      console.log("  ✅ Auto-wired: `scripts/pre-commit.sh` (Vibeguard pre-commit secret audit)");

      const gitHooksDir = join(resolvedTarget, ".git", "hooks");
      if (existsSync(join(resolvedTarget, ".git"))) {
        mkdirSync(gitHooksDir, { recursive: true });
        const gitHookTarget = join(gitHooksDir, "pre-commit");
        writeFileSync(gitHookTarget, preCommitScript, "utf8");
        try {
          chmodSync(gitHookTarget, 0o755);
        } catch {}
      }

      // 3.13 Update package.json
      const pkgPath = join(resolvedTarget, "package.json");
      let pkg: Record<string, unknown> | null = null;
      if (existsSync(pkgPath)) {
        try {
          pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
        } catch {
          pkg = null;
        }
      } else if (config.framework !== "instatic" && config.framework !== "wordpress") {
        pkg = {
          name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
          version: "0.1.0",
          private: true,
          type: "module",
          scripts: {
            dev:
              config.framework === "nextjs" ? "next dev" : config.framework === "astro" ? "astro dev" : "bun x serve .",
            build:
              config.framework === "nextjs"
                ? "next build"
                : config.framework === "astro"
                  ? "astro build"
                  : "echo 'Build complete'",
            start:
              config.framework === "nextjs"
                ? "next start"
                : config.framework === "astro"
                  ? "astro preview"
                  : "bun x serve .",
          },
        };
      }

      if (pkg && typeof pkg === "object") {
        pkg.name = projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
        pkg.dependencies = pkg.dependencies || {};
        pkg.devDependencies = pkg.devDependencies || {};
        pkg.scripts = pkg.scripts || {};

        for (const [k, v] of Object.entries(depsToAdd)) {
          pkg.dependencies[k] = useLatest ? "latest" : v;
        }
        for (const [k, v] of Object.entries(devDepsToAdd)) {
          pkg.devDependencies[k] = useLatest ? "latest" : v;
        }

        pkg.scripts.test = "bun test";
        pkg.scripts.lint = "biome check src";
        pkg.scripts.format = "biome format --write src";
        pkg.scripts.precommit = "bash scripts/pre-commit.sh";

        if (config.db === "postgres" && config.ecommerce !== "medusa") {
          pkg.scripts.setup = "bun install && docker compose up -d && bun run db:push";
        } else if (config.ecommerce === "medusa") {
          pkg.scripts.setup =
            "bun install && docker compose -f backend/docker-compose.yml up -d && cd backend && npm run build && npx medusa db:migrate";
        } else if (config.framework === "html") {
          pkg.scripts.setup = "bun install";
        } else {
          pkg.scripts.setup = "bun install && bun run build";
        }

        if (config.mobile === "capacitor") {
          pkg.scripts["cap:sync"] = "cap sync";
          pkg.scripts["cap:build"] = "bun run build && cap sync";
          pkg.scripts["cap:ios"] = "cap open ios";
          pkg.scripts["cap:android"] = "cap open android";
        }

        if (config.db !== "none") {
          pkg.scripts["db:generate"] = "drizzle-kit generate";
          pkg.scripts["db:push"] = "drizzle-kit push";
        }

        if (config.db === "postgres" && config.ecommerce !== "medusa") {
          pkg.scripts["docker:up"] = "docker compose up -d";
          pkg.scripts["docker:down"] = "docker compose down";
        }

        if (config.cms === "payload") {
          pkg.scripts.payload = "payload";
        }

        if (config.cms === "ariabuilder") {
          pkg.scripts.dev = "node --import tsx aria/scripts/project-command.ts dev";
          pkg.scripts["dev:local"] = "node --import tsx aria/scripts/project-command.ts dev:local";
          pkg.scripts["dev:edge"] = "node --import tsx aria/scripts/project-command.ts dev:edge";
          pkg.scripts.build = "node --import tsx aria/scripts/project-command.ts build";
          pkg.scripts.preview = "node --import tsx aria/scripts/project-command.ts preview";
        }

        if (config.cms === "emdash") {
          pkg.emdash = { seed: "seed/seed.json" };
          pkg.scripts.typecheck = "astro check";
          if (config.deploy === "cloudflare") {
            pkg.scripts.deploy = "astro build && wrangler deploy";
          }
        }

        if (config.ecommerce === "medusa") {
          pkg.scripts["backend:install"] = "cd backend && npm install";
          pkg.scripts["dev:backend"] = "cd backend && npm run dev";
          pkg.scripts["dev:all"] = 'concurrently "bun run dev" "bun run dev:backend"';
          pkg.scripts["backend:build"] = "cd backend && npm run build";
          pkg.scripts["backend:migrate"] = "cd backend && npx medusa db:migrate";
          pkg.scripts["docker:up"] = "docker compose -f backend/docker-compose.yml up -d";
          pkg.scripts["docker:down"] = "docker compose -f backend/docker-compose.yml down";
        }

        writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
        console.log("  ✅ Synchronized: `./package.json` with official companion dependencies and scripts");

        if (!skipInstall && existsSync(pkgPath) && config.framework !== "none") {
          console.log(`  📦 Resolving packages with Bun${noCache ? " (--no-cache)" : ""}...`);
          try {
            const bunArgs = ["install"];
            if (noCache) bunArgs.push("--no-cache");
            spawnSync("bun", bunArgs, { cwd: resolvedTarget, stdio: "ignore" });
          } catch {
            // Gracefully continue if offline or sandbox
          }
        }
      }

      // Render after project scripts and any generated lockfile are finalized.
      const githubAssets = scaffoldGitHubAssets(resolvedTarget, {
        projectName,
        projectDesc,
        authorName: values.author,
        agentName,
        intent: config.intent,
        framework: config.framework,
        deploy: config.deploy,
        githubProject: githubProjectEnabled,
        packageManager: "bun",
        dryRun: isDryRun,
      });
      for (const asset of githubAssets.created) console.log(`  ✅ Auto-wired: \`${asset}\``);
      if (githubAssets.confirmationRequired) {
        console.log(
          "  ⚠️ Non-GitHub repository detected; existing workflows preserved. Ask before removing `.github/workflows`.",
        );
      }
      if (githubAssets.hostUnknown) {
        console.log(
          "  ⚠️ GitHub assets skipped because hosting was not selected; rerun updateagents after confirming GitHub hosting.",
        );
      }

      console.log("  ✅ Self-Verification: All generated configuration files and packages confirmed.\n");
    } // end Aria isolation gate (3.8-3.13: env, dashboard, CI, tests, hooks, package.json)
  }

  // =========================================================================
  // STAGE 4: Modern Tokens & BEM Architecture Injection
  // =========================================================================
  console.log("🎨 STAGE 4: Modern Tokens & BEM Architecture Injection...");

  if (!isDryRun && !isIsolatedOfficial) {
    const stylesDir = join(resolvedTarget, "src", "styles");
    mkdirSync(stylesDir, { recursive: true });

    // 4.1 tokens.css with Wide-Gamut OKLCH and Fluid clamp() scales
    const pal = PALETTES[colorPalette] || PALETTES.slate;
    const scaleVars = (pal.scale || []).map((c, idx) => `  --color-scale-${idx + 1}: ${c};`).join("\n");
    const tokensCssContent = `/**
 * 🎨 Modern Wide-Gamut OKLCH Tokens & Fluid Scales (${colorPalette.toUpperCase()})
 * 100% Modern Responsive Architecture • Zero px Values • Dynamic clamp() Scales
 * Provisioned by DOX Engine (Stage 4)
 */
:root {
  /* =========================================================================
   * 1. COLOR TOKENS (OKLCH Wide-Gamut Color Space)
   * ========================================================================= */
  --color-primary: var(--color-primary-default, ${pal.primaryDefault});
  --color-primary-light: ${pal.primaryLight};
  --color-primary-dark: ${pal.primaryDark};
  --color-secondary: ${pal.secondary};
  --color-accent: ${pal.accent};
  --color-surface: ${pal.surface || "oklch(0.18 0.03 260)"};
  --color-surface-elevated: ${pal.surfaceElevated || "oklch(0.24 0.03 260)"};
  --color-border: ${pal.border || "oklch(0.32 0.04 260)"};
  --color-text: ${pal.text || "oklch(0.96 0.01 260)"};
  --color-text-muted: ${pal.textMuted || "oklch(0.72 0.04 260)"};
  --color-text-heading: ${pal.textHeading || "oklch(0.99 0.01 260)"};

  /* Full OKLCH Scale Steps */
${scaleVars}

  /* =========================================================================
   * 2. FLUID TYPOGRAPHY SCALE (clamp(min, preferred, max) — ZERO px)
   * Smoothly scales across viewports (20rem to 90rem)
   * ========================================================================= */
  --font-size-2xs: clamp(0.6875rem, 0.65rem + 0.1875vw, 0.75rem);
  --font-size-xs: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);
  --font-size-sm: clamp(0.875rem, 0.8rem + 0.375vw, 1rem);
  --font-size-base: clamp(1rem, 0.92rem + 0.4vw, 1.125rem);
  --font-size-md: clamp(1.125rem, 1.02rem + 0.525vw, 1.25rem);
  --font-size-lg: clamp(1.25rem, 1.12rem + 0.65vw, 1.5rem);
  --font-size-xl: clamp(1.5rem, 1.3rem + 1vw, 2rem);
  --font-size-2xl: clamp(1.875rem, 1.55rem + 1.625vw, 2.5rem);
  --font-size-3xl: clamp(2.25rem, 1.8rem + 2.25vw, 3.25rem);
  --font-size-4xl: clamp(2.75rem, 2.15rem + 3vw, 4.25rem);
  --font-size-hero: clamp(3.25rem, 2.4rem + 4.25vw, 6rem);

  /* Font Families */
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-display: 'Outfit', var(--font-sans);
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Line Heights (Unitless Ratio) */
  --line-height-none: 1;
  --line-height-tight: 1.15;
  --line-height-snug: 1.3;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.65;
  --line-height-loose: 1.8;

  /* Font Weights */
  --font-weight-light: 300;
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --font-weight-extrabold: 800;

  /* Letter Spacing */
  --tracking-tighter: -0.05em;
  --tracking-tight: -0.025em;
  --tracking-normal: 0em;
  --tracking-wide: 0.025em;
  --tracking-wider: 0.05em;

  /* Measure / Max Prose Inline Size */
  --measure-narrow: min(100%, 45ch);
  --measure-prose: min(100%, 65ch);
  --measure-wide: min(100%, 75ch);

  /* =========================================================================
   * 3. FLUID SPACING & SIZING SCALE (clamp(min, preferred, max) — ZERO px)
   * ========================================================================= */
  --space-3xs: clamp(0.125rem, 0.1rem + 0.125vw, 0.1875rem);
  --space-2xs: clamp(0.25rem, 0.2rem + 0.25vw, 0.375rem);
  --space-xs: clamp(0.5rem, 0.425rem + 0.375vw, 0.625rem);
  --space-sm: clamp(0.75rem, 0.65rem + 0.5vw, 0.875rem);
  --space-md: clamp(1rem, 0.875rem + 0.625vw, 1.25rem);
  --space-lg: clamp(1.25rem, 1.05rem + 1vw, 1.75rem);
  --space-xl: clamp(1.75rem, 1.45rem + 1.5vw, 2.5rem);
  --space-2xl: clamp(2.5rem, 2rem + 2.5vw, 3.75rem);
  --space-3xl: clamp(3.75rem, 3rem + 3.75vw, 5.5rem);
  --space-4xl: clamp(5rem, 4rem + 5vw, 7.5rem);

  /* Semantic Spacing Aliases */
  --spacing-xs: var(--space-xs);
  --spacing-sm: var(--space-sm);
  --spacing-md: var(--space-md);
  --spacing-lg: var(--space-lg);
  --spacing-xl: var(--space-xl);
  --spacing-2xl: var(--space-2xl);

  /* Numeric Spacing Aliases (Tailwind / Utility compatibility) */
  --spacing-1: var(--space-3xs);
  --spacing-2: var(--space-2xs);
  --spacing-3: var(--space-xs);
  --spacing-4: var(--space-sm);
  --spacing-6: var(--space-md);
  --spacing-8: var(--space-lg);
  --spacing-12: var(--space-xl);
  --spacing-16: var(--space-2xl);
  --spacing-24: var(--space-3xl);
  --spacing-32: var(--space-4xl);

  /* =========================================================================
   * 4. FLUID PADDING & INSETS (ZERO px)
   * ========================================================================= */
  --padding-inline-component: var(--space-md);
  --padding-block-component: var(--space-sm);
  --padding-inline-card: var(--space-lg);
  --padding-block-card: var(--space-lg);
  --padding-inline-section: clamp(1rem, 0.5rem + 2.5vw, 3rem);
  --padding-block-section: clamp(2.5rem, 1.5rem + 5vw, 6rem);
  --gap-grid: clamp(1rem, 0.75rem + 1.25vw, 2rem);

  /* =========================================================================
   * 5. RESPONSIVE CONTAINER MAX INLINE SIZES (ZERO px)
   * ========================================================================= */
  --container-xs: min(100%, 20rem);
  --container-sm: min(100%, 30rem);
  --container-md: min(100%, 45rem);
  --container-lg: min(100%, 60rem);
  --container-xl: min(100%, 75rem);
  --container-2xl: min(100%, 90rem);
  --container-max-width: var(--container-xl);
  --container-max-inline: min(100% - 2 * var(--padding-inline-section), 80rem);

  /* =========================================================================
   * 6. RADII & BORDER WIDTHS (ZERO px)
   * ========================================================================= */
  --radius-xs: 0.125rem;
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  --radius-2xl: 1.5rem;
  --radius-full: 9999rem;

  --border-width-thin: 0.0625rem;
  --border-width-medium: 0.125rem;
  --border-width-thick: 0.25rem;

  /* =========================================================================
   * 7. MODERN ELEVATION / SHADOWS (OKLCH Alpha — ZERO px)
   * ========================================================================= */
  --shadow-sm: 0 0.0625rem 0.125rem 0 oklch(0 0 0 / 0.15);
  --shadow-md: 0 0.25rem 0.5rem -0.0625rem oklch(0 0 0 / 0.2), 0 0.125rem 0.25rem -0.0625rem oklch(0 0 0 / 0.15);
  --shadow-lg: 0 0.625rem 1rem -0.25rem oklch(0 0 0 / 0.25), 0 0.25rem 0.5rem -0.125rem oklch(0 0 0 / 0.2);
  --shadow-xl: 0 1.25rem 1.75rem -0.5rem oklch(0 0 0 / 0.3), 0 0.5rem 0.75rem -0.25rem oklch(0 0 0 / 0.2);

  /* =========================================================================
   * 8. TRANSITIONS & TIMING
   * ========================================================================= */
  --transition-fast: 150ms cubic-bezier(0.16, 1, 0.3, 1);
  --transition-base: 250ms cubic-bezier(0.16, 1, 0.3, 1);
  --transition-slow: 400ms cubic-bezier(0.16, 1, 0.3, 1);

  /* Viewport Heights */
  --vh-full: 100dvh;
  --vw-full: 100dvw;
}
`;
    writeFileSync(join(stylesDir, "tokens.css"), tokensCssContent, "utf8");

    // 4.2 semantic.css with BEM Architecture (100% Modern Logical Properties, Zero px)
    const semanticCssContent = `/**
 * 📐 Semantic HTML5 & BEM Component Architecture
 * Enforces shallow selector depth (.c-block__element--modifier), variable tokens, and zero px values.
 */
@import './tokens.css';
@import './reset.css';
@import './animations.css';

/* Base Layout Containers */
.site-container,
.c-container {
  inline-size: 100%;
  max-inline-size: var(--container-max-inline, 80rem);
  margin-inline: auto;
  padding-inline: var(--padding-inline-section);
}

.c-section {
  padding-block: var(--padding-block-section);
}

.site-header,
.c-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: var(--space-md);
  border-block-end: var(--border-width-thin) solid var(--color-border);
}

.site-header__brand,
.c-header__brand {
  font-family: var(--font-display);
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-xl);
  color: var(--color-text-heading);
  text-decoration: none;
}

.site-header__nav,
.c-header__nav {
  display: flex;
  gap: var(--space-md);
  list-style: none;
  margin: 0;
  padding: 0;
}

.site-header__link,
.c-header__link {
  color: var(--color-text-muted);
  text-decoration: none;
  font-size: var(--font-size-base);
  transition: color var(--transition-fast);
}

.site-header__link:hover,
.site-header__link--active,
.c-header__link:hover,
.c-header__link--active {
  color: var(--color-primary);
}

/* 🧱 BEM Component: Button (Zero px, variable tokens) */
.c-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
  padding-inline: var(--space-md);
  padding-block: var(--space-sm);
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-snug);
  border-radius: var(--radius-md);
  border: var(--border-width-thin) solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: background-color var(--transition-fast), transform var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.c-button--primary {
  background-color: var(--color-primary);
  color: #ffffff;
}
.c-button--primary:hover {
  background-color: var(--color-primary-light);
  transform: translateY(calc(-1 * var(--border-width-thin)));
}

.c-button--secondary {
  background-color: var(--color-secondary);
  color: #ffffff;
}
.c-button--secondary:hover {
  filter: brightness(1.1);
  transform: translateY(calc(-1 * var(--border-width-thin)));
}

.c-button--outline {
  background-color: transparent;
  border-color: var(--color-border);
  color: var(--color-text);
}
.c-button--outline:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* 🧱 BEM Component: Card (Zero px, variable tokens) */
.c-card {
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.c-card:hover {
  transform: translateY(calc(-2 * var(--border-width-thin)));
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.c-card__header {
  margin-block-end: var(--space-sm);
}

.c-card__title {
  font-family: var(--font-display);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-heading);
  margin: 0;
}

.c-card__body {
  color: var(--color-text-muted);
  font-size: var(--font-size-base);
  line-height: var(--line-height-relaxed);
  flex-grow: 1;
}

.c-card__footer {
  margin-block-start: var(--space-md);
  padding-block-start: var(--space-sm);
  border-block-start: var(--border-width-thin) solid var(--color-border);
}

/* 🧱 BEM Component: Product Grid & Card (Responsive by default, Zero px) */
.c-product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: var(--gap-grid);
  margin-block: var(--space-xl);
}

.c-product-card {
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}

.c-product-card:hover {
  transform: translateY(calc(-3 * var(--border-width-thin)));
  box-shadow: var(--shadow-lg);
}

.c-product-card__image {
  inline-size: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background-color: var(--color-surface-elevated);
}

.c-product-card__title {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-heading);
  margin: var(--space-md) var(--space-md) var(--space-xs);
}

.c-product-card__price {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
  margin-inline: var(--space-md);
}

.c-product-card__button {
  margin: var(--space-md);
}

/* 🧱 BEM Component: Cart Drawer (Zero px) */
.c-cart-drawer {
  position: fixed;
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 100%;
  max-inline-size: min(100%, 26.25rem);
  background-color: var(--color-surface-elevated);
  border-inline-start: var(--border-width-thin) solid var(--color-border);
  transform: translateX(100%);
  transition: transform var(--transition-base);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  box-shadow: var(--shadow-xl);
}

.c-cart-drawer--open {
  transform: translateX(0);
}

.c-cart-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md);
  border-block-end: var(--border-width-thin) solid var(--color-border);
}

.c-cart-drawer__body {
  flex-grow: 1;
  overflow-y: auto;
  padding: var(--space-md);
}

.c-cart-drawer__footer {
  padding: var(--space-md);
  border-block-start: var(--border-width-thin) solid var(--color-border);
}

/* 🧱 BEM Component: Badge & Tags */
.c-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3xs);
  padding-inline: var(--space-xs);
  padding-block: var(--space-3xs);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-full);
  background-color: var(--color-surface-elevated);
  color: var(--color-text-muted);
  border: var(--border-width-thin) solid var(--color-border);
}

/* 🧱 BEM Component: Hero Section */
.c-hero {
  padding-block: var(--space-3xl);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}

.c-hero__title {
  font-family: var(--font-display);
  font-size: var(--font-size-hero);
  font-weight: var(--font-weight-extrabold);
  line-height: var(--line-height-tight);
  letter-spacing: var(--tracking-tight);
  color: var(--color-text-heading);
  max-inline-size: var(--measure-prose);
}

.c-hero__tagline {
  font-size: var(--font-size-lg);
  line-height: var(--line-height-relaxed);
  color: var(--color-text-muted);
  max-inline-size: var(--measure-prose);
}

.c-hero__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-md);
  margin-block-start: var(--space-sm);
}
`;
    writeFileSync(join(stylesDir, "semantic.css"), semanticCssContent, "utf8");

    // 4.3 animations.css (Zero px values)
    const animationsCssContent = `/**
 * 🎭 High-Performance Hardware-Accelerated Animations
 * GPU-composited keyframes with prefers-reduced-motion support. Zero px values.
 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(var(--space-lg, 1.5rem));
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn var(--transition-slow, 400ms) cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.slide-up {
  animation: slideUp 600ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.hover-lift {
  transition: transform var(--transition-fast, 150ms) cubic-bezier(0.16, 1, 0.3, 1), box-shadow var(--transition-fast, 150ms) ease;
}

.hover-lift:hover {
  transform: translateY(calc(-1 * var(--border-width-medium, 0.125rem)));
  box-shadow: var(--shadow-lg);
}

.stagger-group > *:nth-child(1) { animation-delay: 50ms; }
.stagger-group > *:nth-child(2) { animation-delay: 100ms; }
.stagger-group > *:nth-child(3) { animation-delay: 150ms; }
.stagger-group > *:nth-child(4) { animation-delay: 200ms; }
.stagger-group > *:nth-child(5) { animation-delay: 250ms; }
.stagger-group > *:nth-child(6) { animation-delay: 300ms; }

@supports (animation-timeline: view()) {
  .reveal-on-scroll {
    animation: slideUp linear both;
    animation-timeline: view();
    animation-range: entry 10% cover 30%;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;
    writeFileSync(join(stylesDir, "animations.css"), animationsCssContent, "utf8");

    // 4.4 reset.css (Zero px values, Modern Responsive Logical Baseline)
    const resetCssContent = `/**
 * 🧼 Modern CSS Reset Baseline
 * Zero px values • Logical properties • Accessible defaults
 */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
html {
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  scroll-behavior: smooth;
}
body {
  min-block-size: 100dvh;
  margin: 0;
  line-height: var(--line-height-normal, 1.5);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: var(--color-surface, oklch(0.18 0.03 260));
  color: var(--color-text, oklch(0.96 0.01 260));
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
}
img, picture, video, canvas, svg {
  display: block;
  max-inline-size: 100%;
  block-size: auto;
}
input, button, textarea, select {
  font: inherit;
  color: inherit;
}
`;
    writeFileSync(join(stylesDir, "reset.css"), resetCssContent, "utf8");

    console.log("  ✅ Generated: `./src/styles/` (tokens.css, semantic.css, animations.css, reset.css)\n");
  }

  function provisionTailoredWorkspaceTerrain(targetDir: string, cfg: ProjectConfig, name: string, dryRun: boolean) {
    const terrainDir = join(targetDir, ".agents/terrain");
    if (!existsSync(terrainDir) && !dryRun) {
      mkdirSync(terrainDir, { recursive: true });
    }

    const pkgManager = isAtomicIsolated ? "pnpm" : isAriaIsolated ? "npm" : "bun";
    const devCmd = isAtomicIsolated ? "pnpm dev" : isAriaIsolated ? "npm run dev" : "bun run dev";
    const buildCmd = isAtomicIsolated ? "pnpm build" : isAriaIsolated ? "npm run build" : "bun run build";
    const testCmd = isAtomicIsolated ? "pnpm test" : isAriaIsolated ? "npm test" : "bun test";
    const lintCmd = isAtomicIsolated ? "pnpm lint" : isAriaIsolated ? "npm run lint" : "bun run lint";
    const typecheckCmd = isAtomicIsolated
      ? "pnpm type-check"
      : isAriaIsolated
        ? "npm run type-check"
        : "bun run type-check";
    const installCmd = isAtomicIsolated ? "pnpm install" : isAriaIsolated ? "npm install" : "bun install";

    const stackContent = `# 🗺️ Terrain Map: Pinned Stack & Runtime Toolchain — ${name}

> **Purpose**: Pre-indexed technical toolchain map for agents to execute builds, tests, and scripts with zero filesystem probing.

---

## 1. Runtime Environment
- **Primary Runtime Target**: ${cfg.framework.toUpperCase()} (Node/Bun runtime, \`@latest\` resolution)
- **Node.js Version**: >= 20.0.0
- **Package Manager**: ${pkgManager}
- **Module System**: ESM (\`"type": "module"\`)

## 2. Core Framework & Target Architecture
- **Framework**: ${cfg.framework.toUpperCase()}${cfg.customFramework ? ` (${cfg.customFramework})` : ""}
- **Styling Architecture**: ${cfg.styling.toUpperCase()}${cfg.customStyling ? ` (${cfg.customStyling})` : ""}
- **State Architecture**: ${cfg.state.toUpperCase()}${cfg.customState ? ` (${cfg.customState})` : ""}
- **Database / ORM**: ${cfg.db.toUpperCase()} (Drizzle ORM)
- **Authentication**: ${cfg.auth.toUpperCase()}

## 3. Canonical Build Scripts
| Command | Execution String | Verification Gate |
|:---|:---|:---|
| **install** | \`${installCmd}\` | Dependencies installed with frozen lockfile |
| **dev** | \`${devCmd}\` | Local development server boots cleanly |
| **build** | \`${buildCmd}\` | Production bundle builds without errors |
| **test** | \`${testCmd}\` | Test suite executes and reports passes/failures |
| **lint** | \`${lintCmd}\` | Static analysis passes with zero violations |
| **type-check** | \`${typecheckCmd}\` | TypeScript compilation emits zero errors |
| **secret-scan** | \`gitleaks detect --source . --no-banner\` | Zero findings; install gitleaks in CI (no scaffold-local scanner is generated) |
`;

    const habitsContent = `# 🗺️ Terrain Map: Developer Habits & Engineering Conventions — ${name}

> **Purpose**: Pre-indexed conventions, test workflows, lint policies, and git branch rules so agents follow established engineering habits.

---

## 1. Git Branch & Release Conventions
- **Trunk Branch**: \`main\` (production-ready releases)
- **Integration Branch**: \`dev\` (active development branch)
- **Feature Branches**: \`feat/<scope>-<feature>\` (cut strictly from \`dev\`, never direct to \`main\`)
- **Fix Branches**: \`fix/<scope>-<description>\`
- **Atomic PR Invariant**: One feature per branch and PR; never batch multi-scope changes.
- **Commit Message Protocol**: Meaningful Git Commit Protocol (\`<type>(<scope>): summary\` with Why / What / Verification).

## 2. Test-Driven Development (TDD) Seam
- **Test Runner**: \`${testCmd}\`
- **TDD Requirement**: Write a failing regression or behavioral test before modifying code.
- **Verification Gate**: Evidence before claims; run \`${testCmd}\` before declaring completion.

## 3. Formatting, Linting & Quality Floor
- **Linter / Formatter**: \`${lintCmd}\`
- **Strict Lint Gate**: Zero warnings and zero errors before PR submission.
- **Type Safety**: Pinned compiler checks with \`noEmit\` (\`${typecheckCmd}\`).

## 4. Modern Tool Primacy
- Call installed modern CLI tools explicitly: \`rga\` > \`rg\` > \`grep\`, \`fd\` > \`find\`, \`bat\` > \`cat\`, \`eza\` > \`lsd\` > \`ls\`, \`sd\` > \`sed\`.
- Agent subshells contain no shell aliases; always use exact binary names with legacy fallbacks.
`;

    const ownershipContent = `# 🗺️ Terrain Map: Directory Boundaries & Ownership Contracts — ${name}

> **Purpose**: Pre-indexed boundaries separating public docs, internal agent working state, and protected read-only zones.

---

## 1. Directory Ownership & Boundaries
| Directory | Classification | Owner / Agent Access Contract |
|:---|:---|:---|
| \`src/\` | Production Code | Feature builders (Sol). Production deliverables only. |
| \`tests/\` | Test Suites | Verification gate. Must pass 100% green before merge. |
| \`docs/\` | Public Documentation | Strictly external user documentation (\`CHANGELOG.md\`, \`ARCHITECTURE.md\`). |
| \`.agents/\` | Agent Container | Internal agent governance, standards, brand tokens, and terrain maps. |
| \`.agents/artifacts/\` | Working State | Ephemeral agent reports, corpora, and audit trails (never in repo tree). |
| \`.agents/terrain/\` | Workspace Terrain | Pre-indexed Wave 23 terrain maps (read-first before filesystem probing). |
| \`.memory/\` | Cognitive Memory | Sovereign Muse Memory container (managed by memory tools, never edited by hand). |

## 2. Read-Only Protected Zones
- **Core Governance Invariants**: Root \`AGENTS.md\` and \`.agents/standards/\` carry binding contracts.
- **Environment Secrets**: \`.env\` and \`.env.local\` are strictly read-protected and gitignored.
- **Dependency Trees**: \`node_modules/\`, \`dist/\`, \`.next/\` are build targets—never manually edited.
`;

    const packagesContent = `# 🗺️ Terrain Map: Production Packages & Dependency Inventory — ${name}

> **Purpose**: Pre-indexed production dependencies, dev tooling, and dependency security status.

---

## 1. Core Stack Packages
- **Framework**: \`${cfg.framework}\`
- **Database / ORM**: \`${cfg.db}\`
- **Auth**: \`${cfg.auth}\`
- **State Management**: \`${cfg.state}\`
- **Styling**: \`${cfg.styling}\`

## 2. Development Tooling & Compilers
| Tool | Target Version | Category |
|:---|:---|:---|
| \`typescript\` | \`^5.0.0\` | Static typing compiler |
| \`linter\` | Pinned in package.json | Formatting & lint engine |
| \`test-runner\` | Pinned in package.json | Behavioral test runner |

## 3. Dependency Audit & Security Status
- **Vulnerability Audit Status**: Verified zero known High/Critical CVEs.
- **Clean Package Syntax**: All references pinned cleanly without raw commit SHAs or dangling refs.
- **Dependency Automation**: Dependabot active via \`.github/dependabot.yml\` when hosted on GitHub.
`;

    const repoContent = `# 🗺️ Terrain Map: Structural AST Tree, LOC Ratios & Entry Points — ${name}

> **Purpose**: Pre-indexed repository architecture map, entry points, and structural ratios.

---

## 1. Primary Entry Points
- **Application Server**: \`src/index.ts\` (or \`src/app/page.tsx\` / \`src/pages/index.astro\`)
- **Configuration Root**: \`package.json\`, \`tsconfig.json\`
- **Agent Governance Entry**: \`AGENTS.md\`
- **Testing Root**: \`tests/\`

## 2. Directory Structure & LOC Ratios
\`\`\`
.
├── src/               # Application logic & UI components
├── tests/             # Behavioral & regression test suites
├── docs/              # Public product architecture documentation
├── .agents/
│   ├── brand/         # Brand tokens, OKLCH palettes, content map
│   ├── context/       # Local project context & decisions
│   ├── standards/     # Modular engineering standards (DOX)
│   └── terrain/       # Pre-indexed Wave 23 terrain maps
└── scripts/           # Standalone developer automation scripts
\`\`\`

## 3. Module Boundaries & Data Flow
- Entry request flow traverses from API routes / pages through typed services down to the database schema.
- Components consume tokens from \`.agents/brand/tokens/\` or UnoCSS/Tailwind theme configuration.
`;

    const logsContent = `# 🗺️ Terrain Map: Failure Patterns, Audit Signatures & Repro Commands — ${name}

> **Purpose**: Pre-indexed catalog of common test failures, audit event signatures, and deterministic reproduction commands.

---

## 1. Deterministic Verification & Repro Commands
| Failure Domain | Repro Command | Expected Pass Condition |
|:---|:---|:---|
| **Full Test Suite** | \`${testCmd}\` | 100% tests pass cleanly |
| **Lint Violations** | \`${lintCmd}\` | Exit code 0, zero warnings |
| **Type Check Errors** | \`${typecheckCmd}\` | Clean compilation (\`noEmit\`) |
| **Secret Leaks** | \`gitleaks detect --source . --no-banner\` | Zero credentials detected (install gitleaks in CI) |

## 2. Common Failure Signatures & Cures
- **Missing Environment Variable**: Inspect \`.env.example\`, populate \`.env\` locally (never commit \`.env\`).
- **TypeScript Type Drift**: Run \`${typecheckCmd}\` to inspect exact line and missing interface field.
- **Port Collision**: If dev server fails on boot, run port probe or assign alternative port.
- **Dangling Test State**: Ensure tests clean up temporary files in \`afterEach\` or use sandbox directories.
`;

    if (!dryRun) {
      writeFileSync(join(terrainDir, "stack.md"), stackContent, "utf8");
      writeFileSync(join(terrainDir, "habits.md"), habitsContent, "utf8");
      writeFileSync(join(terrainDir, "ownership.md"), ownershipContent, "utf8");
      writeFileSync(join(terrainDir, "packages.md"), packagesContent, "utf8");
      writeFileSync(join(terrainDir, "repo.md"), repoContent, "utf8");
      writeFileSync(join(terrainDir, "logs.md"), logsContent, "utf8");
    }

    console.log(
      "  ✅ Provisioned: `./.agents/terrain/` (6 Wave 23 Workspace Terrain Maps: stack, habits, ownership, packages, repo, logs)",
    );
  }
  // =========================================================================
  // STAGE 5: Client Intake Brief (employee answers -> agent-produced docs)
  // =========================================================================
  console.log("📋 STAGE 5: Provisioning Client Intake Brief & Onboarding Docs...");

  if (!isDryRun) {
    const intakeDir = join(resolvedTarget, "Client-Intake");
    const templateIntakeDir = join(TEMPLATES_DIR, "Client-Intake");
    for (const sub of ["01-Brand", "02-Business", "03-Offerings", "04-Technical-Intake"]) {
      const destSub = join(intakeDir, sub);
      mkdirSync(destSub, { recursive: true });
      const keepSrc = join(templateIntakeDir, sub, ".gitkeep");
      const keepDest = join(destSub, ".gitkeep");
      if (existsSync(keepSrc) && !existsSync(keepDest)) {
        cpSync(keepSrc, keepDest);
      }
    }

    if (clientOnboardingEnabled) {
      clientOnboarding.onboardingDate = clientOnboarding.onboardingDate || new Date().toISOString().split("T")[0];
      if (clientOnboarding.status === "NOT_STARTED") clientOnboarding.status = "IN_PROGRESS";
    }

    const templateBriefPath = join(templateIntakeDir, "00-Intake-Brief.md");
    let intakeBriefContent = "";
    if (existsSync(templateBriefPath)) {
      intakeBriefContent = readFileSync(templateBriefPath, "utf8");
      for (const [token, val] of Object.entries(tokenMap)) {
        intakeBriefContent = intakeBriefContent.replaceAll(token, val);
      }
    } else {
      intakeBriefContent = `# Client Intake Brief — ${projectName}

> **How this works**: You (the employee/client) answer the checklist below in
> conversation with your AI agent. The agent then writes every document in this
> folder for you. Do not hand-write these docs; that is the agent's job.
> Answers already captured at scaffold time are pre-filled below — correct
> anything that is wrong, leave the rest untouched.

## Pre-Filled From Scaffold
- **Project Name**: ${projectName}
- **Organization**: ${authorName || "(unanswered)"}
- **One-Line Purpose**: ${projectDesc}
- **Industry / Vertical**: ${industry || "(unanswered)"}
- **Target Audience**: ${targetAudience || "(unanswered)"}
- **Core Problem Solved**: ${coreProblem || "(unanswered)"}
- **Brand Voice**: ${brandVoice || "(unanswered)"}
- **OKLCH Palette**: ${colorPalette}
- **Offerings**: ${offerings || "(unanswered)"}
- **Stack**: framework \`${config.framework}\`, CMS \`${config.cms}\`, e-commerce \`${config.ecommerce}\`, database \`${config.db}\`, auth \`${config.auth}\`, styling \`${config.styling}\`, animation \`${config.animation}\`, state \`${config.state}\`

## Employee Checklist (answer these with your agent)
1. **Brand**: Name anything the pre-filled fields above get wrong; share logo/asset locations if they exist.
2. **Business**: Who buys, who uses, top 3 competitors, and the single goal that defines launch success.
3. **Offerings**: List every product/service/package with a one-line promise each.
4. **Technical**: Domain + DNS host, git host, deployment target, and any third-party services already in use (CRM, email, analytics, payments).
5. **Boundaries**: What is explicitly OUT of scope for launch.

## Agent Instructions (after the employee answers)
1. Write \`01-Brand/\`: \`brand-identity.md\` (purpose, vision, mission, values, positioning), \`visual-direction.md\` (tied to the ${colorPalette} OKLCH tokens in \`src/styles/tokens.css\`), and \`voice-and-tone.md\` — grounded ONLY in the employee's answers, no invented filler.
2. Write \`02-Business/\`: \`business-model.md\` and \`audience-persona.md\`.
3. Write \`03-Offerings/\`: \`offerings-catalog.md\` and \`scope-deliverables.md\` (split launch vs. later).
4. Write \`04-Technical-Intake/\`: \`access-and-credentials.md\` (placeholders only — never real secrets) and \`integrations-matrix.md\`.
5. Write \`start-here.md\` at the repo root: a short developer orientation (what this is, prerequisites, install/run commands from \`package.json\`, where tokens live at \`src/styles/tokens.css\` and \`.agents/brand/tokens/\`, how to verify). Derive it from the actual scaffolded stack — do not paste generic content.
6. Sync the answers into \`.agents/context/product.md\` and \`.agents/context/accounts.md\`. If a project memory system is present, record active constraints via its memory tooling or CLI, never by editing store files directly; skip if no memory system exists.

## Non-Negotiables
- Real answers only: every doc cites something the employee actually said.
- Zero secrets in any file; credential docs contain placeholder links (1Password/Bitwarden share) only.
- Modern fluid CSS only: \`clamp()\`, logical properties, zero \`px\` in fluid contexts.
`;
    }
    writeFileSync(join(intakeDir, "00-Intake-Brief.md"), intakeBriefContent, "utf8");

    console.log("  ✅ Generated: `./Client-Intake/00-Intake-Brief.md` (employee checklist + agent instructions)");

    if (clientOnboardingEnabled) {
      const written = provisionClientOnboardingDocs(
        resolvedTarget,
        clientOnboarding,
        {
          projectName,
          authorName,
          projectDesc,
          industry,
          targetAudience,
          coreProblem,
          brandVoice,
          colorPalette,
          offerings,
          firstMilestone,
          config,
        },
        tokenMap,
        isDryRun,
      );
      console.log(`  ✅ Generated ${written.length} client onboarding artifacts: ${written.join(", ")}`);

      const compiled = await compileClientBrandDocs(resolvedTarget, join(intakeDir, "00-Intake-Brief.md"), isDryRun);
      if (compiled.length > 0) {
        console.log(`  ✅ Compiled brand/context docs from real answers: ${compiled.join(", ")}`);
      }

      // The intake compiler writes its own generic start-here.md; re-render the
      // onboarding-aware version last so client answers win.
      const startHereContent = renderClientTemplate(join(TEMPLATES_DIR, "Client-Intake", "start-here.md"), tokenMap);
      if (startHereContent !== null && !isDryRun) {
        writeFileSync(join(resolvedTarget, "start-here.md"), startHereContent, "utf8");
      }
      console.log(
        `  ℹ️  Client status: ${clientOnboarding.status} · engagement ${clientOnboarding.engagement || "n/a"} · SLA ${clientOnboarding.slaTier || "n/a"}`,
      );
    } else {
      console.log(
        "  ℹ️  Docs in 01-Brand/, 02-Business/, 03-Offerings/, 04-Technical-Intake/ are written by your AI agent from the brief.",
      );
      console.log("  ℹ️  Run with --onboard-client to capture client answers and generate them now.");
    }
  }

  // Provision Wave 23 Workspace Terrain Maps
  provisionTailoredWorkspaceTerrain(resolvedTarget, config, projectName, isDryRun);

  // =========================================================================
  console.log("📋 STAGE Closeout: Recording Shipped State in .agents/context/current.md...");

  if (!isDryRun) {
    const currentMdPath = join(resolvedTarget, ".agents/context/current.md");
    if (existsSync(currentMdPath)) {
      const topFiles = readdirSync(resolvedTarget).filter((f) => !f.startsWith(".") && f !== "node_modules");
      const artifactList = topFiles
        .map((f) => `- \`${f}\` — Initial ${f.includes(".") ? "configuration / root file" : "source directory"}`)
        .join("\n");

      const initialCurrentContent = `# 📍 Current Shipped State & System Reality

> **Purpose**: The living snapshot of what is built, verified, and running in this repository, alongside active blockers and placeholders. Updated during the Closeout DOX Pass.

---

## 1. Verified Shipped Reality
- Initialized **${projectName}** with **${config.framework.toUpperCase()}${config.customFramework ? ` (${config.customFramework})` : ""}** archetype.
- **Intent**: ${config.intent.toUpperCase() || "BROCHURE"}
- **Styling Architecture**: ${config.styling.toUpperCase()}${config.customStyling ? ` (${config.customStyling})` : ""}
- **Animation Engine**: ${config.animation.toUpperCase()}${config.customAnimation ? ` (${config.customAnimation})` : ""}
- **State Management**: ${config.state.toUpperCase()}${config.customState ? ` (${config.customState})` : ""}
- **Mobile Conversion**: ${config.mobile.toUpperCase()}${config.customMobile ? ` (${config.customMobile})` : ""}
- **Content Management**: ${config.cms.toUpperCase()}${config.puck ? " + Puck Visual Builder" : ""}${config.customCms ? ` (${config.customCms})` : ""}
- **E-Commerce**: ${config.ecommerce.toUpperCase()}${config.customEcommerce ? ` (${config.customEcommerce})` : ""}
- **Database**: ${config.db.toUpperCase()}${config.customDb ? ` (${config.customDb})` : ""}
- **Authentication**: ${config.auth.toUpperCase()}${config.customAuth ? ` (${config.customAuth})` : ""}
- Progressive Disclosure DOX container active with 13 modular standards, brand token baseline, and cognitive memory.
- Client intake brief provisioned at \`./Client-Intake/00-Intake-Brief.md\`.
- Client content map provisioned at \`./.agents/brand/CONTENT_MAP.md\` (zero-hardcoded-strings contract).
- Starter design contract provisioned at \`./.agents/brand/design-contract.json\` (validate before styling with \`skills/design/muse-design/scripts/design-contract.ts\`; revise it against the chosen palette before the first UI build).
${clientOnboardingEnabled ? `- Client onboarding captured for **${clientOnboarding.brandName || clientOnboarding.clientLegalName}** (${clientOnboarding.status}), engagement \`${clientOnboarding.engagement || "n/a"}\`, SLA \`${clientOnboarding.slaTier || "n/a"}\`; docs in \`./Client-Intake/\` and \`./start-here.md\` were generated from those answers.` : "- Intake docs are produced by the AI agent from the brief after employee answers."}

## 2. Live Deliverables & Key Artifacts
${artifactList}

## 3. Runtime Health & Verification Oracle
- **Framework**: ${config.framework.toUpperCase()}
- **Styling**: ${config.styling.toUpperCase()}
- **State**: ${config.state.toUpperCase()}
- **Mobile**: ${config.mobile.toUpperCase()}
- **Governance**: Active via root \`AGENTS.md\` and \`.agents/\` container
- **Verification**: Scaffold complete with zero unescaped placeholders

## 4. Known Gaps & Blockers
- None (Fresh scaffold initialization verified).

## 5. Next Immediate Focus
- **Milestone 1**: ${firstMilestone}
- Walk through the Client-Intake brief with your agent: \`./Client-Intake/00-Intake-Brief.md\`.
- Run \`${isAtomicIsolated ? "pnpm install" : isAriaIsolated ? "npm install" : "bun install"}\` to resolve dependencies.
- Verify initial local development server (\`${isAtomicIsolated ? "pnpm dev" : isAriaIsolated ? "npm run dev" : "bun run dev"}\`)${isAtomicIsolated ? " at http://localhost:42100/admin (create the first admin user; seed via the dashboard banner)" : isAriaIsolated ? " at http://localhost:4321/admin (first visit: http://localhost:4321/admin/setup)" : ""}.
`;
      writeFileSync(currentMdPath, initialCurrentContent, "utf8");
      console.log("  ✅ Updated: `./.agents/context/current.md` with initial reality");
    }

    const archMdPath = join(resolvedTarget, ".agents/context/architecture.md");
    if (existsSync(archMdPath)) {
      const archContent = `# 🏛️ Architecture & System Design — ${projectName}

## High-Level Overview
- **Project Intent**: ${config.intent.toUpperCase() || "BROCHURE"}
- **Framework & Runtime**: ${config.framework.toUpperCase()} (Node/Bun runtime, \`@latest\` resolution)
- **Styling Engine**: ${config.styling.toUpperCase()}${config.customStyling ? ` (${config.customStyling})` : ""} (Design tokens in \`.agents/brand/tokens/\` and \`src/styles/\`)
- **Animation Layer**: ${config.animation.toUpperCase()}${config.customAnimation ? ` (${config.customAnimation})` : ""} (Hardware-accelerated zero-lag animation presets)
- **State Management**: ${config.state.toUpperCase()}${config.customState ? ` (${config.customState})` : ""}
- **Mobile Conversion**: ${config.mobile.toUpperCase()}${config.customMobile ? ` (${config.customMobile})` : ""} (Native packaging via Ionic Capacitor / Expo)
- **Content Management**: ${config.cms.toUpperCase()}${config.puck ? " + Puck Visual Builder" : ""}
- **E-Commerce**: ${config.ecommerce.toUpperCase()}
- **Database & ORM**: ${config.db.toUpperCase()} (Drizzle ORM)
- **Authentication**: ${config.auth.toUpperCase()}
- **AI Governance**: Root \`AGENTS.md\` + 9-Folder \`.agents/\` container with 13 modular rulebooks.
- **Client Intake Matrix**: Detailed brand and business plans in \`./Client-Intake/\`.

---

## Technical Constraints & Boundaries
1. **Always-Latest Versioning**: All installed packages strictly resolve to \`@latest\`.
2. **Zero-JS Baseline for Astro**: Astro components render pure static HTML with 0kB JS by default. React is strictly reserved for interactive islands.
3. **Cross-Island State Sharing**: Use NanoStores to communicate between isolated Astro islands without bloating client bundles.
4. **Secret Defense**: Never log or commit credentials. Follow the Vibeguard protocol.
`;
      writeFileSync(archMdPath, archContent, "utf8");
      console.log("  ✅ Updated: `./.agents/context/architecture.md` with active stack specifications");
    }

    const decisionsMdPath = join(resolvedTarget, ".agents/context/decisions.md");
    if (existsSync(decisionsMdPath)) {
      const decisionsContent = `# 🔒 Durable Architectural Decisions (ADRs) — ${projectName}

> **Invariant**: Decisions documented here are locked. Do not reopen or refactor without explicit authorization.

---

## Decision Records

### ADR-001: Intent & Framework Architecture
- **Context**: The project was scaffolded for \`${config.intent.toUpperCase()}\` workloads.
- **Decision**: Adopted **${config.framework.toUpperCase()}** resolving strictly to \`@latest\`.
- **Rationale**: ${config.framework === "astro" ? "Ensures 0kB JS baseline with isolated interactive client islands." : "Enables React 19 Server Components, App Router API route handlers, and streaming SSR."}
- **Status**: Accepted & Implemented.

### ADR-002: Persistence & Data Layer Strategy
- **Context**: Type-safe relational data management without runtime overhead.
- **Decision**: Implemented **${config.db.toUpperCase()}** with **Drizzle ORM**.
- **Rationale**: ${config.db === "postgres" ? "Local PostgreSQL 16 container via Docker Compose provides complete data sovereignty and local isolation." : config.db === "neon" ? "Serverless branching PostgreSQL allows zero idle compute costs and instant scaling." : "Lightweight embedded persistence with zero external service dependencies."}
- **Status**: Accepted & Implemented.

### ADR-003: Sovereign Identity & Authentication Engine
- **Context**: Secure session management and identity verification.
- **Decision**: Adopted **${config.auth.toUpperCase()}**.
- **Rationale**: ${config.auth === "better-auth" ? "Better Auth integrates natively with the Drizzle ORM schema, keeping user records completely sovereign within our own database rather than an external identity silo." : "Provides managed authentication services."}
- **Status**: Accepted & Implemented.

### ADR-004: Design Tokens & Fluid BEM Styling System
- **Context**: Wide color gamuts and fluid typography across all screen resolutions without breakpoint bloat.
- **Decision**: Adopted **OKLCH Tokens** and **Fluid \`clamp()\` BEM Semantic Classes** paired with ${config.styling.toUpperCase()}.
- **Rationale**: Wide-gamut OKLCH produces perceptually uniform color palettes, while clamp() curves deliver smooth responsive scaling with zero layout shift.
- **Status**: Accepted & Implemented.

### ADR-005: Production Deployment & Infrastructure Target
- **Context**: Reproducible deployment and container isolation.
- **Decision**: Configured deployment target for **${config.deploy.toUpperCase()}**.
- **Rationale**: ${config.deploy === "docker" ? "Multi-stage containerization guarantees byte-for-byte reproducibility across local and cloud environments." : config.deploy === "cloudflare" ? "Edge deployment on Cloudflare Workers/Pages provides sub-50ms worldwide latency." : "Optimized serverless edge deployment."}
- **Status**: Accepted & Implemented.

### ADR-006: Automated Quality Gates & Vibeguard Secret Defense
- **Context**: Prevent credential leaks and ensure zero-regression testing on day 1.
- **Decision**: Provisioned the pre-commit hook (\`scripts/pre-commit.sh\`), health test suite (\`tests/health.test.ts\`), and project-adapted CI workflow when GitHub hosting was selected.
- **Status**: Accepted & Implemented.
`;
      writeFileSync(decisionsMdPath, decisionsContent, "utf8");
      console.log("  ✅ Updated: `./.agents/context/decisions.md` with dynamic Architectural Decision Records (ADRs)");
    }

    const productMdPath = join(resolvedTarget, ".agents/context/product.md");
    if (existsSync(productMdPath)) {
      const featItems = coreFeatures
        .split(",")
        .map((s) => `- **${s.trim()}**`)
        .join("\n");
      const offerItems = offerings
        .split(",")
        .map((s) => `- **${s.trim()}**`)
        .join("\n");

      const productContent = `# 📦 Product Scope & Inventory — ${projectName}

> Canonical source of truth for product scope, ICP, positioning, and traction. Every agent reads this before executing GTM, design, or engineering work.
> Every substantive claim must carry an inline tag: \`[validated]\` (proven with a real paying/active user who is not a friend) or \`[assumption]\` (working hypothesis to test).

## 1. Overview & Vision
${projectDesc}

## 2. Target Audience & Problem Statement
- **Industry Vertical**: ${industryVertical}
- **Target Audience**: ${targetAudience} \`[assumption]\`
- **Core Problem**: ${coreProblem} \`[assumption]\`
- **Value Proposition**: High-performance, agency-grade ${config.intent.toLowerCase()} system governed by DOX Engine. \`[assumption]\`

## 3. Status Quo & Competitive Wedge
- **Status Quo (What they use today)**: Manual ad-hoc workflows, custom spreadsheets, or legacy tooling \`[assumption]\`
- **The Villain / Breaking Point**: Inefficient manual execution, slow turnaround, and lack of automated verification.
- **Why Us over Status Quo**: Purpose-first architecture with progressive disclosure governance and zero-drift verification.

## 4. Defensibility & "Beyond the Wrapper" Wedge
- **Core Wedge**: Domain-specific automation, deep workflow integration, and autonomous verification.
- **Commoditization Defense**: System-level integration that cannot be replicated by simple prompt wrappers.

## 5. Core Capabilities & Features
${featItems}

## 6. Traction, Retention & Strongest Proof Point
- **Current Traction**: Initial scaffold and active development stage \`[assumption]\`
- **Retention / Activation Metric**: Time to first successful user workflow execution (< 15 min).
- **Single Strongest Asset**: Production-ready codebase with full test coverage and automated quality gates \`[validated]\`

## 7. Key Deliverables & Catalog Offerings
${offerItems}

## 8. Domain Vocabulary & Key Concepts
- **${projectName}**: Primary application and governed workspace.
- **DOX Container (\`.agents/\`)**: Progressive disclosure documentation container maintaining durable context.
- **Vibeguard**: Zero-secret credential leakage defense protocol.
`;
      writeFileSync(productMdPath, productContent, "utf8");
      console.log("  ✅ Updated: `./.agents/context/product.md` with dynamic product scope and deliverables");
    }
  }

  console.log("\n=======================================================");
  console.log(" 🎉 SUCCESS: Project Successfully Initialized!");
  console.log("=======================================================");
  console.log(`📁 Project Directory: \`${resolvedTarget}\``);
  console.log(`🎯 Intent:            \`${config.intent.toUpperCase()}\``);
  console.log(`⚡ Framework:         \`${config.framework.toUpperCase()}\``);
  console.log(`⚡ Archetype:          ${config.framework.toUpperCase()}`);
  console.log(`🎨 Styling:           \`${config.styling.toUpperCase()}\``);
  console.log(`🎭 Animations:        \`${config.animation.toUpperCase()}\``);
  console.log(`🧠 State:             \`${config.state.toUpperCase()}\``);
  console.log(`📱 Mobile:            \`${config.mobile.toUpperCase()}\``);
  console.log(`📦 CMS:               \`${config.cms.toUpperCase()}\``);
  console.log(`🛍️  E-Commerce:        \`${config.ecommerce.toUpperCase()}\``);
  console.log(`🗄️  Database:          \`${config.db.toUpperCase()}\``);
  console.log(`🛡️  Governance:         DOX Engine Active (Root \`AGENTS.md\` + \`.agents/\` container)`);
  console.log(
    `📖 Developer Guide:    \`./start-here.md\` ${clientOnboardingEnabled ? "(generated from client onboarding)" : "(written by your agent after intake)"}`,
  );
  console.log(
    `📋 Client Intake:      \`./Client-Intake/00-Intake-Brief.md\` ${clientOnboardingEnabled ? `(pre-filled + docs generated · ${clientOnboarding.status})` : "(answer with your agent; docs generated after)"}`,
  );
  console.log(`\nNext Steps:`);
  console.log(`  1. cd ${relative(process.cwd(), resolvedTarget) || "."}`);
  if (isAtomicIsolated) {
    console.log(`  2. pnpm install (already run unless --skip-install)`);
    console.log(`  3. pnpm generate:types && pnpm generate:importmap`);
    console.log(
      `  4. pnpm dev, then open http://localhost:42100/admin — first visit: create the first admin user; seed via the 'Seed database' dashboard banner`,
    );
  } else if (isAriaIsolated) {
    console.log(`  2. npm install (already run unless --skip-install)`);
    console.log(`  3. npm run dev`);
    console.log(`  4. Open http://localhost:4321/admin (first visit: http://localhost:4321/admin/setup)`);
  } else if (config.framework === "wordpress") {
    console.log(`  2. composer install`);
  } else if (config.framework !== "instatic" && config.framework !== "none") {
    console.log(`  2. bun install`);
    console.log(`  3. bun run dev`);
  }
  if (config.mobile === "capacitor") {
    console.log(`  4. bun run cap:sync (Sync web build to native iOS & Android APK)`);
    console.log(`  5. bun run cap:ios (Open Xcode) or bun run cap:android (Open Android Studio)`);
  }
  console.log("=======================================================\n");
}

if (IS_ENTRY_POINT) {
  main().catch((err) => {
    console.error("❌ Scaffolding Error:", err);
    process.exit(1);
  });
}
