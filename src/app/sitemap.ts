import type { MetadataRoute } from "next";

function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://ipmpemalang.vercel.app";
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
  { path: "/galeri", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pc-pr", changeFrequency: "monthly", priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date("2026-12-16T00:00:00.000Z");

  return PUBLIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}