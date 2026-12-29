import { FieldError, ValidationError } from "@/shared/lib/errors";
import { NewsArticleItem, ArticleCategory } from "@/features/news/data/news-mock";
import { EventItem, EventStatus, EventAccent } from "@/features/events/data/events-mock";
import { normalizeEventSchedule } from "@/features/events/event-schedule";
import { GalleryPhotoItem } from "@/features/gallery/data/gallery-mock";
import {
  BidangDivisionItem,
  CardAccentTheme,
  PimpinanHarianMember,
} from "@/features/profile/data/structure-mock";
import {
  CabangItem,
  OfficerProfile,
  RantingBaseType,
  RantingItem,
  SubRegion,
} from "@/features/branches/data/branches-mock";
import { ORGANIZATION_PROFILE } from "@/features/profile/data/organization-mock";
import { LibraryItem } from "@/features/library/data/library-mock";

export type CmsSection =
  | "news"
  | "events"
  | "gallery"
  | "structure"
  | "branches"
  | "profile"
  | "library";

export interface GallerySectionData {
  driveUrl: string;
  photos: GalleryPhotoItem[];
}

export interface StructureSectionData {
  pimpinanHarian: {
    ketuaUmum: PimpinanHarianMember;
    sekretarisUmum: PimpinanHarianMember;
    bendahara1: PimpinanHarianMember;
    bendahara2: PimpinanHarianMember;
  };
  bidangList: BidangDivisionItem[];
}

export interface CmsStoreData {
  news: NewsArticleItem[];
  events: EventItem[];
  gallery: GallerySectionData;
  structure: StructureSectionData;
  branches: CabangItem[];
  profile: typeof ORGANIZATION_PROFILE;
  library: LibraryItem[];
  updatedAt: string;
}

const VALID_SECTIONS: CmsSection[] = [
  "news",
  "events",
  "gallery",
  "structure",
  "branches",
  "profile",
  "library",
];

const VALID_ARTICLE_CATEGORIES: ArticleCategory[] = [
  "Berita Daerah",
  "Opini Pelajar",
  "Rilis Pers",
];

const VALID_EVENT_STATUSES: EventStatus[] = ["UPCOMING", "ONGOING", "COMPLETED"];
const VALID_EVENT_ACCENTS: EventAccent[] = ["sky", "mint", "blue"];
const VALID_CARD_ACCENTS: CardAccentTheme[] = ["blue", "sky", "mint"];
const VALID_SUB_REGIONS: SubRegion[] = ["Sub Timur", "Sub Tengah", "Sub Selatan"];
const VALID_RANTING_TYPES: RantingBaseType[] = ["Sekolah", "Desa"];
const OFFICER_ROLES: OfficerProfile["role"][] = ["Ketua", "Sekretaris", "Bendahara"];

export function assertValidSection(raw: string): CmsSection {
  if (!VALID_SECTIONS.includes(raw as CmsSection)) {
    throw new ValidationError([
      { field: "section", message: `Modul konten "${raw}" tidak dikenali.` },
    ]);
  }
  return raw as CmsSection;
}

