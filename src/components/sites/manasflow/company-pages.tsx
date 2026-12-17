"use client";

import { ActionLink as Link } from "./booking-link";
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Bot, Building2, Check, ChevronDown, CircleCheckBig, Clock, Code2, Cpu, Earth, FileText, GraduationCap, Layers3, Lock, Mail, Mic, ShieldCheck, Truck, Users, Video, Workflow, Zap } from "lucide-react";
import data from "@/data/manasflow/company-pages.json";
import { Badge, CallButton, Reveal, SectionHeading, SiteImage, asset } from "./shared";
import { BookingCard } from "./booking-link";
import { trackEvent } from "@/lib/analytics";
import { createSubmissionKey, getAttribution } from "@/lib/attribution";
import { site } from "@/lib/site";
import "./company-pages.css";
import "./lower-sections.css";

type Question = { question: string; answer: string };

const answerLinks: [string, string][] = [
  ["ROI Calculator", "/tools/roi-calculator"],
  ["Staffing Model Calculator", "/tools/staffing-model-calculator"],
  ["engineer placement service", "/services/engineer-placement"],
  ["forward deployed engineers service", "/services/forward-deployed-engineers"],
  ["forward deployed engineers page", "/services/forward-deployed-engineers"],
  ["custom workflow automation", "/services/custom-workflow-automation"],
  ["n8n development agency page", "/services/n8n-agency"],
];

