import { EventItem, EventStatus } from "@/features/events/data/events-mock";

interface MonthInfo {
  month: number;
  short: string;
}

const MONTH_MAP: Record<string, MonthInfo> = {
  jan: { month: 1, short: "JAN" },
  januari: { month: 1, short: "JAN" },
  feb: { month: 2, short: "FEB" },
  februari: { month: 2, short: "FEB" },
  pebruari: { month: 2, short: "FEB" },
  mar: { month: 3, short: "MAR" },
  maret: { month: 3, short: "MAR" },
  apr: { month: 4, short: "APR" },
  april: { month: 4, short: "APR" },
  mei: { month: 5, short: "MEI" },
  jun: { month: 6, short: "JUN" },
  juni: { month: 6, short: "JUN" },
  jul: { month: 7, short: "JUL" },
  juli: { month: 7, short: "JUL" },
  agu: { month: 8, short: "AGU" },
  agt: { month: 8, short: "AGU" },
  agustus: { month: 8, short: "AGU" },
  sep: { month: 9, short: "SEP" },
  sept: { month: 9, short: "SEP" },
  september: { month: 9, short: "SEP" },
  okt: { month: 10, short: "OKT" },
  oktober: { month: 10, short: "OKT" },
  nov: { month: 11, short: "NOV" },
  november: { month: 11, short: "NOV" },
  nopember: { month: 11, short: "NOV" },
  des: { month: 12, short: "DES" },
  desember: { month: 12, short: "DES" },
};

interface ParsedDateRange {
  startDay: number;
  startMonth: MonthInfo;
  startYear: number;
  startKey: string;
  endKey: string;
}

function toIsoDateKey(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isValidDayMonthYear(day: number, month: number, year: number): boolean {
  return (
    Number.isInteger(day) &&
    day >= 1 &&
    day <= 31 &&
    Number.isInteger(month) &&
    month >= 1 &&
    month <= 12 &&
    Number.isInteger(year) &&
    year >= 2000 &&
    year <= 2100
  );
}

/**
 * Mengurai format tanggal Indonesia seperti:
 * - "26 - 27 Desember 2026"
 * - "24–27 Desember 2026"
 * - "12 Desember 2026"
 * - "28 Desember 2026 - 2 Januari 2027"
 */
function parseIndonesianDateLabel(dateLabel: string): ParsedDateRange | null {
  const cleaned = dateLabel.trim();
  if (!cleaned) return null;

  // 1. Rentang lintas bulan (mis. "28 Desember 2026 - 2 Januari 2027")
  const crossMonthRegex =
    /(\d{1,2})\s+([a-zA-Z]+)(?:\s+(\d{4}))?\s*(?:-|–|—|s\.?d\.?|sampai)\s*(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})/i;
  const crossMatch = cleaned.match(crossMonthRegex);
  if (crossMatch) {
    const startDay = Number(crossMatch[1]);
    const startMonth = MONTH_MAP[crossMatch[2].toLowerCase()];
    const endDay = Number(crossMatch[4]);
    const endMonth = MONTH_MAP[crossMatch[5].toLowerCase()];
    const endYear = Number(crossMatch[6]);
    const startYear = crossMatch[3] ? Number(crossMatch[3]) : endYear;

    if (
      startMonth &&
      endMonth &&
      isValidDayMonthYear(startDay, startMonth.month, startYear) &&
      isValidDayMonthYear(endDay, endMonth.month, endYear)
    ) {
      const startKey = toIsoDateKey(startYear, startMonth.month, startDay);
      const endKey = toIsoDateKey(endYear, endMonth.month, endDay);
      return {
        startDay,
        startMonth,
        startYear,
        startKey,
        endKey: endKey >= startKey ? endKey : startKey,
      };
    }
  }

  // 2. Satu hari atau rentang dalam bulan sama (mis. "26 - 27 Desember 2026" / "12 Desember 2026")
  const sameMonthRegex =
    /(\d{1,2})(?:\s*(?:-|–|—|s\.?d\.?|sampai|,)\s*(\d{1,2}))?\s+([a-zA-Z]+)\s+(\d{4})/i;
  const sameMatch = cleaned.match(sameMonthRegex);
  if (sameMatch) {
    const startDay = Number(sameMatch[1]);
    const rawEndDay = sameMatch[2] ? Number(sameMatch[2]) : startDay;
    const monthInfo = MONTH_MAP[sameMatch[3].toLowerCase()];
    const year = Number(sameMatch[4]);

    if (monthInfo && isValidDayMonthYear(startDay, monthInfo.month, year)) {
      const endDay =
        isValidDayMonthYear(rawEndDay, monthInfo.month, year) &&
        rawEndDay >= startDay
          ? rawEndDay
          : startDay;

      return {
        startDay,
        startMonth: monthInfo,
        startYear: year,
        startKey: toIsoDateKey(year, monthInfo.month, startDay),
        endKey: toIsoDateKey(year, monthInfo.month, endDay),
      };
    }
  }

  return null;
}

/** Mendapatkan tanggal hari ini dalam format YYYY-MM-DD sesuai zona waktu WIB (Asia/Jakarta) */
export function getTodayWibDateKey(referenceDate: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(referenceDate);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/** Menyeragamkan format jam Indonesia (mis. "13:00 - 11.00 WIB" -> "13.00 – 11.00 WIB") */
export function normalizeIndonesianTimeLabel(rawTime: string): string {
  const trimmed = rawTime.trim();
  if (!trimmed) return "08.00 WIB – Selesai";
  return trimmed
    .replace(/\b(\d{1,2}):(\d{2})\b/g, "$1.$2")
    .replace(/\s+-\s+/g, " – ");
}

/**
 * Menyinkronkan badge tanggal (dayNumber, monthShort, year), format jam,
 * dan status acara secara deterministik berdasarkan dateLabel & waktu WIB.
 * Jika dateLabel berupa jadwal rutin non-tanggal (mis. "Setiap Ahad Pagi"),
 * nilai asli tetap dipertahankan.
 */
export function normalizeEventSchedule(
  event: EventItem,
  todayWibKey: string = getTodayWibDateKey()
): EventItem {
  const parsed = parseIndonesianDateLabel(event.dateLabel);
  const normalizedTime = normalizeIndonesianTimeLabel(event.timeLabel);

  if (!parsed) {
    return {
      ...event,
      timeLabel: normalizedTime,
    };
  }

  let computedStatus: EventStatus;
  if (todayWibKey < parsed.startKey) {
    computedStatus = "UPCOMING";
  } else if (todayWibKey > parsed.endKey) {
    computedStatus = "COMPLETED";
  } else {
    computedStatus = "ONGOING";
  }

  return {
    ...event,
    dayNumber: String(parsed.startDay).padStart(2, "0"),
    monthShort: parsed.startMonth.short,
    year: String(parsed.startYear),
    timeLabel: normalizedTime,
    status: computedStatus,
  };
}

export function normalizeEventsSchedule(
  events: EventItem[],
  referenceDate: Date = new Date()
): EventItem[] {
  const todayWibKey = getTodayWibDateKey(referenceDate);
  return events.map((event) => normalizeEventSchedule(event, todayWibKey));
}
