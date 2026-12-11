"use client";

import { ActionLink as Link } from "./booking-link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, GitBranch, Workflow, Zap } from "lucide-react";
import { asset, Badge, CallButton, CallStrip, Reveal, SectionHeading, SiteImage } from "./shared";
import { Capabilities, Tools } from "./capabilities";
import { LowerSections } from "./lower-sections";
import { Newsletter } from "./chrome";
import { ViewportVideo } from "./viewport-video";
import { site } from "@/lib/site";
import "./home.css";

function Hero() {
  return <>
    <section className="mf-hero">
      <div className="hero-mountains" aria-hidden="true" />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-dots" aria-hidden="true" />
      <div className="hero-grid" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-focus" aria-hidden="true" />
      <div className="mf-container hero-center">
        <div className="hero-text">
          <h1><span>AI Automation That</span><strong>Scales Your Business</strong><small>without increasing headcount
            <svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2,7 Q50,3 75,6 T150,7 Q200,10 250,5 T298,7" /></svg>
          </small></h1>
          <p className="hero-description">We embed a forward deployed engineer inside your team who learns how the work actually happens, then builds custom AI agents and workflow automations that take repetitive tasks off your plate.</p>
          <div className="hero-actions"><CallButton href="/consultation">Get Your Free Automation Roadmap</CallButton><CallButton href="/case-studies" secondary>Explore Client Results</CallButton></div>
          <p className="hero-commitment">Free · {site.stats.consultationMinutes} minutes · {site.stats.companiesShipped} companies shipped</p>
          <div className="hero-secondary-links">
            <Link href="/roi-calculator" className="hero-newsletter">Estimate your automation ROI →</Link>
            <span aria-hidden="true">·</span>
            <Link href="/blog" className="hero-newsletter">Read the weekly automation brief →</Link>
          </div>
        </div>
      </div>
    </section>
    <CallStrip />
    <div className="mf-container start-here">
      <p className="micro-label">What would you like to automate?</p>
      <div className="automate-intent-grid">
        <Link href="/workflows/signal-based-outbound"><strong>Sales &amp; Outbound</strong><p>Lead qualification, CRM enrichment, and signal-based outreach.</p><ArrowUpRight size={16} /></Link>
        <Link href="/workflow-automation"><strong>Operations &amp; Workflows</strong><p>Connect CRM, Slack, billing, and internal ops 24/7.</p><ArrowUpRight size={16} /></Link>
        <Link href="/ai-chatbot-development-agency"><strong>Customer Support</strong><p>Grounded support agents with ticket triage and human escalation.</p><ArrowUpRight size={16} /></Link>
        <Link href="/blog/invoice-automation-ai"><strong>Finance &amp; Documents</strong><p>Invoice extraction, matching, and approval workflows.</p><ArrowUpRight size={16} /></Link>
        <Link href="/saas-mvp-development"><strong>Engineering &amp; SaaS</strong><p>Production web apps, AI features, and embedded engineers.</p><ArrowUpRight size={16} /></Link>
        <Link href="/roi-calculator"><strong>ROI &amp; Business Case</strong><p>Estimate hours recovered, payback period, and Year 1 ROI.</p><ArrowUpRight size={16} /></Link>
      </div>
    </div>
    <div className="mf-container start-here">
      <p className="micro-label">Start here</p>
      <div className="start-grid">
        <Link href="/resources/claude-code-challenge"><strong>{site.stats.challengeName}</strong><p>Free: setup, hooks, MCPs, agent swarms. {site.stats.challengeDays} days of real builds.</p><ArrowUpRight size={16} /></Link>
        <Link href="/case-studies"><strong>Client Case Studies</strong><p>45+ production systems shipped across operations, support, and SaaS.</p><ArrowUpRight size={16} /></Link>
        <Link href="/blog"><strong>Blog and Guides</strong><p>AI agents, models, tools, and automation tactics.</p><ArrowUpRight size={16} /></Link>
      </div>
    </div>
  </>;
}

