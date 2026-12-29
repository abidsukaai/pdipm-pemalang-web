import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  Clock,
  Feather,
  FileText,
  GraduationCap,
  PenLine,
  ScrollText,
  User,
} from "lucide-react";
import {
  getCachedPublicLibraryForMetadata,
  getPublicLibrary,
} from "@/features/admin/cms-public";
import {
  categoryToSlug,
  LibraryCategory,
  resolveLibraryContentMode,
} from "@/features/library/data/library-mock";
import { LibraryPdfReader } from "@/features/library/components/LibraryPdfReader";
import { ShareActionButtons } from "@/shared/components/ui/ShareActionButtons";

interface LibraryDetailPageProps {
  params: Promise<{ slug: string }>;
}

function normalizeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

function CategoryIcon({ category }: { category: LibraryCategory }) {
  switch (category) {
    case "E-book":
      return <BookOpen className="h-3.5 w-3.5" />;
    case "Karya Ilmiah":
      return <GraduationCap className="h-3.5 w-3.5" />;
    case "Novel":
      return <BookMarked className="h-3.5 w-3.5" />;
    case "Cerpen":
      return <Feather className="h-3.5 w-3.5" />;
    case "Puisi":
      return <ScrollText className="h-3.5 w-3.5" />;
    case "Artikel":
      return <FileText className="h-3.5 w-3.5" />;
    case "Opini":
      return <PenLine className="h-3.5 w-3.5" />;
  }
}

