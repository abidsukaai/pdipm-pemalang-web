import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Newspaper,
  User,
} from "lucide-react";
import {
  getCachedPublicNewsForMetadata,
  getPublicNews,
} from "@/features/admin/cms-public";
import { ShareActionButtons } from "@/shared/components/ui/ShareActionButtons";

interface NewsDetailPageProps {
  params: Promise<{ slug: string }>;
}

function normalizeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export async function generateMetadata({
  params,
}: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const targetSlug = normalizeSlug(slug);
  const articles = await getCachedPublicNewsForMetadata();
  const article = articles.find((item) => item.slug === targetSlug);

  if (!article) {
    return {
      title: "Berita Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/berita/${encodeURIComponent(article.slug)}`;
  const ogImage = article.imageUrl?.trim() || "/images/brand/logo-ipm.png";

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      url: canonicalPath,
      images: [
        {
          url: ogImage,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [ogImage],
    },
  };
}

async function NewsDetailContent({ params }: NewsDetailPageProps) {
  const { slug } = await params;
  const targetSlug = normalizeSlug(slug);
  const articles = await getPublicNews();
  const article = articles.find((item) => item.slug === targetSlug);

  if (!article) {
    notFound();
  }

  const relatedArticles = articles
    .filter((item) => item.id !== article.id)
    .slice(0, 3);

  const validImageUrl = article.imageUrl?.trim() || "";
  const articlePath = `/berita/${encodeURIComponent(article.slug)}`;

  return (
    <div className="min-h-screen bg-[#f4faff] pb-20">
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Tombol Kembali */}
        <Link
          href="/berita"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Berita &amp; Opini</span>
        </Link>

        {/* Kartu Artikel Utama */}
        <article className="mt-6 overflow-hidden rounded-[32px] border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]">
          {/* Header Sampul */}
          <div className="relative overflow-hidden bg-[#0c4a6e] text-white">
            {validImageUrl ? (
              <div className="relative aspect-[16/9] w-full bg-[#06263a]">
                <img
                  src={validImageUrl}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06263a] via-[#06263a]/35 to-black/20" />
              </div>
            ) : null}

            <div
              className={
                validImageUrl
                  ? "bg-[#06263a] px-6 pt-4 pb-7 sm:px-9 sm:pb-9"
                  : "relative bg-[#0c4a6e] bg-gradient-to-br from-[#0369a1] via-[#0c4a6e] to-[#082f49] p-6 sm:p-9"
              }
            >
              {!validImageUrl && article.accentFrom && article.accentTo ? (
                <>
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${article.accentFrom} ${article.accentTo} opacity-70`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#06263a]/50"
                  />
                </>
              ) : null}

              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e]">
                  <Newspaper className="h-3.5 w-3.5" />
                  <span>{article.category}</span>
                </span>

                <h1 className="mt-4 text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl">
                  {article.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-sky-100 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-brand-mint" />
                    <span>
                      {article.author}
                      {article.authorRole ? ` • ${article.authorRole}` : ""}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-300">
                    <Calendar className="h-4 w-4" />
                    <span>{article.publishedAt}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-sky-200" />
                    <span>{article.readTime}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Isi Berita */}
          <div className="p-6 sm:p-9">
            {article.excerpt ? (
              <p className="rounded-2xl border-2 border-sky-200 bg-brand-ice/75 p-4 text-sm font-bold leading-relaxed text-[#0c4a6e] sm:p-5 sm:text-base">
                {article.excerpt}
              </p>
            ) : null}

            <div className="mt-6 space-y-5">
              {article.content.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-sm font-medium leading-[1.85] text-slate-700 sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Bagian Bagikan */}
            <div className="mt-8 border-t-2 border-slate-100 pt-6">
              <p className="mb-3 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                Bagikan Publikasi Ini
              </p>
              <ShareActionButtons
                path={articlePath}
                shareMessagePrefix={`*${article.title}*\n\n${article.excerpt}\n\nBaca selengkapnya di Portal PD IPM Pemalang:`}
              />
            </div>
          </div>
        </article>

        {/* Berita Terkait */}
        {relatedArticles.length > 0 && (
          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#0c4a6e] sm:text-2xl">
                Berita &amp; Opini Lainnya
              </h2>
              <Link
                href="/berita"
                className="inline-flex items-center gap-1 text-xs font-black text-brand-blue hover:text-brand-blue-deep sm:text-sm"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {relatedArticles.map((item) => (
                <Link
                  key={item.id}
                  href={`/berita/${encodeURIComponent(item.slug)}`}
                  className="group flex flex-col justify-between rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] transition-transform hover:-translate-y-1"
                >
                  <div>
                    <span className="inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                      {item.category}
                    </span>
                    <p className="mt-2.5 text-[11px] font-extrabold text-slate-500">
                      {item.publishedAt} • {item.readTime}
                    </p>
                    <h3 className="mt-1.5 line-clamp-3 text-base font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
                      {item.title}
                    </h3>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-black text-brand-blue">
                    <span>Baca Artikel</span>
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

export default function NewsDetailPage(props: NewsDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat artikel PD IPM Pemalang...
        </div>
      }
    >
      <NewsDetailContent {...props} />
    </Suspense>
  );
}