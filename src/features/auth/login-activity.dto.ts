import type { UserRole } from "@prisma/client";

export type LoginEventStatus = "SUCCESS" | "FAILED" | "LOGOUT";

export interface LoginActivityItem {
  id: string;
  status: LoginEventStatus;
  identifier: string;
  userId?: string;
  userName?: string;
  role?: UserRole;
  roleLabel?: string;
  reason?: string;
  ipAddress: string;
  deviceSummary: string;
  userAgent?: string;
  createdAt: string; // ISO string
}

export interface LoginActivitySummary {
  totalRecorded: number;
  successToday: number;
  failedToday: number;
  totalFailed: number;
  latestActiveUser: {
    userName: string;
    roleLabel: string;
    createdAt: string;
  } | null;
}

export const MAX_LOGIN_ACTIVITY_LOGS = 300;

/** Ringkas header User-Agent menjadi label perangkat & browser yang mudah dibaca */
export function summarizeUserAgent(rawUa: string | null): string {
  const ua = (rawUa ?? "").trim();
  if (!ua) return "Perangkat tidak dikenal";

  let browser = "Browser lain";
  if (/Edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

  let os = "OS lain";
  if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return `${browser} • ${os}`;
}

/** Hitung tanggal YYYY-MM-DD berdasarkan zona waktu WIB (Asia/Jakarta) */
function toWibDateKey(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(isoDate));
  } catch {
    return isoDate.slice(0, 10);
  }
}

export function buildLoginActivitySummary(
  items: LoginActivityItem[]
): LoginActivitySummary {
  const todayWib = toWibDateKey(new Date().toISOString());

  let successToday = 0;
  let failedToday = 0;
  let totalFailed = 0;
  let latestActiveUser: LoginActivitySummary["latestActiveUser"] = null;

  for (const item of items) {
    const isToday = toWibDateKey(item.createdAt) === todayWib;

    if (item.status === "SUCCESS") {
      if (isToday) successToday += 1;
      if (!latestActiveUser && item.userName) {
        latestActiveUser = {
          userName: item.userName,
          roleLabel: item.roleLabel || item.role || "Pengurus",
          createdAt: item.createdAt,
        };
      }
    } else if (item.status === "FAILED") {
      totalFailed += 1;
      if (isToday) failedToday += 1;
    }
  }

  return {
    totalRecorded: items.length,
    successToday,
    failedToday,
    totalFailed,
    latestActiveUser,
  };
}
