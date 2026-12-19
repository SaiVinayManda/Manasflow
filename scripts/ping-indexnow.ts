import fs from "node:fs/promises";
import path from "node:path";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const SITE_HOST = "manasflow.com";
const SITE_ORIGIN = `https://${SITE_HOST}`;
const DEFAULT_SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;
const MAX_URLS_PER_BATCH = 10_000;
const HEX_32_KEY_PATTERN = /^[0-9a-f]{32}$/;

interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

interface CliOptions {
  dryRun: boolean;
  sitemapSource: string;
  rawUrls: string[];
}

/**
 * Resolves the 32-character hex IndexNow key and its `public/[KEY].txt` filename.
 */
async function resolveIndexNowKey(publicDir: string): Promise<{ key: string; keyFilename: string }> {
  const entries = await fs.readdir(publicDir);
  const matchingFiles = entries
    .filter((entry) => /^([0-9a-f]{32})\.txt$/.test(entry))
    .sort();

  for (const filename of matchingFiles) {
    const expectedKey = filename.slice(0, 32);
    const content = (await fs.readFile(path.join(publicDir, filename), "utf8")).trim();
    if (content === expectedKey && HEX_32_KEY_PATTERN.test(content)) {
      return { key: content, keyFilename: filename };
    }
  }

  throw new Error(
    `No valid 32-char hex IndexNow key file found in ${publicDir} (expected public/[32-hex].txt).`,
  );
}

/**
 * Normalizes a URL or root-relative path to a canonical `https://manasflow.com/...` URL.
 */
function normalizeCanonicalUrl(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Empty URL argument provided.");
  }

  const parsed = trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? new URL(trimmed)
    : new URL(trimmed.startsWith("/") ? trimmed : `/${trimmed}`, SITE_ORIGIN);

  if (parsed.hostname !== SITE_HOST) {
    throw new Error(`URL ${parsed.toString()} does not belong to canonical host ${SITE_HOST}.`);
  }

  parsed.protocol = "https:";
  parsed.hash = "";
  return parsed.toString();
}

/**
 * Extracts `<loc>...</loc>` URLs from an XML sitemap string (supports sitemap indexes recursively up to depth 2).
 */
function extractLocsFromXml(xml: string): string[] {
  const matches = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)];
  return matches.map((match) => match[1].trim()).filter(Boolean);
}

/**
 * Loads raw XML from an HTTP(S) URL or local file path.
 */
async function readXmlSource(source: string): Promise<string> {
  if (source.startsWith("http://") || source.startsWith("https://")) {
    const response = await fetch(source, {
      headers: { Accept: "application/xml, text/xml;q=0.9, */*;q=0.8" },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch sitemap ${source}: HTTP ${response.status}`);
    }
    return response.text();
  }

  return fs.readFile(path.resolve(source), "utf8");
}

/**
 * Reads canonical URLs from a sitemap URL or local XML file.
 */
async function loadCanonicalUrlsFromSitemap(sitemapSource: string, depth = 0): Promise<string[]> {
  const xml = await readXmlSource(sitemapSource);
  const locs = extractLocsFromXml(xml);

  if (/<sitemapindex\b/i.test(xml) && depth < 2) {
    const nestedLists = await Promise.all(
      locs.map((childSitemapUrl) => loadCanonicalUrlsFromSitemap(childSitemapUrl, depth + 1)),
    );
    return [...new Set(nestedLists.flat().map(normalizeCanonicalUrl))];
  }

  const canonicalUrls: string[] = [];
  for (const loc of locs) {
    try {
      canonicalUrls.push(normalizeCanonicalUrl(loc));
    } catch {
      // Skip non-canonical or foreign-host URLs if present in sitemap
    }
  }
  return [...new Set(canonicalUrls)];
}

/**
 * Parses CLI flags and positional URL/path arguments.
 */
function parseCliArgs(argv: string[]): CliOptions {
  let dryRun = false;
  let sitemapSource = DEFAULT_SITEMAP_URL;
  const rawUrls: string[] = [];

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg.startsWith("--sitemap=")) {
      sitemapSource = arg.slice("--sitemap=".length).trim() || DEFAULT_SITEMAP_URL;
    } else if (arg === "--help" || arg === "-h") {
      printUsage();
      process.exit(0);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown flag: ${arg}`);
    } else {
      rawUrls.push(arg);
    }
  }

  return { dryRun, sitemapSource, rawUrls };
}

/**
 * Splits an array into fixed-size chunks.
 */
function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

/**
 * Prints CLI usage and Bing Webmaster Tools verification instructions.
 */
function printUsage(): void {
  console.log(`Usage: npm run indexnow -- [--dry-run] [--sitemap=<url-or-file>] [url_or_path ...]

Options:
  --dry-run               Print IndexNow payload(s) without sending POST requests
  --sitemap=<url-or-file> Read URLs from a custom sitemap URL or local XML file
  -h, --help              Show this help message
`);
}

/**
 * Prints step-by-step Bing Webmaster Tools IndexNow setup instructions.
 */
function printBingSetupInstructions(key: string, keyLocation: string): void {
  console.log(`
Bing Webmaster Tools Setup Instructions:
1. Deploy the site so ${keyLocation} is publicly reachable and returns exact content "${key}".
2. Open Bing Webmaster Tools (https://www.bing.com/webmasters) and select "${SITE_HOST}".
3. Go to Configure My Site -> IndexNow (or Sitemaps -> submit ${DEFAULT_SITEMAP_URL}) and paste/verify key "${key}" if prompted.
4. After deploying content updates, run:
   - Submit all sitemap URLs: npm run indexnow
   - Submit specific paths:   npm run indexnow -- /pricing /blog/my-post
`);
}

async function main(): Promise<void> {
  const options = parseCliArgs(process.argv.slice(2));
  const publicDir = path.resolve(process.cwd(), "public");
  const { key, keyFilename } = await resolveIndexNowKey(publicDir);
  const keyLocation = `${SITE_ORIGIN}/${keyFilename}`;

  const urls = options.rawUrls.length > 0
    ? [...new Set(options.rawUrls.map(normalizeCanonicalUrl))]
    : await loadCanonicalUrlsFromSitemap(options.sitemapSource);

  if (urls.length === 0) {
    throw new Error("No canonical URLs found to submit to IndexNow.");
  }

  const batches = chunkArray(urls, MAX_URLS_PER_BATCH);

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex += 1) {
    const payload: IndexNowPayload = {
      host: SITE_HOST,
      key,
      keyLocation,
      urlList: batches[batchIndex],
    };

    if (options.dryRun) {
      console.log(
        `[dry-run] Batch ${batchIndex + 1}/${batches.length} -> POST ${INDEXNOW_ENDPOINT} (${payload.urlList.length} URLs)`,
      );
      console.log(
        JSON.stringify(
          {
            ...payload,
            urlList: payload.urlList.slice(0, 10),
            totalUrlCount: payload.urlList.length,
          },
          null,
          2,
        ),
      );
      continue;
    }

    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    if (!response.ok) {
      throw new Error(
        `IndexNow submission failed (HTTP ${response.status}) for batch ${batchIndex + 1}: ${responseText}`,
      );
    }

    console.log(
      `Submitted batch ${batchIndex + 1}/${batches.length} (${payload.urlList.length} URLs) -> HTTP ${response.status}`,
    );
  }

  printBingSetupInstructions(key, keyLocation);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`IndexNow error: ${message}`);
  process.exit(1);
});
