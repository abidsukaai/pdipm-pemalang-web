import type { MetadataRoute } from "next";
import { connection } from "next/server";
import {
  getPublicEvents,
  getPublicLibrary,
  getPublicNews,
} from "@/features/admin/cms-public";

function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://ipmpemalang.web.id";
  return raw.replace(/\/+$/, "");
}

const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/profil/organisasi", changeFrequency: "monthly", priority: 0.8 },
  { path: "/profil/struktur", changeFrequency: "monthly", priority: 0.8 },
  { path: "/kegiatan", changeFrequency: "weekly", priority: 0.9 },
  { path: "/berita", changeFrequency: "daily", priority: 0.9 },
  { path: "/perpustakaan", changeFrequency: "weekly", priority: 0.9 },
  { path: "/galeri", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pc-pr", changeFrequency: "monthly", priority: 0.8 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const [articles, events, libraryItems] = await Promise.all([
      getPublicNews(),
      getPublicEvents(),
      getPublicLibrary(),
    ]);

    const newsEntries: MetadataRoute.Sitemap = articles
      .filter((article) => article.slug?.trim())
      .map((article) => ({
        url: `${siteUrl}/berita/${encodeURIComponent(article.slug.trim())}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    const eventEntries: MetadataRoute.Sitemap = events
      .filter((event) => event.slug?.trim())
      .map((event) => ({
        url: `${siteUrl}/kegiatan/${encodeURIComponent(event.slug.trim())}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      }));

    const libraryEntries: MetadataRoute.Sitemap = libraryItems
      .filter((item) => item.slug?.trim())
      .map((item) => ({
        url: `${siteUrl}/perpustakaan/${encodeURIComponent(item.slug.trim())}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [
      ...staticEntries,
      ...newsEntries,
      ...eventEntries,
      ...libraryEntries,
    ];
  } catch {
    return staticEntries;
  }
}
