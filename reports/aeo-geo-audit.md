# AEO/GEO local audit

Scope: configured indexable routes; 1771 routes; http://127.0.0.1:3108.

## Deterministic checks

- Endpoint HTTP status: robots 200, sitemap 200, llms 200.
- Sitemap entries: 1771.
- Routes with at least one failing check: 0.
- Internal targets outside indexable inventory: 39 (requires review).
- Broken out-of-inventory internal targets: 0.
- llms links outside inventory: 0 (requires review).

## Heuristic observations

- Question heading: 1341/1771.
- DirectAnswer markup: 21/1771.
- Semantic lists: 1740/1771.
- Semantic tables: 14/1771.

These counts do not measure quality, rankings or citations. See JSON for per-route checks and unverified link targets. Manual evaluation is required for answer quality, claims, crawler policy, content relevance and accessibility.

## Failed routes

