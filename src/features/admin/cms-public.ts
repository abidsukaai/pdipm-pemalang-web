import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { CmsStoreData } from "@/features/admin/content.dto";
import { contentRepository } from "@/features/admin/content.repository";
import { normalizeEventsSchedule } from "@/features/events/event-schedule";
import { resolveArticleStatus } from "@/features/news/data/news-mock";

/** Daftar aset statis yang benar-benar tersedia di folder public/images/ */
const VALID_STATIC_IMAGES = new Set([
  "/images/brand/logo-ipm.png",
  "/images/ketum/ketua-umum.png",
  "/images/pengurus/ketua-umum.png",
]);

function sanitizeAssetUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim() ?? "";
  if (!trimmed) return "";
  if (trimmed.startsWith("/uploads/")) {
    return "";
  }
  if (trimmed.startsWith("/images/") && !VALID_STATIC_IMAGES.has(trimmed)) {
    return "";
  }
  return trimmed;
}

function sanitizeNews(news: CmsStoreData["news"]): CmsStoreData["news"] {
  return news
    .filter((item) => resolveArticleStatus(item) === "PUBLISHED")
    .map((item) => ({
      ...item,
      status: "PUBLISHED" as const,
      imageUrl: sanitizeAssetUrl(item.imageUrl) || undefined,
    }));
}

function sanitizeGallery(
  gallery: CmsStoreData["gallery"]
): CmsStoreData["gallery"] {
  const rawDrive = gallery.driveUrl?.trim() ?? "";
  const driveUrl =
    rawDrive && !/ganti-dengan|placeholder/i.test(rawDrive) ? rawDrive : "";

  return {
    ...gallery,
    driveUrl,
    photos: gallery.photos.map((photo) => ({
      ...photo,
      imageUrl: sanitizeAssetUrl(photo.imageUrl) || undefined,
    })),
  };
}

function sanitizeStructure(
  structure: CmsStoreData["structure"]
): CmsStoreData["structure"] {
  const sanitizedPimpinan = Object.fromEntries(
    Object.entries(structure.pimpinanHarian).map(([key, member]) => [
      key,
      {
        ...member,
        photoPath: sanitizeAssetUrl(member.photoPath),
      },
    ])
  ) as CmsStoreData["structure"]["pimpinanHarian"];

  return {
    ...structure,
    pimpinanHarian: sanitizedPimpinan,
    bidangList: structure.bidangList.map((bidang) => ({
      ...bidang,
      photoPath: sanitizeAssetUrl(bidang.photoPath),
    })),
  };
}

function sanitizeBranches(
  branches: CmsStoreData["branches"]
): CmsStoreData["branches"] {
  return branches.map((pc) => ({
    id: pc.id,
    name: pc.name,
    kecamatan: pc.kecamatan,
    sub: pc.sub,
    status: pc.status,
    sekretariat: pc.sekretariat,
    bph: pc.bph.map((officer) => ({
      ...officer,
      photoPath: sanitizeAssetUrl(officer.photoPath) || undefined,
    })),
    rantings: pc.rantings.map((pr) => ({
      id: pr.id,
      name: pr.name,
      baseType: pr.baseType,
      period: pr.period,
      address: pr.address,
      catatanSingkat: pr.catatanSingkat,
      pengurusUmum: pr.pengurusUmum.map((officer) => ({
        ...officer,
        photoPath: sanitizeAssetUrl(officer.photoPath) || undefined,
      })),
    })),
  }));
}

function sanitizeLibrary(
  library: CmsStoreData["library"]
): CmsStoreData["library"] {
  return (library ?? []).map((item) => ({
    ...item,
    coverUrl: sanitizeAssetUrl(item.coverUrl) || undefined,
  }));
}

/** Versi ter-cache khusus generateMetadata() agar tidak memicu Blocking Route di Next.js 16 */
export async function getCachedPublicNewsForMetadata() {
  "use cache";
  cacheLife("minutes");
  const news = await contentRepository.getSection("news");
  return sanitizeNews(news);
}

export async function getCachedPublicEventsForMetadata() {
  "use cache";
  cacheLife("minutes");
  const events = await contentRepository.getSection("events");
  return normalizeEventsSchedule(events);
}

export async function getCachedPublicLibraryForMetadata() {
  "use cache";
  cacheLife("minutes");
  const library = await contentRepository.getSection("library");
  return sanitizeLibrary(library);
}

export async function getPublicCmsStore(): Promise<CmsStoreData> {
  await connection();
  const store = await contentRepository.readStore();

  return {
    ...store,
    news: sanitizeNews(store.news),
    events: normalizeEventsSchedule(store.events),
    gallery: sanitizeGallery(store.gallery),
    structure: sanitizeStructure(store.structure),
    branches: sanitizeBranches(store.branches),
    library: sanitizeLibrary(store.library),
  };
}

export async function getPublicNews() {
  await connection();
  const news = await contentRepository.getSection("news");
  return sanitizeNews(news);
}

export async function getPublicEvents() {
  await connection();
  const events = await contentRepository.getSection("events");
  return normalizeEventsSchedule(events);
}

export async function getPublicGallery() {
  await connection();
  const gallery = await contentRepository.getSection("gallery");
  return sanitizeGallery(gallery);
}

export async function getPublicStructure() {
  await connection();
  const structure = await contentRepository.getSection("structure");
  return sanitizeStructure(structure);
}

export async function getPublicBranches() {
  await connection();
  const branches = await contentRepository.getSection("branches");
  return sanitizeBranches(branches);
}

export async function getPublicProfile() {
  await connection();
  return contentRepository.getSection("profile");
}

export async function getPublicLibrary() {
  await connection();
  const library = await contentRepository.getSection("library");
  return sanitizeLibrary(library);
}
