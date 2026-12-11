import { DirectAnswer } from "@/components/seo/direct-answer";
import { PageSeo } from "@/components/seo/page-seo";
import { InteractiveTool } from "@/components/sites/manasflow/interactive-tools";
import { interactiveToolMetadata } from "@/lib/interactive-tool-data";

export const metadata = interactiveToolMetadata("roi-calculator");

export default function ToolPage() {
  return <PageSeo route="/roi-calculator">{<InteractiveTool slug="roi-calculator" directAnswer={<DirectAnswer id="automation-roi-method" question="How do you calculate automation ROI?" answer="Estimate annual labor and error savings, subtract implementation, training and annual operating costs, then divide the net benefit by those costs and multiply by 100. The calculator estimates labor savings from team hours, hourly rate, automation coverage and time saved; its results depend on the assumptions you enter." relatedLinks={[{ label: "Explore automation services", href: "/ai-automation-agency" }]} />} />}</PageSeo>;
}
