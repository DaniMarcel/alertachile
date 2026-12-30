import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Acerca de AlertaChile — Misión Editorial y Metodología de Datos Abiertos",
  description:
    "Conoce la misión de AlertaChile, nuestra independencia editorial frente a organismos del Estado y cómo consolidamos datos públicos de CSN, USGS, DMC, Ley 19.973 y Open-Meteo.",
  path: "/acerca",
});

export default function AcercaPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Acerca de AlertaChile", href: "/acerca" },
            ]}
          />
          <span className="eyebrow">Transparencia Editorial</span>
          <h1>Acerca de AlertaChile</h1>
        </div>
      </section>

      <div className="container page-section">
        <article className="panel prose">
          <h2>Misión del Proyecto</h2>
          <p>
            <strong>{SITE_CONFIG.name}</strong> es un boletín cívico independiente diseñado para
            facilitar el acceso rápido, legible y verificado a la información pública que impacta
            el día a día en Chile: actividad sísmica reciente, feriados legales e irrenunciables,
            calidad del aire en las 346 comunas, restricción vehicular en la Región Metropolitana y
            condiciones meteorológicas oficiales.
          </p>

          <h2>Independencia y Aviso No Gubernamental</h2>
          <p>
            AlertaChile es una iniciativa ciudadana de datos abiertos parte del ecosistema{" "}
            <a href={SITE_CONFIG.hubUrl} target="_blank" rel="noopener noreferrer">
              OpenDataChile
            </a>
            . <strong>No estamos afiliados, patrocinados ni operados por el Gobierno de Chile</strong>,
            SENAPRED, SHOA, el Centro Sismológico Nacional (Universidad de Chile), la Dirección
            Meteorológica de Chile (DMC), el Ministerio del Medio Ambiente ni el Ministerio de
            Transportes y Telecomunicaciones.
          </p>

          <h2>Cómo Garantizamos Continuidad y Veracidad</h2>
          <ul>
            <li>
              <strong>Trazabilidad explícita:</strong> Cada tabla y tarjeta de telemetría indica la
              institución de origen, enlace verificable, fecha y hora exacta de consulta (en horario
              de Chile) y si el dato proviene de consulta en vivo o de respaldo verificado.
            </li>
            <li>
              <strong>Resiliencia en tres capas:</strong> Cuando una API pública presenta demoras
              o ventanas de mantenimiento, nuestra arquitectura de revalidación incremental (ISR)
              conserva caché reciente o muestra un respaldo verificado fechado sin presentar datos
              corruptos ni inventados.
            </li>
            <li>
              <strong>Acceso abierto para personas y sistemas:</strong> Ofrecemos tablas HTML
              semánticas, endpoints JSON públicos en{" "}
              <Link href="/fuentes">nuestras fuentes y APIs</Link> y documentos <code>/llms.txt</code>{" "}
              para periodistas, investigadores y asistentes de IA.
            </li>
          </ul>

          <h2>Contacto y Correcciones</h2>
          <p>
            Si detecta una inconsistencia en los datos, desea proponer una nueva fuente pública
            chilena o tiene consultas editoriales, puede escribirnos a través de nuestra{" "}
            <Link href="/contacto">página de contacto</Link>.
          </p>
        </article>
      </div>
    </>
  );
}
