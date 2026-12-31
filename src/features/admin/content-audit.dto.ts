import type { UserRole } from "@prisma/client";

export type AuditModuleKey =
  | "news"
  | "events"
  | "gallery"
  | "structure"
  | "branches"
  | "profile"
  | "library"
  | "absensi";

export type AuditActionType = "CREATE" | "UPDATE" | "DELETE" | "MIXED";

export interface ContentAuditItem {
  id: string;
  module: AuditModuleKey;
  moduleLabel: string;
  action: AuditActionType;
  summary: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  actorRoleLabel: string;
  cleanedFilesCount: number;
  createdAt: string; // ISO string
}

export interface ContentAuditSummary {
  totalRecorded: number;
  changesToday: number;
  totalCleanedFiles: number;
  latestChange: {
    actorName: string;
    actorRoleLabel: string;
    moduleLabel: string;
    createdAt: string;
  } | null;
}

export const MAX_CONTENT_AUDIT_LOGS = 300;

export const AUDIT_MODULE_LABELS: Record<AuditModuleKey, string> = {
  news: "Berita & Opini",
  events: "Kalender Kegiatan",
  gallery: "Galeri & Drive",
  structure: "Struktur PD IPM",
  branches: "Data PC & PR",
  profile: "Profil Organisasi",
  library: "Perpustakaan",
  absensi: "Absensi Rapat",
};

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

export function buildContentAuditSummary(
  items: ContentAuditItem[]
): ContentAuditSummary {
  const todayWib = toWibDateKey(new Date().toISOString());
  let changesToday = 0;
  let totalCleanedFiles = 0;

  for (const item of items) {
    if (toWibDateKey(item.createdAt) === todayWib) {
      changesToday += 1;
    }
    totalCleanedFiles += item.cleanedFilesCount || 0;
  }

  const latest = items[0] ?? null;

  return {
    totalRecorded: items.length,
    changesToday,
    totalCleanedFiles,
    latestChange: latest
      ? {
          actorName: latest.actorName,
          actorRoleLabel: latest.actorRoleLabel,
          moduleLabel: latest.moduleLabel,
          createdAt: latest.createdAt,
        }
      : null,
  };
}