export function validateNewsList(raw: unknown): NewsArticleItem[] {
  if (!Array.isArray(raw)) {
    throw new ValidationError([
      { field: "data", message: "Format daftar berita harus berupa array." },
    ]);
  }

  const errors: FieldError[] = [];
  const cleaned: NewsArticleItem[] = raw.map((item, idx) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    const category = r.category as ArticleCategory;
    const author = typeof r.author === "string" ? r.author.trim() : "";
    const excerpt = typeof r.excerpt === "string" ? r.excerpt.trim() : "";
    const content = Array.isArray(r.content)
      ? r.content.map((p) => String(p).trim()).filter(Boolean)
      : [];

    if (!title) {
      errors.push({
        field: `news[${idx}].title`,
        message: "Judul berita wajib diisi.",
      });
    }
    if (!VALID_ARTICLE_CATEGORIES.includes(category)) {
      errors.push({
        field: `news[${idx}].category`,
        message: "Kategori berita tidak valid.",
      });
    }
    if (!author) {
      errors.push({
        field: `news[${idx}].author`,
        message: "Nama penulis wajib diisi.",
      });
    }
    if (!excerpt) {
      errors.push({
        field: `news[${idx}].excerpt`,
        message: "Ringkasan berita wajib diisi.",
      });
    }
    if (content.length === 0) {
      errors.push({
        field: `news[${idx}].content`,
        message: "Isi berita minimal 1 paragraf.",
      });
    }

    return {
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `news-${Date.now()}-${idx}`,
      title,
      slug:
        typeof r.slug === "string" && r.slug.trim()
          ? r.slug.trim()
          : toSlug(title),
      category,
      author,
      authorRole:
        typeof r.authorRole === "string" && r.authorRole.trim()
          ? r.authorRole.trim()
          : "PD IPM Kab. Pemalang",
      publishedAt:
        typeof r.publishedAt === "string" && r.publishedAt.trim()
          ? r.publishedAt.trim()
          : "Hari ini",
      readTime:
        typeof r.readTime === "string" && r.readTime.trim()
          ? r.readTime.trim()
          : "3 menit baca",
      featured: Boolean(r.featured),
      imageUrl:
        typeof r.imageUrl === "string" && r.imageUrl.trim()
          ? r.imageUrl.trim()
          : undefined,
      excerpt,
      content,
      accentFrom:
        typeof r.accentFrom === "string" && r.accentFrom.trim()
          ? r.accentFrom.trim()
          : "from-[#0c4a6e]",
      accentTo:
        typeof r.accentTo === "string" && r.accentTo.trim()
          ? r.accentTo.trim()
          : "to-[#0284c7]",
    };
  });

  if (errors.length > 0) throw new ValidationError(errors);
  return cleaned;
}

export function validateEventsList(raw: unknown): EventItem[] {
  if (!Array.isArray(raw)) {
    throw new ValidationError([
      { field: "data", message: "Format daftar agenda harus berupa array." },
    ]);
  }

  const errors: FieldError[] = [];
  const currentYear = String(new Date().getFullYear());

  const cleaned: EventItem[] = raw.map((item, idx) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    const bidang = typeof r.bidang === "string" ? r.bidang.trim() : "";
    const status = r.status as EventStatus;
    const dateLabel = typeof r.dateLabel === "string" ? r.dateLabel.trim() : "";
    const location = typeof r.location === "string" ? r.location.trim() : "";
    const accent = VALID_EVENT_ACCENTS.includes(r.accent as EventAccent)
      ? (r.accent as EventAccent)
      : "blue";

    if (!title) {
      errors.push({
        field: `events[${idx}].title`,
        message: "Judul agenda wajib diisi.",
      });
    }
    if (!bidang) {
      errors.push({
        field: `events[${idx}].bidang`,
        message: "Bidang penyelenggara wajib diisi.",
      });
    }
    if (!VALID_EVENT_STATUSES.includes(status)) {
      errors.push({
        field: `events[${idx}].status`,
        message: "Status agenda tidak valid.",
      });
    }
    if (!dateLabel) {
      errors.push({
        field: `events[${idx}].dateLabel`,
        message: "Tanggal agenda wajib diisi.",
      });
    }
    if (!location) {
      errors.push({
        field: `events[${idx}].location`,
        message: "Lokasi agenda wajib diisi.",
      });
    }

    const rundownHighlights = Array.isArray(r.rundownHighlights)
      ? r.rundownHighlights.map((x) => String(x).trim()).filter(Boolean)
      : [];

    const draft: EventItem = {
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `evt-${Date.now()}-${idx}`,
      title,
      slug:
        typeof r.slug === "string" && r.slug.trim()
          ? r.slug.trim()
          : toSlug(title),
      bidang,
      status,
      dayNumber:
        typeof r.dayNumber === "string" && r.dayNumber.trim()
          ? r.dayNumber.trim()
          : "01",
      monthShort:
        typeof r.monthShort === "string" && r.monthShort.trim()
          ? r.monthShort.trim().toUpperCase()
          : "JAN",
      year:
        typeof r.year === "string" && r.year.trim()
          ? r.year.trim()
          : currentYear,
      dateLabel,
      timeLabel:
        typeof r.timeLabel === "string" && r.timeLabel.trim()
          ? r.timeLabel.trim()
          : "08.00 WIB – Selesai",
      location,
      participantsTarget:
        typeof r.participantsTarget === "string" && r.participantsTarget.trim()
          ? r.participantsTarget.trim()
          : "Kader IPM se-Kabupaten Pemalang",
      summary:
        typeof r.summary === "string" && r.summary.trim()
          ? r.summary.trim()
          : `Agenda resmi ${bidang} PD IPM Kabupaten Pemalang.`,
      rundownHighlights:
        rundownHighlights.length > 0
          ? rundownHighlights
          : [
              "Pembukaan & Sambutan",
              "Sesi Inti Kegiatan",
              "Penutupan & Dokumentasi",
            ],
      accent,
    };

    return normalizeEventSchedule(draft);
  });

  if (errors.length > 0) throw new ValidationError(errors);
  return cleaned;
}

