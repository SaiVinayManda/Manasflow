import services from "../data/manasflow/service-pages.json";
import tools from "../data/manasflow/tools.json";

export const ROUTE_ALIASES: Record<string, string> = {
  "/privacy-policy": "/privacy", "/cookie-policy": "/cookies",
  "/models/pricing": "/ai-model-pricing-index", "/models/compare": "/ai-model-comparison",
  "/models": "/ai-model-comparison", "/free-models": "/directory",
  "/blog/founders-personal-ai-agent": "/blog/ai-agents-for-business",
  "/blog/personal-ai-agent-workday": "/blog/ai-agent-orchestration-platforms",
  "/blog/ai-construction-back-office": "/ai-automation-for-operations",
  "/blog/connect-crm-with-ai": "/blog/ai-native-crm",
  "/blog/automate-boq-material-takeoffs": "/blog/intelligent-document-processing-guide",
  "/blog/copying-assistant-with-ai": "/blog/what-is-hyperautomation",
  "/blog/automated-ap-pipeline": "/blog/invoice-automation-ai",
  "/blog/ai-automations-leads": "/blog/ai-lead-scoring",
  "/blog/ai-showroom-follow-ups": "/blog/ai-sales-agent",
  "/blog/best-gtm-engineering-agencies-3": "/blog/best-gtm-engineering-agencies",
  "/case-studies/compliance-automation-1": "/case-studies/compliance-automation",
  "/tools/ai-team-cost-calculator-1": "/ai-team-cost-calculator",
  "/workflows/signal-based-outbound-1": "/workflows/signal-based-outbound",
  "/crm-implementation-4": "/crm-implementation",
  "/tools/ai-agent-cost-calculator-2": "/ai-agent-cost-calculator",
  "/resources/graph-engineering-0": "/resources/graph-engineering",
  "/workflows/website-visitor-outreach-3": "/workflows/website-visitor-outreach",
  "/case-studies/omnichannel-marketing-automation-2": "/case-studies/omnichannel-marketing-automation",
  "/blog/personal-ai-vs-virtual-assistant": "/blog/ai-agents-for-business",
  "/services/ai-automation-agenc": "/ai-automation-agency",
};
for (const page of services) {
  for (const route of [page.sourceRoute, `/services/${page.slug}`]) {
    if (route !== `/${page.slug}`) ROUTE_ALIASES[route] = `/${page.slug}`;
  }
}
for (const tool of tools.tools) ROUTE_ALIASES[`/tools/${tool.slug}`] = `/${tool.slug}`;

export const NOINDEX_ROUTES = new Set(["/privacy", "/terms", "/cookies"]);
export const isPaginatedRoute = (route: string) => route.includes("?page=");
export function canonicalRoute(route: string) {
  const normalized = route === "/" ? route : route.replace(/\/$/, "");
  return ROUTE_ALIASES[normalized] || normalized;
}

export { PRIMARY_NAVIGATION } from "./site-navigation";
