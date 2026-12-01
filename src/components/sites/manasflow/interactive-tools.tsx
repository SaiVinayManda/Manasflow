"use client";

import { ActionLink as Link } from "./booking-link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, ChevronDown, CircleHelp, Clock, LockKeyhole, Sparkles } from "lucide-react";
import { getInteractiveTool } from "@/lib/interactive-tool-data";
import { CALCULATOR_CONFIG } from "@/lib/calculator-config";
import { calculateROI, calculateTool } from "@/lib/tool-calculations";
import type { CalculatorResult } from "@/lib/tool-calculations";
import { ToolAssessment } from "./tool-assessments";
import { trackEvent } from "@/lib/analytics";
import { createSubmissionKey, getAttribution } from "@/lib/attribution";
import { BudgetPlanner, JobDescriptionGenerator, UseCaseGenerator, WorkflowAudit } from "./tool-planning";
import { BarRows, Metrics, money, NumberControl, ResetButton, ResultActions, SelectControl, TextControl, ToolCard, ToolSubmit } from "./tool-ui";
import "./interactive-tools.css";

export { INTERACTIVE_TOOL_SLUGS } from "@/lib/interactive-tool-data";

function GeneralCalculator({ slug }: { slug: string }) {
  const config = CALCULATOR_CONFIG[slug];
  const defaults = Object.fromEntries(config.fields.map(field => [field.id, field.value]));
  const [values, setValues] = useState(defaults);
  const [result, setResult] = useState<CalculatorResult | null>(null);
  return <><ToolCard title={config.heading}><form onSubmit={event => { event.preventDefault(); setResult(calculateTool(slug, values)); }}><div className="it-fields">{config.fields.map(field => <NumberControl key={field.id} field={field} value={values[field.id]} onChange={value => setValues(previous => ({ ...previous, [field.id]: value }))} />)}</div><div className="it-step-actions"><ToolSubmit /><ResetButton onClick={() => { setValues(defaults); setResult(null); }} label="Reset assumptions" /></div></form></ToolCard>{result && <ToolCard title="Your results"><Metrics metrics={result.metrics} />{result.rows && <BarRows rows={result.rows} />}<p className="it-note">{result.note}</p><ResultActions text={`ManasFlow calculator results\n${config.fields.map(field => `${field.label}: ${values[field.id]}`).join("\n")}\n\n${result.metrics.map(metric => `${metric.label}: ${typeof metric.value === "number" && metric.format === "currency" ? money(metric.value, 2) : metric.value}`).join("\n")}\n\n${result.note}`} filename={`manasflow-${slug}`} /></ToolCard>}</>;
}

const roiDefaults = { hoursPerWeek: 40, peopleInvolved: 3, hourlyRate: 50, errorRate: 5, monthlyCostOfErrors: 2000, toolCostPerMonth: 500, implementationCost: 10000, trainingCost: 0, setupTimeline: 4, automationCoverage: 70, timeSavings: 60, errorReduction: 80 };
const roiFields = [
  [{ id: "hoursPerWeek", label: "Hours spent per week (total team hours)", value: 40, min: 1, max: 168 }, { id: "peopleInvolved", label: "People involved", value: 3, min: 1, max: 100 }, { id: "hourlyRate", label: "Average hourly rate ($)", value: 50, min: 0 }, { id: "monthlyCostOfErrors", label: "Monthly cost of errors ($)", value: 2000, min: 0 }],
  [{ id: "toolCostPerMonth", label: "Automation tool cost / month ($)", value: 500, min: 0 }, { id: "implementationCost", label: "Implementation cost ($)", value: 10000, min: 0 }, { id: "trainingCost", label: "Training and change management ($)", value: 0, min: 0 }, { id: "setupTimeline", label: "Setup timeline (weeks)", value: 4, min: 1, max: 104 }],
];