export async function generateMetadata({
  params,
}: LibraryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const targetSlug = normalizeSlug(slug);
  const items = await getCachedPublicLibraryForMetadata();
  const item = items.find((entry) => entry.slug === targetSlug);

  if (!item) {
    return {
      title: "Koleksi Perpustakaan Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/perpustakaan/${encodeURIComponent(item.slug)}`;
  const ogImage = item.coverUrl?.trim() || "/images/brand/logo-ipm.png";

  return {
    title: `${item.title} | Perpustakaan`,
    description: item.summary,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      title: item.title,
      description: item.summary,
      url: canonicalPath,
      images: [{ url: ogImage, alt: item.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.summary,
      images: [ogImage],
    },
  };
}

async function LibraryDetailContent({ params }: LibraryDetailPageProps) {
  const { slug } = await params;
  const targetSlug = normalizeSlug(slug);
  const items = await getPublicLibrary();
  const item = items.find((entry) => entry.slug === targetSlug);

  if (!item) {
    notFound();
  }

  const isPdf = resolveLibraryContentMode(item) === "pdf";
  const isPoem = !isPdf && item.category === "Puisi";
  const categorySlug = categoryToSlug(item.category);
  const itemPath = `/perpustakaan/${encodeURIComponent(item.slug)}`;
  const validCoverUrl = item.coverUrl?.trim() || "";

  const relatedItems = items
    .filter((entry) => entry.id !== item.id)
    .sort((a, b) => {
      const aSame = a.category === item.category ? 1 : 0;
      const bSame = b.category === item.category ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f4faff] pb-20">
      <div
        className={`mx-auto px-4 pt-8 sm:px-6 lg:px-8 ${
          isPdf ? "max-w-5xl" : "max-w-4xl"
        }`}
      >
        {/* Tombol Kembali */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/perpustakaan?kategori=${categorySlug}`}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke {item.category}</span>
          </Link>
        </div>

        {/* Kartu Utama */}
        <article className="mt-6 overflow-hidden rounded-[32px] border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]">
          {/* Header */}
          <div className="relative overflow-hidden bg-[#0c4a6e] text-white">
            {!isPdf && validCoverUrl ? (
              <div className="relative aspect-[16/9] w-full bg-[#06263a]">
                <img
                  src={validCoverUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06263a] via-[#06263a]/35 to-black/20" />
              </div>
            ) : null}

            <div
              className={
                !isPdf && validCoverUrl
                  ? "bg-[#06263a] px-6 pt-4 pb-7 sm:px-9 sm:pb-9"
                  : "relative bg-gradient-to-br from-[#0369a1] via-[#0c4a6e] to-[#082f49] p-6 sm:p-9"
              }
            >
              <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
                {isPdf && validCoverUrl && (
                  <div className="h-44 w-32 shrink-0 overflow-hidden rounded-2xl border-2 border-white/40 bg-[#06263a] shadow-lg">
                    <img
                      src={validCoverUrl}
                      alt={`Sampul ${item.title}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e]">
                    <CategoryIcon category={item.category} />
                    <span>{item.category}</span>
                  </span>

                  <h1 className="mt-4 text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl">
                    {item.title}
                  </h1>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-sky-100 sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4 text-brand-mint" />
                      <span>{item.author}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-300">
                      <Calendar className="h-4 w-4" />
                      <span>{item.year || item.publishedAt}</span>
                    </span>
                    {!isPdf && item.readTime && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-sky-200" />
                        <span>{item.readTime}</span>
                      </span>
                    )}
                    {isPdf && item.pagesLabel && (
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-4 w-4 text-sky-200" />
                        <span>{item.pagesLabel}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Konten Utama */}
          <div className="p-6 sm:p-9">
            {item.summary ? (
              <p className="rounded-2xl border-2 border-sky-200 bg-brand-ice/75 p-4 text-sm font-bold leading-relaxed text-[#0c4a6e] sm:p-5 sm:text-base">
                {item.summary}
              </p>
            ) : null}

            {isPdf ? (
              <div className="mt-6">
                <LibraryPdfReader
                  title={item.title}
                  category={item.category}
                  pdfUrl={item.pdfUrl}
                  driveUrl={item.driveUrl}
                  pagesLabel={item.pagesLabel}
                  year={item.year}
                />
              </div>
            ) : isPoem ? (
              <div className="mx-auto mt-8 max-w-2xl space-y-6 rounded-3xl border-2 border-sky-100 bg-gradient-to-b from-brand-ice/40 to-white px-6 py-8 text-center sm:px-10 sm:py-10">
                {item.content.map((stanza, index) => (
                  <p
                    key={index}
                    className="whitespace-pre-line font-serif text-base font-medium italic leading-[2] text-slate-800 sm:text-lg"
                  >
                    {stanza}
                  </p>
                ))}
                <p className="pt-4 text-xs font-black uppercase tracking-widest text-brand-blue">
                  — {item.author} —
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {item.content.map((paragraph, index) => (
                  <p
                    key={index}
                    className="whitespace-pre-line text-sm font-medium leading-[1.85] text-slate-700 sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {/* Bagian Bagikan */}
            <div className="mt-8 border-t-2 border-slate-100 pt-6">
              <p className="mb-3 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                Bagikan Koleksi Ini
              </p>
              <ShareActionButtons
                path={itemPath}
                shareMessagePrefix={`*[${item.category}] ${item.title}*\nOleh: ${item.author}\n\n${item.summary}\n\nBaca di Perpustakaan Digital PD IPM Pemalang:`}
              />
            </div>
          </div>
        </article>

        {/* Koleksi Lainnya */}
        {relatedItems.length > 0 && (
          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#0c4a6e] sm:text-2xl">
                Koleksi Perpustakaan Lainnya
              </h2>
              <Link
                href="/perpustakaan"
                className="inline-flex items-center gap-1 text-xs font-black text-brand-blue hover:text-brand-blue-deep sm:text-sm"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/perpustakaan/${encodeURIComponent(rel.slug)}`}
                  className="group flex flex-col justify-between rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] transition-transform hover:-translate-y-1"
                >
                  <div>
                    <span className="inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                      {rel.category}
                    </span>
                    <p className="mt-2.5 text-[11px] font-extrabold text-slate-500">
                      {rel.author} • {rel.year || rel.publishedAt}
                    </p>
                    <h3 className="mt-1.5 line-clamp-3 text-base font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
                      {rel.title}
                    </h3>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-black text-brand-blue">
                    <span>Baca Sekarang</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function LibraryDetailPage(props: LibraryDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat koleksi Perpustakaan Digital...
        </div>
      }
    >
      <LibraryDetailContent {...props} />
    </Suspense>
  );
}
