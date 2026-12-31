"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Feather,
  FileText,
  FileUp,
  GraduationCap,
  Library,
  Link2,
  Loader2,
  Lock,
  Pencil,
  PenLine,
  Plus,
  ScrollText,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AdminImageUploadField } from "@/features/admin/components/AdminImageUploadField";
import {
  extractGoogleDriveFileId,
  isDefaultPdfCategory,
  isValidSupabasePdfUrl,
  LIBRARY_CATEGORIES,
  LibraryCategory,
  LibraryContentMode,
  LibraryItem,
  resolveLibraryContentMode,
} from "@/features/library/data/library-mock";

interface LibraryManagerProps {
  initialItems: LibraryItem[];
  roleLabel?: string;
  onItemsChange?: (next: LibraryItem[]) => void;
}

type PdfSourceTab = "supabase" | "drive";

interface LibraryFormState {
  id?: string;
  slug?: string;
  title: string;
  category: LibraryCategory;
  contentMode: LibraryContentMode;
  pdfSourceTab: PdfSourceTab;
  author: string;
  publishedAt: string;
  year: string;
  readTime: string;
  pagesLabel: string;
  summary: string;
  coverUrl: string;
  pdfUrl: string;
  driveUrl: string;
  contentText: string;
  featured: boolean;
}

const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

function getTodayLabel(): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function createEmptyForm(
  defaultCategory: LibraryCategory = "E-book"
): LibraryFormState {
  const defaultMode: LibraryContentMode = isDefaultPdfCategory(defaultCategory)
    ? "pdf"
    : "text";
  return {
    title: "",
    category: defaultCategory,
    contentMode: defaultMode,
    pdfSourceTab: "supabase",
    author: "Bidang PIP PD IPM Pemalang",
    publishedAt: getTodayLabel(),
    year: String(new Date().getFullYear()),
    readTime: "4 menit baca",
    pagesLabel: "",
    summary: "",
    coverUrl: "",
    pdfUrl: "",
    driveUrl: "",
    contentText: "",
    featured: false,
  };
}

function itemToForm(item: LibraryItem): LibraryFormState {
  const mode = resolveLibraryContentMode(item);
  const pdfSourceTab: PdfSourceTab =
    item.pdfUrl?.trim() || !item.driveUrl?.trim() ? "supabase" : "drive";

  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    category: item.category,
    contentMode: mode,
    pdfSourceTab,
    author: item.author,
    publishedAt: item.publishedAt,
    year: item.year ?? "",
    readTime: item.readTime ?? "4 menit baca",
    pagesLabel: item.pagesLabel ?? "",
    summary: item.summary,
    coverUrl: item.coverUrl ?? "",
    pdfUrl: item.pdfUrl ?? "",
    driveUrl: item.driveUrl ?? "",
    contentText: (item.content ?? []).join("\n\n"),
    featured: Boolean(item.featured),
  };
}

function CategoryBadgeIcon({ category }: { category: LibraryCategory }) {
  switch (category) {
    case "E-book":
      return <BookOpen className="h-3 w-3" />;
    case "Karya Ilmiah":
      return <GraduationCap className="h-3 w-3" />;
    case "Novel":
      return <BookMarked className="h-3 w-3" />;
    case "Cerpen":
      return <Feather className="h-3 w-3" />;
    case "Puisi":
      return <ScrollText className="h-3 w-3" />;
    case "Artikel":
      return <FileText className="h-3 w-3" />;
    case "Opini":
      return <PenLine className="h-3 w-3" />;
  }
}

function uploadFileWithProgress(
  signedUrl: string,
  file: File,
  onProgress: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl, true);
    xhr.setRequestHeader("Content-Type", "application/pdf");
    xhr.setRequestHeader("x-upsert", "false");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(
          new Error(
            `Upload ke Supabase gagal (HTTP ${xhr.status}). Coba ulangi atau gunakan Link Google Drive.`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Koneksi terputus saat mengunggah file PDF. Periksa jaringan internet Anda."
        )
      );
    };

    xhr.send(file);
  });
}

