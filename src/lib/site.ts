
export const site = {
  name: "ManasFlow",
  alternateNames: ["Manas Flow", "ManasFlow AI", "Manas Flow AI", "ManasFlow Studio", "Manas"],
  url: "https://manasflow.com",
  email: "info@manasflow.com",
  registeredLocation: "Milan, Italy",
  workingLocation: "Remote-first across Europe",
  description: "ManasFlow (also known as Manas Flow) is an AI automation agency and SaaS engineering studio that develops custom AI agents, integrates business systems and embeds engineers into client teams to automate repetitive operations.",
  knowsAbout: ["AI Automation", "Workflow Automation", "Custom AI Agents", "RAG Pipelines", "SaaS Engineering", "n8n", "Claude Code", "LLM Agents"],
  legalUpdated: "17 October 2026",
  stats: {
    companiesShipped: "45+",
    integrationsDeployed: "200+",
    connectedTools: "100+",
    consultationMinutes: 30,
    challengeName: "52-Day Claude Code Challenge",
    challengeDays: 52,
  },
} as const;

// No analytics SDK, tracking identifier or remote form endpoint is configured.
// Booking uses Cal.com (manasflow/30min); enquiries use ManasFlow email.
export const contactHref = `mailto:${site.email}`;
