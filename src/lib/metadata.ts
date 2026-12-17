import type { Metadata } from "next";
import { site } from "./site";
import { canonicalRoute, isPaginatedRoute, NOINDEX_ROUTES } from "./seo-routes";
import content from "@/data/manasflow/seo-content.json";
import hubMetadataData from "@/data/manasflow/hub-metadata.json";
import { getToolProduct, toolCardUrl } from "./tool-products";

export function pageMetadata(title: string, description: string, route: string): Metadata {
  route = canonicalRoute(route);
  const url = new URL(route, site.url).href;
  const record = (content as Record<string, { description: string; seoTitle?: string; seoDescription?: string }>)[route];
  const hub = (hubMetadataData as Record<string, { title: string; description: string }>)[route];
  const tool = getToolProduct(route);
  const socialImage = tool ? toolCardUrl(tool.slug) : "/sites/manasflow/social-card.png";
  const pageTitle = route === "/"
    ? hub?.title || `${title} | ${site.name}`
    : `${(hub?.title || record?.seoTitle || title).replace(/\s*\|\s*ManasFlow$/i, "")} | ${site.name}`;
  const summary = hub?.description || record?.seoDescription || description || record?.description || `${title}. Explore practical AI automation resources, implementation guidance, and engineering with ${site.name}.`;
  const noindex = NOINDEX_ROUTES.has(route) || isPaginatedRoute(route);
  return {
    title: { absolute: pageTitle },
    description: summary,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: pageTitle,
      description: summary,
      url,
      images: [{ url: socialImage, width: 1200, height: 630, alt: `${site.name} — ${tool ? tool.title : "AI automation and engineering"}` }],
    },
    twitter: { card: "summary_large_image", title: pageTitle, description: summary, images: [socialImage] },
  };
}

export function hubMetadata(route: keyof typeof hubMetadataData): Metadata {
  const hub = hubMetadataData[route];
  return pageMetadata(hub.title, hub.description, route);
}
