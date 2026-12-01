import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { indexableRoutes } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableRoutes().map(route => ({
    // Omit lastmod until reliable page-level editorial dates are available.
    url: new URL(route, site.url).href,
    changeFrequency: route === "/" || ["/blog", "/ai-tools", "/tools", "/directory"].includes(route) ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.split("/").length === 2 && !route.includes("?") ? 0.8 : 0.6,
  }));
}
