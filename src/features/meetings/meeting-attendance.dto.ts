import { FieldError, ValidationError } from "@/shared/lib/errors";

export type AttendanceStatus = "HADIR" | "IZIN" | "SAKIT" | "ALFA";

export type MeetingCategory =
  | "Rapat Pleno"
  | "Rapat BPH"
  | "Rapat Koordinasi"
  | "Rapat Kerja"
  | "Rapat Bidang"
  | "Lainnya";

export interface MeetingAttendee {
  id: string;
  name: string;
  division: string;
  role: string;
  status: AttendanceStatus;
  note?: string;
}

export interface MeetingSessionItem {
  id: string;
  title: string;
  category: MeetingCategory;
  meetingDate: string; // YYYY-MM-DD
  timeLabel: string;
  location: string;
  notes?: string;
  attendees: MeetingAttendee[];
  updatedAt: string;
  updatedByName?: string;
}

export interface RosterPresetItem {
  name: string;
  division: string;
  role: string;
}

export interface CumulativeAttendanceRow {
  key: string;
  name: string;
  division: string;
  role: string;
  totalMeetings: number;
  hadir: number;
  izin: number;
  sakit: number;
  alfa: number;
  attendancePct: number;
}

export const MEETING_CATEGORIES: MeetingCategory[] = [
  "Rapat Pleno",
  "Rapat BPH",
  "Rapat Koordinasi",
  "Rapat Kerja",
  "Rapat Bidang",
  "Lainnya",
];

export const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  "HADIR",
  "IZIN",
  "SAKIT",
  "ALFA",
];

/** Hitung rekap kehadiran kumulatif per pengurus lintas sesi rapat */
export function buildCumulativeAttendance(
  sessions: MeetingSessionItem[]
): CumulativeAttendanceRow[] {
  const map = new Map<string, CumulativeAttendanceRow>();

  for (const session of sessions) {
    const seenInSession = new Set<string>();

    for (const att of session.attendees) {
      const cleanName = att.name.trim();
      if (!cleanName) continue;

      const key = cleanName.toLowerCase();
      if (seenInSession.has(key)) continue;
      seenInSession.add(key);

      let entry = map.get(key);
      if (!entry) {
        entry = {
          key,
          name: cleanName,
          division: att.division.trim() || "PD IPM Pemalang",
          role: att.role.trim() || "Pengurus",
          totalMeetings: 0,
          hadir: 0,
          izin: 0,
          sakit: 0,
          alfa: 0,
          attendancePct: 0,
        };
        map.set(key, entry);
      }

      entry.totalMeetings += 1;
      if (att.status === "HADIR") entry.hadir += 1;
      else if (att.status === "IZIN") entry.izin += 1;
      else if (att.status === "SAKIT") entry.sakit += 1;
      else entry.alfa += 1;
    }
  }

  const rows = Array.from(map.values()).map((row) => ({
    ...row,
    attendancePct:
      row.totalMeetings > 0
        ? Math.round((row.hadir / row.totalMeetings) * 100)
        : 0,
  }));

  rows.sort((a, b) => {
    if (b.attendancePct !== a.attendancePct) {
      return b.attendancePct - a.attendancePct;
    }
    if (b.hadir !== a.hadir) return b.hadir - a.hadir;
    return a.name.localeCompare(b.name, "id");
  });

  return rows;
}

export function validateMeetingSessions(
  raw: unknown,
  actorName?: string
): MeetingSessionItem[] {
  if (!Array.isArray(raw)) {
    throw new ValidationError([
      {
        field: "data",
        message: "Format daftar absensi rapat harus berupa array.",
      },
    ]);
  }

  const errors: FieldError[] = [];
  const nowIso = new Date().toISOString();

  const cleaned: MeetingSessionItem[] = raw.map((item, idx) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    const meetingDate =
      typeof r.meetingDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(r.meetingDate.trim())
        ? r.meetingDate.trim()
        : "";
    const location = typeof r.location === "string" ? r.location.trim() : "";
    const category = MEETING_CATEGORIES.includes(r.category as MeetingCategory)
      ? (r.category as MeetingCategory)
      : "Rapat Pleno";

    if (!title) {
      errors.push({
        field: `meetings[${idx}].title`,
        message: "Judul rapat wajib diisi.",
      });
    }
    if (!meetingDate) {
      errors.push({
        field: `meetings[${idx}].meetingDate`,
        message: "Tanggal rapat wajib diisi dengan format YYYY-MM-DD.",
      });
    }

    const rawAttendees = Array.isArray(r.attendees) ? r.attendees : [];
    const attendees: MeetingAttendee[] = [];

    for (let aIdx = 0; aIdx < rawAttendees.length; aIdx += 1) {
      const a = (rawAttendees[aIdx] ?? {}) as Record<string, unknown>;
      const name = typeof a.name === "string" ? a.name.trim() : "";
      if (!name) continue;

      const status = ATTENDANCE_STATUSES.includes(a.status as AttendanceStatus)
        ? (a.status as AttendanceStatus)
        : "ALFA";

      const note =
        typeof a.note === "string" && a.note.trim() ? a.note.trim() : undefined;

      attendees.push({
        id:
          typeof a.id === "string" && a.id.trim()
            ? a.id.trim()
            : `att-${Date.now()}-${idx}-${aIdx}`,
        name,
        division:
          typeof a.division === "string" && a.division.trim()
            ? a.division.trim()
            : "PD IPM Pemalang",
        role:
          typeof a.role === "string" && a.role.trim()
            ? a.role.trim()
            : "Pengurus",
        status,
        ...(note ? { note } : {}),
      });
    }

    return {
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `rapat-${Date.now()}-${idx}`,
      title,
      category,
      meetingDate: meetingDate || nowIso.slice(0, 10),
      timeLabel:
        typeof r.timeLabel === "string" && r.timeLabel.trim()
          ? r.timeLabel.trim()
          : "15.30 WIB – Selesai",
      location: location || "Gedung Dakwah Muhammadiyah Pemalang",
      notes:
        typeof r.notes === "string" && r.notes.trim()
          ? r.notes.trim()
          : undefined,
      attendees,
      updatedAt:
        typeof r.updatedAt === "string" && r.updatedAt.trim()
          ? r.updatedAt.trim()
          : nowIso,
      updatedByName:
        actorName ||
        (typeof r.updatedByName === "string" && r.updatedByName.trim()
          ? r.updatedByName.trim()
          : undefined),
    };
  });

  if (errors.length > 0) throw new ValidationError(errors);

  // Urutkan rapat terbaru di paling atas
  cleaned.sort((a, b) => b.meetingDate.localeCompare(a.meetingDate));
  return cleaned;
}
