import { readFile } from "node:fs/promises";
import path from "node:path";

export type DetailBlock = { kind: string; level?: number; text: string };
export type DetailContentData = {
  route?: string;
  title?: string;
  description?: string;
  blocks: DetailBlock[];
};

const DETAILS_DIR = path.join(process.cwd(), "src/data/manasflow/details");

export async function loadDetailContent(route: string): Promise<DetailContentData | null> {
  const filename = `${Buffer.from(route).toString("base64url")}.json`;
  try {
    const raw = await readFile(path.join(DETAILS_DIR, filename), "utf8");
    return JSON.parse(raw) as DetailContentData;
  } catch {
    // Fall back to Cloudflare Workers Static Assets when local disk files are unavailable.
  }

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const assets = (env as { ASSETS?: { fetch(input: RequestInfo | URL): Promise<Response> } }).ASSETS;
    if (!assets) return null;
    const response = await assets.fetch(new URL(`/cdn-cgi/_details/${encodeURIComponent(filename)}`, "http://assets.local"));
    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }
    return (await response.json()) as DetailContentData;
  } catch {
    return null;
  }
}
