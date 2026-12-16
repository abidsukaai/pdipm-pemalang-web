"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Clock,
  User,
  ArrowRight,
  MessageCircle,
  Share2,
  Check,
  Flame,
  Newspaper,
  Calendar,
} from "lucide-react";
import {
  ArticleCategory,
  NewsArticleItem,
} from "@/features/news/data/news-mock";

interface NewsPageViewProps {
  initialArticles: NewsArticleItem[];
}

const CATEGORIES: ("ALL" | ArticleCategory)[] = [
  "ALL",
  "Berita Daerah",
  "Opini Pelajar",
  "Rilis Pers",
];

const SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 26,
};

function CoverBackdrop({
  article,
  className = "",
  priority = false,
}: {
  article: NewsArticleItem;
  className?: string;
  priority?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [article.imageUrl]);

  const validImageUrl = article.imageUrl?.trim();

  if (validImageUrl && !imgFailed) {
    return (
      <img
        src={validImageUrl}
        alt={article.title}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative h-full w-full bg-[#0c4a6e] bg-gradient-to-br from-[#0369a1] via-[#0c4a6e] to-[#082f49] ${className}`}
    >
      {article.accentFrom && article.accentTo ? (
        <div
          className={`absolute inset-0 bg-gradient-to-br ${article.accentFrom} ${article.accentTo} opacity-75`}
        />
      ) : null}
      <div className="absolute inset-0 bg-[#06263a]/45" />
    </div>
  );
}

export function NewsPageView({ initialArticles }: NewsPageViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | ArticleCategory
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState<NewsArticleItem | null>(
    null
  );
  const [modalImgFailed, setModalImgFailed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setModalImgFailed(false);
  }, [activeArticle?.id, activeArticle?.imageUrl]);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveArticle(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeArticle]);

  // Pisahkan Berita Utama (1 besar), 2 Berita Sorotan Samping, dan Berita Lainnya
  const { headlineArticle, sideArticles, remainingArticles } = useMemo(() => {
    if (initialArticles.length === 0) {
      return {
        headlineArticle: null as NewsArticleItem | null,
        sideArticles: [] as NewsArticleItem[],
        remainingArticles: [] as NewsArticleItem[],
      };
    }

    const featured =
      initialArticles.find((a) => a.featured) ?? initialArticles[0];
    const others = initialArticles.filter((a) => a.id !== featured.id);
    const side = others.slice(0, 2);
    const rest = others.slice(2);

    return {
      headlineArticle: featured,
      sideArticles: side,
      remainingArticles: rest,
    };
  }, [initialArticles]);

  const isFiltering =
    selectedCategory !== "ALL" || searchQuery.trim().length > 0;

  const filteredArticles = useMemo(() => {
    const source = isFiltering ? initialArticles : remainingArticles;
    const q = searchQuery.trim().toLowerCase();

    return source.filter((article) => {
      const matchCategory =
        selectedCategory === "ALL" || article.category === selectedCategory;
      const matchQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);

      return matchCategory && matchQuery;
    });
  }, [
    initialArticles,
    remainingArticles,
    isFiltering,
    selectedCategory,
    searchQuery,
  ]);

  const handleShareWhatsApp = (article: NewsArticleItem) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/berita#${article.slug}`
        : "";
    const text = encodeURIComponent(
      `*${article.title}*\n\n${article.excerpt}\n\nBaca selengkapnya di Portal PD IPM Pemalang:\n${url}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async (article: NewsArticleItem) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/berita#${article.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(article.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Abaikan jika browser membatasi clipboard
    }
  };

  const activeModalImage =
    activeArticle?.imageUrl?.trim() && !modalImgFailed
      ? activeArticle.imageUrl.trim()
      : "";

  return (
    <div className="min-h-screen bg-[#f4faff] pb-20">
      {/* 1. HEADER RINGKAS */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
              <Newspaper className="h-3.5 w-3.5" />
              <span>Publikasi &amp; Media PD IPM Pemalang</span>
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0c4a6e] sm:text-4xl">
              Berita &amp; Opini Pelajar
            </h1>
          </div>
          <p className="max-w-md text-xs font-bold text-slate-600 sm:text-right sm:text-sm">
            Kabar gerakan, liputan kegiatan, opini kader, dan rilis resmi Ikatan Pelajar Muhammadiyah Kabupaten Pemalang.
          </p>
        </div>
      </section>

      {/* 2. HERO SOROTAN BENTO (BERITA UTAMA BESAR + 2 BERITA TERBARU) */}
      {headlineArticle && !isFiltering && (
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* KIRI / ATAS: BERITA UTAMA BESAR */}
            <motion.article
              id={headlineArticle.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -4 }}
              onClick={() => setActiveArticle(headlineArticle)}
              className={`group relative flex min-h-[380px] cursor-pointer flex-col justify-end overflow-hidden rounded-[32px] border-[3px] border-[#0c4a6e] bg-[#0c4a6e] shadow-[7px_7px_0px_#0c4a6e] sm:min-h-[450px] lg:min-h-[520px] ${
                sideArticles.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
              }`}
            >
              {/* Foto Sampul Penuh */}
              <div className="absolute inset-0">
                <CoverBackdrop article={headlineArticle} priority />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06263a]/95 via-[#06263a]/60 to-[#06263a]/20" />
              </div>

              {/* Konten Overlay */}
              <div className="relative z-10 p-6 text-white sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#0c4a6e] bg-white px-3 py-1 text-[11px] font-black text-[#0c4a6e]">
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                    <span>Berita Utama</span>
                  </span>
                  <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e]">
                    {headlineArticle.category}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-extrabold text-amber-300">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{headlineArticle.publishedAt}</span>
                  <span className="text-white/50">•</span>
                  <span className="text-sky-200">
                    {headlineArticle.readTime}
                  </span>
                </div>

                <h2 className="mt-2.5 text-2xl font-black uppercase leading-tight tracking-tight text-white drop-shadow-xs sm:text-3xl lg:text-4xl">
                  {headlineArticle.title}
                </h2>

                <p className="mt-3 line-clamp-3 max-w-2xl text-sm font-medium leading-relaxed text-sky-50/95 sm:text-base">
                  {headlineArticle.excerpt}
                </p>

                <div className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-white/40 bg-white/15 px-4 py-2 text-xs font-black text-white backdrop-blur-xs transition-colors group-hover:bg-brand-mint group-hover:text-[#0c4a6e]">
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </motion.article>

            {/* KANAN: 2 BERITA TERBARU BERTUMPUK */}
            {sideArticles.length > 0 && (
              <div
                className={`grid grid-cols-1 gap-5 lg:col-span-5 ${
                  sideArticles.length === 1
                    ? "lg:grid-rows-1"
                    : "lg:grid-rows-2"
                }`}
              >
                {sideArticles.map((article, idx) => (
                  <motion.article
                    key={article.id}
                    id={article.slug}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.08 * (idx + 1) }}
                    whileHover={{ y: -4 }}
                    onClick={() => setActiveArticle(article)}
                    className="group relative flex min-h-[235px] cursor-pointer flex-col justify-end overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-[#0c4a6e] shadow-[6px_6px_0px_#0c4a6e]"
                  >
                    <div className="absolute inset-0">
                      <CoverBackdrop article={article} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#06263a]/95 via-[#06263a]/60 to-[#06263a]/20" />
                    </div>

                    <div className="relative z-10 p-5 text-white sm:p-6">
                      <span className="inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                        {article.category}
                      </span>

                      <p className="mt-2.5 text-[11px] font-extrabold text-amber-300">
                        {article.publishedAt} • {article.readTime}
                      </p>

                      <h3 className="mt-1 line-clamp-3 text-lg font-black uppercase leading-snug text-white sm:text-xl">
                        {article.title}
                      </h3>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. FILTER KATEGORI & PENCARIAN */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <motion.button
                  key={cat}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-black transition-all ${
                    active
                      ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
                      : "border-sky-200 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                  }`}
                >
                  {cat === "ALL" ? "Semua Publikasi" : cat}
                </motion.button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul berita atau opini..."
              aria-label="Cari artikel"
              className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/60 py-2 pr-9 pl-10 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full bg-slate-200 p-1 text-slate-600"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4. GRID DAFTAR BERITA LAINNYA */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {initialArticles.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[6px_6px_0px_#0c4a6e]">
            <p className="text-lg font-black text-[#0c4a6e]">
              Belum ada berita terbit
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Admin dapat menambahkan berita baru melalui panel /admin/berita.
            </p>
          </div>
        ) : filteredArticles.length === 0 ? (
          isFiltering ? (
            <div className="mx-auto max-w-lg rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[6px_6px_0px_#0c4a6e]">
              <p className="text-lg font-black text-[#0c4a6e]">
                Artikel tidak ditemukan
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-600">
                Coba pilih kategori lain atau reset kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white/80 p-6 text-center text-xs font-bold text-slate-500">
              Seluruh berita terbaru saat ini sudah tampil pada Sorotan Utama di atas.
            </div>
          )
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-black text-[#0c4a6e] sm:text-xl">
              {isFiltering ? "Hasil Pencarian & Filter" : "Berita & Opini Lainnya"}
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, idx) => (
                <motion.article
                  key={article.id}
                  id={article.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: (idx % 3) * 0.06 }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  onClick={() => setActiveArticle(article)}
                  className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[6px_6px_0px_#0c4a6e]"
                >
                  <div>
                    {/* Foto Sampul Kartu */}
                    <div className="relative h-48 w-full overflow-hidden bg-[#0c4a6e]">
                      <CoverBackdrop article={article} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#06263a]/85 via-[#06263a]/25 to-transparent" />

                      <span className="absolute top-4 left-4 rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e]">
                        {article.category}
                      </span>

                      <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between text-[11px] font-bold text-white">
                        <span>{article.publishedAt}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {article.readTime}
                        </span>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-lg font-black leading-snug text-[#0c4a6e] transition-colors group-hover:text-brand-blue">
                        {article.title}
                      </h3>
                      <p className="mt-2.5 line-clamp-3 text-sm font-medium leading-relaxed text-slate-600">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t-2 border-sky-100 bg-brand-ice/50 px-6 py-3.5 text-xs font-extrabold text-[#0c4a6e]">
                    <span className="inline-flex items-center gap-1.5 truncate text-slate-600">
                      <User className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
                      <span className="truncate">{article.author}</span>
                    </span>

                    <span className="inline-flex shrink-0 items-center gap-1 text-brand-blue transition-transform group-hover:translate-x-1">
                      <span>Baca</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* MODAL BACA ARTIKEL PENUH */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="news-modal-title"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[32px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
            >
              {/* Header Modal dengan Foto Sampul */}
              <div className="relative overflow-hidden bg-[#0c4a6e] text-white">
                {activeModalImage ? (
                  <div className="relative h-60 w-full sm:h-72">
                    <img
                      src={activeModalImage}
                      alt={activeArticle.title}
                      onError={() => setModalImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06263a] via-[#06263a]/40 to-black/25" />
                    <button
                      type="button"
                      onClick={() => setActiveArticle(null)}
                      aria-label="Tutup artikel"
                      className="absolute top-4 right-4 cursor-pointer rounded-full border border-white/50 bg-black/40 p-2 text-white backdrop-blur-xs hover:bg-black/60"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : null}

                <div
                  className={
                    activeModalImage
                      ? "bg-[#06263a] px-6 pt-3 pb-6 sm:px-8 sm:pb-7"
                      : "relative bg-[#0c4a6e] bg-gradient-to-br from-[#0369a1] via-[#0c4a6e] to-[#082f49] p-6 sm:p-8"
                  }
                >
                  {!activeModalImage &&
                  activeArticle.accentFrom &&
                  activeArticle.accentTo ? (
                    <>
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeArticle.accentFrom} ${activeArticle.accentTo} opacity-70`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[#06263a]/50"
                      />
                    </>
                  ) : null}

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e]">
                        {activeArticle.category}
                      </span>
                      {!activeModalImage && (
                        <button
                          type="button"
                          onClick={() => setActiveArticle(null)}
                          aria-label="Tutup artikel"
                          className="cursor-pointer rounded-full border border-white/40 bg-white/15 p-2 text-white hover:bg-white/30"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <h2
                      id="news-modal-title"
                      className="mt-3.5 text-2xl font-black leading-snug sm:text-3xl"
                    >
                      {activeArticle.title}
                    </h2>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold text-sky-100">
                      <span>{activeArticle.author}</span>
                      <span>•</span>
                      <span>{activeArticle.publishedAt}</span>
                      <span>•</span>
                      <span>{activeArticle.readTime}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-6 sm:p-8">
                {activeArticle.content.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-sm font-medium leading-relaxed text-slate-700 sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-slate-100 pt-5">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleShareWhatsApp(activeArticle)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Bagikan ke WhatsApp</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCopyLink(activeArticle)}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-5 py-2.5 text-xs font-black text-white shadow-[3px_3px_0px_#0c4a6e] sm:text-sm"
                  >
                    {copiedId === activeArticle.id ? (
                      <>
                        <Check className="h-4 w-4 text-brand-mint" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}