function Partners() {
  return <section className="mf-section partners-section">
    <div className="mf-container">
      <SectionHeading badge="Trusted Partners" title={<>You’re in <span className="accent">Good Company</span></>} description="Powering AI automation for fast-growing US and European enterprises." />
      <Reveal className="partner-stats"><div><strong>{site.stats.companiesShipped}</strong><span>Companies Shipped</span></div><i /><div><strong>{site.stats.integrationsDeployed}</strong><span>Production Integrations Deployed</span></div></Reveal>
      <div className="partner-proof"><Link href="/case-studies">Explore client case studies and shipped workflows <ArrowUpRight size={16} /></Link></div>
    </div>
  </section>;
}

const spotlights = [
  { title: "Connected workflows", subtitle: "Your tools. One seamless system.", image: "workflowmobile.webp", icon: Workflow },
  { title: "Intelligent agents", subtitle: "One human. Many possibilities.", image: "many-agents.svg", icon: GitBranch },
  { title: "Products that ship", subtitle: "From idea to production.", image: "ship-product.webp", icon: Zap },
  { title: "A clear AI strategy", subtitle: "Built around your business.", image: "ai-strategy-5-ways-we-automate.webp", icon: Workflow },
  { title: "Automation at scale", subtitle: "Systems that keep moving.", image: "money-refund.webp", icon: GitBranch },
];

function AutomationSpotlight() {
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  const select = (index: number) => setActive((index + spotlights.length) % spotlights.length);
  return <section className="spotlight-section" id="automation-in-action">
    <div className="mf-container"><SectionHeading badge="Built for Your Business" title={<>Real Systems, <span className="accent">Real Possibilities</span></>} description="Explore the connected workflows and intelligent systems behind your automation." /></div>
    <div className="spotlight-deck" onTouchStart={(event) => { touchX.current = event.changedTouches[0].clientX; }} onTouchEnd={(event) => { if (touchX.current === null) return; const delta = touchX.current - event.changedTouches[0].clientX; if (Math.abs(delta) > 40) select(active + (delta > 0 ? 1 : -1)); touchX.current = null; }}>
      {spotlights.map((item, index) => {
        let offset = (index - active + spotlights.length) % spotlights.length;
        if (offset > 2) offset -= spotlights.length;
        const Icon = item.icon;
        return <button key={item.title} className={`spotlight-card ${offset === 0 ? "active" : ""}`} style={{ "--offset": offset, "--distance": Math.abs(offset), zIndex: 10 - Math.abs(offset) } as CSSProperties} onClick={() => select(index)} aria-pressed={active === index}>
          <span className="spotlight-index">MANASFLOW / 0{index + 1}</span>
          <span className="spotlight-visual"><SiteImage name={item.image} alt="" /></span>
          <span className="spotlight-icon"><Icon size={24} /></span>
          <span className="spotlight-title">{item.title}</span><span className="spotlight-subtitle">{item.subtitle}</span>
        </button>;
      })}
    </div>
    <div className="spotlight-controls"><button onClick={() => select(active - 1)} aria-label="Previous automation"><ArrowLeft size={17} /></button><div>{spotlights.map((item,index) => <button key={item.title} className={index === active ? "active" : ""} onClick={() => select(index)} aria-label={`Go to ${item.title}`} aria-pressed={index === active} />)}</div><button onClick={() => select(active + 1)} aria-label="Next automation"><ArrowRight size={17} /></button></div>
    <div className="spotlight-more"><Link href="/services">Explore what we can automate <ArrowUpRight size={16} /></Link></div>
  </section>;
}

const stories = [
  ["The before", "Three months to hire, six months to onboard, twelve months to ship the roadmap. By the time the seat was filled, the market had already moved."],
  ["The shift", "Coding stopped being the bottleneck the moment Claude Code, MCP, and sandboxed agents matured. The bottleneck moved to orchestration."],
  ["Our move", "Generalists trained in-house to wire Claude Code, n8n, MCP connectors, and E2B into systems that ship. One human driving a bench of subagents."],
  ["The proof", "The multiplier is the stack, not the seniority. That is why we deploy across enterprise teams and solo operators without changing the model."],
  ["The promise", "Embed an engineer. Ship a whole product. If month one does not land, you get it back. No conversations, no exit fee, no notice beyond the current month."],
] as const;

