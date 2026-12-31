import fs from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { CmsSection, CmsStoreData } from "@/features/admin/content.dto";
import { NEWS_ARTICLES } from "@/features/news/data/news-mock";
import { EVENTS_DATA } from "@/features/events/data/events-mock";
import {
  GALLERY_DRIVE_URL,
  GALLERY_PHOTOS,
} from "@/features/gallery/data/gallery-mock";
import {
  BIDANG_LIST,
  PIMPINAN_HARIAN,
} from "@/features/profile/data/structure-mock";
import { CABANG_DATA } from "@/features/branches/data/branches-mock";
import { ORGANIZATION_PROFILE } from "@/features/profile/data/organization-mock";
import { LIBRARY_ITEMS } from "@/features/library/data/library-mock";
import { AppError } from "@/shared/lib/errors";
import { prisma } from "@/shared/lib/prisma";

const LEGACY_STORE_PATH = path.join(process.cwd(), "data", "cms-store.json");

export const SECTION_KEYS: Record<CmsSection, string> = {
  news: "cms_news",
  events: "cms_events",
  gallery: "cms_gallery",
  structure: "cms_structure",
  branches: "cms_branches",
  profile: "cms_profile",
  library: "cms_library",
};

const ALL_SECTIONS: CmsSection[] = [
  "news",
  "events",
  "gallery",
  "structure",
  "branches",
  "profile",
  "library",
];

