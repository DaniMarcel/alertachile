export interface NavLink {
  href: string;
  label: string;
}

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost) {
    return `https://${prodHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  const previewHost = process.env.VERCEL_URL?.trim();
  if (previewHost) {
    return `https://${previewHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "https://alertachile.vercel.app";
}

export const SITE_CONFIG = {
  name: "AlertaChile",
  tagline: "Monitor Ciudadano de Chile en Vivo",
  description:
    "Sismos hoy en Chile (CSN y USGS), feriados legales 2026 y 2027, calculadora de días hábiles, calidad del aire ICAP para las 346 comunas, restricción vehicular RM y clima oficial DMC.",
  locale: "es_CL",
  language: "es-CL",
  timezone: "America/Santiago",
  siteUrl: resolveSiteUrl(),
  hubUrl: (process.env.NEXT_PUBLIC_HUB_URL?.trim() || "https://opendatachile.vercel.app").replace(
    /\/+$/,
    ""
  ),
  adsenseId: process.env.NEXT_PUBLIC_ADSENSE_ID?.trim() || "",
  gaId: process.env.NEXT_PUBLIC_GA_ID?.trim() || "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "contacto@opendatachile.cl",
  githubRepo: "https://github.com/DaniMarcel/alertachile",
  primaryNav: [
    { href: "/sismos", label: "Sismos" },
    { href: "/feriados-2027", label: "Feriados 2027" },
    { href: "/calidad-del-aire", label: "Calidad del Aire" },
    { href: "/clima", label: "Clima DMC" },
    { href: "/restriccion-vehicular", label: "Restricción RM" },
    { href: "/fuentes", label: "Fuentes" },
  ] satisfies NavLink[],
  trustNav: [
    { href: "/acerca", label: "Acerca" },
    { href: "/fuentes", label: "Fuentes Oficiales" },
    { href: "/contacto", label: "Contacto" },
    { href: "/privacidad", label: "Privacidad" },
    { href: "/terminos", label: "Términos y Aviso Legal" },
  ] satisfies NavLink[],
  sisterPortals: [
    {
      name: "OpenDataChile (Hub Maestro)",
      href: process.env.NEXT_PUBLIC_HUB_URL?.trim() || "https://opendatachile.vercel.app",
      description: "Índice central de datos abiertos de Chile y directorio territorial.",
    },
    {
      name: "Repositorio GitHub AlertaChile",
      href: "https://github.com/DaniMarcel/alertachile",
      description: "Código fuente, metodología de respaldo y documentación de APIs.",
    },
  ],
} as const;
