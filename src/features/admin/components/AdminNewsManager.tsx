"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  Newspaper,
  Image as ImageIcon,
  FileEdit,
  Globe,
} from "lucide-react";
import {
  ArticleCategory,
  ArticleStatus,
  NewsArticleItem,
  resolveArticleStatus,
} from "@/features/news/data/news-mock";
import { AdminImageUploadField } from "@/features/admin/components/AdminImageUploadField";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

const CATEGORIES: ArticleCategory[] = [
  "Berita Daerah",
  "Opini Pelajar",
  "Rilis Pers",
];

const ACCENT_PRESETS = [
  { label: "Biru Tua → Biru", from: "from-[#0c4a6e]", to: "to-[#0284c7]" },
  { label: "Biru → Hijau Muda", from: "from-[#0284c7]", to: "to-[#4ade80]" },
  { label: "Hijau Tua → Biru Muda", from: "from-[#065f46]", to: "to-[#38bdf8]" },
  { label: "Biru Laut → Biru Muda", from: "from-[#0369a1]", to: "to-[#38bdf8]" },
];

interface NewsFormState {
  id: string;
  title: string;
  category: ArticleCategory;
  status: ArticleStatus;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  featured: boolean;
  imageUrl: string;
  excerpt: string;
  contentText: string;
  accentFrom: string;
  accentTo: string;
}

const EMPTY_FORM: NewsFormState = {
  id: "",
  title: "",
  category: "Berita Daerah",
  status: "PUBLISHED",
  author: "Tim Media PD IPM Pemalang",
  authorRole: "PD IPM Kab. Pemalang",
  publishedAt: new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date()),
  readTime: "4 menit baca",
  featured: false,
  imageUrl: "",
  excerpt: "",
  contentText: "",
  accentFrom: "from-[#0c4a6e]",
  accentTo: "to-[#0284c7]",
};