export function validateGallerySection(raw: unknown): GallerySectionData {
  if (!raw || typeof raw !== "object") {
    throw new ValidationError([
      { field: "data", message: "Format data galeri tidak valid." },
    ]);
  }

  const record = raw as Record<string, unknown>;
  const driveUrl =
    typeof record.driveUrl === "string" ? record.driveUrl.trim() : "";
  const rawPhotos = record.photos;

  const errors: FieldError[] = [];
  if (!driveUrl || !/^https?:\/\//i.test(driveUrl)) {
    errors.push({
      field: "driveUrl",
      message: "Tautan Google Drive harus diawali http:// atau https://.",
    });
  }

  if (!Array.isArray(rawPhotos)) {
    errors.push({
      field: "photos",
      message: "Daftar foto galeri harus berupa array.",
    });
    throw new ValidationError(errors);
  }

  const photos: GalleryPhotoItem[] = rawPhotos.map((item, idx) => {
    const r = (item ?? {}) as Record<string, unknown>;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    const dateLabel = typeof r.dateLabel === "string" ? r.dateLabel.trim() : "";
    const location = typeof r.location === "string" ? r.location.trim() : "";

    if (!title) {
      errors.push({
        field: `photos[${idx}].title`,
        message: "Judul foto wajib diisi.",
      });
    }

    return {
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `gal-${Date.now()}-${idx}`,
      title,
      dateLabel: dateLabel || "Desember 2026",
      location: location || "Kabupaten Pemalang",
      caption: typeof r.caption === "string" ? r.caption.trim() : "",
      imageUrl:
        typeof r.imageUrl === "string" && r.imageUrl.trim()
          ? r.imageUrl.trim()
          : undefined,
      gradient:
        typeof r.gradient === "string" && r.gradient.trim()
          ? r.gradient.trim()
          : "from-[#0c4a6e] via-[#0369a1] to-[#38bdf8]",
    };
  });

  if (errors.length > 0) throw new ValidationError(errors);
  return { driveUrl, photos };
}

