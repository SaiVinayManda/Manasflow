import fs from "node:fs";
import path from "node:path";

const outputDir = path.resolve(".open-next");
const assetsDir = path.join(outputDir, "assets");
const cacheDir = path.join(outputDir, "cache");
const detailsSrcDir = path.resolve("src/data/manasflow/details");

if (!fs.existsSync(assetsDir)) {
  throw new Error(`Expected OpenNext assets directory at ${assetsDir}. Run opennextjs-cloudflare build first.`);
}

if (fs.existsSync(cacheDir)) {
  const cacheTarget = path.join(assetsDir, "cdn-cgi", "_next_cache");
  fs.rmSync(cacheTarget, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(cacheTarget), { recursive: true });
  fs.cpSync(cacheDir, cacheTarget, { recursive: true });
  console.log(`Copied OpenNext prerender cache into ${cacheTarget}`);
}

if (fs.existsSync(detailsSrcDir)) {
  const detailsTarget = path.join(assetsDir, "cdn-cgi", "_details");
  fs.rmSync(detailsTarget, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(detailsTarget), { recursive: true });
  fs.cpSync(detailsSrcDir, detailsTarget, { recursive: true });
  console.log(`Copied detail JSON files into ${detailsTarget}`);
}