function Answer({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let remaining = text;
  let key = 0;
  while (remaining) {
    const match = answerLinks.map(([label, href]) => ({ label, href, index: remaining.indexOf(label) })).filter(item => item.index >= 0).sort((a, b) => a.index - b.index)[0];
    if (!match) { parts.push(remaining); break; }
    parts.push(remaining.slice(0, match.index), <Link key={key++} href={match.href}>{match.label}</Link>);
    remaining = remaining.slice(match.index + match.label.length);
  }
  return <>{parts}</>;
}

function CompanyAccordion({ items }: { items: Question[] }) {
  const [active, setActive] = useState<number | null>(null);
  const id = useId();
  return <div className="company-accordion">{items.map(({ question, answer }, index) => <div key={question} className={`company-accordion-item ${active === index ? "open" : ""}`}>
    <h3><button type="button" id={`${id}-q-${index}`} aria-expanded={active === index} aria-controls={`${id}-a-${index}`} onClick={() => setActive(active === index ? null : index)}>{question}<ChevronDown size={16} aria-hidden="true" /></button></h3>
    <div className="company-accordion-collapse" id={`${id}-a-${index}`} role="region" aria-labelledby={`${id}-q-${index}`} inert={active !== index}><div><p><Answer text={answer} /></p></div></div>
  </div>)}</div>;
}

export function CompanyFAQPage() {
  return <div className="company-faq-page mf-container company-standard-page">
    <header className="company-faq-hero"><p className="company-eyebrow">ManasFlow</p><h1>Frequently Asked Questions</h1><p>Everything you need to know about AI workflow automation, staff augmentation, dedicated teams, and working with ManasFlow.</p></header>
    <div className="company-faq-groups">{data.faqGroups.map(group => <section key={group.title}><h2>{group.title}</h2><CompanyAccordion items={group.items} /></section>)}</div>
    <section className="company-faq-callout"><h2>Still have questions?</h2><p>Book a free 30-minute discovery call. We’ll assess your automation opportunities and recommend next steps—no obligation.</p><div><CallButton href="/contact">Book a Free Consultation</CallButton><Link className="company-text-link" href="/contact">Contact Us <ArrowUpRight size={16} /></Link></div></section>
  </div>;
}

function openEmail(subject: string, body: string) {
  window.location.href = `mailto:info@manasflow.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function EmailDraftNotice({ status, error }: { status: "idle" | "submitting" | "sent" | "draft" | "error"; error?: string }) {
  if (status === "error" && error) return <p className="company-form-error" role="alert" data-nosnippet="">{error}</p>;
  const message = status === "sent"
    ? "Thank you — your enquiry has been submitted to our team. Expect a response within one business day."
    : status === "draft"
      ? "Direct delivery is offline in this environment, so your email app opened with a draft to info@manasflow.com."
      : "Submitting sends your enquiry directly to our engineering team — we reply within one business day.";
  return <p className="company-email-notice" role="status" data-nosnippet="">{message}</p>;
}

export function ContactBooking() {
  return <section id="consultation" className="company-booking-section">
    <SectionHeading badge="Book a Call" title={<>Talk to <span className="accent">an AI engineer</span></>} description={`Choose a time for your free ${site.stats.consultationMinutes}-minute strategy call. Live availability is shown in your timezone.`} />
    <Reveal className="lower-consultation-panel">
      <div className="lower-consultation-copy">
        <h3>{`Book a ${site.stats.consultationMinutes}min Free Strategy Call`}</h3><p className="lower-consultation-lead">In this call, we’ll walk through your project scope, timeline, and goals — so we can both check if we’re a fit. No obligation, no slide deck, just a working session.</p>
        <p className="lower-direct-email">Don’t want a call? Email <a href="mailto:info@manasflow.com">info@manasflow.com</a></p><Link href="/consultation" className="lower-outline-button">Book Now <ArrowUpRight size={20} /></Link>
        <ul className="lower-consultation-benefits"><li><Users size={17} />{`Free ${site.stats.consultationMinutes}-min Strategy Call`}</li><li><CircleCheckBig size={17} />Custom Solution Design</li><li><Clock size={17} />Choose a time that suits you</li></ul>
        <div className="lower-company-promise"><Workflow size={27} /><p>One connected approach, from the first workflow to a company that runs smarter.</p><span>Built around your business. Powered by ManasFlow.</span></div>
        <div className="lower-featured"><p>Built with the tools your team already knows</p><div><SiteImage name="claude.png" alt="Claude" /><SiteImage name="n8n.png" alt="n8n" /><SiteImage name="supabase.png" alt="Supabase" /><SiteImage name="github.png" alt="GitHub" /></div></div>
      </div>
      <div className="lower-consultation-form"><BookingCard id="contact-call-request" /></div>
    </Reveal>
    <div className="lower-consultation-notes"><span><Clock size={16} />US morning (ET/CT/PT) &amp; EU overlap</span><span><ShieldCheck size={16} />Led by a senior engineer</span><span><Zap size={16} />No commitment required</span></div>
  </section>;
}

const BASE_SERVICES = [
  "AI Agent Development",
  "Business Automation",
  "Workflow Automation",
  "Engineer Placement",
  "Custom AI Solutions",
  "AI Voice Agents",
  "Lead Qualification",
  "SaaS MVP Development",
];

function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "draft" | "error">("idle");
  const [error, setError] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [submittedService, setSubmittedService] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const startedRef = useRef(false);
  const loadedAtRef = useRef<number>(0);
  const submissionKeyRef = useRef<string>("");

  useEffect(() => {
    loadedAtRef.current = Date.now();
    submissionKeyRef.current = createSubmissionKey("contact");
    const params = new URLSearchParams(window.location.search);
    const paramService = (params.get("service") || params.get("topic") || "").trim();
    if (!paramService) return;
    const match = BASE_SERVICES.find(item => item.toLowerCase() === paramService.toLowerCase());
    const frame = requestAnimationFrame(() => setSelectedService(match || paramService));
    return () => cancelAnimationFrame(frame);
  }, []);

  const serviceOptions = selectedService && !BASE_SERVICES.includes(selectedService)
    ? [selectedService, ...BASE_SERVICES]
    : BASE_SERVICES;

  function markStarted() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("form_start", { form_name: "contact" });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const company = String(form.get("company") || "").trim();
    const website = String(form.get("website") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const service = String(form.get("service") || selectedService || "").trim();
    const budget = String(form.get("budget") || "").trim();
    const timeline = String(form.get("timeline") || "").trim();
    const details = String(form.get("details") || "").trim();
    const honeypot = String(form.get("contact_trap") || "");

    setStatus("submitting");
    setError("");

    const payload = {
      kind: "contact",
      name,
      email,
      company,
      website,
      phone,
      service,
      budget,
      timeline,
      details,
      contact_trap: honeypot,
      formLoadedAt: loadedAtRef.current,
      idempotencyKey: submissionKeyRef.current,
      attribution: getAttribution(),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; fallback?: string; error?: string };
      if (response.ok && result.ok) {
        trackEvent("generate_lead", { source: "contact_form", service }, { eventId: submissionKeyRef.current });
        setSubmittedService(service);
        setStatus("sent");
        submissionKeyRef.current = createSubmissionKey("contact");
        formElement.reset();
        return;
      }
      if (result.fallback === "mailto") {
        openEmail(`Project enquiry: ${company || name}`, `Hello ManasFlow,\n\nName: ${name}\nEmail: ${email}\nCompany: ${company || "Not specified"}\nWebsite: ${website || "Not specified"}\nPhone: ${phone || "Not specified"}\nService: ${service}\nTimeline: ${timeline || "Not specified"}\nProject budget: ${budget || "Not specified"}\n\nProject details:\n${details}`);
        setSubmittedService(service);
        setStatus("draft");
        return;
      }
      trackEvent("form_error", { form_name: "contact", status: response.status });
      setStatus("error");
      setError(result.error || "Unable to send your enquiry right now. Please email info@manasflow.com.");
    } catch {
      openEmail(`Project enquiry: ${company || name}`, `Hello ManasFlow,\n\nName: ${name}\nEmail: ${email}\nCompany: ${company || "Not specified"}\nService: ${service}\nProject budget: ${budget || "Not specified"}\n\nProject details:\n${details}`);
      setStatus("draft");
    }
  }

  if (status === "sent") {
    return (
      <div className="company-form-confirmation" role="status">
        <CircleCheckBig size={28} aria-hidden="true" />
        <h3>Enquiry received</h3>
        <p>
          Thank you — our engineering team has logged your {submittedService || "automation"} request and will respond within one business day.
        </p>
        <div className="company-confirmation-actions">
          <Link href="/consultation" className="mf-button">
            Book a {site.stats.consultationMinutes}-min strategy call <ArrowUpRight size={17} />
          </Link>
          <button type="button" className="company-secondary-btn" onClick={() => setStatus("idle")}>
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return <form className="company-contact-form company-form" onSubmit={submit} onFocusCapture={markStarted}>
    <div className="company-honeypot" aria-hidden="true">
      <label htmlFor="contact_trap">Leave this blank<input id="contact_trap" name="contact_trap" tabIndex={-1} autoComplete="off" /></label>
    </div>
    <div className="company-field-row"><label>Full Name *<input name="name" autoComplete="name" placeholder="Your name" required maxLength={100} /></label><label>Work Email *<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></label></div>
    <div className="company-field-row">
      <label>Select Service *<select name="service" value={selectedService} onChange={event => { setSelectedService(event.target.value); trackEvent("service_selected", { service: event.target.value, form_name: "contact" }); }} required><option value="" disabled>Select Your Service</option>{serviceOptions.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>Company Name (Optional)<input name="company" autoComplete="organization" placeholder="Your company" /></label>
    </div>
    <label>Project Details *<textarea name="details" placeholder="Tell us about the workflow, goal, or bottleneck you want automated" rows={5} required minLength={10} /></label>
    <div className="company-optional-toggle">
      <button type="button" aria-expanded={showOptional} onClick={() => setShowOptional(prev => !prev)}>
        {showOptional ? "Hide optional scope details" : "Add optional company website, budget, or timeline"}
      </button>
    </div>
    {showOptional && (
      <>
        <div className="company-field-row">
          <label>Company Website (Optional)<input name="website" type="url" placeholder="https://company.com" /></label>
          <label>Phone (Optional)<input name="phone" type="tel" autoComplete="tel" placeholder="+1 555 234 5678" /></label>
        </div>
        <div className="company-field-row">
          <label>Project Budget (Optional)<select name="budget" defaultValue=""><option value="">Prefer not to share / TBD</option>{["Under $5,000", "$5,000 - $15,000", "$15,000 - $30,000", "$30,000 - $50,000", "$50,000+"].map(item => <option key={item}>{item}</option>)}</select></label>
          <label>Target Timeline (Optional)<select name="timeline" defaultValue=""><option value="">Flexible / Exploring</option>{["Immediately (within 2 weeks)", "This month", "This quarter", "Future planning"].map(item => <option key={item}>{item}</option>)}</select></label>
        </div>
      </>
    )}
    <button className="company-submit" type="submit" disabled={status === "submitting"}>{status === "submitting" ? "Sending enquiry..." : <>Get Your Free Automation Roadmap <ArrowRight size={17} /></>}</button><EmailDraftNotice status={status} error={error} /><div className="company-form-trust"><span><Lock size={14} />Direct submission</span><span><ShieldCheck size={14} />1-day response</span><span><Mail size={14} />Separate from marketing lists</span></div>
  </form>;
}

export function CompanyContactPage() {
  return <div className="company-contact-page"><div className="mf-container"><header className="company-contact-hero"><p>Let’s Talk</p><h1>We’re Here To Help</h1><p>Ready to elevate your project with AI solutions? Contact us today!</p></header><ContactBooking />
    <div className="company-form-divider"><span />Or fill out the form below<span /></div><div className="company-contact-form-shell"><ContactForm /></div>
    <div className="company-contact-details"><div><Workflow size={20} /><h3>Company</h3><p>ManasFlow</p></div><div><Video size={20} /><h3>Let’s Talk</h3><p>Request a free strategy call</p></div><div><Mail size={20} /><h3>Email</h3><a href="mailto:info@manasflow.com">info@manasflow.com</a></div></div>
    <section className="company-static-faq"><h2>Before You Reach Out</h2><div>{data.contactFaqs.map(item => <article key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></article>)}</div><Link className="company-privacy-link" href="/privacy">Read our privacy notice <ArrowUpRight size={15} /></Link></section>
  </div></div>;
}

type CareerRoleId =
  | "AI Automation Engineer Partner"
  | "Business Development Executive (Commission-Based)"
  | "AI & Automation Engineering Intern"
  | "Social Media & Content Growth Intern"
  | "AI Research & Operations Intern";

type RoleBullet = { title: string; text: string };
type OpenRoleDefinition = {
  id: CareerRoleId;
  category: string;
  tag: string;
  summary: string;
  location: string;
  compensation: string;
  durationOrType: string;
  eligibility: string;
  about: string[];
  leftTitle: string;
  leftItems: RoleBullet[];
  rightTitle: string;
  rightItems: RoleBullet[];
  benefitsTitle: string;
  benefits: RoleBullet[];
  applyInstructions: string;
  emailSubject: string;
  portfolioLabel: string;
  portfolioPlaceholder: string;
  portfolioRequired?: boolean;
  requiresVideo?: boolean;
  noteLabel?: string;
  notePlaceholder?: string;
  skillOptions: string[];
};

const OPEN_ROLES: OpenRoleDefinition[] = [
  {
    id: "AI Automation Engineer Partner",
    category: "Engineering Partner",
    tag: "Worldwide Remote · Project Percentage Payout",
    summary: "Own client projects end to end as a collaborator or technical partner, earning a percentage share of delivered project revenue.",
    location: "Worldwide Remote (Async + EU / US overlap)",
    compensation: "Percentage-Based (Project Revenue Share)",
    durationOrType: "Collaborator / Independent Partner · End-to-End Ownership",
    eligibility: "Engineers ready to own delivery end to end",
    about: [
      "ManasFlow partners with autonomous AI-native engineers who handle client engagements end-to-end—from architecture scoping and custom AI agent / n8n workflow development to production deployment and client handoff.",
      "This is a collaborator and revenue-share partnership: you take full technical ownership of each assigned project and are paid a percentage share of the project revenue.",
    ],
    leftTitle: "What You’ll Own End-to-End",
    leftItems: [
      { title: "Full Project Lifecycle", text: "Own discovery scoping, solution architecture, development, QA testing, deployment, and post-launch handover directly with clients." },
      { title: "Intelligent Agents & Workflows", text: "Ship production tool-calling agents, RAG pipelines, and resilient n8n/Python orchestrations with retries, logging, and escalation." },
      { title: "Production Software Delivery", text: "Deliver clean Next.js, TypeScript, and Supabase applications directly into client repositories." },
    ],
    rightTitle: "Who Fits Best",
    rightItems: [
      { title: "End-to-End Owners", text: "Collaborators who can manage client technical communication, timelines, and production shipping without hand-holding." },
      { title: "Builders Who Ship", text: "Senior or self-taught engineers judged by live code, deployed repos, and working demos." },
    ],
    benefitsTitle: "Why Partner With ManasFlow?",
    benefits: [
      { title: "Percentage-Based Compensation", text: "Paid on a percentage share of client projects you own and ship end-to-end—directly aligned with project value." },
      { title: "Collaborator & Partner Autonomy", text: "No committees or micromanagement—lead architecture decisions and own execution from kickoff to delivery." },
      { title: "Modern AI Stack & Qualified Pipeline", text: "Focus on building with Claude Code, Cursor, n8n, and Supabase while ManasFlow brings client demand and GTM ops." },
    ],
    applyInstructions: "Share your LinkedIn, GitHub, and a short voice-narrated Loom demo below or email info@manasflow.com.",
    emailSubject: "ManasFlow engineering partner application",
    portfolioLabel: "GitHub *",
    portfolioPlaceholder: "https://github.com/...",
    portfolioRequired: true,
    requiresVideo: true,
    skillOptions: data.skills,
  },
  {
    id: "Business Development Executive (Commission-Based)",
    category: "Growth & Sales",
    tag: "Worldwide Remote · Freshers Welcome",
    summary: "Commission-only growth partner role offering free senior-engineer workflow audits to scale US, EU, and global client acquisition.",
    location: "Worldwide Remote (US Morning & EU overlap preferred)",
    compensation: "Commission-Only · Uncapped upside + recurring rev share",
    durationOrType: "Independent Contractor / Commission-Based Partner",
    eligibility: "Freshers also welcome (0–2+ yrs B2B / hunter mindset)",
    about: [
      `ManasFlow is an AI automation agency and SaaS engineering studio helping US and European businesses scale without increasing headcount. With ${site.stats.companiesShipped} companies shipped and ${site.stats.integrationsDeployed} production integrations deployed, we measure success in weeks, not slide decks.`,
      "You will accelerate client acquisition across North America, Europe, and global markets. Rather than pitching vaporware, you offer free 30-minute workflow audits led by senior engineers, backed by our 30-day month-one milestone refund guarantee and proven production systems.",
    ],
    leftTitle: "Key Responsibilities",
    leftItems: [
      { title: "Outbound Prospecting", text: "Identify and engage decision-makers (Founders, COOs, CTOs, VPs of Operations) at scaling B2B companies experiencing operational bottlenecks." },
      { title: "Multi-Channel Outreach", text: "Execute targeted outbound campaigns across LinkedIn, cold email, and warm networks using modern GTM tools such as Clay, Apollo, and HubSpot." },
      { title: "Pipeline Generation & Qualification", text: "Qualify inbound and outbound leads, diagnose high-friction manual workflows, and book qualified prospects into free 30-minute Strategy & Audit calls." },
      { title: "Deal Closing & Follow-Up", text: "Partner with our senior engineers during discovery calls to scope client needs, present custom automation roadmaps, and close retainer or MVP development deals." },
      { title: "CRM Hygiene", text: "Maintain accurate deal stages, notes, and follow-up cadences in our CRM." },
    ],
    rightTitle: "What We’re Looking For (Freshers Welcome)",
    rightItems: [
      { title: "Freshers Also Welcome", text: "Ambitious, coachable freshers and self-starters are warmly encouraged to apply alongside candidates with 2+ years in B2B sales, SDR/AE roles, or agency business development." },
      { title: "Tech & AI Fluency", text: "Interest in or understanding of modern business workflows, CRMs, and how AI agents or automation tools (n8n, Make, Claude, custom software) save companies time and money." },
      { title: "Self-Motivated Hunter", text: "Comfortable working autonomously in a worldwide remote, asynchronous environment with a results-first mindset." },
      { title: "Strong Communicator", text: "Clear, consultative, and persuasive written and verbal English skills—able to speak credibly with founders and technical leaders." },
    ],
    benefitsTitle: "Why Partner With ManasFlow?",
    benefits: [
      { title: "Uncapped Commission Structure", text: "Earn lucrative percentages on closed deals, including ongoing recurring commissions for multi-month embedded engineer retainers." },
      { title: "High-Converting Offer", text: "Easy foot-in-the-door value proposition—prospects receive a free, no-pitch 30-minute architecture session with a senior engineer and a custom roadmap they keep." },
      { title: "Risk-Free Client Guarantee", text: "Our 30-day month-one milestone refund guarantee removes buyer friction and helps you close faster." },
      { title: "Modern GTM Stack Access", text: "Leverage our existing outbound infrastructure, playbooks, case studies, and AI-powered enrichment workflows." },
      { title: "100% Worldwide Remote & Flexible", text: "Work from anywhere on your own schedule, with overlapping US morning (ET/CT/PT) and European business hours preferred." },
    ],
    applyInstructions: "Apply directly below (freshers welcome worldwide) or email your brief note on B2B sales/AI excitement to info@manasflow.com.",
    emailSubject: "ManasFlow business development application",
    portfolioLabel: "Portfolio or GitHub (optional)",
    portfolioPlaceholder: "https://...",
    noteLabel: "Brief note on B2B outreach experience or why you’re excited about AI automation *",
    notePlaceholder: "Freshers welcome: share your communication strengths, any deals or outreach you've done, and your timezone availability.",
    skillOptions: [
      "Outbound Prospecting",
      "Cold Email & LinkedIn",
      "Discovery & Closing",
      "Clay / Apollo / HubSpot",
      "Client Partnerships",
      "Fresher (Coachable & Hungry)",
      "Other",
    ],
  },
  {
    id: "AI & Automation Engineering Intern",
    category: "Internship",
    tag: "Remote Global · Flexible Class Hours",
    summary: "Move beyond classroom theory by prototyping n8n/Make workflows, evaluating Claude/RAG prompts, and shipping real builds with senior mentors.",
    location: "Remote (Global — Flexible hours around your class schedule)",
    compensation: "Unpaid (Academic credit, mentorship, real-world portfolio & certification)",
    durationOrType: "3–6 Months (Part-time, 10–15 hours/week)",
    eligibility: "Current undergraduate or graduate CS / Engineering / Data student",
    about: [
      "ManasFlow is an AI automation agency and SaaS engineering studio that builds custom AI agents, n8n/Make workflows, RAG pipelines, and production web applications for scaling companies across the US and Europe.",
      "We are looking for a curious, hands-on AI & Automation Engineering Intern who wants to move beyond classroom theory and build real AI systems alongside senior AI-native engineers.",
    ],
    leftTitle: "What You’ll Do",
    leftItems: [
      { title: "Build & Test Workflows", text: "Assist in creating and debugging multi-step automations using tools like n8n, Make, Zapier, and APIs." },
      { title: "Agent & Prompt Engineering", text: "Help test, evaluate, and refine prompts and tool-use setups for Claude Code, Anthropic agents, and RAG pipelines." },
      { title: "Internal Tooling & QA", text: "Support the engineering team with testing new features, documenting workflows, and maintaining our internal AI directories and playbooks." },
      { title: "Learn in Public", text: "Participate in our 52-Day Claude Code Challenge and turn your technical builds into practical step-by-step guides." },
    ],
    rightTitle: "Who Should Apply",
    rightItems: [
      { title: "Academic Background", text: "Current undergraduate or graduate student studying Computer Science, Software Engineering, Data Science, or a related technical field." },
      { title: "Technical Foundations", text: "Basic familiarity with Python, JavaScript/TypeScript, REST APIs, or Git/GitHub." },
      { title: "AI Curiosity", text: "Genuine excitement for LLMs, AI agents, and workflow automation (no prior agency experience required)." },
      { title: "Remote Autonomy", text: "Self-driven learner comfortable working asynchronously in a remote environment." },
    ],
    benefitsTitle: "What You’ll Gain",
    benefits: [
      { title: "Hands-On Production Experience", text: "Learn modern AI engineering tools (Claude Code, Cursor, n8n, Supabase, Vercel) used by real companies." },
      { title: "1-on-1 Engineering Mentorship", text: "Direct code reviews, architecture walkthroughs, and career guidance from senior engineers." },
      { title: "Portfolio-Ready Projects", text: "Graduate with tangible workflows, GitHub contributions, and case studies you can showcase to future employers." },
      { title: "Letter of Recommendation & Certificate", text: "Official completion certificate and LinkedIn/written recommendation upon finishing your internship." },
    ],
    applyInstructions: "Apply online below or email your resume, GitHub/projects, and an AI tool note to info@manasflow.com with subject \"Tech Internship Application\".",
    emailSubject: "Tech Internship Application",
    portfolioLabel: "GitHub or class/side projects link (optional)",
    portfolioPlaceholder: "https://github.com/...",
    noteLabel: "Short note on an AI tool you’re excited about & your availability *",
    notePlaceholder: "Tell us which AI tool or agent workflow excites you most and share your degree / weekly hours availability.",
    skillOptions: [
      "Python / TypeScript",
      "n8n / Make / Zapier",
      "REST APIs & Git",
      "Claude Code / LLMs",
      "CS / Engineering Student",
      "Other",
    ],
  },
  {
    id: "Social Media & Content Growth Intern",
    category: "Internship",
    tag: "Remote Global · Job Offer Pathway · No Graduation Required",
    summary: "Turn our engineering wins, AI tools, and 52-Day Claude Code Challenge lessons into engaging LinkedIn carousels, X threads, and short video clips.",
    location: "Remote (Global — Flexible hours around your schedule)",
    compensation: "Unpaid Internship · Full-time/part-time job offer pathway upon completion",
    durationOrType: "3–6 Months (Part-time, 10–15 hours/week)",
    eligibility: "Open to everyone — no graduation or formal degree required",
    about: [
      "ManasFlow is an AI automation agency and SaaS engineering studio helping businesses scale with custom AI agents and automated workflows. We share practical AI teardowns, playbooks, and daily coding challenges with a global audience of founders and builders.",
      "We are looking for a creative, tech-curious Social Media & Content Growth Intern to help turn our engineering wins, AI tools, and automation playbooks into engaging content across LinkedIn, X (Twitter), and YouTube/short-form video.",
    ],
    leftTitle: "What You’ll Do",
    leftItems: [
      { title: "Content Creation & Repurposing", text: "Turn our weekly automation teardowns, blog posts, and 52-Day Claude Code Challenge lessons into bite-sized LinkedIn carousels, X threads, and short video clips." },
      { title: "Community Engagement", text: "Monitor AI conversations, engage with founders and builders on social platforms, and help grow ManasFlow’s organic reach." },
      { title: "Visual & Brand Assets", text: "Create clean, modern graphics and workflow visuals using tools like Canva or Figma." },
      { title: "Analytics & Experimentation", text: "Track post performance, test hooks and formats, and share weekly insights on what resonates best with our audience." },
    ],
    rightTitle: "Who Should Apply",
    rightItems: [
      { title: "No Graduation Required", text: "Open to current students, self-taught creators, career-switchers, and early-career marketers—no graduation or degree required." },
      { title: "Writing & Visual Eye", text: "Strong written English skills and an eye for clean, modern visual design." },
      { title: "Platform Native", text: "Active user of LinkedIn or X who understands how tech, startup, or AI communities communicate." },
      { title: "Creative Tools Bonus", text: "Experience with Canva, Figma, CapCut, or AI content tools is a strong plus." },
    ],
    benefitsTitle: "What You’ll Gain",
    benefits: [
      { title: "Job Offer After Internship (No Graduation Required)", text: "Strong performers receive a direct paid job offer upon completing the internship—no college degree or graduation required." },
      { title: "B2B & AI Marketing Experience", text: "Learn how to market high-ticket tech services and build authority in the fast-growing AI space." },
      { title: "Published Portfolio", text: "Build a strong archive of live posts, graphics, and growth metrics you can show future employers." },
      { title: "Direct Mentorship & Feedback", text: "Work closely with our leadership team on brand positioning, copywriting, and distribution." },
      { title: "Letter of Recommendation & Certificate", text: "Official completion certificate and strong reference upon successful completion." },
    ],
    applyInstructions: "Apply online below or send your portfolio links and 2–3 content ideas to info@manasflow.com with subject \"Social Media Internship Application\".",
    emailSubject: "Social Media Internship Application",
    portfolioLabel: "Social page / writing / design portfolio link (optional)",
    portfolioPlaceholder: "https://...",
    noteLabel: "Share 2–3 content ideas for ManasFlow & relevant links *",
    notePlaceholder: "Share 2–3 LinkedIn/X/short-video ideas for ManasFlow, tools you use (Canva/Figma/CapCut), and your weekly availability.",
    skillOptions: [
      "LinkedIn & X Growth",
      "Canva / Figma",
      "CapCut / Short Video",
      "Technical Copywriting",
      "Marketing / Comms Student",
      "Other",
    ],
  },
  {
    id: "AI Research & Operations Intern",
    category: "Internship",
    tag: "Remote Global · Flexible Class Hours",
    summary: "Research emerging AI models, expand our AI Tools Directory and Model Pricing Index, test calculators, and support product & operations.",
    location: "Remote (Global — Flexible hours around your class schedule)",
    compensation: "Unpaid (Academic credit, mentorship, real-world portfolio & certification)",
    durationOrType: "3–6 Months (Part-time, 10–15 hours/week)",
    eligibility: "Student in Business, Information Systems, Product Management, Economics, or related field",
    about: [
      "ManasFlow is an AI automation agency and SaaS engineering studio that builds custom AI agents, workflow automations, and free AI resources (including our AI Tools Directory, Model Pricing Index, and ROI Calculators) for businesses worldwide.",
      "We are looking for a detail-oriented AI Research & Operations Intern to help expand our free AI resources, research emerging AI models and tools, and assist with internal operations and client playbooks—an ideal entry point for Product Management, Operations, or AI Consulting.",
    ],
    leftTitle: "What You’ll Do",
    leftItems: [
      { title: "AI Ecosystem Research", text: "Track new AI models, MCP servers, and no-code/automation tools to keep ManasFlow’s AI Tools Directory and Model Pricing Index accurate and up to date." },
      { title: "Playbook & Resource Drafting", text: "Help document step-by-step operational playbooks, FAQ guides, and industry use cases." },
      { title: "Workflow Audits & Testing", text: "Test our free interactive tools (ROI Calculator, Readiness Assessment, Workflow Audit) and suggest UX or content improvements." },
      { title: "Operations Support", text: "Assist with organizing internal documentation, lead research, and project tracking in Linear/Notion." },
    ],
    rightTitle: "Who Should Apply",
    rightItems: [
      { title: "Academic Track", text: "Current university student in Business, Information Systems, Product Management, Economics, or a related field." },
      { title: "Analytical Writing", text: "Strong research, analytical, and structured writing skills." },
      { title: "Workflow Curiosity", text: "Naturally organized and curious about how businesses use software and AI to save time." },
      { title: "Async Reliability", text: "Comfortable working independently in a remote, asynchronous setup." },
    ],
    benefitsTitle: "What You’ll Gain",
    benefits: [
      { title: "Deep Industry Knowledge", text: "Gain an insider’s view of the AI automation landscape, pricing models, and real business use cases." },
      { title: "Product & Ops Foundation", text: "Learn how an AI agency and product studio structures workflows, documentation, and free growth tools." },
      { title: "Mentorship & Career Prep", text: "Regular feedback sessions, resume/LinkedIn review, and career advice from our team." },
      { title: "Letter of Recommendation & Certificate", text: "Official completion certificate and recommendation letter at the end of your term." },
    ],
    applyInstructions: "Apply online below or email your resume and a short automation pitch to info@manasflow.com with subject \"AI Research & Ops Internship Application\".",
    emailSubject: "AI Research & Ops Internship Application",
    portfolioLabel: "Writing sample / resume link (optional)",
    portfolioPlaceholder: "https://...",
    noteLabel: "Explain a business task you think AI could automate well *",
    notePlaceholder: "Describe one repetitive business workflow AI could automate, how you'd structure it, and your weekly availability.",
    skillOptions: [
      "AI Model & Tool Research",
      "Playbooks & Documentation",
      "UX & Tool QA",
      "Linear / Notion Ops",
      "Business / PM / IS Student",
      "Other",
    ],
  },
];

function CareerApplication({
  roleId,
  onRoleChange,
}: {
  roleId: CareerRoleId;
  onRoleChange: (next: CareerRoleId) => void;
}) {
  const role = OPEN_ROLES.find(item => item.id === roleId) || OPEN_ROLES[0];
  const [languages, setLanguages] = useState(["EN"]);
  const [skills, setSkills] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "draft">("idle");
  const loadedAtRef = useRef<number>(0);
  useEffect(() => { loadedAtRef.current = Date.now(); }, []);
  function switchRole(next: CareerRoleId) {
    if (next === roleId) return;
    onRoleChange(next);
    setSkills([]);
    setError("");
    setStatus("idle");
  }
  function toggle(value: string, values: string[], update: (next: string[]) => void) { update(values.includes(value) ? values.filter(item => item !== value) : [...values, value]); setError(""); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!languages.length || !skills.length) {
      setError(`Please select at least one language and one ${role.requiresVideo ? "skill" : "area of focus"}.`);
      return;
    }
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const fullName = String(form.get("fullName") || "").trim();
    const email = String(form.get("email") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const linkedin = String(form.get("linkedin") || "").trim();
    const github = String(form.get("github") || "").trim();
    const video = String(form.get("video") || "").trim();
    const details = String(form.get("details") || "").trim();
    const resolvedSkills = skills.map(skill => skill === "Other" ? `Other: ${form.get("otherSkills")}` : skill).join(", ");
    const body = `Hello ManasFlow,\n\nI'd like to apply for ${role.id}.\n\nFull name: ${fullName}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nLinkedIn: ${linkedin}\n${github ? `Portfolio / GitHub: ${github}\n` : ""}${video ? `Video: ${video}\n` : ""}Languages: ${languages.join(", ")}\nSkills / Focus: ${resolvedSkills}\n${details ? `\nCandidate Note:\n${details}\n` : ""}`;

    setStatus("submitting");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "career",
          role: role.id,
          name: fullName,
          email,
          phone,
          linkedin,
          github,
          video,
          details,
          languages: languages.join(", "),
          skills: resolvedSkills,
          contact_trap: String(form.get("contact_trap") || ""),
          formLoadedAt: loadedAtRef.current,
          attribution: getAttribution(),
        }),
      });
      const resData = (await response.json().catch(() => ({}))) as { ok?: boolean; fallback?: string; error?: string };
      if (response.ok && resData.ok) {
        setStatus("sent");
        formEl.reset();
        return;
      }
      if (resData.fallback === "mailto") {
        openEmail(`${role.emailSubject}: ${fullName}`, body);
        setStatus("draft");
        return;
      }
      setStatus("idle");
      setError(resData.error || "Unable to submit right now. Please email info@manasflow.com.");
    } catch {
      openEmail(`${role.emailSubject}: ${fullName}`, body);
      setStatus("draft");
    }
  }
  const notice = status === "sent"
    ? "Application submitted directly to our hiring team at info@manasflow.com. Thank you!"
    : status === "draft"
      ? "Direct submission is offline here, so your email app opened with a draft to info@manasflow.com."
      : `Submitting sends your ${role.id} application directly to info@manasflow.com.`;
  return <section id="apply" className="company-apply-section"><header><p className="company-eyebrow">Apply</p><h2>{role.requiresVideo ? "No CV. Show us what you’ve built." : `Apply for ${role.id}`}</h2><p>{role.requiresVideo ? "A short voice-narrated walkthrough of a real project gets you to the top of the pile." : role.applyInstructions}</p></header><form className="company-form company-careers-form" onSubmit={submit}>
    <div className="company-honeypot" aria-hidden="true"><label htmlFor="career_trap">Leave blank<input id="career_trap" name="contact_trap" tabIndex={-1} autoComplete="off" /></label></div>
    <fieldset className="company-chip-field"><legend>Role *</legend><div>{OPEN_ROLES.map(option => <button type="button" key={option.id} aria-pressed={roleId === option.id} onClick={() => switchRole(option.id)} className={roleId === option.id ? "selected" : ""}>{option.id}</button>)}</div></fieldset>
    <div className="company-field-row"><label>Full name *<input name="fullName" placeholder="Your full name" autoComplete="name" required maxLength={100} /></label><label>Email *<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label></div>
    <label>Phone<input name="phone" type="tel" placeholder="+1 234 567 8900" autoComplete="tel" /></label>
    <div className="company-field-row"><label>LinkedIn *<input name="linkedin" type="url" placeholder="https://linkedin.com/in/..." required /></label><label>{role.portfolioLabel}<input name="github" type="url" placeholder={role.portfolioPlaceholder} required={Boolean(role.portfolioRequired)} /></label></div>
    {role.requiresVideo ? <><label>Demo video *<input name="video" type="url" placeholder="https://loom.com/share/..." required /><span className="company-field-help">Loom, YouTube, any public link. An AI agent running in a real app wins.</span></label><p className="company-voice-note"><Mic size={17} />Voice narration required. Walk us through what you built and why. Silent recordings are skipped.</p></> : <><label>{role.noteLabel}<textarea name="details" required maxLength={2000} placeholder={role.notePlaceholder} /></label><label>Intro pitch / walkthrough video (optional)<input name="video" type="url" placeholder="https://loom.com/share/..." /><span className="company-field-help">Optional Loom or portfolio clip.</span></label></>}
    <fieldset className="company-chip-field"><legend>Languages *</legend><div>{["EN", "FR"].map(language => <button type="button" key={language} aria-pressed={languages.includes(language)} onClick={() => toggle(language, languages, setLanguages)} className={languages.includes(language) ? "selected" : ""}>{language}</button>)}</div></fieldset>
    <fieldset className="company-chip-field"><legend>{role.requiresVideo ? "Skills *" : "Focus & Background *"}</legend><p>Pick everything that applies.</p><div>{role.skillOptions.map(skill => <button type="button" key={skill} aria-pressed={skills.includes(skill)} onClick={() => toggle(skill, skills, setSkills)} className={skills.includes(skill) ? "selected" : ""}>{skill}</button>)}</div>{skills.includes("Other") && <label className="company-other-skills"><span className="sr-only">Other skills</span><input name="otherSkills" placeholder="Tell us your other skills" required /></label>}</fieldset>
    {error && <p className="company-form-error" role="alert">{error}</p>}<button className="company-submit" type="submit" disabled={status === "submitting"}>{status === "submitting" ? "Submitting application..." : <>Submit application <ArrowUpRight size={17} /></>}</button><p className="company-email-notice" role="status" data-nosnippet="">{notice}</p>
  </form></section>;
}

