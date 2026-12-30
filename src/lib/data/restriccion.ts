export interface RestriccionDayRule {
  dayIndex: 1 | 2 | 3 | 4 | 5;
  dayName: string;
  cataliticosPre2011: number[];
  sinSelloVerde: number[];
  motosPre2010: number[];
}

/**
 * Calendario de referencia Restricción Vehicular Permanente RM (Plan de Prevención y
 * Descontaminación Atmosférica — PPDA Santiago, 1 de mayo al 31 de agosto, lunes a viernes
 * hábiles entre 07:30 y 21:00 horas, provincia de Santiago + San Bernardo y Puente Alto).
 * Nota: El Ministerio de Transportes y Telecomunicaciones (MTT) publica cada abril la
 * resolución exenta definitiva con la rotación anual de dígitos.
 */
export const RESTRICCION_RM_SCHEDULE: RestriccionDayRule[] = [
  {
    dayIndex: 1,
    dayName: "Lunes",
    cataliticosPre2011: [6, 7],
    sinSelloVerde: [2, 3, 4, 5],
    motosPre2010: [6, 7],
  },
  {
    dayIndex: 2,
    dayName: "Martes",
    cataliticosPre2011: [8, 9],
    sinSelloVerde: [6, 7, 8, 9],
    motosPre2010: [8, 9],
  },
  {
    dayIndex: 3,
    dayName: "Miércoles",
    cataliticosPre2011: [0, 1],
    sinSelloVerde: [0, 1, 2, 3],
    motosPre2010: [0, 1],
  },
  {
    dayIndex: 4,
    dayName: "Jueves",
    cataliticosPre2011: [2, 3],
    sinSelloVerde: [4, 5, 6, 7],
    motosPre2010: [2, 3],
  },
  {
    dayIndex: 5,
    dayName: "Viernes",
    cataliticosPre2011: [4, 5],
    sinSelloVerde: [8, 9, 0, 1],
    motosPre2010: [4, 5],
  },
];

export const RESTRICCION_RM_EXEMPTIONS = [
  "Vehículos eléctricos, híbridos enchufables y cero emisiones acreditados.",
  "Vehículos catalíticos inscritos a partir del 1 de septiembre de 2011 (en días sin episodio crítico).",
  "Transporte público de pasajeros (RED Movilidad, taxis, colectivos) y transporte escolar autorizado.",
  "Vehículos de emergencia (Ambulancias SAMU, Bomberos, Carabineros, PDI, Gendarmería).",
  "Vehículos acreditados para personas con discapacidad (Registro Nacional de la Discapacidad / Ley 20.422).",
  "Vehículos de salud pública, prensa acreditada y servicios básicos esenciales en turno.",
  "Sábados, domingos y feriados legales (la restricción permanente solo rige días hábiles).",
];

export const RESTRICCION_RM_ZONE_COMUNAS = [
  "Todas las 32 comunas de la Provincia de Santiago",
  "Puente Alto (Provincia de Cordillera)",
  "San Bernardo (Provincia de Maipo)",
];