function ROICalculator() {
  const [name, setName] = useState("");
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(roiDefaults);
  const [result, setResult] = useState<ReturnType<typeof calculateROI> | null>(null);
  const [leadEmail, setLeadEmail] = useState("");
  const [roadmapStatus, setRoadmapStatus] = useState<"idle" | "submitting" | "sent" | "draft" | "error">("idle");
  const [roadmapError, setRoadmapError] = useState("");
  const startedRef = useRef(false);
  const loadedAtRef = useRef<number>(0);
  const keyRef = useRef<string>("");
  useEffect(() => {
    loadedAtRef.current = Date.now();
    keyRef.current = createSubmissionKey("roi");
  }, []);
  const change = (key: string, value: number) => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent("roi_calculator_started", { tool: "roi-calculator" });
    }
    setValues(previous => ({ ...previous, [key]: value }));
  };
  const range = (key: "errorRate" | "automationCoverage" | "timeSavings" | "errorReduction", label: string) => <label className="it-field it-range" htmlFor={`roi-${key}`}><span>{label}<strong>{values[key]}%</strong></span><input id={`roi-${key}`} type="range" min="0" max="100" step="1" value={values[key]} onChange={event => change(key, Number(event.target.value))} /><div><small>0%</small><small>100%</small></div></label>;
  if (result) {
    const summaryText = `ManasFlow Automation ROI — ${name}\nAnnual gross savings: ${money(result.annualSavings)}\nMonthly net savings: ${money(result.monthlyNetSavings)}\nYear 1 ROI: ${Math.round(result.yearOneROI)}%\nBreak-even: ${result.breakEvenMonth === null ? "None at these inputs" : `${result.breakEvenMonth} months after savings start`}\nInitial investment: ${money(result.investment)}\n${result.projections.map(year => `Year ${year.year}: ${money(year.net)} net benefit`).join("\n")}`;
    async function submitRoadmap(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();
      const cleanedEmail = leadEmail.trim();
      if (!cleanedEmail) return;
      setRoadmapStatus("submitting");
      setRoadmapError("");
      const openFallback = () => {
        const subject = encodeURIComponent(`Automation roadmap request: ${name || "Workflow ROI"}`);
        const body = encodeURIComponent(`Work email: ${cleanedEmail}\n\n${summaryText}`);
        window.location.href = `mailto:info@manasflow.com?subject=${subject}&body=${body}`;
        setRoadmapStatus("draft");
      };
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "roi-roadmap",
            email: cleanedEmail,
            processName: name || "Workflow ROI",
            summary: summaryText,
            formLoadedAt: loadedAtRef.current,
            idempotencyKey: keyRef.current,
            attribution: getAttribution(),
          }),
        });
        const data = (await response.json().catch(() => ({}))) as { ok?: boolean; fallback?: string; error?: string };
        if (response.ok && data.ok) {
          trackEvent("generate_lead", { source: "roi_roadmap", process: name || "Workflow ROI" }, { eventId: keyRef.current });
          keyRef.current = createSubmissionKey("roi");
          setRoadmapStatus("sent");
          setLeadEmail("");
          return;
        }
        if (data.fallback === "mailto") {
          openFallback();
          return;
        }
        trackEvent("form_error", { form_name: "roi_roadmap", status: response.status });
        setRoadmapStatus("error");
        setRoadmapError(data.error || "Unable to submit your roadmap request. Please email info@manasflow.com.");
      } catch {
        openFallback();
      }
    }
    const roadmapNote = roadmapStatus === "error"
      ? roadmapError
      : roadmapStatus === "sent"
        ? "Your workflow figures have been sent to our engineering team."
        : roadmapStatus === "draft"
          ? "Direct delivery is offline here, so your email app opened with your ROI breakdown ready to send."
          : "";
    return <ToolCard title={`${name} — your automation ROI`}><Metrics metrics={[{ label: "Annual gross savings", value: result.annualSavings, format: "currency" }, { label: "Year 1 ROI", value: result.yearOneROI, format: "percent" }, { label: "Break-even", value: result.breakEvenMonth === null ? "No payback at these inputs" : `Month ${result.breakEvenMonth}` }, { label: "5-year net savings", value: result.fiveYearSavings, format: "currency" }, { label: "Efficiency gain", value: result.efficiencyGain, format: "percent" }, { label: "Monthly net savings", value: result.monthlyNetSavings, format: "currency" }]} /><h3>Five-year savings projection</h3><BarRows rows={result.projections.map(year => ({ label: `Year ${year.year} net benefit`, value: year.net }))} /><div className="it-recommendations"><div><span>Recommended next step</span><h3>{result.yearOneROI > 0 ? "Request your personalized automation roadmap" : "Review your assumptions with an engineer"}</h3><p>{result.yearOneROI > 0 ? "Turn these estimates into a scoped pilot plan. Enter your work email to send your workflow figures to our engineering team, or book a 30-minute audit call directly." : "Your first-year costs exceed projected savings. Compare a narrower pilot scope, lower operating costs, or a process with a higher time burden."}</p><form className="it-lead-form" onSubmit={submitRoadmap}><label className="sr-only" htmlFor="roi-lead-email">Work email address</label><input id="roi-lead-email" type="email" required value={leadEmail} onChange={event => { setLeadEmail(event.target.value); setRoadmapStatus("idle"); setRoadmapError(""); }} placeholder="you@company.com" /><button type="submit" className="it-primary" disabled={roadmapStatus === "submitting"}>{roadmapStatus === "submitting" ? "Sending..." : "Send roadmap request"}<ArrowRight size={15} /></button></form>{roadmapNote && <p className="it-note" role="status">{roadmapNote}</p>}<Link href="/consultation">Book a free 30-minute automation audit <ArrowRight size={14} /></Link></div></div><p className="it-note">Hours are the total across everyone involved, so people are not multiplied again. Recovered labor capacity is not necessarily realized cash savings; actual value depends on adoption and how recovered time is used. Break-even uses steady-state net savings and excludes setup delay. Five-year projections assume 3% annual savings growth and 10% annual tool-cost growth. These are planning assumptions, not promised results.</p><ResultActions text={summaryText} /><ResetButton onClick={() => { setResult(null); setStep(0); setRoadmapStatus("idle"); setRoadmapError(""); }} label="Recalculate" /></ToolCard>;
  }
  return <ToolCard><ol className="it-stepper">{["Process Info", "Investment", "Impact"].map((label, index) => <li key={label} className={step === index ? "active" : step > index ? "completed" : ""}><span>{index + 1}</span><small>{label}</small></li>)}</ol><form onSubmit={event => { event.preventDefault(); if (step < 2) setStep(previous => previous + 1); else { const computed = calculateROI(values); trackEvent("roi_calculator_completed", { year_one_roi: Math.round(computed.yearOneROI) }); setResult(computed); } }}><h2>{["Process Information", "Automation Investment", "Expected Impact"][step]}</h2>{step === 0 && <><TextControl id="roi-process-name" label="Process name" value={name} onChange={setName} placeholder="e.g., Invoice processing, customer onboarding" required /><div className="it-fields">{roiFields[0].map(field => <NumberControl key={field.id} field={field} value={values[field.id as keyof typeof values]} onChange={value => change(field.id, value)} />)}</div><p className="it-inline-summary">Estimated monthly labor cost: <strong>{money(values.hoursPerWeek * values.hourlyRate * 4.33)}</strong></p>{range("errorRate", "Current error rate")}</>}{step === 1 && <><div className="it-fields">{roiFields[1].map(field => <NumberControl key={field.id} field={field} value={values[field.id as keyof typeof values]} onChange={value => change(field.id, value)} />)}</div>{range("automationCoverage", "Automation coverage")}</>}{step === 2 && <>{range("timeSavings", "Time saved within automated work")}{range("errorReduction", "Reduction in error costs")}<p className="it-note">Use conservative estimates. A pilot is the best way to measure what can be automated while preserving quality and human oversight.</p></>}<div className="it-step-actions"><button type="button" className="it-secondary" disabled={step === 0} onClick={() => setStep(previous => previous - 1)}><ArrowLeft size={15} />Back</button><ToolSubmit>{step < 2 ? "Next" : "Calculate ROI"}</ToolSubmit></div></form></ToolCard>;
}

