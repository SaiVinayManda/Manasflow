import fs from "node:fs";
import { loadTypescript } from "./lib/load-typescript.mjs";

// Run against a local production server. --all audits the configured sitemap inventory.
const base = (process.env.AEO_BASE_URL || "http://127.0.0.1:3108").replace(/\/$/, "");
const { indexableRoutes } = loadTypescript("src/lib/seo.ts");
const routes = process.argv.includes("--all") ? indexableRoutes() : ["/", "/services", "/ai-automation-agency", "/ai-agent-development", "/n8n-agency", "/engineer-placement", "/saas-development-agency", "/marketing-automation-agency", "/security", "/roi-calculator", "/faq", "/industries", "/blog/geo-optimization-for-ai-search", "/case-studies/customer-support-automation"];
const origin = "https://manasflow.com";
const errors = [];
async function request(path) {
  try { const response = await fetch(`${base}${path}`, { redirect: "manual", signal: AbortSignal.timeout(20000) }); return { status: response.status, text: await response.text(), headers: Object.fromEntries(response.headers) }; }
  catch (error) { return { status: 0, text: "", error: String(error), headers: {} }; }
}
const [robots, sitemap, llms] = await Promise.all([request("/robots.txt"), request("/sitemap.xml"), request("/llms.txt")]);
const sitemapUrls = new Set([...sitemap.text.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1].replace(/&amp;/g, "&")));
const normalizedUrl = value => { try { return value ? new URL(value, origin).href : ""; } catch { return ""; } };
const strip = s => s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const results = new Array(routes.length);
let cursor = 0;
async function worker() {
  while (cursor < routes.length) {
    const index = cursor++, route = routes[index], response = await request(route), html = response.text;
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || "";
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
    const canonical = head.match(/<link\b(?=[^>]*\brel="canonical")(?=[^>]*\bhref="([^"]+)")[^>]*>/i)?.[1];
    const title = strip(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
    const description = head.match(/<meta\b(?=[^>]*\bname="description")(?=[^>]*\bcontent="([^"]*)")[^>]*>/i)?.[1] || "";
    const headings = [...main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map(m => ({ level: Number(m[1]), text: strip(m[2]) }));
    const links = [...main.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(m => m[1].replace(/&amp;/g, "&"));
    const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    let schemaValid = schemas.length > 0, organization = false;
    for (const match of schemas) { try { const json = JSON.parse(match[1]); organization ||= JSON.stringify(json).includes(`${origin}/#organization`); } catch { schemaValid = false; } }
    const expected = new URL(route, origin).href;
    const checks = { http200: response.status === 200, canonical: normalizedUrl(canonical) === expected, indexable: !/name="robots"[^>]*content="[^"]*noindex/i.test(head), sitemap: sitemapUrls.has(expected), title: Boolean(title), description: Boolean(description), oneH1: headings.filter(h => h.level === 1).length === 1, jsonLdParses: schemaValid, organizationReference: organization };
    const headingJumps = headings.slice(1).filter((h, i) => h.level > headings[i].level + 1).map(h => h.text);
    results[index] = { route, status: response.status, canonical, title, checks, headingJumps, internalLinks: links.filter(h => h.startsWith("/") && !h.startsWith("//")), heuristics: { questionHeading: headings.some(h => h.text.includes("?")), directAnswerBlock: /class="[^"]*direct-answer(?:\s|")/.test(main), semanticList: /<(ul|ol)\b/i.test(main), semanticTable: /<table\b/i.test(main), mainTextCharacters: strip(main.replace(/<script\b[\s\S]*?<\/script>/gi, "")).length }, ...(response.error ? { error: response.error } : {}) };
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
// Readiness is a partial evidence ledger, not a ranking or quality score.
for (const row of results) {
  const aeo = {
    directAnswerQuality: { max: 25, earned: null, reason: "Manual review of accuracy and usefulness required" },
    structure: { max: 20, earned: (row.checks.oneH1 ? 10 : 0) + (row.headingJumps.length === 0 ? 10 : 0), reason: "One H1 and no skipped heading levels; semantics require review" },
    questionCoverage: { max: 15, earned: null, reason: "Coverage and relevance require manual review" },
    accessibility: { max: 15, earned: null, reason: "Automated HTML inspection does not establish accessibility" },
    structuredData: { max: 10, earned: (row.checks.jsonLdParses ? 5 : 0) + (row.checks.organizationReference ? 5 : 0), reason: "Parseable JSON-LD and organization identifier; schema correctness requires review" },
    internalLinks: { max: 10, earned: row.internalLinks.length ? 10 : 0, reason: "At least one internal anchor; relevance and destination need review" },
    factualConsistency: { max: 5, earned: null, reason: "Claim verification requires manual review" },
  };
  const geo = {
    crawlerAccess: { max: 20, earned: null, reason: "Deployed crawler access and robots policy require manual verification" },
    entityClarity: { max: 20, earned: null, reason: "Clarity and factual consistency require manual review" },
    citationContent: { max: 20, earned: null, reason: "Usefulness and evidentiary context require manual review" },
    factualSupport: { max: 15, earned: null, reason: "Sources and claims require manual review" },
    entityRelationships: { max: 10, earned: row.checks.organizationReference && row.checks.jsonLdParses ? 10 : 0, reason: "Parseable JSON-LD referencing organization; relationship correctness requires review" },
    topicalArchitecture: { max: 10, earned: null, reason: "Topic fit and coverage require manual review" },
    machineResources: { max: 5, earned: robots.status === 200 && sitemap.status === 200 && llms.status === 200 ? 5 : 0, reason: "Local endpoints return HTTP 200; content and crawler access require review" },
  };
  const ledger = factors => ({ factors, assessedPoints: Object.values(factors).reduce((sum, factor) => sum + (factor.earned ?? 0), 0), assessableMaximum: Object.values(factors).reduce((sum, factor) => sum + (factor.earned === null ? 0 : factor.max), 0), total: null });
  row.readiness = { aeo: ledger(aeo), geo: ledger(geo) };
}
const failed = results.filter(row => Object.values(row.checks).some(value => !value));
const known = new Set(indexableRoutes());
const internalTargets = new Set(results.flatMap(row => row.internalLinks).map(link => link.split("#")[0]).filter(link => link && !link.startsWith("/api/")));
const unknownTargets = [...internalTargets].filter(link => !known.has(link) && !known.has(link.split("?")[0]));
const brokenInternalTargets = [];
for (const target of unknownTargets) {
  try { const response = await fetch(new URL(target, base), { redirect: "follow", signal: AbortSignal.timeout(20000) }); if (!response.ok) brokenInternalTargets.push({ target, status: response.status }); }
  catch (error) { brokenInternalTargets.push({ target, status: 0, error: String(error) }); }
}
const llmsUrls = [...llms.text.matchAll(/\]\((https:\/\/manasflow\.com[^)]*)\)/g)].map(m => m[1]);
const llmsUnknown = llmsUrls.filter(url => !known.has(new URL(url).pathname) && !["/sitemap.xml", "/llms-full.txt"].includes(new URL(url).pathname));
for (const [name, response] of [["robots.txt", robots], ["sitemap.xml", sitemap], ["llms.txt", llms]]) if (response.status !== 200) errors.push(`${name}: HTTP ${response.status}`);
const report = { generatedAt: new Date().toISOString(), base, scope: process.argv.includes("--all") ? "configured indexable routes" : "representative sample", routeCount: routes.length, technical: { endpoints: { robots: robots.status, sitemap: sitemap.status, llms: llms.status }, sitemapCount: sitemapUrls.size, failures: failed.map(({ route, status, checks, error }) => ({ route, status, checks, error })), errors, unknownInternalTargets: unknownTargets, brokenInternalTargets, llmsUnknownTargets: llmsUnknown }, results, notes: ["Checks inspect initial HTML, not hydrated accessibility or search rankings.", "Unknown targets can be aliases, assets, anchors, query variants or non-indexable pages; investigate before treating as broken.", "Question headings, list/table presence and direct-answer blocks are heuristics, not quality scores.", "Robots policy, claims, answer quality and heading context require manual review."] };
fs.mkdirSync("reports", { recursive: true });
fs.writeFileSync("reports/aeo-geo-audit.json", JSON.stringify(report, null, 2) + "\n");
const md = [`# AEO/GEO local audit`, ``, `Scope: ${report.scope}; ${routes.length} routes; ${base}.`, ``, `## Deterministic checks`, ``, `- Endpoint HTTP status: robots ${robots.status}, sitemap ${sitemap.status}, llms ${llms.status}.`, `- Sitemap entries: ${sitemapUrls.size}.`, `- Routes with at least one failing check: ${failed.length}.`, `- Internal targets outside indexable inventory: ${unknownTargets.length} (requires review).`, `- Broken out-of-inventory internal targets: ${brokenInternalTargets.length}.`, `- llms links outside inventory: ${llmsUnknown.length} (requires review).`, ``, `## Heuristic observations`, ``, `- Question heading: ${results.filter(r => r.heuristics.questionHeading).length}/${routes.length}.`, `- DirectAnswer markup: ${results.filter(r => r.heuristics.directAnswerBlock).length}/${routes.length}.`, `- Semantic lists: ${results.filter(r => r.heuristics.semanticList).length}/${routes.length}.`, `- Semantic tables: ${results.filter(r => r.heuristics.semanticTable).length}/${routes.length}.`, ``, `These counts do not measure quality, rankings or citations. See JSON for per-route checks and unverified link targets. Manual evaluation is required for answer quality, claims, crawler policy, content relevance and accessibility.`, ``, `## Failed routes`, ``, ...failed.map(row => `- ${row.route}: ${Object.entries(row.checks).filter(([, value]) => !value).map(([key]) => key).join(", ")}${row.error ? ` (${row.error})` : ""}`)];
fs.writeFileSync("reports/aeo-geo-audit.md", md.join("\n") + "\n");
console.log(`Audited ${routes.length} routes; ${failed.length} have failing checks. Reports: reports/aeo-geo-audit.{json,md}`);
if (errors.length || failed.length || brokenInternalTargets.length) process.exitCode = 1;
