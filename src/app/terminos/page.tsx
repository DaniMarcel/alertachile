import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Términos de Uso y Aviso Oficial de Emergencias — AlertaChile",
  description:
    "Condiciones de uso de AlertaChile y descargo expreso sobre emergencias: SENAPRED, SHOA, CSN y DMC son las únicas fuentes oficiales ante sismos, tsunamis o alertas ambientales.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Términos y Aviso Legal", href: "/terminos" },
            ]}
          />
          <span className="eyebrow">Condiciones de Uso y Descargo de Emergencias</span>
          <h1>Términos de Uso y Aviso Legal</h1>
        </div>
      </section>

      <div className="container page-section">
        <article className="panel prose">
          <div className="notice-box notice-box--warning" style={{ marginBottom: "1.5rem" }}>
            <strong>AVISO CRÍTICO DE EMERGENCIAS:</strong> {SITE_CONFIG.name} es un portal
            informativo ciudadano e independiente. <strong>NO reemplaza</strong> los canales
            oficiales de alerta del Estado de Chile. Ante sismos perceptibles, riesgo de tsunami,
            evacuaciones o episodios ambientales críticos, consulte y obedezca exclusivamente a{" "}
            <a href="https://www.senapred.cl" target="_blank" rel="noopener noreferrer">
              SENAPRED
            </a>
            ,{" "}
            <a href="https://www.shoa.cl" target="_blank" rel="noopener noreferrer">
              SHOA (Armada de Chile)
            </a>
            , el{" "}
            <a href="https://www.sismologia.cl" target="_blank" rel="noopener noreferrer">
              Centro Sismológico Nacional (CSN)
            </a>{" "}
            y la{" "}
            <a href="https://www.meteochile.gob.cl" target="_blank" rel="noopener noreferrer">
              Dirección Meteorológica de Chile (DMC)
            </a>
            .
          </div>

          <h2>1. Naturaleza Informativa del Servicio</h2>
          <p>
            Toda la información publicada en AlertaChile (sismos, feriados legales, cálculos de
            días hábiles, calidad del aire ICAP, clima y calendarios referenciales de restricción
            vehicular) se entrega únicamente con fines informativos generales y de divulgación de
            datos abiertos.
          </p>

          <h2>2. Precisión, Latencia y Respaldos</h2>
          <p>
            Los datos provienen de APIs públicas y modelos atmosféricos externos detallados en{" "}
            <Link href="/fuentes">Fuentes Oficiales</Link>. Debido a ventanas de caché (entre 5
            minutos y 24 horas según el indicador), ajustes posteriores de parámetros sísmicos por
            parte del CSN/USGS o eventuales caídas de servidores de origen, pueden existir desfases
            temporales respecto de la última actualización oficial.
          </p>

          <h2>3. Exclusión de Responsabilidad</h2>
          <ul>
            <li>
              <strong>Emergencias y seguridad física:</strong> AlertaChile no asume responsabilidad
              por decisiones de evacuación, protección civil o emergencias tomadas con base en este
              sitio.
            </li>
            <li>
              <strong>Plazos legales y tributarios:</strong> La Calculadora de Días Hábiles es una
              herramienta referencial; no constituye asesoría jurídica ni laboral. Confirme siempre
              plazos judiciales, administrativos o contractuales con la normativa vigente y su
              asesor legal.
            </li>
            <li>
              <strong>Tránsito y multas:</strong> El verificador de Restricción Vehicular RM es
              referencial. Confirme siempre la resolución vigente del Ministerio de Transportes y
              Telecomunicaciones (MTT) para evitar infracciones.
            </li>
          </ul>

          <h2>4. Propiedad Intelectual y Reutilización</h2>
          <p>
            Las marcas e identificadores institucionales mencionados pertenecen a sus respectivos
            organismos públicos. El código y los endpoints abiertos de AlertaChile pueden ser
            citados libremente indicando atribución a la fuente oficial original y a AlertaChile.
          </p>
        </article>
      </div>
    </>
  );
}