const salaryRows = [
  { region: "United States", metric: "Base salary, H1B/LCA disclosures", low: 135000, high: 250000, currency: "USD", source: "H1B disclosure data", url: "https://h1bdata.info/index.php?em=palantir+technologies+inc&job=forward+deployed+engineer&city=&year=2024", note: "21 reported 2024 filings. Base salary only; H1B-sponsored hires are not a representative sample of every employee." },
  { region: "United States", metric: "Total compensation, self-reported", low: 171000, high: 295000, currency: "USD", source: "Levels.fyi", url: "https://www.levels.fyi/companies/palantir/salaries/software-engineer/title/fdse", note: "Self-reported base, bonus, and equity. Source snapshot dated 23 June 2026." },
  { region: "New York City", metric: "Average total pay, self-reported", low: 154686, high: 154686, currency: "USD", source: "Glassdoor", url: "https://www.glassdoor.com/Salary/Palantir-Technologies-Forward-Deployed-Engineer-New-York-City-Salaries-EJI_IE236375.0,21_KO22,47_IL.48,61_IM615.htm", note: "A single reported average, not a salary range." },
  { region: "Palo Alto", metric: "Average total pay, self-reported", low: 177381, high: 177381, currency: "USD", source: "Glassdoor", url: "https://www.glassdoor.com/Salary/Palantir-Technologies-Forward-Deployed-Engineer-Palo-Alto-Ca-Salaries-EJI_IE236375.0,21_KO22,47_IL.48,60_IC1147434.htm", note: "A single reported average, not a salary range." },
  { region: "Washington DC", metric: "Average total pay, self-reported", low: 190706, high: 190706, currency: "USD", source: "Glassdoor", url: "https://www.glassdoor.com/Salary/Palantir-Technologies-Forward-Deployed-Software-Engineer-Washington-DC-Salaries-EJI_IE236375.0,21_KO22,56_IL.57,70_IM911.htm", note: "A single reported average, not a salary range." },
  { region: "London", metric: "Reported total pay, small sample", low: 24640, high: 77129, currency: "GBP", source: "Glassdoor", url: "https://www.glassdoor.com/Salaries/london-united-kingdom-palantir-forward-deployed-engineer-salary-SRCH_IL.0,21_IM1035_KO22,56.htm", note: "59 entries in the source snapshot. This unusual range needs verification against a current job posting." },
];

