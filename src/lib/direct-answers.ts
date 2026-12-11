import type { DirectAnswerProps } from "@/components/seo/direct-answer";

export const serviceAnswers: Record<string, DirectAnswerProps[]> = {
  "ai-automation-agency": [
    { question: "What does an AI automation agency do?", answer: "An AI automation agency designs and builds workflows that connect business systems and use AI to handle tasks such as document processing, routing and drafting. ManasFlow also integrates these workflows into existing tools and supports their deployment." },
    { id: "automation-cost", question: "How much does AI automation cost for a small business?", answer: "AI automation costs depend on workflow complexity, integrations, data availability, model usage and ongoing maintenance. A single workflow generally requires a smaller investment than a custom multi-agent production system.", relatedLinks: [{ label: "Estimate automation ROI", href: "/roi-calculator" }] },
  ],
  "ai-agent-development": [{ question: "What is an AI agent, and how can one be deployed safely?", answer: "An AI agent uses a model, instructions and tools to carry out tasks toward a goal. Safe deployment starts with a bounded task and limited permissions, then adds testing, monitoring and human approval for consequential actions." }],
  "n8n-agency": [{ question: "When should a business hire an n8n specialist?", answer: "A business may benefit from an n8n specialist when workflows need complex integrations, custom code, reliable error handling or secure deployment beyond what its team can maintain independently." }],
  "engineer-placement": [{ question: "What is a forward-deployed engineer?", answer: "A forward-deployed engineer works closely with a client's team to understand its operations, build and integrate software, and help put the solution into use. The role combines hands-on engineering with direct collaboration with the people using the system." }],
  "saas-development-agency": [{ question: "How long does it take to build an AI SaaS product?", answer: "The timeline depends on the product scope, integrations, data readiness, security requirements and level of validation required. A focused minimum viable product takes less time than a production platform with extensive integrations and controls." }],
  "marketing-automation-agency": [{ question: "Which marketing tasks can be automated?", answer: "Marketing teams can automate tasks such as lead routing, CRM updates, campaign follow-ups, reporting and content preparation. The right workflow depends on data quality, existing tools and where human review is needed." }],
};
