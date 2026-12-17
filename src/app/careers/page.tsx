import { PageSeo } from "@/components/seo/page-seo";
import { pageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";
import { CompanyCareersPage } from "@/components/sites/manasflow/company-pages";

export const metadata: Metadata = {
  ...{
    title: "Careers — AI, BDE & Internships",
    description:
      "Join ManasFlow worldwide remote: AI engineers, commission-based BDEs (freshers welcome), and flexible student internships. Apply online.",
    alternates: { canonical: "/careers" },
  },
  ...pageMetadata(
    "Careers — AI, BDE & Internships",
    "Join ManasFlow worldwide remote: AI engineers, commission-based BDEs (freshers welcome), and flexible student internships. Apply online.",
    "/careers",
  ),
};

export default function CareersPage() {
  return <PageSeo route="/careers">{<CompanyCareersPage />}</PageSeo>;
}
