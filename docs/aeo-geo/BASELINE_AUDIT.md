# Baseline audit

Audit date: 2026-12-01. Baseline includes the uncommitted changes present at the start of this request, including the existing DirectAnswer implementation. See `git status`; preserve those changes.

## Evidence and route inventory

- Next.js 16 App Router, React 19. Explicit pages and a catch-all render pre-generated detail routes; interactive tools and some shared templates are client components with initial server-rendered HTML.
- `npm run seo:validate` passed for 1,889 route records and 1,771 indexable URLs. `docs/seo-route-map.json` is the generated route-level inventory, including aliases, canonical targets, metadata and source. This is a configuration inventory, not proof every URL returns 200.
- Production homepage and AI automation page were readable through web inspection and broadly match the current navigation and service framing. Production robots.txt, sitemap.xml, llms.txt and security page could not be retrieved by the web inspection tool; no conclusion about their live HTTP status or CDN rules is possible.
- Local robots allows all, explicitly including ClaudeBot, and therefore also GPTBot via wildcard. This is the existing training policy; do not change it without approval. Local sitemap derives canonical indexable URLs from SEO records. Recorded lastmod values derive from Git source history, which may represent migrations rather than meaningful editorial updates.
- Metadata and JSON-LD are centralized in `src/lib/metadata.ts` and `src/lib/seo.ts`; organization and website IDs exist. Canonical aliases are configured as permanent redirects. Existing FAQ content comes from several structured datasets; central FAQ answers remain in HTML inside accessible collapsible controls.
- `Reveal` renders children once and animates the same node. The homepage contains one forward-deployed-engineer hero paragraph in source; no duplicate from this component was found. Rendered checks remain necessary.
- Site-wide navigation and related links exist, but an orphan determination needs a complete rendered link graph. Existing article records often lack author and publication dates; do not invent them.

## Findings

- P0: None confirmed. Live infrastructure and deployed crawler endpoints could not be verified.
- P1: Automated route inventory and JSON-LD checks alone do not prove HTTP availability, rendered content, or links. Existing crawler rules do not distinguish search from training; preserve current permissions pending owner decision. Sitemap lastmod provenance needs review.
- P1: Some existing homepage FAQ timing, integration and security statements are broad and lack publicly verifiable supporting evidence. Record for owner review rather than silently inventing evidence or changing guarantees.
- P1: Existing answers added in the prior working tree cover only selected topics; generic service and detail fallbacks can repeat marketing descriptions without adding an answer.
- P2: Company description is a marketing metadata description rather than a concise reusable entity description. Existing Service JSON-LD uses Worldwide without an explicit region verified here. Article dates and schema/visible-content alignment require validation.
- P2: FAQ data is distributed by page family and lacks universal IDs, canonical ownership and review dates. Existing service FAQs already offer useful localized coverage. No dates should be invented.
- P2: Potential overlapping service and article intent requires editorial review; route similarity alone does not establish duplicate content. Industry summaries and catch-all details require page-by-page assessment.
- P3: llms.txt is a generated very large index. It is an optional convention, not a ranking signal.

## Baseline verification

- Existing lint, typecheck and production build passed in the preceding work; build generated 1,756 static pages. `seo:validate` and calculation tests passed at this audit. Actual search visibility, rankings, citations, external authority, accessibility conformance and real-user performance were not measured.