export function AdminNewsManager() {
  const [articles, setArticles] = useState<NewsArticleItem[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ArticleStatus>(
    "ALL"
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<NewsFormState>(EMPTY_FORM);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{
          data: NewsArticleItem[];
          updatedAt?: string;
        }>("/api/admin/content/news");
        setArticles(res.data);
        setLastUpdatedAt(res.updatedAt ?? null);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const counts = useMemo(() => {
    let published = 0;
    let draft = 0;
    for (const a of articles) {
      if (resolveArticleStatus(a) === "DRAFT") draft += 1;
      else published += 1;
    }
    return { published, draft };
  }, [articles]);

  const persistArticles = async (
    nextList: NewsArticleItem[],
    successMsg: string
  ) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{
        data: NewsArticleItem[];
        updatedAt?: string;
      }>("/api/admin/content/news", {
        data: nextList,
        ...(lastUpdatedAt ? { expectedUpdatedAt: lastUpdatedAt } : {}),
      });
      setArticles(res.data);
      if (res.updatedAt) setLastUpdatedAt(res.updatedAt);
      setFeedback({ type: "success", text: successMsg });
      return true;
    } catch (err) {
      const message = getErrorMessage(err);
      if (message.includes("baru saja diubah")) {
        try {
          const fresh = await apiClient.get<{
            data: NewsArticleItem[];
            updatedAt?: string;
          }>("/api/admin/content/news");
          setArticles(fresh.data);
          setLastUpdatedAt(fresh.updatedAt ?? null);
          setFeedback({
            type: "error",
            text: "Daftar Berita baru saja diubah pengurus lain. Data sudah otomatis disegarkan—periksa kembali lalu klik Simpan ulang.",
          });
          return false;
        } catch {
          // fallback ke pesan asli
        }
      }
      setFeedback({ type: "error", text: message });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (article: NewsArticleItem) => {
    const resolvedStatus = resolveArticleStatus(article);
    setEditingId(article.id);
    setForm({
      id: article.id,
      title: article.title,
      category: article.category,
      status: resolvedStatus,
      author: article.author,
      authorRole: article.authorRole,
      publishedAt: article.publishedAt,
      readTime: article.readTime,
      featured: resolvedStatus === "DRAFT" ? false : Boolean(article.featured),
      imageUrl: article.imageUrl || "",
      excerpt: article.excerpt,
      contentText: article.content.join("\n\n"),
      accentFrom: article.accentFrom,
      accentTo: article.accentTo,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const paragraphs = form.contentText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (!form.title.trim() || !form.excerpt.trim() || paragraphs.length === 0) {
      setFeedback({
        type: "error",
        text: "Judul, ringkasan, dan isi artikel wajib diisi.",
      });
      return;
    }

    const isDraft = form.status === "DRAFT";
    const isFeatured = isDraft ? false : form.featured;

    const newItem: NewsArticleItem = {
      id: editingId || `news-${Date.now()}`,
      title: form.title.trim(),
      slug: form.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-"),
      category: form.category,
      status: form.status,
      author: form.author.trim(),
      authorRole: form.authorRole.trim() || "PD IPM Kab. Pemalang",
      publishedAt: form.publishedAt.trim() || "Desember 2026",
      readTime: form.readTime.trim() || "3 menit baca",
      featured: isFeatured,
      imageUrl: form.imageUrl.trim() || undefined,
      excerpt: form.excerpt.trim(),
      content: paragraphs,
      accentFrom: form.accentFrom,
      accentTo: form.accentTo,
    };

    const baseList = isFeatured
      ? articles.map((a) => ({ ...a, featured: false }))
      : [...articles];

    const nextList = editingId
      ? baseList.map((a) => (a.id === editingId ? newItem : a))
      : [newItem, ...baseList];

    const ok = await persistArticles(
      nextList,
      editingId
        ? isDraft
          ? "Berita disimpan sebagai Draft (tersembunyi dari publik)."
          : "Berita berhasil diperbarui dan ditayangkan."
        : isDraft
        ? "Draft berita baru berhasil disimpan."
        : "Berita baru berhasil diterbitkan."
    );
    if (ok) setModalOpen(false);
  };

  const handleToggleStatus = async (article: NewsArticleItem) => {
    const currentStatus = resolveArticleStatus(article);
    const nextStatus: ArticleStatus =
      currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

    const nextList = articles.map((a) =>
      a.id === article.id
        ? {
            ...a,
            status: nextStatus,
            featured: nextStatus === "DRAFT" ? false : a.featured,
          }
        : a
    );

    await persistArticles(
      nextList,
      nextStatus === "PUBLISHED"
        ? `"${article.title}" berhasil ditayangkan ke publik.`
        : `"${article.title}" dipindahkan ke Draft.`
    );
  };

  const handleDelete = async (article: NewsArticleItem) => {
    const confirmed = window.confirm(
      `Hapus berita "${article.title}" secara permanen?`
    );
    if (!confirmed) return;

    const nextList = articles.filter((a) => a.id !== article.id);
    await persistArticles(nextList, "Berita berhasil dihapus.");
  };

  const handleToggleFeatured = async (article: NewsArticleItem) => {
    const nextList = articles.map((a) => ({
      ...a,
      status: a.id === article.id ? ("PUBLISHED" as const) : a.status,
      featured: a.id === article.id,
    }));
    await persistArticles(
      nextList,
      `"${article.title}" dijadikan Berita Utama & ditayangkan.`
    );
  };

  const filtered = articles.filter((a) => {
    const status = resolveArticleStatus(a);
    if (statusFilter !== "ALL" && status !== statusFilter) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Modul */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <Newspaper className="h-3.5 w-3.5" />
            <span>Modul Publikasi</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Kelola Berita &amp; Opini
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Simpan sebagai Draft terlebih dahulu sebelum tayang, atur Berita Utama, sunting isi, atau hapus berita.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Tambah Berita Baru</span>
        </button>
      </div>

      {/* Notifikasi Status */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-xs font-extrabold ${
            feedback.type === "success"
              ? "border-emerald-600 bg-brand-mint-light text-emerald-900"
              : "border-rose-500 bg-rose-50 text-rose-800"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer rounded-full p-1 hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Filter Status & Bar Pencarian */}
      <div className="flex flex-col gap-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "ALL", label: `Semua (${articles.length})` },
              { id: "PUBLISHED", label: `Tayang (${counts.published})` },
              { id: "DRAFT", label: `Draft (${counts.draft})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
                  active
                    ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                    : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul berita, kategori, atau penulis..."
            className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-4 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Daftar Berita */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat daftar berita...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-10 text-center shadow-[5px_5px_0px_#0c4a6e]">
          <p className="text-base font-black text-[#0c4a6e]">
            Belum ada berita yang cocok.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((article) => {
            const status = resolveArticleStatus(article);
            const isDraft = status === "DRAFT";

            return (
              <div
                key={article.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] sm:flex-row sm:items-center sm:p-5"
              >
                {/* Thumbnail Foto Sampul */}
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <div
                    className={`flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#0c4a6e] bg-gradient-to-br ${article.accentFrom} ${article.accentTo}`}
                  >
                    {article.imageUrl ? (
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-white/75" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-black ${
                          isDraft
                            ? "border-amber-600 bg-amber-100 text-amber-900"
                            : "border-emerald-700 bg-brand-mint-light text-emerald-900"
                        }`}
                      >
                        {isDraft ? (
                          <FileEdit className="h-3 w-3" />
                        ) : (
                          <Globe className="h-3 w-3" />
                        )}
                        <span>{isDraft ? "Draft" : "Tayang"}</span>
                      </span>

                      <span className="rounded-full bg-brand-sky-light px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                        {article.category}
                      </span>

                      {!isDraft && article.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                          <Star className="h-3 w-3 fill-current" />
                          <span>Berita Utama</span>
                        </span>
                      )}

                      <span className="text-xs font-bold text-slate-500">
                        {article.publishedAt} • {article.author}
                      </span>
                    </div>

                    <h2 className="text-base font-black text-[#0c4a6e] sm:text-lg">
                      {article.title}
                    </h2>
                    <p className="line-clamp-2 text-xs font-semibold text-slate-600">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleToggleStatus(article)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border-2 px-3 py-1.5 text-xs font-black transition-colors ${
                      isDraft
                        ? "border-emerald-700 bg-brand-mint text-[#0c4a6e] hover:bg-emerald-300"
                        : "border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    }`}
                  >
                    {isDraft ? (
                      <>
                        <Globe className="h-3.5 w-3.5" />
                        <span>Terbitkan</span>
                      </>
                    ) : (
                      <>
                        <FileEdit className="h-3.5 w-3.5" />
                        <span>Draft</span>
                      </>
                    )}
                  </button>

                  {!isDraft && !article.featured && (
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleToggleFeatured(article)}
                      title="Jadikan Berita Utama"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-sky-200 bg-brand-ice px-3 py-1.5 text-xs font-extrabold text-[#0c4a6e] hover:border-[#0c4a6e]"
                    >
                      <Star className="h-3.5 w-3.5 text-amber-500" />
                      <span>Utama</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => openEditModal(article)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-3.5 py-1.5 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleDelete(article)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-rose-600 bg-rose-50 px-3.5 py-1.5 text-xs font-black text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form Tambah / Edit Berita */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
            >
              <div className="flex items-center justify-between bg-[#0369a1] px-6 py-4 text-white">
                <h2 className="text-lg font-black">
                  {editingId ? "Edit Berita / Opini" : "Tambah Berita Baru"}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-6">
                {/* Pilihan Status Draft / Tayang */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Status Publikasi
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, status: "DRAFT", featured: false }))
                      }
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-black transition-all ${
                        form.status === "DRAFT"
                          ? "border-amber-700 bg-amber-100 text-amber-950 shadow-[2px_2px_0px_#0c4a6e]"
                          : "border-sky-200 bg-white text-slate-600 hover:border-[#0c4a6e]"
                      }`}
                    >
                      <FileEdit className="h-4 w-4" />
                      <span>Draft (Tersembunyi)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, status: "PUBLISHED" }))
                      }
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-black transition-all ${
                        form.status === "PUBLISHED"
                          ? "border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]"
                          : "border-sky-200 bg-white text-slate-600 hover:border-[#0c4a6e]"
                      }`}
                    >
                      <Globe className="h-4 w-4" />
                      <span>Tayang (Publik)</span>
                    </button>
                  </div>
                </div>

                {/* Upload Foto Sampul Berita */}
                <AdminImageUploadField
                  label="Foto Sampul Berita (Disarankan Rasio Landscape 16:9)"
                  folder="berita"
                  value={form.imageUrl}
                  helperText="Unggah foto JPG, PNG, atau WebP (maks. 5 MB). Otomatis tersimpan ke Supabase Storage."
                  onChange={(url) => setForm({ ...form, imageUrl: url })}
                />

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Judul Berita / Opini
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Contoh: PD IPM Pemalang Gelar PKTM II 2026"
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Kategori
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          category: e.target.value as ArticleCategory,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Tanggal Terbit
                    </label>
                    <input
                      type="text"
                      value={form.publishedAt}
                      onChange={(e) =>
                        setForm({ ...form, publishedAt: e.target.value })
                      }
                      placeholder="15 Desember 2026"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Nama Penulis / Bidang
                    </label>
                    <input
                      type="text"
                      required
                      value={form.author}
                      onChange={(e) =>
                        setForm({ ...form, author: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Warna Cadangan (Jika Tanpa Foto)
                    </label>
                    <select
                      value={`${form.accentFrom}|${form.accentTo}`}
                      onChange={(e) => {
                        const [from, to] = e.target.value.split("|");
                        setForm({ ...form, accentFrom: from, accentTo: to });
                      }}
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                    >
                      {ACCENT_PRESETS.map((p) => (
                        <option key={p.label} value={`${p.from}|${p.to}`}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Ringkasan Singkat (Tampil di Berita Utama &amp; Kartu)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.excerpt}
                    onChange={(e) =>
                      setForm({ ...form, excerpt: e.target.value })
                    }
                    placeholder="Tuliskan ringkasan 1–2 kalimat..."
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Isi Artikel Lengkap (Pisahkan Paragraf dengan Enter)
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={form.contentText}
                    onChange={(e) =>
                      setForm({ ...form, contentText: e.target.value })
                    }
                    placeholder="Paragraf pertama...\n\nParagraf kedua..."
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                  />
                </div>

                {form.status === "PUBLISHED" && (
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-sky-100 bg-brand-ice/60 px-4 py-3 text-xs font-extrabold text-[#0c4a6e]">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm({ ...form, featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#0284c7]"
                    />
                    <span>
                      Jadikan sebagai Berita Utama (tampil paling besar di atas)
                    </span>
                  </label>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-full border-2 border-slate-300 px-5 py-2.5 text-xs font-black text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                  >
                    {isSaving && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>
                      {form.status === "DRAFT"
                        ? "Simpan Draft"
                        : editingId
                        ? "Simpan & Tayangkan"
                        : "Terbitkan Berita"}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