function getRecordKey(item: unknown, fallbackIndex: number): string {
  if (!item || typeof item !== "object") return `idx-${fallbackIndex}`;
  const r = item as Record<string, unknown>;
  for (const field of ["id", "slug", "name", "title"]) {
    const val = r[field];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return `idx-${fallbackIndex}`;
}

function getRecordLabel(item: unknown): string {
  if (!item || typeof item !== "object") return "";
  const r = item as Record<string, unknown>;
  for (const field of ["title", "name", "caption", "slug"]) {
    const val = r[field];
    if (typeof val === "string" && val.trim()) {
      return val.trim().slice(0, 60);
    }
  }
  return "";
}

function formatLabelPreview(labels: string[]): string {
  const clean = labels.filter(Boolean).slice(0, 2);
  if (clean.length === 0) return "";
  return ` (${clean.map((l) => `"${l}"`).join(", ")})`;
}

/** Hitung ringkasan otomatis perubahan array (tambah / ubah / hapus) */
function summarizeArrayDiff(
  prevArr: unknown[],
  nextArr: unknown[],
  unitLabel: string
): { action: AuditActionType; summary: string } {
  const prevMap = new Map<string, { raw: unknown; serialized: string }>();
  prevArr.forEach((item, idx) => {
    prevMap.set(getRecordKey(item, idx), {
      raw: item,
      serialized: JSON.stringify(item),
    });
  });

  const nextMap = new Map<string, { raw: unknown; serialized: string }>();
  nextArr.forEach((item, idx) => {
    nextMap.set(getRecordKey(item, idx), {
      raw: item,
      serialized: JSON.stringify(item),
    });
  });

  const addedLabels: string[] = [];
  const updatedLabels: string[] = [];
  const removedLabels: string[] = [];

  for (const [key, nextEntry] of nextMap.entries()) {
    const prevEntry = prevMap.get(key);
    if (!prevEntry) {
      addedLabels.push(getRecordLabel(nextEntry.raw));
    } else if (prevEntry.serialized !== nextEntry.serialized) {
      updatedLabels.push(getRecordLabel(nextEntry.raw));
    }
  }

  for (const [key, prevEntry] of prevMap.entries()) {
    if (!nextMap.has(key)) {
      removedLabels.push(getRecordLabel(prevEntry.raw));
    }
  }

  const parts: string[] = [];
  if (addedLabels.length > 0) {
    parts.push(
      `Menambah ${addedLabels.length} ${unitLabel}${formatLabelPreview(addedLabels)}`
    );
  }
  if (updatedLabels.length > 0) {
    parts.push(
      `Mengubah ${updatedLabels.length} ${unitLabel}${formatLabelPreview(updatedLabels)}`
    );
  }
  if (removedLabels.length > 0) {
    parts.push(
      `Menghapus ${removedLabels.length} ${unitLabel}${formatLabelPreview(removedLabels)}`
    );
  }

  const activeKinds = [
    addedLabels.length > 0,
    updatedLabels.length > 0,
    removedLabels.length > 0,
  ].filter(Boolean).length;

  let action: AuditActionType = "UPDATE";
  if (activeKinds > 1) action = "MIXED";
  else if (addedLabels.length > 0) action = "CREATE";
  else if (removedLabels.length > 0) action = "DELETE";

  if (parts.length === 0) {
    return {
      action: "UPDATE",
      summary: `Menyimpan ulang ${nextArr.length} ${unitLabel} (tanpa perubahan isi)`,
    };
  }

  return { action, summary: parts.join(" • ") };
}

export function buildAuditDiff(
  module: AuditModuleKey,
  previousData: unknown,
  nextData: unknown
): { action: AuditActionType; summary: string } {
  const unitLabels: Partial<Record<AuditModuleKey, string>> = {
    news: "artikel",
    events: "kegiatan",
    branches: "cabang PC/PR",
    library: "koleksi pustaka",
    absensi: "sesi rapat",
  };

  if (Array.isArray(nextData)) {
    const prevArr = Array.isArray(previousData) ? previousData : [];
    return summarizeArrayDiff(prevArr, nextData, unitLabels[module] ?? "item");
  }

  if (module === "gallery" && nextData && typeof nextData === "object") {
    const prevObj = (previousData ?? {}) as {
      photos?: unknown[];
      driveUrl?: string;
    };
    const nextObj = nextData as { photos?: unknown[]; driveUrl?: string };
    const photoDiff = summarizeArrayDiff(
      Array.isArray(prevObj.photos) ? prevObj.photos : [],
      Array.isArray(nextObj.photos) ? nextObj.photos : [],
      "foto galeri"
    );
    const driveChanged =
      (prevObj.driveUrl ?? "") !== (nextObj.driveUrl ?? "");
    if (driveChanged && photoDiff.summary.includes("tanpa perubahan isi")) {
      return {
        action: "UPDATE",
        summary: "Memperbarui tautan Google Drive galeri",
      };
    }
    return {
      action: photoDiff.action,
      summary: driveChanged
        ? `${photoDiff.summary} • Tautan Drive diperbarui`
        : photoDiff.summary,
    };
  }

  if (module === "structure") {
    return {
      action: "UPDATE",
      summary: "Memperbarui susunan Pimpinan Harian / Bidang PD IPM",
    };
  }

  if (module === "profile") {
    return {
      action: "UPDATE",
      summary: "Memperbarui informasi Profil Organisasi",
    };
  }

  return {
    action: "UPDATE",
    summary: `Memperbarui data ${AUDIT_MODULE_LABELS[module]}`,
  };
}