function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let nearViewport = false;
    let previous = -1;
    const update = () => {
      if (!nearViewport || frame || document.visibilityState === "hidden") return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = node.getBoundingClientRect();
        const next = Math.round(Math.min(1, Math.max(0, -bounds.top / Math.max(1, bounds.height - window.innerHeight))) * 200) / 200;
        if (next !== previous) { previous = next; setProgress(next); }
      });
    };
    const observer = new IntersectionObserver(([entry]) => { nearViewport = entry.isIntersecting; if (nearViewport) update(); }, { rootMargin: "100% 0px" });
    observer.observe(node);
    window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  const active = Math.min(4, Math.floor(progress * 5));
  const wordProgress = Math.min(1, (progress * 5 - active) / .8);
  const words = stories[active][1].split(" ");
  return <div className="scroll-story" ref={ref}><div className="story-sticky">
    <p className="micro-label">Across {site.stats.companiesShipped} companies shipped · Enterprise to solo operators</p>
    <h3>The new moat is <span className="accent">speed of execution</span>.</h3>
    <div className="story-label"><span>{stories[active][0]}</span><span>· 0{active + 1} / 05</span></div>
    <p className="story-sentence"><span className="mf-sr-only">{stories[active][1]}</span>{words.map((word, index) => <span key={`${active}-${index}`} aria-hidden="true" style={{ opacity: index / words.length <= wordProgress ? 1 : .45 }}>{word} </span>)}</p>
    <div className="story-progress" aria-hidden="true">{stories.map((_,index) => <span key={index}><i style={{ width: `${Math.max(0, Math.min(1, progress * 5 - index)) * 100}%` }} /></span>)}</div>
  </div></div>;
}

const stack = [
  { title: "Agent runtime", tag: "🎁 Included with every retainer", tools: [["Claude Code", "claude.png", "The brain. Subagents, hooks, MCP."], ["Anthropic", "anthropic.png", "Managed agents in production."], ["Cursor", "cursor.png", "IDE pair-programming with agents."]] },
  { title: "Orchestration", tag: "🔓 Self-hostable · open-source core", tools: [["n8n", "n8n.png", "Cron, webhooks, integration glue."], ["MCP", "mcp.svg", "One protocol, every tool you own."], ["Zapier", "zapier.png", "Optional commercial SaaS triggers when needed."]] },
  { title: "Compute & infra", tag: "💰 Pay per use · your account", tools: [["E2B", "e2b.png", "Sandboxed micro-VMs per agent call."], ["Supabase", "supabase.png", "Postgres + auth in one."], ["Vercel", "vercel.png", "Edge deploys in seconds."]] },
  { title: "Outbound & CRM", tag: "🔌 Plug into your accounts", tools: [["HubSpot", "hubspot.png", "CRM hygiene, deal pipelines."], ["Clay", "clay.png", "Lead enrichment at scale."], ["Apollo", "apollo.png", "Outbound contact discovery."]] },
  { title: "Where work happens", tag: "🤝 Your team’s already there", tools: [["Slack", "slack.png", "Alerts, approvals, daily standups."], ["Linear", "linear.png", "Tickets, sprints, roadmap."], ["GitHub", "github.png", "Every PR shipped is yours."]] },
];

