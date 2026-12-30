"use client";

import { useMemo, useState } from "react";
import type { HolidayItem } from "@/lib/data/types";

interface BusinessDaysCalculatorProps {
  holidays: HolidayItem[];
  defaultStart?: string;
  defaultEnd?: string;
}

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

function diffDays(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split("-").map(Number);
  const [ey, em, ed] = endIso.split("-").map(Number);
  return Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86_400_000);
}

export function BusinessDaysCalculator({
  holidays,
  defaultStart = "2027-01-01",
  defaultEnd = "2027-01-31",
}: BusinessDaysCalculatorProps) {
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [includeSaturdays, setIncludeSaturdays] = useState(false);

  const holidayMap = useMemo(() => {
    const map = new Map<string, HolidayItem>();
    for (const h of holidays) {
      map.set(h.date, h);
    }
    return map;
  }, [holidays]);

  const result = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) {
      return null;
    }
    const span = diffDays(startDate, endDate);
    if (span > 1100) {
      return { error: "El rango máximo soportado es de 3 años (1.100 días)." as const };
    }

    let businessDays = 0;
    let weekendDays = 0;
    const matchedHolidays: HolidayItem[] = [];

    for (let i = 0; i <= span; i++) {
      const iso = addDays(startDate, i);
      const [y, m, d] = iso.split("-").map(Number);
      const dow = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
      const holiday = holidayMap.get(iso);
      const isWeekend = dow === 0 || (!includeSaturdays && dow === 6);

      if (holiday) {
        matchedHolidays.push(holiday);
      }
      if (isWeekend) {
        weekendDays += 1;
      } else if (!holiday) {
        businessDays += 1;
      }
    }

    return {
      error: null,
      totalCalendarDays: span + 1,
      businessDays,
      weekendDays,
      matchedHolidays,
    };
  }, [startDate, endDate, includeSaturdays, holidayMap]);

  return (
    <section className="panel" aria-labelledby="calc-dias-habiles-title">
      <div className="panel-header">
        <h2 id="calc-dias-habiles-title">Calculadora de Días Hábiles Chile (2026–2027)</h2>
        <span className="tag tag--teal">Feriados oficiales incluidos</span>
      </div>

      <p>
        Calcule exactamente cuántos días hábiles administrativos (lunes a viernes, o lunes a sábado
        para plazos civiles/judiciales) hay entre dos fechas en Chile, descontando automáticamente
        fines de semana y feriados legales oficiales 2026 y 2027.
      </p>

      <div className="control-bar">
        <div className="field">
          <label htmlFor="bd-start">Fecha de inicio</label>
          <input
            id="bd-start"
            type="date"
            min="2026-01-01"
            max="2027-12-31"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="bd-end">Fecha de término (inclusiva)</label>
          <input
            id="bd-end"
            type="date"
            min="2026-01-01"
            max="2027-12-31"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="bd-mode">Tipo de cómputo</label>
          <select
            id="bd-mode"
            value={includeSaturdays ? "sat" : "monfri"}
            onChange={(e) => setIncludeSaturdays(e.target.value === "sat")}
          >
            <option value="monfri">Administrativo / Laboral (Lun–Vie)</option>
            <option value="sat">Civil / Judicial (Incluye sábados no feriados)</option>
          </select>
        </div>
      </div>

      {!result ? (
        <div className="notice-box notice-box--warning">
          Seleccione una fecha de término igual o posterior a la fecha de inicio.
        </div>
      ) : result.error ? (
        <div className="notice-box notice-box--warning">{result.error}</div>
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Días hábiles netos</span>
              <span className="kpi-value">{result.businessDays}</span>
              <span className="kpi-sub">
                {includeSaturdays ? "Lunes a sábado sin feriados" : "Lunes a viernes sin feriados"}
              </span>
            </div>
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Días corridos totales</span>
              <span className="kpi-value">{result.totalCalendarDays}</span>
              <span className="kpi-sub">Incluyendo inicio y término</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Fines de semana</span>
              <span className="kpi-value">{result.weekendDays}</span>
              <span className="kpi-sub">{includeSaturdays ? "Domingos" : "Sábados y domingos"}</span>
            </div>
            <div className="kpi-card kpi-card--seismic">
              <span className="kpi-label">Feriados legales en el rango</span>
              <span className="kpi-value">{result.matchedHolidays.length}</span>
              <span className="kpi-sub">Calendario oficial Chile</span>
            </div>
          </div>

          {result.matchedHolidays.length > 0 && (
            <div className="table-wrap" style={{ marginBottom: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Día</th>
                    <th>Feriado Legal</th>
                    <th>Carácter</th>
                  </tr>
                </thead>
                <tbody>
                  {result.matchedHolidays.map((h) => (
                    <tr key={h.date}>
                      <td className="num-cell">{h.date}</td>
                      <td>{h.weekday}</td>
                      <td>{h.title}</td>
                      <td>
                        <span className={h.inalienable ? "tag tag--crimson" : "tag tag--neutral"}>
                          {h.inalienable ? "Irrenunciable" : h.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