export function CompanyCareersPage() {
  const [selectedRole, setSelectedRole] = useState<CareerRoleId>("AI Automation Engineer Partner");
  const [expandedRole, setExpandedRole] = useState<CareerRoleId | null>(null);
  const valueIcons = [Cpu, Earth, Zap, Clock];
  function applyForRole(id: CareerRoleId) {
    setSelectedRole(id);
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return <div className="company-careers-page mf-container company-standard-page"><header className="company-careers-hero"><p className="company-eyebrow">We’re hiring · ManasFlow</p><h1>Build AI that actually runs.</h1><p>We embed engineers inside client teams to ship working agents, partner with commission-based B2B closers, and mentor ambitious student interns worldwide.</p><dl>{data.careerStats.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl></header>
    <section className="company-career-values">{data.careerValues.map((value, index) => { const Icon = valueIcons[index]; return <article key={value.title}><Icon size={20} aria-hidden="true" /><h2>{value.title}</h2><p>{value.description}</p></article>; })}</section>
    <section className="company-open-roles" id="open-roles">
      <div className="company-roles-top">
        <div>
          <p className="company-eyebrow">Open Positions · {OPEN_ROLES.length} Roles</p>
          <h2>Explore open opportunities</h2>
          <p className="company-role-subtitle">Select any role below to expand full details, responsibilities, and benefits—worldwide remote across engineering, commission-based growth (freshers welcome), and student internships.</p>
        </div>
      </div>
      <div className="company-role-accordion">
        {OPEN_ROLES.map((item, idx) => {
          const open = expandedRole === item.id;
          return <article key={item.id} className={`company-role-toggle ${open ? "open" : ""}`}>
            <h3>
              <button
                type="button"
                id={`role-btn-${idx}`}
                aria-expanded={open}
                aria-controls={`role-panel-${idx}`}
                onClick={() => setExpandedRole(open ? null : item.id)}
              >
                <span className="company-role-toggle-main">
                  <span className="company-role-badge">{item.category}</span>
                  <strong>{item.id}</strong>
                  <small>{item.tag}</small>
                </span>
                <ChevronDown size={18} aria-hidden="true" />
              </button>
            </h3>
            <div id={`role-panel-${idx}`} className="company-role-collapse" role="region" aria-labelledby={`role-btn-${idx}`} inert={!open}>
              <div>
                <div className="company-role-panel-body">
                  <dl className="company-role-meta">
                    <div><dt>Location</dt><dd>{item.location}</dd></div>
                    <div><dt>Compensation</dt><dd>{item.compensation}</dd></div>
                    <div><dt>Type / Duration</dt><dd>{item.durationOrType}</dd></div>
                    <div><dt>Eligibility</dt><dd>{item.eligibility}</dd></div>
                  </dl>
                  <div className="company-role-intro">
                    <h4>About ManasFlow &amp; The Role</h4>
                    {item.about.map((paragraph, pIdx) => <p key={pIdx}>{paragraph}</p>)}
                  </div>
                  <div className="company-role-columns">
                    <div className="company-role-block">
                      <h4>{item.leftTitle}</h4>
                      <ul>{item.leftItems.map(entry => <li key={entry.title}><strong>{entry.title}:</strong> {entry.text}</li>)}</ul>
                    </div>
                    <div className="company-role-block">
                      <h4>{item.rightTitle}</h4>
                      <ul>{item.rightItems.map(entry => <li key={entry.title}><strong>{entry.title}:</strong> {entry.text}</li>)}</ul>
                    </div>
                  </div>
                  <div className="company-role-benefits">
                    <h4>{item.benefitsTitle}</h4>
                    <div>{item.benefits.map(entry => <article key={entry.title}><p className="company-benefit-title">{entry.title}</p><p>{entry.text}</p></article>)}</div>
                  </div>
                  <div className="company-role-apply-bar">
                    <p><strong>How to apply:</strong> {item.applyInstructions} Direct email: <a href={`mailto:info@manasflow.com?subject=${encodeURIComponent(item.emailSubject)}`}>info@manasflow.com</a></p>
                    <button type="button" className="company-role-cta" onClick={() => applyForRole(item.id)}>Apply for this role <ArrowRight size={16} /></button>
                  </div>
                </div>
              </div>
            </div>
          </article>;
        })}
      </div>
    </section>
    <section className="company-career-builds"><p className="company-line-eyebrow">What engineers build at ManasFlow</p><div>{[{ Icon: Bot, title: "Intelligent agents", text: "Build AI agents that work inside real products, connected to the tools businesses use every day." }, { Icon: Workflow, title: "Connected workflows", text: "Turn complex business operations into clear, dependable systems with n8n, Python, and modern infrastructure." }, { Icon: Code2, title: "Production software", text: "Own the work from the first prototype to the deployment. Ship useful systems and improve them with real feedback." }].map(({ Icon, title, text }) => <article key={title}><div className="company-abstract-build" aria-hidden="true"><i /><i /><Icon size={54} strokeWidth={1.25} /></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="company-career-fit"><div><p className="company-eyebrow">Who fits</p><h2>Builders who ship.<br />Hunters &amp; learners who execute.</h2><p>Senior, fresher, or university intern—we care about initiative, curiosity, and measurable follow-through.</p></div><ol>{data.careerFit.map((item, index) => <li key={item}><span>0{index + 1}</span>{item}</li>)}</ol></section><CareerApplication roleId={selectedRole} onRoleChange={setSelectedRole} />
  </div>;
}

const stack = [
  { name: "Claude Code", logo: "claude.png", role: "the brain · subagents · MCP" },
  { name: "Anthropic", logo: "anthropic.png", role: "managed agents · runtime" },
  { name: "Cursor", logo: "cursor.png", role: "IDE pair-programming" },
  { name: "n8n", logo: "n8n.png", role: "cron · webhooks · glue" },
  { name: "E2B", logo: "e2b.png", role: "sandboxed compute" },
];

function serviceImage(source: string) {
  const name = source.split("/").at(-1) || "";
  return name === "ai-staff-augmentation-browserbase.webp" || name === "engineer-placement-browserbase.webp" ? `pages/${name}` : name;
}

export function CompanyServicesPage() {
  const sectorIcons = [Truck, Building2, FileText];
  const governanceIcons = [ShieldCheck, Lock, Earth, Layers3];
  return <div className="company-services-page">
    <section className="mf-section company-services-hero"><div className="mf-container"><Reveal><Badge>Enterprise AI Solutions</Badge><h1>Enterprise Generative AI Solutions &amp;<br /><span className="accent">Automation Agency</span></h1><p>We bridge the gap between AI potential and business reality. From strategic <strong>AI Consulting Services</strong> to full-scale <strong>Enterprise AI Implementation</strong>, we build the systems that drive measurable ROI.</p><div className="company-service-actions"><Link href="/contact" withWhatsApp>Consult Our Experts <ArrowUpRight size={20} /></Link><Link href="/industries">Explore Our Expertise</Link></div></Reveal></div></section>
    <section id="services" className="mf-section"><div className="mf-container"><Reveal className="company-service-section-heading"><h2>End-to-End AI Integration Framework</h2><p>Scaling AI requires more than just tools. It requires a synergy between specialized talent, automated workflows, and a trained workforce.</p></Reveal><div className="company-service-catalog">{data.services.map((service, index) => { const Icon = index === 0 ? Users : index === 2 ? GraduationCap : index === 9 ? ShieldCheck : Workflow; return <Reveal key={service.link} className="company-service-card"><SiteImage name={serviceImage(service.imageSrc)} alt={service.title} /><div><h3><span><Icon size={24} /></span>{service.title}</h3><p>{service.description}</p><h4>Key Capabilities:</h4><ul>{service.features.map(feature => <li key={feature}><Check size={12} />{feature}</li>)}</ul><p className="company-service-duration"><Clock size={16} />{service.duration}</p><Link href={service.link}>{index === 0 ? "Hire Experts" : index === 2 ? "Start Training" : "Build Workflows"}<ArrowUpRight size={16} /></Link></div></Reveal>; })}</div></div></section>
    <section className="company-service-sectors"><div className="mf-container"><h2>Specialized AI Solutions for High-Impact Sectors</h2><div>{data.sectors.map((sector, index) => { const Icon = sectorIcons[index]; return <Reveal key={sector.title}><Icon size={40} /><h3>{sector.title}</h3><p>{sector.description}</p></Reveal>; })}</div></div></section>
    <section className="mf-section company-service-comparison"><div className="mf-container"><div className="company-service-section-heading"><h2>Quantifiable Impact: Manual vs. AI-Driven Operations</h2><p>Transitioning to Secure AI Integration is not just a trend; it is a fundamental shift in operational efficiency.</p></div><div className="company-service-table" tabIndex={0} aria-label="Operational efficiency comparison"><table><thead><tr><th>Operational Metric</th><th>Traditional Manual Process</th><th>ManasFlow AI Ecosystem</th></tr></thead><tbody>{data.comparison.map(row => <tr key={row.metric}><th scope="row">{row.metric}</th><td>{row.manual}</td><td><Check size={16} />{row.ai}</td></tr>)}</tbody></table></div></div></section>
    <section className="mf-section"><div className="mf-container company-service-stack"><div><p className="company-line-eyebrow">The new AI software engineering</p><h2>Coding changed. Engineers stopped being the bottleneck.</h2><p>Our engineers ship with the same agent stack we run ourselves. <span className="accent">Claude Code</span> is the brain, MCP connects to your tools, E2B sandboxes every action. That is why one of our engineers ships like three normal hires.</p></div><ol>{stack.map((tool, index) => <li key={tool.name}><span>0{index + 1}</span><SiteImage name={tool.logo} alt="" /><strong>{tool.name}</strong><span>{tool.role}</span></li>)}</ol></div></section>
    <section className="company-service-production"><div className="mf-container"><div className="company-service-production-heading"><div><p className="company-line-eyebrow">Built to work</p><h2>Production systems,<br /><span className="accent">built around your business.</span></h2></div><p>Connected workflows. Intelligent agents. One approach, from the first idea to the systems your team runs every day.</p></div><div className="company-service-demos">{[["cursor-agent.webm", "AI agents shipping product features"], ["n8n-hero.webm", "Revenue automation running 24/7"], ["make-hero.webm", "Connected orchestrations across your stack"]].map(([video, title]) => <article key={video}><div><span /><span /><span /><p>manasflow / {video.split("-")[0]}</p></div><video autoPlay muted loop playsInline preload="metadata" aria-label={title}><source src={asset(video)} type="video/webm" /></video><h3>{title}</h3></article>)}</div></div></section>
    <section className="mf-section"><div className="mf-container"><div className="company-service-section-heading"><h2>Enterprise AI Governance &amp; <span className="accent">Data Security</span></h2><p>Security is not an afterthought; it is the foundation of every Secure AI Integration we deploy.</p></div><div className="company-service-governance">{data.governance.map((item, index) => { const Icon = governanceIcons[index]; return <Reveal key={item.title}><span><Icon size={24} /></span><div><h3>{item.title}</h3><p>{item.description}</p></div></Reveal>; })}</div></div></section>
    <section className="mf-section company-service-next"><div className="mf-container"><h2>Ready to Architect Your AI Future?</h2><p>Schedule a discovery call with our consultants to define your roadmap.</p><div className="company-service-actions"><Link href="/contact" withWhatsApp>Get Started Now <ArrowUpRight size={20} /></Link><Link href="/playbooks"><FileText size={20} />Explore Playbooks</Link></div><p className="company-service-support">Native FR/EN/AR Support · Secure Data Silos · GDPR Compliant</p></div></section>
    <section className="company-service-agencies"><div className="mf-container"><p className="company-eyebrow">Explore Solutions</p><h2>Find the engagement that fits</h2><div>{data.agencies.map(agency => <Link href={agency.href} key={agency.href}><h3>{agency.title}</h3><p>{agency.desc}</p></Link>)}</div></div></section>
    <section className="company-static-faq company-service-faq"><p className="company-eyebrow">Common Questions</p><h2>AI Services &amp; Engagement FAQ</h2><div>{data.serviceFaqs.map(item => <article key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></article>)}</div><CallButton href="/contact">Talk to Our Experts</CallButton></section>
  </div>;
}