function BuiltToShip() {
  return <section className="built-section" id="why-us"><div className="mf-container">
    <Reveal className="built-intro"><div><p className="micro-label">Built to ship</p><h2>We measure success in <span className="accent">weeks, not slide decks</span>.</h2></div><p>Real engineers, real agents, real product shipped into your repo. Below is what we actually run for clients, not what we promise on a sales call.</p></Reveal>
    <div className="demo-grid">{[
      ["agents", "cursor-agent.webm", "Claude Code agents shipping product features"],
      ["n8n", "n8n-hero.webm", "n8n revenue automation running 24/7"],
      ["make", "make-hero.webm", "Make orchestrations across your stack"],
    ].map(([label, video, title]) => <Reveal key={label}><article className="demo-window"><div className="window-toolbar" data-nosnippet=""><i /><i /><i /><span>manasflow.dev/{label}</span><small data-nosnippet=""><b />Live</small></div><ViewportVideo src={asset(video)} label={title} /><p>{title}</p></article></Reveal>)}</div>
    <ScrollStory />
    <div className="stack-section" id="tech-stack"><Reveal><p className="micro-label">{`Inside the stack · ${site.stats.connectedTools} supported tools`}</p><h3>Every tool your engineer arrives with, and <span className="accent">who pays for what</span>.</h3><p className="stack-description">Clear licensing up front: we connect {site.stats.connectedTools} <Link href="/ai-tools">supported platforms</Link> (and have deployed {site.stats.integrationsDeployed} production integrations). Self-hostable open-source tools run in your infrastructure, commercial SaaS tools use your existing accounts, and the embedded agent runtime is included.</p></Reveal>
      <div className="stack-rows">{stack.map((group) => <Reveal className="stack-row" key={group.title}><div><p className="micro-label">Category</p><h4>{group.title}</h4><span className="stack-tag">{group.tag}</span></div><div className="stack-cards">{group.tools.map(([title,image,description]) => <div className="stack-card" key={title}><div><SiteImage name={image} alt="" /><h5>{title}</h5></div><p>{description}</p></div>)}</div></Reveal>)}</div>
    </div>
    <div className="model-section"><p className="micro-label">The model · Clear terms</p>{([
      ["Production code by week four", <>You own the repository, workflows, and runbooks from day one — zero lock-in.</>, "ship-product.webp"],
      ["Month-one guarantee", <>Retainers include a 30-day milestone refund option if agreed deliverables are missed. <Link href="/terms#refund-policy">See eligibility terms</Link>.</>, "money-refund.webp"],
      ["Senior engineer + agent swarm", <>Every engagement pairs an embedded human lead with specialized coding and QA agents.</>, "many-agents.svg"],
    ] as const).map(([title,description,image],index) => <Reveal className="model-row" key={title}><span>0{index + 1}</span><div><h4>{title}</h4><p>{description}</p></div><SiteImage name={image} alt={title} /></Reveal>)}</div>
    <Reveal className="fix-callout"><div><h3>Ready to scope your first automation?</h3><p>Bring your highest-friction workflow to a {site.stats.consultationMinutes}-minute working session. You leave with an architecture recommendation and milestone plan — and our <Link href="/terms#refund-policy">30-day guarantee</Link> protects month one.</p></div><Link href="/consultation" withWhatsApp>{`Book a ${site.stats.consultationMinutes}-min call `}<ArrowUpRight size={20} /></Link></Reveal>
  </div></section>;
}

export function ManasFlowHome({ directAnswer }: { directAnswer?: React.ReactNode }) {
  return <div className="manasflow-home">
    <Hero />
    {directAnswer}
    <Partners />
    <AutomationSpotlight />
    <CallStrip />
    <BuiltToShip />
    <CallStrip />
    <Capabilities />
    <CallStrip />
    <Tools />
    <CallStrip />
    <LowerSections />
    <section className="brief-section" id="newsletter"><div className="mf-container"><Reveal className="brief-card"><div><Badge>Free weekly brief</Badge><h2>Steal our production automations</h2><p>The exact n8n flows, Claude Code setups, and <Link href="/tools">prompts</Link> we ship for clients, broken down step by step. No spam, unsubscribe anytime.</p></div><div data-nosnippet=""><Newsletter formOnly /><p className="brief-footnote"><Check size={14} /> Practical workflows. Straight to your inbox.</p></div></Reveal></div></section>
  </div>;
}