function createDefaultSeed(): CmsStoreData {
  return {
    news: NEWS_ARTICLES,
    events: EVENTS_DATA,
    gallery: {
      driveUrl: GALLERY_DRIVE_URL,
      photos: GALLERY_PHOTOS,
    },
    structure: {
      pimpinanHarian: PIMPINAN_HARIAN,
      bidangList: BIDANG_LIST,
    },
    branches: CABANG_DATA,
    profile: ORGANIZATION_PROFILE,
    library: LIBRARY_ITEMS,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Pastikan field baru pada profil (sambutan Ketum & 3 pilar) tetap terisi
 * dengan nilai bawaan saat membaca snapshot lama dari PostgreSQL Supabase.
 */
function normalizeProfile(raw: unknown): CmsStoreData["profile"] {
  const saved =
    raw && typeof raw === "object"
      ? (raw as Partial<CmsStoreData["profile"]>)
      : {};

  return {
    ...ORGANIZATION_PROFILE,
    ...saved,
    greetingStickerTop:
      typeof saved.greetingStickerTop === "string" &&
      saved.greetingStickerTop.trim()
        ? saved.greetingStickerTop
        : ORGANIZATION_PROFILE.greetingStickerTop,
    greetingIntro:
      typeof saved.greetingIntro === "string" && saved.greetingIntro.trim()
        ? saved.greetingIntro
        : ORGANIZATION_PROFILE.greetingIntro,
    greetingQuote:
      typeof saved.greetingQuote === "string" && saved.greetingQuote.trim()
        ? saved.greetingQuote
        : ORGANIZATION_PROFILE.greetingQuote,
    greetingPillars:
      Array.isArray(saved.greetingPillars) && saved.greetingPillars.length > 0
        ? saved.greetingPillars
        : ORGANIZATION_PROFILE.greetingPillars,
  };
}

async function readLegacyOrDefaultSeed(): Promise<CmsStoreData> {
  const defaults = createDefaultSeed();
  try {
    const raw = await fs.readFile(LEGACY_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<CmsStoreData>;
    return {
      ...defaults,
      ...parsed,
      profile: normalizeProfile(parsed.profile),
      library: Array.isArray(parsed.library) ? parsed.library : LIBRARY_ITEMS,
    };
  } catch {
    return defaults;
  }
}

export interface SectionWithMeta<K extends CmsSection> {
  data: CmsStoreData[K];
  updatedAt: string;
}

export interface UpdatedSectionResult<K extends CmsSection> {
  data: CmsStoreData[K];
  previousData: CmsStoreData[K] | null;
  updatedAt: string;
}

export class ContentRepository {
  async readStore(): Promise<CmsStoreData> {
    const keys = ALL_SECTIONS.map((s) => SECTION_KEYS[s]);
    const rows = await prisma.cmsSnapshot.findMany({
      where: { key: { in: keys } },
    });

    const rowMap = new Map(rows.map((r) => [r.key, r]));
    const missingSections = ALL_SECTIONS.filter(
      (section) => !rowMap.has(SECTION_KEYS[section])
    );

    if (missingSections.length > 0) {
      const seed = await readLegacyOrDefaultSeed();
      for (const section of missingSections) {
        const saved = await prisma.cmsSnapshot.upsert({
          where: { key: SECTION_KEYS[section] },
          update: {},
          create: {
            key: SECTION_KEYS[section],
            payload: seed[section] as unknown as Prisma.InputJsonValue,
          },
        });
        rowMap.set(saved.key, saved);
      }
    }

    const latestTimestamp = Array.from(rowMap.values()).reduce<number>(
      (max, row) => Math.max(max, row.updatedAt.getTime()),
      0
    );

    return {
      news: rowMap.get(SECTION_KEYS.news)
        ?.payload as unknown as CmsStoreData["news"],
      events: rowMap.get(SECTION_KEYS.events)
        ?.payload as unknown as CmsStoreData["events"],
      gallery: rowMap.get(SECTION_KEYS.gallery)
        ?.payload as unknown as CmsStoreData["gallery"],
      structure: rowMap.get(SECTION_KEYS.structure)
        ?.payload as unknown as CmsStoreData["structure"],
      branches: rowMap.get(SECTION_KEYS.branches)
        ?.payload as unknown as CmsStoreData["branches"],
      profile: normalizeProfile(rowMap.get(SECTION_KEYS.profile)?.payload),
      library:
        (rowMap.get(SECTION_KEYS.library)
          ?.payload as unknown as CmsStoreData["library"]) ?? LIBRARY_ITEMS,
      updatedAt:
        latestTimestamp > 0
          ? new Date(latestTimestamp).toISOString()
          : new Date().toISOString(),
    };
  }

  async getSectionWithMeta<K extends CmsSection>(
    section: K
  ): Promise<SectionWithMeta<K>> {
    const key = SECTION_KEYS[section];
    const existing = await prisma.cmsSnapshot.findUnique({ where: { key } });

    if (existing) {
      const data =
        section === "profile"
          ? (normalizeProfile(existing.payload) as CmsStoreData[K])
          : (existing.payload as unknown as CmsStoreData[K]);
      return {
        data,
        updatedAt: existing.updatedAt.toISOString(),
      };
    }

    const seed = await readLegacyOrDefaultSeed();
    const saved = await prisma.cmsSnapshot.upsert({
      where: { key },
      update: {},
      create: {
        key,
        payload: seed[section] as unknown as Prisma.InputJsonValue,
      },
    });

    const data =
      section === "profile"
        ? (normalizeProfile(saved.payload) as CmsStoreData[K])
        : (saved.payload as unknown as CmsStoreData[K]);
    return {
      data,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }

  async getSection<K extends CmsSection>(section: K): Promise<CmsStoreData[K]> {
    const result = await this.getSectionWithMeta(section);
    return result.data;
  }

  async updateSectionWithMeta<K extends CmsSection>(
    section: K,
    payload: CmsStoreData[K],
    expectedUpdatedAt?: string
  ): Promise<UpdatedSectionResult<K>> {
    const key = SECTION_KEYS[section];
    const existing = await prisma.cmsSnapshot.findUnique({ where: { key } });

    // Proteksi bentrok edit bersamaan (optimistic concurrency)
    if (
      expectedUpdatedAt &&
      existing &&
      existing.updatedAt.toISOString() !== expectedUpdatedAt
    ) {
      throw new AppError(
        "Data pada modul ini baru saja diubah oleh pengurus lain. Muat ulang data terbaru terlebih dahulu agar perubahan tidak saling menimpa.",
        "CONTENT_CONFLICT",
        409,
        true
      );
    }

    const previousData = existing
      ? section === "profile"
        ? (normalizeProfile(existing.payload) as CmsStoreData[K])
        : (existing.payload as unknown as CmsStoreData[K])
      : null;

    const valueToStore =
      section === "profile" ? normalizeProfile(payload) : payload;

    const saved = await prisma.cmsSnapshot.upsert({
      where: { key },
      update: {
        payload: valueToStore as unknown as Prisma.InputJsonValue,
      },
      create: {
        key,
        payload: valueToStore as unknown as Prisma.InputJsonValue,
      },
    });

    const data =
      section === "profile"
        ? (normalizeProfile(saved.payload) as CmsStoreData[K])
        : (saved.payload as unknown as CmsStoreData[K]);

    return {
      data,
      previousData,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }

  async updateSection<K extends CmsSection>(
    section: K,
    payload: CmsStoreData[K]
  ): Promise<CmsStoreData[K]> {
    const result = await this.updateSectionWithMeta(section, payload);
    return result.data;
  }
}

export const contentRepository = new ContentRepository();
