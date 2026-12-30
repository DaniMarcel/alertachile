import { ImageResponse } from "next/og";

export const alt = "AlertaChile — Monitor Ciudadano de Chile en Vivo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#141A24",
          color: "#F8FAFC",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          borderTop: "12px solid #0E7490",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "10px",
              backgroundColor: "#C82333",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            AC
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              AlertaChile
            </span>
            <span style={{ fontSize: "16px", color: "#94A3B8", textTransform: "uppercase" }}>
              BOLETÍN DE TELEMETRÍA CÍVICA · CHILE
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "54px", fontWeight: 800, lineHeight: 1.12, maxWidth: "1020px" }}>
            Sismos Hoy, Feriados 2027, Calidad del Aire y Clima Oficial DMC
          </div>
          <div style={{ fontSize: "24px", color: "#CBD5E1", maxWidth: "960px", lineHeight: 1.4 }}>
            Datos abiertos actualizados para las 346 comunas de Chile: CSN/USGS, Ley 19.973, escala
            ICAP y 34 estaciones meteorológicas oficiales.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #334155",
            paddingTop: "22px",
            fontSize: "18px",
            color: "#94A3B8",
          }}
        >
          <span>CSN · USGS · DMC · ICAP · LEY 19.973</span>
          <span style={{ color: "#38BDF8", fontWeight: 700 }}>alertachile.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
