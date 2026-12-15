import { DirectAnswer } from "@/components/seo/direct-answer";
import industryData from "@/data/manasflow/industries.json";
import type { Metadata } from "next";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { permanentRedirect } from "next/navigation";
import { PageSeo } from "@/components/seo/page-seo";
import { canonicalRoute } from "@/lib/seo-routes";
import { seoContent } from "@/lib/seo";
import { readdirSync } from "node:fs";
import { loadDetailContent } from "@/lib/details-loader";
import { PageCallout, SubpageHero } from "@/components/sites/manasflow/subpage-shared";
import { DetailContent } from "@/components/sites/manasflow/detail-content";
import detailIndex from "@/data/manasflow/details-index.json";
import { pageMetadata } from "@/lib/metadata";
import { SITE_ROUTES } from "@/lib/routes";
import { servicePageByRoute, ServiceLandingPage, servicePageMetadata } from "@/components/sites/manasflow/service-landing";
import { getInteractiveTool, interactiveToolMetadata } from "@/lib/interactive-tool-data";
import { InteractiveTool } from "@/components/sites/manasflow/interactive-tools";
import { ECOSYSTEM_ROUTES, ecosystemMetadata } from "@/lib/ecosystem-catalogs";
import { EcosystemPage } from "@/components/sites/manasflow/catalog-explorer";
import { ModelDirectory } from "@/components/sites/manasflow/model-directory";
import { SupplementalPage, supplementalPageByRoute, supplementalPageMetadata } from "@/components/sites/manasflow/supplemental-pages";

type Props = { params: Promise<{ slug: string[] }> };
const routes = new Map(detailIndex.map(page => [page.route.replace(/\/$/, ""), page]));

export function generateStaticParams() {
  const explicit = new Set(readdirSync(path.join(process.cwd(), "src/app"), { withFileTypes: true }).filter(entry => entry.isDirectory() && !entry.name.startsWith("[")).map(entry => `/${entry.name}`));
  return SITE_ROUTES.filter(route => canonicalRoute(route) === route && route !== "/" && !explicit.has(route) && !route.startsWith("/agency/")).map(route => ({ slug: route.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const route = `/${slug.join("/")}`;
  const service = servicePageByRoute(route);
  if (service) return servicePageMetadata(service.slug);
  const tool = slug.length === 1 ? slug[0] : slug.length === 2 && slug[0] === "tools" ? slug[1] : undefined;
  if (tool && getInteractiveTool(tool)) return interactiveToolMetadata(tool);
  const ecosystem = ecosystemMetadata(route);
  if (ecosystem) return ecosystem;
  if (supplementalPageByRoute(route)) return supplementalPageMetadata(route);
  if (route === "/models/pricing") return pageMetadata("AI Model Pricing Index", "Compare published API prices and estimate monthly model costs with ManasFlow.", "/ai-model-pricing-index");
  if (route === "/models/compare") return pageMetadata("AI Model Comparison", "Compare model capabilities, providers, context, and costs with ManasFlow.", "/ai-model-comparison");
  const page = routes.get(route);
  if (!page) return {};
  return pageMetadata(page.title, seoContent[route]?.description || page.description, page.route);
}

async function DetailPage({ params }: Props) {
  const { slug } = await params;
  const route = `/${slug.join("/")}`;
  const service = servicePageByRoute(route);
  if (service) return <ServiceLandingPage slug={service.slug} />;
  const tool = slug.length === 1 ? slug[0] : slug.length === 2 && slug[0] === "tools" ? slug[1] : undefined;
  if (tool && getInteractiveTool(tool)) return <InteractiveTool key={tool} slug={tool} />;
  if (ECOSYSTEM_ROUTES.includes(route)) return <EcosystemPage key={route} route={route} />;
  if (supplementalPageByRoute(route)) return <SupplementalPage route={route} />;
  if (route === "/models/pricing") return <ModelDirectory pricing />;
  if (route === "/models/compare") return <ModelDirectory />;
  const summary = routes.get(route);
  if (!summary) notFound();
  const content = await loadDetailContent(route);
  if (!content) notFound();
  const industry = industryData.industries.find(item => item.href === route);
  const answer = route === "/blog/geo-optimization-for-ai-search" ? { question: "How can businesses appear in AI-generated answers?", answer: "Businesses can improve their chances by publishing clear, accurate answers to relevant questions, supporting claims with credible evidence and making pages accessible to search engines. Visibility is not guaranteed: AI systems select and synthesize sources in different ways." } : route === "/case-studies/customer-support-automation" || route === "/blog/ai-customer-support-agent-development" ? { question: "Can AI resolve customer enquiries without human intervention?", answer: "AI can resolve some routine enquiries when it has reliable information and permission to take the required actions. Complex, uncertain or sensitive cases should be routed to a person, with monitoring and an escalation path." } : industry ? { question: `How can AI automation help ${industry.label.toLowerCase()}?`, answer: industry.summary } : null;
  const dayMatch = route.match(/^\/resources\/claude-code-challenge\/day-(\d+)$/);
  const dayNumber = dayMatch ? Number.parseInt(dayMatch[1], 10) : null;
  const prevDay = dayNumber && routes.has(`/resources/claude-code-challenge/day-${dayNumber - 1}`) ? `/resources/claude-code-challenge/day-${dayNumber - 1}` : null;
  const nextDay = dayNumber && routes.has(`/resources/claude-code-challenge/day-${dayNumber + 1}`) ? `/resources/claude-code-challenge/day-${dayNumber + 1}` : null;
  const isModelDetail = route.startsWith("/free-models/") || route.startsWith("/models/");
  return <article className="mf-detail-page">
    <SubpageHero badge={route.split("/")[1]?.replaceAll("-", " ") || "ManasFlow"} title={summary.title} description={summary.description} />
    {answer && <DirectAnswer {...answer} />}
    <DetailContent blocks={content.blocks.filter((block, index) => !(index === 0 && block.kind === "heading" && block.level === 1))} />
    {dayNumber !== null && <nav className="mf-detail-related" aria-label="Challenge navigation">
      {prevDay && <Link href={prevDay}>← Day {dayNumber - 1}</Link>}
      <Link href="/resources/claude-code-challenge">52-Day Claude Code Challenge</Link>
      {nextDay && <Link href={nextDay}>Day {dayNumber + 1} →</Link>}
    </nav>}
    <nav className="mf-detail-related" aria-label="Related pages">
      {isModelDetail && <><Link href="/directory">Free AI Models</Link><Link href="/ai-model-comparison">Model Comparison</Link><Link href="/ai-model-pricing-index">Model Pricing Index</Link></>}
      <Link href="/blog">Blog</Link><Link href="/playbooks">Playbooks</Link><Link href="/industries">Industries</Link><Link href="/case-studies">Case studies</Link>
    </nav>
    <PageCallout />
  </article>;
}

export default async function SeoDetailPage({ params }: Props) {
  const route = `/${(await params).slug.join("/")}`;
  const canonical = canonicalRoute(route);
  if (canonical !== route) permanentRedirect(canonical);
  if (!seoContent[canonical] && /-\d+$/.test(route)) {
    const baseTarget = canonicalRoute(route.replace(/-\d+$/, ""));
    if (baseTarget !== route && seoContent[baseTarget]) permanentRedirect(baseTarget);
  }
  return <PageSeo route={route}><DetailPage params={params} /></PageSeo>;
}
