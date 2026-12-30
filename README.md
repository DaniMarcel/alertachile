# AlertaChile — Monitor Ciudadano de Chile en Vivo

[![Desplegar en Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Falertachile&project-name=alertachile&repository-name=alertachile)

Boletín cívico de telemetría abierta para Chile construido con **Next.js 15.5 (App Router)**, **React 19**, **TypeScript 5.8** y **CSS Vanilla editorial** (cero frameworks pesados). Parte del ecosistema de datos abiertos [OpenDataChile](https://github.com/DaniMarcel/opendatachile).

> **Aviso de independencia:** AlertaChile es un portal ciudadano independiente de datos abiertos. No está afiliado al Gobierno de Chile, SENAPRED, SHOA, CSN ni DMC. Ante emergencias oficiales siga exclusivamente a SENAPRED y SHOA.

---

## Qué incluye AlertaChile

- **Sismos Hoy en Chile (`/sismos` y `/sismo/[id]`)**: Feed unificado en vivo del **Centro Sismológico Nacional (CSN)** (Boostr + respaldo Gael) y **USGS Chile**, deduplicado automáticamente, con filtros interactivos por magnitud/macrozona/fuente, comunas más cercanas por distancia Haversine y guía Mercalli/SENAPRED.
- **Feriados Chile 2027 y 2026 (`/feriados-2027`, `/feriados-2026` y `/feriados/[anio]/[slug]`)**: Calendarios legales completos (17 feriados 2027, 16 feriados 2026), distintivo de irrenunciables (Ley 19.973), análisis automático de **Fines de Semana Largos y Días Sándwich**, y **Calculadora interactiva de Días Hábiles Chile**.
- **Calidad del Aire en las 346 Comunas (`/calidad-del-aire` y `/comuna/[slug]`)**: Lecturas de MP2.5, MP10 y Ozono vía Open-Meteo Air Quality clasificadas en la **escala oficial ICAP de Chile** (Bueno, Regular, Alerta, Preemergencia, Emergencia), integradas con la estación DMC más cercana, sismos próximos y bloque de Restricción Vehicular para comunas RM.
- **Clima Oficial DMC (`/clima` y `/clima/[ciudad]`)**: Las **34 estaciones meteorológicas oficiales OACI** de la Dirección Meteorológica de Chile desde Arica hasta la Antártica e Isla de Pascua.
- **Restricción Vehicular Santiago RM (`/restriccion-vehicular`)**: Verificador interactivo por último dígito de patente, calendario mayo–agosto y exenciones de la Ley de Tránsito.
- **SEO, GEO y Monetización lista para producción**:
  - `sitemap.xml` completo (346 comunas, 34 estaciones DMC, 33 feriados 2026–2027, sismos recientes y páginas editoriales).
  - `robots.txt` optimizado para `Googlebot`, `OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot` y `Applebot`.
  - `/llms.txt`, `/llms-full.txt`, `/ads.txt` y APIs JSON públicas (`/api/v1/sismos`, `/api/v1/feriados`, `/api/v1/clima`).
  - `AdSlot` con reserva de altura (CLS = 0) activado con una sola variable (`NEXT_PUBLIC_ADSENSE_ID`) + Google Consent Mode v2 + páginas obligatorias de confianza (`/acerca`, `/contacto`, `/privacidad` Ley 19.628/21.719, `/terminos`, `/fuentes`).

---

## Arquitectura Resiliente (Cero Fallos de Build)

Todas las consultas remotas pasan por `fetchWithFallback<T>` (`src/lib/data/fetcher.ts`):
1. **Nivel 1 (API en vivo + ISR)**: Revalidación automática (`300s` sismos, `1800s` clima/aire, `86400s` feriados), timeout de 5s, 1 reintento y validación de esquema.
2. **Nivel 2 (Caché ISR de Vercel)**: Sirve HTML rápido mientras revalida en segundo plano.
3. **Nivel 3 (Respaldos JSON verificados en `src/lib/data/snapshots/`)**: Garantiza que `pnpm build` y cualquier arranque en frío nunca fallen si una API externa presenta caídas.

---

## Desarrollo Local

```bash
pnpm install
pnpm run snapshot:update   # Actualiza respaldos JSON con datos reales en vivo
pnpm typecheck
pnpm build
pnpm dev
```

## Variables de Entorno (todas opcionales)

Consulte [`.env.example`](.env.example). Para desplegar en Vercel **no necesita configurar ninguna variable obligatoria**; `NEXT_PUBLIC_SITE_URL` detecta automáticamente `VERCEL_PROJECT_PRODUCTION_URL`.

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Dominio canónico personalizado (ej. `https://alertachile.cl`). |
| `NEXT_PUBLIC_HUB_URL` | URL del hub maestro OpenDataChile. |
| `NEXT_PUBLIC_ADSENSE_ID` | ID de publicador (`ca-pub-...`). Si está vacío, los slots colapsan a 0px sin cargar scripts. |
| `NEXT_PUBLIC_GA_ID` | ID de Google Analytics 4 (`G-...`). |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Correo editorial mostrado en `/contacto` y `/privacidad`. |
