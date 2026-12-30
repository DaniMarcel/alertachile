import holidays2026Snapshot from "./snapshots/holidays-2026.json";
import holidays2027Snapshot from "./snapshots/holidays-2027.json";
import { fetchWithFallback } from "./fetcher";
import type { DataEnvelope, HolidayItem, LongWeekendItem } from "./types";
import {
  diffCalendarDays,
  getChileTodayIso,
  getWeekdayIndex,
  getWeekdayNameEs,
  slugify,
} from "../utils/slug";

interface RawBoostrHoliday {
  date: string;
  title: string;
  type: string;
  inalienable: boolean;
  extra: string;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

function normalizeHolidays(rawList: RawBoostrHoliday[], year: number): HolidayItem[] {
  const seen = new Map<string, number>();
  return rawList
    .map((h) => {
      const baseSlug = slugify(h.title);
      const count = seen.get(baseSlug) ?? 0;
      seen.set(baseSlug, count + 1);
      const slug = count === 0 ? baseSlug : `${baseSlug}-${h.date.slice(5)}`;
      return {
        date: h.date,
        year,
        slug,
        title: h.title,
        type: h.type || "Civil",
        inalienable: Boolean(h.inalienable),
        extra: h.extra || h.type || "Civil",
        weekday: getWeekdayNameEs(h.date),
        weekdayIndex: getWeekdayIndex(h.date),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

const fallback2026 = normalizeHolidays(holidays2026Snapshot.data as RawBoostrHoliday[], 2026);
const fallback2027 = normalizeHolidays(holidays2027Snapshot.data as RawBoostrHoliday[], 2027);

export function getSnapshotHolidays(year: 2026 | 2027): HolidayItem[] {
  return year === 2026 ? fallback2026 : fallback2027;
}

export async function getHolidaysByYear(year: 2026 | 2027): Promise<DataEnvelope<HolidayItem[]>> {
  const snapshot = year === 2026 ? holidays2026Snapshot : holidays2027Snapshot;
  const fallback = year === 2026 ? fallback2026 : fallback2027;
  const url = `https://api.boostr.cl/holidays/${year}.json`;

  return fetchWithFallback<{ data: RawBoostrHoliday[] }, HolidayItem[]>({
    url,
    revalidate: 86400,
    sourceName: `Calendario Oficial Feriados Chile ${year} (Ley 19.973 vía Boostr)`,
    sourceUrl: url,
    validate: (raw): raw is { data: RawBoostrHoliday[] } =>
      Boolean(
        raw &&
          typeof raw === "object" &&
          Array.isArray((raw as { data?: unknown }).data) &&
          (raw as { data: unknown[] }).data.length >= 10
      ),
    transform: (raw) => normalizeHolidays(raw.data, year),
    fallbackData: fallback,
    fallbackFetchedAt: snapshot.fetchedAt,
  });
}

export async function getAllHolidays2026And2027(): Promise<{
  holidays2026: HolidayItem[];
  holidays2027: HolidayItem[];
  all: HolidayItem[];
  meta: DataEnvelope<HolidayItem[]>["meta"];
}> {
  const [res26, res27] = await Promise.all([
    getHolidaysByYear(2026),
    getHolidaysByYear(2027),
  ]);

  return {
    holidays2026: res26.data,
    holidays2027: res27.data,
    all: [...res26.data, ...res27.data].sort((a, b) => a.date.localeCompare(b.date)),
    meta: res27.meta,
  };
}

export function getNextHoliday(
  holidays: HolidayItem[],
  todayIso: string = getChileTodayIso()
): { holiday: HolidayItem; daysUntil: number } | null {
  const next = holidays.find((h) => h.date >= todayIso);
  if (!next) return null;
  return {
    holiday: next,
    daysUntil: diffCalendarDays(todayIso, next.date),
  };
}

export function computeLongWeekends(holidays: HolidayItem[]): LongWeekendItem[] {
  const results: LongWeekendItem[] = [];
  const holidayDates = new Set(holidays.map((h) => h.date));
  const consumed = new Set<string>();

  for (const h of holidays) {
    if (consumed.has(h.date)) continue;
    const dow = h.weekdayIndex; // 0 Sun, 1 Mon, 2 Tue, 3 Wed, 4 Thu, 5 Fri, 6 Sat

    if (dow === 5) {
      // Friday holiday -> Fri-Sun (or longer if Thu or Mon is also holiday)
      let start = h.date;
      let end = addDaysIso(h.date, 2);
      const slugs = [h.slug];
      consumed.add(h.date);

      const prevThu = addDaysIso(h.date, -1);
      if (holidayDates.has(prevThu)) {
        start = prevThu;
        consumed.add(prevThu);
      }
      const sat = addDaysIso(h.date, 1);
      const sun = addDaysIso(h.date, 2);
      const mon = addDaysIso(h.date, 3);
      if (holidayDates.has(sat)) {
        const satH = holidays.find((x) => x.date === sat);
        if (satH) slugs.push(satH.slug);
        consumed.add(sat);
      }
      if (holidayDates.has(sun)) {
        const sunH = holidays.find((x) => x.date === sun);
        if (sunH) slugs.push(sunH.slug);
        consumed.add(sun);
      }
      if (holidayDates.has(mon)) {
        end = mon;
        const monH = holidays.find((x) => x.date === mon);
        if (monH) slugs.push(monH.slug);
        consumed.add(mon);
      }

      const days = diffCalendarDays(start, end) + 1;
      results.push({
        title: h.title,
        startDate: start,
        endDate: end,
        days,
        kind: "Fin de semana largo",
        holidaySlugs: slugs,
        note:
          days >= 4
            ? `Descanso extendido de ${days} días consecutivos.`
            : "Feriado en día viernes: fin de semana largo de 3 días (viernes a domingo).",
      });
    } else if (dow === 1) {
      // Monday holiday -> Sat-Mon
      const start = addDaysIso(h.date, -2);
      const end = h.date;
      const slugs = [h.slug];
      consumed.add(h.date);
      const sun = addDaysIso(h.date, -1);
      if (holidayDates.has(sun)) {
        const sunH = holidays.find((x) => x.date === sun);
        if (sunH) slugs.unshift(sunH.slug);
        consumed.add(sun);
      }
      const days = diffCalendarDays(start, end) + 1;
      results.push({
        title: h.title,
        startDate: start,
        endDate: end,
        days,
        kind: "Fin de semana largo",
        holidaySlugs: slugs,
        note: "Feriado en día lunes: fin de semana largo de 3 días (sábado a lunes).",
      });
    } else if (dow === 4) {
      // Thursday holiday -> potential Friday sandwich unless Friday is also a holiday
      const fri = addDaysIso(h.date, 1);
      if (!holidayDates.has(fri)) {
        consumed.add(h.date);
        results.push({
          title: h.title,
          startDate: h.date,
          endDate: addDaysIso(h.date, 3),
          days: 4,
          kind: "Posible día sándwich",
          holidaySlugs: [h.slug],
          note: "Feriado en día jueves: pidiendo el viernes libre (día sándwich) se obtienen 4 días seguidos.",
        });
      }
    } else if (dow === 2) {
      // Tuesday holiday -> potential Monday sandwich unless Monday is also a holiday
      const mon = addDaysIso(h.date, -1);
      if (!holidayDates.has(mon)) {
        consumed.add(h.date);
        results.push({
          title: h.title,
          startDate: addDaysIso(h.date, -3),
          endDate: h.date,
          days: 4,
          kind: "Posible día sándwich",
          holidaySlugs: [h.slug],
          note: "Feriado en día martes: pidiendo el lunes libre (día sándwich) se logran 4 días seguidos.",
        });
      }
    }
  }

  return results.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function countBusinessDaysChile(
  startIso: string,
  endIso: string,
  holidayDates: Set<string>,
  includeSaturdays = false
): {
  totalCalendarDays: number;
  businessDays: number;
  weekendDays: number;
  holidaysInRange: string[];
} {
  if (!startIso || !endIso || endIso < startIso) {
    return {
      totalCalendarDays: 0,
      businessDays: 0,
      weekendDays: 0,
      holidaysInRange: [],
    };
  }

  const totalCalendarDays = diffCalendarDays(startIso, endIso) + 1;
  let businessDays = 0;
  let weekendDays = 0;
  const holidaysInRange: string[] = [];

  for (let i = 0; i < totalCalendarDays; i++) {
    const current = addDaysIso(startIso, i);
    const dow = getWeekdayIndex(current);
    const isWeekend = dow === 0 || (!includeSaturdays && dow === 6);
    const isHoliday = holidayDates.has(current);

    if (isHoliday) {
      holidaysInRange.push(current);
    }

    if (isWeekend) {
      weekendDays += 1;
    } else if (!isHoliday) {
      businessDays += 1;
    }
  }

  return {
    totalCalendarDays,
    businessDays,
    weekendDays,
    holidaysInRange,
  };
}
