import { SITE_CONFIG } from "../config/site";

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.siteUrl,
    description: SITE_CONFIG.description,
    sameAs: [SITE_CONFIG.githubRepo, SITE_CONFIG.hubUrl],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "editorial",
      email: SITE_CONFIG.contactEmail,
      availableLanguage: ["es-CL"],
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    alternateName: "AlertaChile — Monitor Ciudadano de Chile",
    url: SITE_CONFIG.siteUrl,
    inLanguage: "es-CL",
    description: SITE_CONFIG.description,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_CONFIG.siteUrl}${item.href === "/" ? "" : item.href}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: FaqEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildDatasetJsonLd(params: {
  name: string;
  description: string;
  path: string;
  dateModified: string;
  creatorName: string;
  creatorUrl: string;
  spatialCoverage?: string;
  keywords?: string[];
}) {
  const url = `${SITE_CONFIG.siteUrl}${params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: params.name,
    description: params.description,
    url,
    inLanguage: "es-CL",
    dateModified: params.dateModified,
    isAccessibleForFree: true,
    spatialCoverage: {
      "@type": "Place",
      name: params.spatialCoverage ?? "Chile",
    },
    creator: {
      "@type": "Organization",
      name: params.creatorName,
      url: params.creatorUrl,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
    keywords: params.keywords,
  };
}

export function buildEventJsonLd(params: {
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  locationName: string;
  path: string;
  lat?: number | null;
  lon?: number | null;
}) {
  const location: Record<string, unknown> = {
    "@type": "Place",
    name: params.locationName,
    address: {
      "@type": "PostalAddress",
      addressCountry: "CL",
    },
  };
  if (typeof params.lat === "number" && typeof params.lon === "number") {
    location.geo = {
      "@type": "GeoCoordinates",
      latitude: params.lat,
      longitude: params.lon,
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: params.name,
    description: params.description,
    startDate: params.startDate,
    endDate: params.endDate ?? params.startDate,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location,
    url: `${SITE_CONFIG.siteUrl}${params.path}`,
    organizer: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };
}

export function buildGovernmentServiceJsonLd(params: {
  name: string;
  description: string;
  serviceType: string;
  areaServed: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "GovernmentService",
    name: params.name,
    description: params.description,
    serviceType: params.serviceType,
    areaServed: {
      "@type": "AdministrativeArea",
      name: params.areaServed,
    },
    url: `${SITE_CONFIG.siteUrl}${params.path}`,
    provider: {
      "@type": "Organization",
      name: "Ministerio de Transportes y Telecomunicaciones / MMA Chile (referencia informativa)",
      url: "https://www.mtt.gob.cl",
    },
  };
}
