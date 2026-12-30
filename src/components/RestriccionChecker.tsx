"use client";

import { useMemo, useState } from "react";
import { RESTRICCION_RM_SCHEDULE } from "@/lib/data/restriccion";

type VehicleCategory =
  | "cat-pre-2011"
  | "cat-post-2011"
  | "sin-sello"
  | "moto-pre-2010"
  | "electrico";

type EpisodeStatus = "normal" | "alerta" | "preemergencia" | "emergencia";

export function RestriccionChecker() {
  const [digit, setDigit] = useState<number>(6);
  const [dayIndex, setDayIndex] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [vehicle, setVehicle] = useState<VehicleCategory>("cat-pre-2011");
  const [episode, setEpisode] = useState<EpisodeStatus>("normal");

  const evaluation = useMemo(() => {
    const dayRule = RESTRICCION_RM_SCHEDULE.find((r) => r.dayIndex === dayIndex)!;

    if (vehicle === "electrico") {
      return {
        restricted: false,
        title: "EXENTO DE RESTRICCIÓN VEHICULAR",
        detail:
          "Los vehículos eléctricos, híbridos enchufables y cero emisiones están exentos durante toda la temporada, incluso en episodios críticos.",
      };
    }

    if (vehicle === "cat-post-2011") {
      if (episode === "normal" || episode === "alerta") {
        return {
          restricted: false,
          title: "SIN RESTRICCIÓN PERMANENTE",
          detail: `Los vehículos con sello verde inscritos desde el 1 de septiembre de 2011 no tienen restricción permanente los días ${dayRule.dayName.toLowerCase()} en condición normal o de Alerta Ambiental.`,
        };
      }
      return {
        restricted: true,
        title: "VERIFICAR DÍGITOS ADICIONALES POR EPISODIO CRÍTICO",
        detail: `En ${
          episode === "emergencia" ? "Emergencia" : "Preemergencia"
        } Ambiental, la Delegación Presidencial RM y el MTT pueden aplicar dígitos adicionales a catalíticos o transporte de carga. Confirme la resolución diaria oficial del MTT.`,
      };
    }

    if (vehicle === "sin-sello") {
      const restricted = dayRule.sinSelloVerde.includes(digit);
      return {
        restricted,
        title: restricted
          ? `TIENE RESTRICCIÓN EL ${dayRule.dayName.toUpperCase()} (DÍGITO ${digit})`
          : `NO TIENE RESTRICCIÓN PERMANENTE EL ${dayRule.dayName.toUpperCase()}`,
        detail: restricted
          ? `Los vehículos sin sello verde terminados en ${dayRule.sinSelloVerde.join(
              ", "
            )} tienen prohibición de circular entre 07:30 y 21:00 horas en el anillo Américo Vespucio y fuera de él dentro de la provincia de Santiago, Puente Alto y San Bernardo.`
          : `Para vehículos sin sello verde el ${dayRule.dayName.toLowerCase()} rigen los dígitos ${dayRule.sinSelloVerde.join(
              ", "
            )}. Nota: en Preemergencia o Emergencia se agregan dígitos extra y prohibición total dentro del anillo Américo Vespucio.`,
      };
    }

    if (vehicle === "moto-pre-2010") {
      const restricted = dayRule.motosPre2010.includes(digit);
      return {
        restricted,
        title: restricted
          ? `TIENE RESTRICCIÓN EL ${dayRule.dayName.toUpperCase()} (DÍGITO ${digit})`
          : `SIN RESTRICCIÓN EL ${dayRule.dayName.toUpperCase()} (DÍGITO ${digit})`,
        detail: restricted
          ? `Motocicletas inscritas antes del 1 de septiembre de 2010 terminadas en ${dayRule.motosPre2010.join(
              " y "
            )} tienen restricción el ${dayRule.dayName.toLowerCase()} (07:30 a 21:00 h).`
          : `Para motocicletas anteriores a septiembre de 2010 el ${dayRule.dayName.toLowerCase()} los dígitos restringidos de referencia son ${dayRule.motosPre2010.join(
              " y "
            )}.`,
      };
    }

    const restricted = dayRule.cataliticosPre2011.includes(digit);
    return {
      restricted,
      title: restricted
        ? `TIENE RESTRICCIÓN EL ${dayRule.dayName.toUpperCase()} (DÍGITO ${digit})`
        : `NO TIENE RESTRICCIÓN PERMANENTE EL ${dayRule.dayName.toUpperCase()}`,
      detail: restricted
        ? `Vehículos catalíticos inscritos antes del 1 de septiembre de 2011 cuya patente termina en ${dayRule.cataliticosPre2011.join(
            " o "
          )} tienen restricción el ${dayRule.dayName.toLowerCase()} de 07:30 a 21:00 horas en la provincia de Santiago, Puente Alto y San Bernardo.`
        : `El ${dayRule.dayName.toLowerCase()} la restricción permanente de referencia aplica a los dígitos ${dayRule.cataliticosPre2011.join(
            " y "
          )}. Su dígito (${digit}) puede circular en días sin episodio crítico.`,
    };
  }, [digit, dayIndex, vehicle, episode]);

  return (
    <section className="panel" aria-labelledby="checker-rm-title">
      <div className="panel-header">
        <h2 id="checker-rm-title">Verificador Rápido por Patente (Santiago RM)</h2>
        <span className="tag tag--teal">Temporada 1 Mayo – 31 Agosto</span>
      </div>

      <div className="control-bar">
        <div className="field">
          <label htmlFor="rv-digit">Último dígito de la patente</label>
          <select
            id="rv-digit"
            value={digit}
            onChange={(e) => setDigit(Number(e.target.value))}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <option key={n} value={n}>
                Terminada en {n}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="rv-day">Día hábil (lunes a viernes)</label>
          <select
            id="rv-day"
            value={dayIndex}
            onChange={(e) => setDayIndex(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
          >
            {RESTRICCION_RM_SCHEDULE.map((r) => (
              <option key={r.dayIndex} value={r.dayIndex}>
                {r.dayName}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="rv-vehicle">Tipo de vehículo</label>
          <select
            id="rv-vehicle"
            value={vehicle}
            onChange={(e) => setVehicle(e.target.value as VehicleCategory)}
          >
            <option value="cat-pre-2011">Catalítico inscrito antes de Sept 2011</option>
            <option value="cat-post-2011">Catalítico inscrito desde Sept 2011</option>
            <option value="sin-sello">Sin sello verde</option>
            <option value="moto-pre-2010">Motocicleta inscrita antes de Sept 2010</option>
            <option value="electrico">Eléctrico / Cero emisiones</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="rv-episode">Episodio Ambiental RM</label>
          <select
            id="rv-episode"
            value={episode}
            onChange={(e) => setEpisode(e.target.value as EpisodeStatus)}
          >
            <option value="normal">Condición normal (Bueno / Regular)</option>
            <option value="alerta">Alerta Ambiental</option>
            <option value="preemergencia">Preemergencia Ambiental</option>
            <option value="emergencia">Emergencia Ambiental</option>
          </select>
        </div>
      </div>

      <div
        className={`answer-capsule ${evaluation.restricted ? "answer-capsule--alert" : ""}`}
        role="status"
        aria-live="polite"
      >
        <p>
          <strong>{evaluation.title}:</strong> {evaluation.detail}
        </p>
      </div>
    </section>
  );
}
