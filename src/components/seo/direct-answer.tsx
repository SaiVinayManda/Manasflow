import Link from "next/link";
import "./direct-answer.css";

export type Source = { label: string; href: string };
export type RelatedLink = { label: string; href: string };
export interface DirectAnswerProps {
  id?: string;
  question: string;
  answer: string;
  author?: string;
  lastReviewed?: string;
  sources?: Source[];
  relatedLinks?: RelatedLink[];
}

export function DirectAnswer({ id, question, answer, author, lastReviewed, sources, relatedLinks }: DirectAnswerProps) {
  return <section className="direct-answer" id={id}><div className="mf-container"><h2>{question}</h2><p>{answer}</p>{(author || lastReviewed) && <p className="direct-answer-meta">{author}{author && lastReviewed && " · "}{lastReviewed && <>Reviewed <time dateTime={lastReviewed}>{lastReviewed}</time></>}</p>}{sources && sources.length > 0 && <p className="direct-answer-links">Sources: {sources.map((source, i) => <span key={source.href}>{i > 0 && " · "}<Link href={source.href}>{source.label}</Link></span>)}</p>}{relatedLinks && relatedLinks.length > 0 && <nav className="direct-answer-links" aria-label="Related resources">{relatedLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>}</div></section>;
}