export function validateStructureSection(raw: unknown): StructureSectionData {
  if (!raw || typeof raw !== "object") {
    throw new ValidationError([
      { field: "data", message: "Format data struktur pimpinan tidak valid." },
    ]);
  }

  const record = raw as Record<string, unknown>;
  const ph = record.pimpinanHarian as Record<string, unknown> | undefined;
  const rawBidang = record.bidangList;
  const errors: FieldError[] = [];

  if (!ph || typeof ph !== "object") {
    errors.push({
      field: "pimpinanHarian",
      message: "Data Pimpinan Harian wajib ada.",
    });
  }
  if (!Array.isArray(rawBidang) || rawBidang.length === 0) {
    errors.push({
      field: "bidangList",
      message: "Daftar bidang minimal berisi 1 bidang.",
    });
  }
  if (errors.length > 0) throw new ValidationError(errors);

  const normalizePimpinan = (
    key: "ketuaUmum" | "sekretarisUmum" | "bendahara1" | "bendahara2",
    defaultRole: string,
    defaultBackdrop: string,
    defaultBadge: PimpinanHarianMember["people"][number]["roleBadge"],
    defaultOrnament: PimpinanHarianMember["ornamentType"]
  ): PimpinanHarianMember => {
    const item = (ph?.[key] ?? {}) as Record<string, unknown>;
    const name = typeof item.name === "string" ? item.name.trim() : "";
    if (!name) {
      errors.push({
        field: `pimpinanHarian.${key}.name`,
        message: `Nama ${defaultRole} wajib diisi.`,
      });
    }

    const responsibilities = Array.isArray(item.responsibilities)
      ? item.responsibilities.map((r) => String(r).trim()).filter(Boolean)
      : [];

    const accent = VALID_CARD_ACCENTS.includes(item.accent as CardAccentTheme)
      ? (item.accent as CardAccentTheme)
      : "blue";

    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : key,
      roleTitle:
        typeof item.roleTitle === "string" && item.roleTitle.trim()
          ? item.roleTitle.trim()
          : defaultRole,
      backdropText:
        typeof item.backdropText === "string" && item.backdropText.trim()
          ? item.backdropText.trim().toUpperCase()
          : defaultBackdrop,
      name,
      photoPath:
        typeof item.photoPath === "string" ? item.photoPath.trim() : "",
      period:
        typeof item.period === "string" && item.period.trim()
          ? item.period.trim()
          : "Periode 2026–2028",
      accent,
      ornamentType: defaultOrnament,
      tagline:
        typeof item.tagline === "string" && item.tagline.trim()
          ? item.tagline.trim()
          : "PD IPM Kabupaten Pemalang",
      people: [{ name, roleBadge: defaultBadge }],
      responsibilities:
        responsibilities.length > 0
          ? responsibilities
          : ["Menjalankan amanah pimpinan PD IPM Kabupaten Pemalang."],
    };
  };

  const pimpinanHarian = {
    ketuaUmum: normalizePimpinan(
      "ketuaUmum",
      "Ketua Umum",
      "KETUM",
      "KETUA UMUM",
      "ketum"
    ),
    sekretarisUmum: normalizePimpinan(
      "sekretarisUmum",
      "Sekretaris Umum",
      "SEKRETARIS",
      "SEKRETARIS UMUM",
      "sekum"
    ),
    bendahara1: normalizePimpinan(
      "bendahara1",
      "Bendahara 1",
      "BENDAHARA",
      "BENDAHARA",
      "bendahara"
    ),
    bendahara2: normalizePimpinan(
      "bendahara2",
      "Bendahara 2",
      "BENDAHARA",
      "BENDAHARA",
      "bendahara"
    ),
  };

  const bidangList: BidangDivisionItem[] = (rawBidang as unknown[]).map(
    (b, idx) => {
      const item = (b ?? {}) as Record<string, unknown>;
      const shortTitle =
        typeof item.shortTitle === "string" ? item.shortTitle.trim() : "";
      const fullName =
        typeof item.fullName === "string" ? item.fullName.trim() : "";
      const ketuaBidang =
        typeof item.ketuaBidang === "string" ? item.ketuaBidang.trim() : "";
      const sekretarisBidang =
        typeof item.sekretarisBidang === "string"
          ? item.sekretarisBidang.trim()
          : "";

      if (!shortTitle) {
        errors.push({
          field: `bidangList[${idx}].shortTitle`,
          message: `Nama singkat bidang ke-${idx + 1} wajib diisi.`,
        });
      }
      if (!ketuaBidang) {
        errors.push({
          field: `bidangList[${idx}].ketuaBidang`,
          message: `Nama Ketua ${shortTitle || `Bidang ${idx + 1}`} wajib diisi.`,
        });
      }

      const anggota = Array.isArray(item.anggota)
        ? item.anggota.map((m) => String(m).trim()).filter(Boolean)
        : [];
      const programUnggulan = Array.isArray(item.programUnggulan)
        ? item.programUnggulan.map((p) => String(p).trim()).filter(Boolean)
        : [];

      return {
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `bidang-${idx + 1}`,
        order:
          typeof item.order === "string" && item.order.trim()
            ? item.order.trim()
            : String(idx + 1).padStart(2, "0"),
        shortTitle,
        backdropText:
          typeof item.backdropText === "string" && item.backdropText.trim()
            ? item.backdropText.trim().toUpperCase()
            : shortTitle.replace(/^bidang\s+/i, "").toUpperCase() || "BIDANG",
        fullName: fullName || shortTitle,
        photoPath:
          typeof item.photoPath === "string" ? item.photoPath.trim() : "",
        accent: VALID_CARD_ACCENTS.includes(item.accent as CardAccentTheme)
          ? (item.accent as CardAccentTheme)
          : "blue",
        ketuaBidang,
        sekretarisBidang: sekretarisBidang || "-",
        anggota,
        fokusGerakan:
          typeof item.fokusGerakan === "string" ? item.fokusGerakan.trim() : "",
        programUnggulan,
      };
    }
  );

  if (errors.length > 0) throw new ValidationError(errors);
  return { pimpinanHarian, bidangList };
}

