"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EarthquakeItem } from "@/lib/data/types";

interface QuakeExplorerProps {
  earthquakes: EarthquakeItem[];
}

function getMagClass(mag: number): string {
  if (mag >= 5.0) return "mag-badge mag-badge--strong";
  if (mag >= 4.0) return "mag-badge mag-badge--moderate";
  return "mag-badge mag-badge--low";
}

export function QuakeExplorer({ earthquakes }: QuakeExplorerProps) {
  const [minMag, setMinMag] = useState<string>("0");
  const [macroRegion, setMacroRegion] = useState<string>("TODAS");
  const [sourceFilter, setSourceFilter] = useState<string>("TODAS");
  const [query, setQuery] = useState<string>("");

  const regions = useMemo(() => {
    const set = new Set(earthquakes.map((q) => q.macroRegion));
    return ["TODAS", ...Array.from(set).sort((a, b) => a.localeCompare(b, "es-CL"))];
  }, [earthquakes]);

  const filtered = useMemo(() => {
    const minVal = Number.parseFloat(minMag) || 0;
    const qNorm = query.trim().toLowerCase();

    return earthquakes.filter((item) => {
      if (item.magnitude < minVal) return false;
      if (macroRegion !== "TODAS" && item.macroRegion !== macroRegion) return false;
      if (sourceFilter !== "TODAS" && item.source !== sourceFilter) return false;
      if (qNorm && !item.place.toLowerCase().includes(qNorm) && !item.macroRegion.toLowerCase().includes(qNorm)) {
        return false;
      }
      return true;
    });
  }, [earthquakes, minMag, macroRegion, sourceFilter, query]);

  return (
    <div>
      <div className="control-bar" role="region" aria-label="Filtros de sismos en Chile">
        <div className="field">
          <label htmlFor="quake-min-mag">Magnitud mínima</label>
          <select
            id="quake-min-mag"
            value={minMag}
            onChange={(e) => setMinMag(e.target.value)}
          >
            <option value="0">Todas las magnitudes</option>
            <option value="3">M 3.0 o superior</option>
            <option value="4">M 4.0 o superior</option>
            <option value="5">M 5.0 o superior</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="quake-region">Macrozona</label>
          <select
            id="quake-region"
            value={macroRegion}
            onChange={(e) => setMacroRegion(e.target.value)}
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === "TODAS" ? "Todo Chile" : r}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="quake-source">Fuente sísmica</label>
          <select
            id="quake-source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
          >
            <option value="TODAS">CSN + USGS</option>
            <option value="CSN">Solo CSN (Chile)</option>
            <option value="USGS">Solo USGS (Global)</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="quake-search">Buscar epicentro / ciudad</label>
          <input
            id="quake-search"
            type="search"
            placeholder="Ej: Copiapó, Antofagasta, Valparaíso..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <p className="kpi-sub" style={{ marginBottom: "0.75rem" }}>
        Mostrando <strong className="mono">{filtered.length}</strong> de{" "}
        <strong className="mono">{earthquakes.length}</strong> sismos registrados.
      </p>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Fecha / Hora (CL)</th>
              <th>Magnitud</th>
              <th>Profundidad (km)</th>
              <th>Referencia / Epicentro</th>
              <th>Coordenadas</th>
              <th>Fuente</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  No hay sismos que coincidan con los filtros seleccionados. Pruebe reduciendo la
                  magnitud mínima o seleccionando &ldquo;Todo Chile&rdquo;.
                </td>
              </tr>
            ) : (
              filtered.map((q) => (
                <tr key={q.id}>
                  <td className="num-cell">
                    <div>{q.dateChile}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--color-ink-muted)" }}>
                      {q.timeChile}
                    </div>
                  </td>
                  <td>
                    <span className={getMagClass(q.magnitude)}>
                      {q.magnitude.toFixed(1)}
                    </span>
                  </td>
                  <td className="num-cell">{q.depthKm} km</td>
                  <td>
                    <Link href={`/sismo/${q.id}`} style={{ fontWeight: 700 }}>
                      {q.place}
                    </Link>
                    <div style={{ fontSize: "0.8rem", color: "var(--color-ink-muted)" }}>
                      {q.macroRegion}
                    </div>
                  </td>
                  <td className="num-cell">
                    {q.latitude !== null && q.longitude !== null
                      ? `${q.latitude.toFixed(2)}, ${q.longitude.toFixed(2)}`
                      : "—"}
                  </td>
                  <td>
                    <span className={q.source === "CSN" ? "tag tag--teal" : "tag tag--neutral"}>
                      {q.source}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
