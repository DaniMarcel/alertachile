import type { Metadata } from "next";
import { SITE_CONFIG } from "../config/site";

export interface BuildMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}

export function buildPageMetadata(input: BuildMetadataInput): Metadata {
  const cleanPath = input.path.startsWith("/") ? input.path : `/${input.path}`;
  const canonicalUrl = `${SITE_CONFIG.siteUrl}${cleanPath === "/" ? "" : cleanPath}`;
  const hasBrand = input.title.toLowerCase().includes(SITE_CONFIG.name.toLowerCase());

  return {
    title: hasBrand ? { absolute: input.title } : input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "es-CL": canonicalUrl,
      },
    },
    openGraph: {
      type: "website",
      locale: SITE_CONFIG.locale,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      title: input.title,
      description: input.description,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
    robots: input.noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}