export function validateBranchesList(raw: unknown): CabangItem[] {
  if (!Array.isArray(raw)) {
    throw new ValidationError([
      { field: "data", message: "Format data PC & PR harus berupa array." },
    ]);
  }

  const errors: FieldError[] = [];

  const normalizeOfficers = (rawOfficers: unknown): OfficerProfile[] => {
    const arr = Array.isArray(rawOfficers) ? rawOfficers : [];
    return OFFICER_ROLES.map((role) => {
      const found = arr.find(
        (o) =>
          o &&
          typeof o === "object" &&
          (o as Record<string, unknown>).role === role
      ) as Record<string, unknown> | undefined;

      const name =
        typeof found?.name === "string" && found.name.trim()
          ? found.name.trim()
          : `${role} IPM`;
      const photoPath =
        typeof found?.photoPath === "string" && found.photoPath.trim()
          ? found.photoPath.trim()
          : undefined;

      return { role, name, photoPath };
    });
  };

  const cleaned: CabangItem[] = raw.map((pc, idx) => {
    const r = (pc ?? {}) as Record<string, unknown>;
    const name = typeof r.name === "string" ? r.name.trim() : "";
    const kecamatan = typeof r.kecamatan === "string" ? r.kecamatan.trim() : "";
    const sub = VALID_SUB_REGIONS.includes(r.sub as SubRegion)
      ? (r.sub as SubRegion)
      : "Sub Tengah";

    if (!name) {
      errors.push({
        field: `branches[${idx}].name`,
        message: "Nama Pimpinan Cabang wajib diisi.",
      });
    }
    if (!kecamatan) {
      errors.push({
        field: `branches[${idx}].kecamatan`,
        message: `Nama kecamatan untuk ${name || "PC"} wajib diisi.`,
      });
    }

    const rawRantings = Array.isArray(r.rantings) ? r.rantings : [];
    const rantings: RantingItem[] = rawRantings.map((pr, rIdx) => {
      const prRec = (pr ?? {}) as Record<string, unknown>;
      const prName = typeof prRec.name === "string" ? prRec.name.trim() : "";
      if (!prName) {
        errors.push({
          field: `branches[${idx}].rantings[${rIdx}].name`,
          message: `Nama ranting ke-${rIdx + 1} pada ${name || "PC"} wajib diisi.`,
        });
      }

      return {
        id:
          typeof prRec.id === "string" && prRec.id.trim()
            ? prRec.id.trim()
            : `pr-${Date.now()}-${idx}-${rIdx}`,
        name: prName,
        baseType: VALID_RANTING_TYPES.includes(
          prRec.baseType as RantingBaseType
        )
          ? (prRec.baseType as RantingBaseType)
          : "Sekolah",
        period:
          typeof prRec.period === "string" && prRec.period.trim()
            ? prRec.period.trim()
            : "Periode 2026–2028",
        address:
          typeof prRec.address === "string" && prRec.address.trim()
            ? prRec.address.trim()
            : kecamatan || "Kabupaten Pemalang",
        whatsapp:
          typeof prRec.whatsapp === "string" && prRec.whatsapp.trim()
            ? prRec.whatsapp.replace(/[^0-9]/g, "")
            : undefined,
        catatanSingkat:
          typeof prRec.catatanSingkat === "string" && prRec.catatanSingkat.trim()
            ? prRec.catatanSingkat.trim()
            : undefined,
        pengurusUmum: normalizeOfficers(prRec.pengurusUmum),
      };
    });

    return {
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `pc-${Date.now()}-${idx}`,
      name,
      kecamatan,
      sub,
      status: r.status === "Konsolidasi" ? "Konsolidasi" : "Aktif",
      sekretariat:
        typeof r.sekretariat === "string" && r.sekretariat.trim()
          ? r.sekretariat.trim()
          : `Gedung Dakwah Muhammadiyah ${kecamatan}`,
      whatsapp:
        typeof r.whatsapp === "string" && r.whatsapp.trim()
          ? r.whatsapp.replace(/[^0-9]/g, "")
          : "6281234567890",
      skNumber:
        typeof r.skNumber === "string" && r.skNumber.trim()
          ? r.skNumber.trim()
          : "001-KEP/PD IPM-PML/2026",
      skPeriod:
        typeof r.skPeriod === "string" && r.skPeriod.trim()
          ? r.skPeriod.trim()
          : "Periode 2026–2028",
      skFileUrl:
        typeof r.skFileUrl === "string" && r.skFileUrl.trim()
          ? r.skFileUrl.trim()
          : undefined,
      bph: normalizeOfficers(r.bph),
      rantings,
    };
  });

  if (errors.length > 0) throw new ValidationError(errors);
  return cleaned;
}

export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 72);
}