function SalaryExplorer() {
  const [region, setRegion] = useState("All regions");
  const [experience, setExperience] = useState("2–5 years");
  const filtered = salaryRows.filter(row => region === "All regions" || row.region === region);
  const format = (value: number, currency: string) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const range = experience === "0–2 years" ? [0, 0.3] : experience === "2–5 years" ? [0.25, 0.6] : experience === "5–10 years" ? [0.5, 0.85] : [0.75, 1];
  return <ToolCard title="Forward deployed engineer compensation"><div className="it-fields"><SelectControl id="salary-region" label="Region" value={region} options={["All regions", ...new Set(salaryRows.map(row => row.region))]} onChange={setRegion} /><SelectControl id="salary-experience" label="Years of experience" value={experience} options={["0–2 years", "2–5 years", "5–10 years", "10+ years"]} onChange={setExperience} /></div><p className="it-note">Public compensation snapshots for Palantir, the role’s originator, collected in July 2026. Figures are attributed reports, not ManasFlow compensation offers or verified current market rates.</p><div className="it-table-wrap"><table><thead><tr><th>Region / measure</th><th>Reported annual figure</th><th>Source</th></tr></thead><tbody>{filtered.map(row => <tr key={`${row.region}-${row.metric}`}><td><strong>{row.region}</strong><small>{row.metric}</small></td><td>{format(row.low, row.currency)}{row.high !== row.low && `–${format(row.high, row.currency)}`}</td><td><a href={row.url} target="_blank" rel="noreferrer">{row.source} ↗</a><small>{row.note}</small></td></tr>)}</tbody></table></div>{filtered.filter(row => row.low !== row.high).map(row => <div className="it-inline-summary" key={row.metric}><strong>{row.region}: {format(row.low + (row.high - row.low) * range[0], row.currency)}–{format(row.low + (row.high - row.low) * range[1], row.currency)}</strong><p>Illustrative {experience.toLowerCase()} planning band from the reported {row.metric.toLowerCase()} range. This interpolation is not observed seniority-specific salary data.</p></div>)}</ToolCard>;
}

export function InteractiveTool({ slug, directAnswer }: { slug: string; directAnswer?: React.ReactNode }) {
  const tool = getInteractiveTool(slug);
  if (!tool) return null;
  const Icon = tool.category === "Calculators" ? Calculator : tool.category === "Assessments" ? CheckCircle2 : Sparkles;
  return <article className="mf-interactive-tool" key={slug}><div className="it-container"><Link href="/tools" className="it-back"><ArrowLeft size={16} />All Tools</Link><header className="it-page-heading"><div className="it-tool-icon"><Icon size={28} /></div><h1>{tool.title}</h1><p>{tool.description}</p><div className="it-trust"><span><CheckCircle2 size={14} />Free</span><span><LockKeyhole size={14} />No credit card</span><span><Clock size={14} />Instant results</span><span>No signup required</span></div></header>{directAnswer}<div className="it-tool-workspace">{slug === "roi-calculator" ? <ROICalculator /> : slug === "ai-budget-planner" ? <BudgetPlanner /> : slug === "workflow-audit" ? <WorkflowAudit /> : tool.questions.length > 0 ? <ToolAssessment slug={slug} questions={tool.questions} /> : slug === "ai-use-case-generator" || slug === "process-automation-finder" ? <UseCaseGenerator finder={slug === "process-automation-finder"} /> : slug === "ai-job-description-generator" ? <JobDescriptionGenerator /> : slug === "fde-salary-explorer" ? <SalaryExplorer /> : <GeneralCalculator slug={slug} />}</div>{tool.faqs.length > 0 && <section className="it-faq"><h2><CircleHelp size={24} />Frequently Asked Questions</h2>{tool.faqs.map(faq => <details key={faq.question}><summary>{faq.question}<ChevronDown size={17} /></summary><p>{faq.answer}</p></details>)}</section>}<section className="it-related"><h2>Related Tools</h2><div>{["roi-calculator", "ai-readiness-assessment", "ai-budget-planner", "ai-tool-selector"].filter(related => related !== slug).slice(0, 3).map(related => { const info = getInteractiveTool(related); return <Link href={`/${related}`} key={related}><Calculator size={20} /><h3>{info?.title}</h3><p>{info?.description}</p><span>Try it free<ArrowRight size={14} /></span></Link>; })}</div></section><section className="it-callout"><h2>Want expert help implementing this?</h2><p>Turn the opportunities in your results into a practical plan with ManasFlow.</p><Link href="/contact" className="it-primary">Book a free strategy call<ArrowRight size={16} /></Link></section></div></article>;
}