export function LibraryManager({
  initialItems,
  roleLabel = "Admin & Bidang PIP",
  onItemsChange,
}: LibraryManagerProps) {
  const [items, setItems] = useState<LibraryItem[]>(initialItems);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<"ALL" | LibraryCategory>(
    "ALL"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<LibraryFormState>(() => createEmptyForm());
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Sinkronkan versi terbaru (updatedAt) di latar belakang untuk proteksi bentrok edit
  useEffect(() => {
    let active = true;
    fetch("/api/admin/content/library", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { data?: LibraryItem[]; updatedAt?: string } | null) => {
        if (!active || !body) return;
        if (Array.isArray(body.data)) {
          setItems(body.data);
          onItemsChange?.(body.data);
        }
        if (body.updatedAt) {
          setLastUpdatedAt(body.updatedAt);
        }
      })
      .catch(() => {
        // tetap gunakan initialItems dari server
      });
    return () => {
      active = false;
    };
  }, [onItemsChange]);

  const countsByCategory = useMemo(() => {
    const map: Record<LibraryCategory, number> = {
      "E-book": 0,
      "Karya Ilmiah": 0,
      Novel: 0,
      Cerpen: 0,
      Puisi: 0,
      Artikel: 0,
      Opini: 0,
    };
    for (const item of items) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => {
        const matchCat =
          filterCategory === "ALL" || item.category === filterCategory;
        if (!matchCat) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.author.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      });
  }, [items, filterCategory, searchQuery]);

  const persistLibrary = async (
    nextItems: LibraryItem[],
    successFallback: string
  ): Promise<boolean> => {
    setIsSaving(true);
    setFormError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/content/library", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: nextItems,
          ...(lastUpdatedAt ? { expectedUpdatedAt: lastUpdatedAt } : {}),
        }),
      });

      const body = (await res.json().catch(() => null)) as {
        data?: LibraryItem[];
        updatedAt?: string;
        message?: string;
        detail?: string;
        errors?: { message: string }[];
      } | null;

      if (res.status === 409) {
        const freshRes = await fetch("/api/admin/content/library", {
          credentials: "include",
        }).catch(() => null);
        const freshBody = freshRes
          ? ((await freshRes.json().catch(() => null)) as {
              data?: LibraryItem[];
              updatedAt?: string;
            } | null)
          : null;

        if (freshBody && Array.isArray(freshBody.data)) {
          setItems(freshBody.data);
          onItemsChange?.(freshBody.data);
          setLastUpdatedAt(freshBody.updatedAt ?? null);
        }

        const conflictMsg =
          "Koleksi Perpustakaan baru saja diubah pengurus lain. Data sudah otomatis disegarkan—periksa kembali lalu klik Simpan ulang.";
        setFormError(conflictMsg);
        setFeedback({ type: "error", text: conflictMsg });
        return false;
      }

      if (!res.ok) {
        const errMsg =
          body?.errors?.[0]?.message ||
          body?.detail ||
          `Gagal menyimpan perubahan (${res.status}).`;
        throw new Error(errMsg);
      }

      const savedItems = Array.isArray(body?.data) ? body.data : nextItems;
      setItems(savedItems);
      if (body?.updatedAt) setLastUpdatedAt(body.updatedAt);
      onItemsChange?.(savedItems);
      setFeedback({
        type: "success",
        text: body?.message || successFallback,
      });
      return true;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kendala saat menyimpan.";
      setFormError(msg);
      setFeedback({ type: "error", text: msg });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const openCreateModal = () => {
    const defaultCat: LibraryCategory =
      filterCategory === "ALL" ? "E-book" : filterCategory;
    setEditingIndex(null);
    setForm(createEmptyForm(defaultCat));
    setUploadedFileName(null);
    setUploadProgress(0);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (originalIndex: number) => {
    const target = items[originalIndex];
    if (!target) return;
    setEditingIndex(originalIndex);
    setForm(itemToForm(target));
    setUploadedFileName(null);
    setUploadProgress(0);
    setFormError(null);
    setModalOpen(true);
  };

  const handleCategoryChange = (nextCategory: LibraryCategory) => {
    setForm((prev) => {
      const nextDefaultMode: LibraryContentMode = isDefaultPdfCategory(
        nextCategory
      )
        ? "pdf"
        : "text";
      const hasExistingPdf = Boolean(prev.pdfUrl.trim() || prev.driveUrl.trim());
      const hasExistingText = Boolean(prev.contentText.trim());

      const nextMode =
        !hasExistingPdf && !hasExistingText ? nextDefaultMode : prev.contentMode;

      return {
        ...prev,
        category: nextCategory,
        contentMode: nextMode,
      };
    });
  };

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);

    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      setFormError("Hanya file berformat PDF (.pdf) yang diperbolehkan.");
      if (pdfInputRef.current) pdfInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_PDF_SIZE_BYTES) {
      setFormError(
        "Ukuran file PDF maksimal 25 MB. Untuk file lebih besar, pilih tab Link Google Drive."
      );
      if (pdfInputRef.current) pdfInputRef.current.value = "";
      return;
    }

    setIsUploadingPdf(true);
    setUploadProgress(5);

    try {
      const signRes = await fetch("/api/library/upload-pdf", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          size: file.size,
          contentType: file.type || "application/pdf",
        }),
      });

      const signBody = (await signRes.json().catch(() => null)) as {
        signedUrl?: string;
        publicUrl?: string;
        detail?: string;
        errors?: { message: string }[];
      } | null;

      if (!signRes.ok || !signBody?.signedUrl || !signBody?.publicUrl) {
        throw new Error(
          signBody?.errors?.[0]?.message ||
            signBody?.detail ||
            "Gagal menyiapkan unggahan PDF."
        );
      }

      await uploadFileWithProgress(signBody.signedUrl, file, (pct) => {
        setUploadProgress(Math.max(10, pct));
      });

      setUploadedFileName(file.name);
      setForm((prev) => ({
        ...prev,
        pdfUrl: signBody.publicUrl || "",
        pdfSourceTab: "supabase",
      }));
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal mengunggah file PDF."
      );
    } finally {
      setIsUploadingPdf(false);
      if (pdfInputRef.current) pdfInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const isPdf = form.contentMode === "pdf";
    const trimmedTitle = form.title.trim();
    const trimmedAuthor = form.author.trim();
    const trimmedSummary = form.summary.trim();
    const trimmedPdfUrl =
      form.pdfSourceTab === "supabase" ? form.pdfUrl.trim() : "";
    const trimmedDriveUrl =
      form.pdfSourceTab === "drive" ? form.driveUrl.trim() : "";

    const blocks =
      form.category === "Puisi"
        ? form.contentText
            .split(/\r?\n\s*\r?\n+/)
            .map((stanza) =>
              stanza
                .split(/\r?\n/)
                .map((line) => line.trimEnd())
                .join("\n")
                .trim()
            )
            .filter(Boolean)
        : form.contentText
            .split(/\r?\n+/)
            .map((line) => line.trim())
            .filter(Boolean);

    if (!trimmedTitle || !trimmedAuthor || !trimmedSummary) {
      setFormError("Judul, penulis, dan ringkasan wajib diisi.");
      return;
    }

    if (isPdf) {
      if (form.pdfSourceTab === "supabase") {
        if (!trimmedPdfUrl || !isValidSupabasePdfUrl(trimmedPdfUrl)) {
          setFormError(
            "Silakan unggah file PDF terlebih dahulu sebelum menerbitkan koleksi."
          );
          return;
        }
      } else if (
        !trimmedDriveUrl ||
        !extractGoogleDriveFileId(trimmedDriveUrl)
      ) {
        setFormError(
          "Tautan Google Drive PDF tidak valid. Salin link file dari Google Drive (contoh: https://drive.google.com/file/d/.../view)."
        );
        return;
      }
    } else if (blocks.length === 0) {
      setFormError(
        `Isi tulisan wajib diisi minimal 1 ${
          form.category === "Puisi" ? "bait" : "paragraf"
        } untuk kategori ${form.category}.`
      );
      return;
    }

    const isEditing = editingIndex !== null;
    const payloadItem: LibraryItem = {
      id: form.id || `lib-${Date.now()}`,
      slug: isEditing ? form.slug || "" : "",
      title: trimmedTitle,
      category: form.category,
      contentMode: form.contentMode,
      author: trimmedAuthor,
      publishedAt: form.publishedAt.trim() || getTodayLabel(),
      year: form.year.trim() || undefined,
      readTime: isPdf ? undefined : form.readTime.trim() || "4 menit baca",
      pagesLabel: isPdf ? form.pagesLabel.trim() || undefined : undefined,
      summary: trimmedSummary,
      coverUrl: form.coverUrl.trim() || undefined,
      pdfUrl: isPdf && trimmedPdfUrl ? trimmedPdfUrl : undefined,
      driveUrl: isPdf && trimmedDriveUrl ? trimmedDriveUrl : undefined,
      content: isPdf ? [] : blocks,
      featured: form.featured,
    };

    const nextItems = isEditing
      ? items.some((item) => item.id === payloadItem.id)
        ? items.map((item) => (item.id === payloadItem.id ? payloadItem : item))
        : [payloadItem, ...items]
      : [payloadItem, ...items];

    const ok = await persistLibrary(
      nextItems,
      isEditing
        ? "Koleksi Perpustakaan berhasil diperbarui."
        : "Koleksi baru berhasil ditambahkan ke Perpustakaan."
    );

    if (ok) {
      setModalOpen(false);
    }
  };

  const handleDelete = async (originalIndex: number) => {
    const target = items[originalIndex];
    if (!target) return;
    if (
      !window.confirm(
        `Hapus "${target.title}" (${target.category}) dari Perpustakaan Digital?`
      )
    ) {
      return;
    }

    const nextItems = items.filter((item) => item.id !== target.id);
    await persistLibrary(nextItems, "Koleksi berhasil dihapus.");
  };

  const isFormPdf = form.contentMode === "pdf";
  const detectedDriveId = extractGoogleDriveFileId(form.driveUrl);
  const hasValidSupabasePdf = isValidSupabasePdfUrl(form.pdfUrl);

  return (
    <div className="space-y-5">
      {/* Header & Tombol Tambah */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[6px_6px_0px_#0c4a6e] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
              <Library className="h-3.5 w-3.5" />
              <span>Akses: {roleLabel}</span>
            </span>
            <span className="rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
              Total {items.length} Koleksi • 7 Kategori
            </span>
          </div>
          <h2 className="mt-2 text-lg font-black text-[#0c4a6e] sm:text-xl">
            Kelola Perpustakaan Digital PD IPM Pemalang
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-slate-600">
            Unggah PDF langsung ke Supabase (maks. 25 MB), tempel Link Google Drive, atau tulis langsung di website untuk 7 kategori literasi.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href="/perpustakaan"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2.5 text-xs font-black text-[#0c4a6e] hover:bg-brand-ice"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Lihat Halaman Publik</span>
          </a>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Koleksi</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-2xl border-2 p-3.5 text-xs font-bold ${
            feedback.type === "success"
              ? "border-emerald-600 bg-emerald-50 text-emerald-900"
              : "border-rose-500 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter 7 Kategori & Pencarian */}
      <div className="space-y-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCategory("ALL")}
            className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
              filterCategory === "ALL"
                ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint"
                : "border-sky-200 bg-brand-ice/70 text-[#0c4a6e] hover:border-[#0c4a6e]"
            }`}
          >
            Semua ({items.length})
          </button>
          {LIBRARY_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setFilterCategory(cat.label)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
                filterCategory === cat.label
                  ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint"
                  : "border-sky-200 bg-brand-ice/70 text-[#0c4a6e] hover:border-[#0c4a6e]"
              }`}
            >
              <CategoryBadgeIcon category={cat.label} />
              <span>
                {cat.label} ({countsByCategory[cat.label] ?? 0})
              </span>
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau penulis koleksi..."
            className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/60 py-2 pr-9 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full bg-slate-200 p-1 text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Daftar Koleksi */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-sky-300 bg-white p-8 text-center">
          <Library className="mx-auto h-9 w-9 text-brand-blue" />
          <p className="mt-2 text-sm font-black text-[#0c4a6e]">
            Belum ada koleksi pada filter ini
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Klik tombol &ldquo;Tambah Koleksi&rdquo; di kanan atas untuk menambahkan E-book, Karya Ilmiah, Novel, Cerpen, Puisi, Artikel, atau Opini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredItems.map(({ item, originalIndex }) => {
            const isPdf = resolveLibraryContentMode(item) === "pdf";
            const pdfSourceLabel = item.pdfUrl
              ? "Supabase PDF"
              : item.driveUrl
              ? "Drive PDF"
              : "PDF";

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]"
              >
                <div className="flex gap-3.5">
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice">
                    {item.coverUrl ? (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Library className="h-6 w-6 text-brand-blue" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        <CategoryBadgeIcon category={item.category} />
                        <span>{item.category}</span>
                      </span>
                      {isPdf && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0c4a6e] px-2 py-0.5 text-[10px] font-black text-sky-100">
                          <Lock className="h-2.5 w-2.5 text-brand-mint" />
                          <span>{pdfSourceLabel}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 line-clamp-2 text-sm font-black text-[#0c4a6e]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-bold text-slate-500">
                      {item.author} • {item.year || item.publishedAt}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-slate-600">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sky-100 pt-3">
                  <a
                    href={`/perpustakaan/${encodeURIComponent(item.slug)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-black text-brand-blue hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Pratinjau</span>
                  </a>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => openEditModal(originalIndex)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-ice px-3 py-1 text-xs font-black text-[#0c4a6e] hover:bg-sky-100 disabled:opacity-50"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleDelete(originalIndex)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-rose-500 bg-rose-50 px-3 py-1 text-xs font-black text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Koleksi */}
      {modalOpen && (
        <div
          onClick={() => !isSaving && !isUploadingPdf && setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between bg-[#0c4a6e] px-5 py-4 text-white">
              <div>
                <h3 className="text-base font-black sm:text-lg">
                  {editingIndex !== null
                    ? "Edit Koleksi Perpustakaan"
                    : "Tambah Koleksi Perpustakaan"}
                </h3>
                <p className="text-[11px] font-bold text-sky-200">
                  Pilih kategori dan format konten (File PDF atau Tulis Langsung).
                </p>
              </div>
              <button
                type="button"
                disabled={isSaving || isUploadingPdf}
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body Form */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 space-y-4 overflow-y-auto p-5"
            >
              {formError && (
                <div className="flex items-start gap-2 rounded-2xl border-2 border-rose-500 bg-rose-50 p-3 text-xs font-bold text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Pilih 7 Kategori */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                  Kategori Koleksi
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LIBRARY_CATEGORIES.map((cat) => {
                    const active = form.category === cat.label;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => handleCategoryChange(cat.label)}
                        className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 px-2.5 py-2 text-xs font-black transition-all ${
                          active
                            ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[2px_2px_0px_#4ade80]"
                            : "border-sky-200 bg-brand-ice/60 text-[#0c4a6e] hover:border-[#0c4a6e]"
                        }`}
                      >
                        <CategoryBadgeIcon category={cat.label} />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pilih Format Konten: PDF vs Tulis Langsung */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                  Format Penyajian
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, contentMode: "pdf" }))
                    }
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-black transition-all ${
                      isFormPdf
                        ? "border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]"
                        : "border-sky-200 bg-white text-slate-600 hover:border-[#0c4a6e]"
                    }`}
                  >
                    <FileUp className="h-4 w-4" />
                    <span>Dokumen PDF (Baca Online)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, contentMode: "text" }))
                    }
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-black transition-all ${
                      !isFormPdf
                        ? "border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]"
                        : "border-sky-200 bg-white text-slate-600 hover:border-[#0c4a6e]"
                    }`}
                  >
                    <PenLine className="h-4 w-4" />
                    <span>Tulis Langsung di Web</span>
                  </button>
                </div>
              </div>

              {/* Sampul Cover (Opsional) */}
              <AdminImageUploadField
                label="Sampul / Cover (Opsional)"
                folder="perpustakaan"
                value={form.coverUrl}
                helperText="Unggah sampul JPG/PNG/WebP (maks. 5 MB). Kosongkan jika ingin memakai desain sampul bawaan."
                onChange={(url) =>
                  setForm((prev) => ({ ...prev, coverUrl: url }))
                }
              />

              {/* Judul */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                  Judul {form.category} *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder={
                    form.category === "Puisi"
                      ? "Contoh: Senja di Pesisir Pemalang"
                      : isFormPdf
                      ? "Contoh: Modul Perkaderan Taruna Melati 1 PD IPM Pemalang"
                      : "Contoh: Menumbuhkan Budaya Literasi Pelajar di Era Digital"
                  }
                  className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                />
              </div>

              {/* Penulis & Tahun/Tanggal */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    Penulis / Penyusun *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, author: e.target.value }))
                    }
                    placeholder="Nama penulis atau tim bidang"
                    className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    {isFormPdf ? "Tahun Terbit" : "Tanggal Publikasi"}
                  </label>
                  {isFormPdf ? (
                    <input
                      type="text"
                      value={form.year}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, year: e.target.value }))
                      }
                      placeholder="2026"
                      className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={form.publishedAt}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          publishedAt: e.target.value,
                        }))
                      }
                      placeholder="29 Desember 2026"
                      className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                    />
                  )}
                </div>
              </div>

              {/* Meta Tambahan */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                  {isFormPdf
                    ? "Keterangan Halaman (Opsional)"
                    : "Estimasi Waktu Baca"}
                </label>
                {isFormPdf ? (
                  <input
                    type="text"
                    value={form.pagesLabel}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        pagesLabel: e.target.value,
                      }))
                    }
                    placeholder="Contoh: 48 halaman"
                    className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={form.readTime}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        readTime: e.target.value,
                      }))
                    }
                    placeholder="Contoh: 5 menit baca"
                    className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                )}
              </div>

              {/* Ringkasan / Sinopsis */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                  {isFormPdf
                    ? "Sinopsis / Abstrak Singkat *"
                    : "Ringkasan Singkat *"}
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  placeholder="Tuliskan gambaran singkat isi bacaan agar pengunjung tertarik membaca..."
                  className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                />
              </div>

              {/* KONDISIONAL: DOKUMEN PDF (SUPABASE / DRIVE) vs TULIS LANGSUNG */}
              {isFormPdf ? (
                <div className="space-y-3 rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                      Sumber Dokumen PDF *
                    </label>
                    <div className="inline-flex rounded-full border-2 border-[#0c4a6e] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            pdfSourceTab: "supabase",
                          }))
                        }
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black transition-colors ${
                          form.pdfSourceTab === "supabase"
                            ? "bg-[#0c4a6e] text-brand-mint"
                            : "text-[#0c4a6e] hover:bg-brand-ice"
                        }`}
                      >
                        <FileUp className="h-3 w-3" />
                        <span>Unggah PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            pdfSourceTab: "drive",
                          }))
                        }
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black transition-colors ${
                          form.pdfSourceTab === "drive"
                            ? "bg-[#0c4a6e] text-brand-mint"
                            : "text-[#0c4a6e] hover:bg-brand-ice"
                        }`}
                      >
                        <Link2 className="h-3 w-3" />
                        <span>Link Google Drive</span>
                      </button>
                    </div>
                  </div>

                  {form.pdfSourceTab === "supabase" ? (
                    <div className="space-y-2.5">
                      <input
                        ref={pdfInputRef}
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={handlePdfUpload}
                        className="hidden"
                      />

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          disabled={isUploadingPdf || isSaving}
                          onClick={() => pdfInputRef.current?.click()}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] disabled:opacity-60"
                        >
                          {isUploadingPdf ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Mengunggah {uploadProgress}%...</span>
                            </>
                          ) : (
                            <>
                              <FileUp className="h-4 w-4" />
                              <span>
                                {hasValidSupabasePdf
                                  ? "Ganti File PDF"
                                  : "Pilih & Unggah PDF (Maks. 25 MB)"}
                              </span>
                            </>
                          )}
                        </button>

                        {hasValidSupabasePdf && !isUploadingPdf && (
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedFileName(null);
                              setForm((prev) => ({ ...prev, pdfUrl: "" }));
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-rose-500 bg-rose-50 px-3 py-1.5 text-xs font-black text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus PDF</span>
                          </button>
                        )}
                      </div>

                      {isUploadingPdf && (
                        <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#0c4a6e] bg-white">
                          <div
                            className="h-full bg-gradient-to-r from-[#0284c7] to-brand-mint transition-all duration-200"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}

                      {hasValidSupabasePdf && (
                        <div className="flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <div className="min-w-0">
                            <p>
                              File PDF siap dibaca langsung di website (tanpa tombol unduh).
                            </p>
                            <p className="mt-0.5 truncate text-[11px] font-semibold text-emerald-700">
                              {uploadedFileName ||
                                form.pdfUrl.split("/").pop()}
                            </p>
                          </div>
                        </div>
                      )}

                      <p className="text-[11px] font-semibold text-slate-600">
                        File diunggah langsung ke penyimpanan Supabase PD IPM Pemalang (aman dari batas ukuran 4,5 MB Vercel). Jika ukuran PDF di atas 25 MB, gunakan tab <strong>Link Google Drive</strong>.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <input
                        type="url"
                        value={form.driveUrl}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            driveUrl: e.target.value,
                          }))
                        }
                        placeholder="https://drive.google.com/file/d/xxxxxxxxxxxx/view?usp=sharing"
                        className="w-full rounded-xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none sm:text-sm"
                      />

                      {form.driveUrl.trim() && (
                        <p
                          className={`flex items-center gap-1.5 text-xs font-extrabold ${
                            detectedDriveId
                              ? "text-emerald-700"
                              : "text-rose-600"
                          }`}
                        >
                          {detectedDriveId ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                              <span>
                                Link Google Drive valid — siap ditampilkan dalam mode baca saja.
                              </span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-4 w-4 shrink-0" />
                              <span>
                                Format link Google Drive belum dikenali. Gunakan tautan file PDF langsung dari Google Drive.
                              </span>
                            </>
                          )}
                        </p>
                      )}

                      <div className="rounded-xl border border-sky-200 bg-white p-3 text-[11px] font-semibold leading-relaxed text-slate-600">
                        <strong className="text-[#0c4a6e]">
                          Tips di Google Drive:
                        </strong>{" "}
                        Atur akses ke{" "}
                        <strong>Siapa saja yang memiliki link (Pengakses lihat saja)</strong>, lalu klik ikon <strong>Gerigi</strong> dan hilangkan centang izin download/cetak/salin.
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    Isi {form.category} Lengkap *
                  </label>
                  <textarea
                    rows={9}
                    required
                    value={form.contentText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        contentText: e.target.value,
                      }))
                    }
                    placeholder={
                      form.category === "Puisi"
                        ? "Tulis baris demi baris puisi di sini...\n\nTekan Enter 2 kali untuk berpindah ke bait berikutnya."
                        : "Tulis isi karya di sini. Tekan Enter untuk membuat paragraf baru..."
                    }
                    className="w-full rounded-2xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-medium leading-relaxed text-slate-800 focus:border-[#0c4a6e] focus:outline-none"
                  />
                  <p className="text-[11px] font-semibold text-slate-500">
                    {form.category === "Puisi"
                      ? "Khusus Puisi: tekan Enter 1x untuk ganti baris dalam satu bait, dan Enter 2x (baris kosong) untuk pindah ke bait baru."
                      : "Setiap baris baru (Enter) otomatis ditampilkan sebagai paragraf rapi di halaman baca website."}
                  </p>
                </div>
              )}

              {/* Footer Modal */}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-sky-100 pt-4">
                <button
                  type="button"
                  disabled={isSaving || isUploadingPdf}
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border-2 border-slate-300 bg-white px-5 py-2.5 text-xs font-black text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploadingPdf}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>
                      {editingIndex !== null
                        ? "Simpan Perubahan"
                        : "Terbitkan ke Perpustakaan"}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
