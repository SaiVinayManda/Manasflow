import { DirectAnswer } from "@/components/seo/direct-answer";
import { PageSeo } from "@/components/seo/page-seo";
import { hubMetadata } from "@/lib/metadata";
import { ManasFlowHome } from "@/components/sites/manasflow/home";

export const metadata = hubMetadata("/");

export default function Home() {
  return <PageSeo route="/">{<ManasFlowHome directAnswer={<DirectAnswer id="what-manasflow-does" question="What does ManasFlow do?" answer="ManasFlow (also known as Manas Flow) is an AI automation agency and SaaS engineering studio that develops custom AI agents, integrates business systems and embeds engineers into client teams to automate repetitive operations." relatedLinks={[{ label: "Explore services", href: "/services" }]} />} />}</PageSeo>;
}
