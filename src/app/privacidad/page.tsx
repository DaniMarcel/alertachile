import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Política de Privacidad y Cookies (Ley 19.628 y Ley 21.719) — AlertaChile",
  description:
    "Política de privacidad, uso de cookies, Google AdSense, Consent Mode v2 y derechos ARCOP bajo la Ley 19.628 y la Ley 21.719 de Protección de Datos Personales de Chile.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Política de Privacidad", href: "/privacidad" },
            ]}
          />
          <span className="eyebrow">Marco Legal Chile · Ley 19.628 y Ley 21.719</span>
          <h1>Política de Privacidad y Uso de Cookies</h1>
        </div>
      </section>

      <div className="container page-section">
        <article className="panel prose">
          <p className="kpi-sub">
            <strong>Última actualización:</strong> 30 de diciembre de 2026
          </p>

          <h2>1. Compromiso y Marco Normativo Chileno</h2>
          <p>
            En <strong>{SITE_CONFIG.name}</strong> respetamos la privacidad de quienes consultan
            nuestro portal. El tratamiento de datos técnicos de navegación se rige por la{" "}
            <strong>Ley N° 19.628</strong> sobre Protección de la Vida Privada y adopta de forma
            proactiva los estándares de transparencia, minimización y derechos de titulares
            establecidos en la <strong>Ley N° 21.719</strong> (y sus reformas complementarias) que
            crea la Agencia de Protección de Datos Personales en Chile.
          </p>

          <h2>2. Datos que Recopilamos (Principio de Minimización)</h2>
          <p>
            AlertaChile <strong>no solicita registro de usuarios, contraseñas ni datos personales identificables</strong>{" "}
            para utilizar ninguno de sus monitores o calculadoras. Los cálculos de días hábiles,
            filtros de sismos y verificador de restricción vehicular se ejecutan localmente en el
            navegador del visitante sin almacenarse en bases de datos propias.
          </p>
          <ul>
            <li>
              <strong>Registros técnicos de servidor (CDN):</strong> La infraestructura de
              alojamiento (Vercel) procesa temporalmente encabezados HTTP estándar (dirección IP
              truncada o de red, agente de usuario, ruta solicitada) exclusivamente para entrega
              segura, prevención de abuso y rendimiento.
            </li>
            <li>
              <strong>Contacto voluntario:</strong> Si nos escribe voluntariamente al correo{" "}
              <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a>, su
              dirección se utilizará únicamente para responder la consulta y no será cedida a
              terceros.
            </li>
          </ul>

          <h2>3. Publicidad (Google AdSense) y Analítica</h2>
          <p>
            Para financiar el alojamiento y mantenimiento gratuito del sitio, AlertaChile puede
            mostrar anuncios a través de <strong>Google AdSense</strong> y métricas agregadas de
            tráfico mediante <strong>Google Analytics 4</strong> (solo cuando las variables de
            entorno correspondientes están habilitadas).
          </p>
          <ul>
            <li>
              Los proveedores externos, incluido Google, utilizan cookies para mostrar anuncios
              relevantes basados en visitas anteriores a este u otros sitios web.
            </li>
            <li>
              Implementamos <strong>Google Consent Mode v2</strong> con valores predeterminados
              restrictivos para visitantes en el Espacio Económico Europeo, Reino Unido y Suiza, y
              preparados para los requisitos de consentimiento informado en Chile.
            </li>
            <li>
              Usted puede inhabilitar la publicidad personalizada en cualquier momento visitando{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Configuración de anuncios de Google
              </a>{" "}
              o gestionando las cookies desde las preferencias de su navegador.
            </li>
          </ul>

          <h2>4. Derechos de los Titulares (ARCOP)</h2>
          <p>
            Conforme a la legislación chilena vigente y a la Ley 21.719, usted puede ejercer en
            cualquier momento sus derechos de Acceso, Rectificación, Cancelación/Supresión,
            Oposición y Portabilidad respecto de cualquier dato que nos haya enviado por correo
            electrónico escribiendo a{" "}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a> o
            visitando nuestra <Link href="/contacto">página de contacto</Link>.
          </p>
        </article>
      </div>
    </>
  );
}
