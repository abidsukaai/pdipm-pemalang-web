"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  Images,
  FolderOpen,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
} from "lucide-react";
import { GalleryPhotoItem } from "@/features/gallery/data/gallery-mock";
import { GallerySectionData } from "@/features/admin/content.dto";
import { AdminImageUploadField } from "@/features/admin/components/AdminImageUploadField";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

interface PhotoFormState {
  title: string;
  dateLabel: string;
  location: string;
  caption: string;
  imageUrl: string;
  gradient: string;
}

const EMPTY_PHOTO: PhotoFormState = {
  title: "",
  dateLabel: "14 Desember 2026",
  location: "Kabupaten Pemalang",
  caption: "",
  imageUrl: "",
  gradient: "from-[#0c4a6e] via-[#0369a1] to-[#38bdf8]",
};

export function AdminGalleryManager() {
  const [driveUrl, setDriveUrl] = useState("");
  const [photos, setPhotos] = useState<GalleryPhotoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PhotoFormState>(EMPTY_PHOTO);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{ data: GallerySectionData }>(
          "/api/admin/content/gallery"
        );
        setDriveUrl(res.data.driveUrl);
        setPhotos(res.data.photos);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const persistGallery = async (
    nextData: GallerySectionData,
    successMsg: string
  ) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ data: GallerySectionData }>(
        "/api/admin/content/gallery",
        { data: nextData }
      );
      setDriveUrl(res.data.driveUrl);
      setPhotos(res.data.photos);
      setFeedback({ type: "success", text: successMsg });
      return true;
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDriveUrl = async (e: FormEvent) => {
    e.preventDefault();
    await persistGallery(
      { driveUrl: driveUrl.trim(), photos },
      "Tautan Google Drive dokumentasi berhasil diperbarui."
    );
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PHOTO);
    setModalOpen(true);
  };

  const openEdit = (item: GalleryPhotoItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      dateLabel: item.dateLabel,
      location: item.location,
      caption: item.caption,
      imageUrl: item.imageUrl || "",
      gradient: item.gradient,
    });
    setModalOpen(true);
  };

  const handleSubmitPhoto = async (e: FormEvent) => {
    e.preventDefault();
    const newItem: GalleryPhotoItem = {
      id: editingId || `gal-${Date.now()}`,
      title: form.title.trim(),
      dateLabel: form.dateLabel.trim() || "Desember 2026",
      location: form.location.trim() || "Kabupaten Pemalang",
      caption: form.caption.trim(),
      imageUrl: form.imageUrl.trim() || undefined,
      gradient: form.gradient,
    };

    const nextPhotos = editingId
      ? photos.map((p) => (p.id === editingId ? newItem : p))
      : [newItem, ...photos];

    const ok = await persistGallery(
      { driveUrl, photos: nextPhotos },
      editingId
        ? "Foto galeri berhasil diperbarui."
        : "Foto baru berhasil ditambahkan ke galeri."
    );
    if (ok) setModalOpen(false);
  };

  const handleDeletePhoto = async (item: GalleryPhotoItem) => {
    if (!window.confirm(`Hapus foto "${item.title}" dari galeri?`)) return;
    const nextPhotos = photos.filter((p) => p.id !== item.id);
    await persistGallery(
      { driveUrl, photos: nextPhotos },
      "Foto berhasil dihapus dari galeri."
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <Images className="h-3.5 w-3.5" />
            <span>Modul Dokumentasi</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Kelola Galeri &amp; Google Drive
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Unggah foto kegiatan baru, hapus foto, atau ubah link folder arsip Google Drive.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Tambah Foto Galeri</span>
        </button>
      </div>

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

      {/* Kartu Pengaturan Link Google Drive */}
      <form
        onSubmit={handleSaveDriveUrl}
        className="rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e]"
      >
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
          <FolderOpen className="h-4 w-4 text-emerald-600" />
          <span>Tautan Tombol “Lihat Semua Dokumentasi” (Google Drive)</span>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            required
            value={driveUrl}
            onChange={(e) => setDriveUrl(e.target.value)}
            placeholder="https://drive.google.com/drive/folders/..."
            className="flex-1 rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-5 py-2.5 text-xs font-black text-white shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Simpan Link Drive</span>
          </button>
        </div>
      </form>

      {/* Grid Daftar Foto */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat galeri foto...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="flex flex-col justify-between overflow-hidden rounded-[26px] border-[3px] border-[#0c4a6e] bg-white shadow-[5px_5px_0px_#0c4a6e]"
            >
              <div>
                <div
                  className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${photo.gradient}`}
                >
                  {photo.imageUrl && (
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="space-y-1 p-4">
                  <p className="text-[11px] font-extrabold text-brand-blue">
                    {photo.dateLabel}
                  </p>
                  <h2 className="text-base font-black leading-snug text-[#0c4a6e]">
                    {photo.title}
                  </h2>
                  <p className="flex items-center gap-1 text-xs font-bold text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="truncate">{photo.location}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t-2 border-sky-100 bg-brand-ice/50 px-4 py-3">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => openEdit(photo)}
                  className="flex-1 inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] py-1.5 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit / Ganti Foto</span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleDeletePhoto(photo)}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-rose-600 bg-rose-50 px-3 py-1.5 text-xs font-black text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Foto */}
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
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
            >
              <div className="flex items-center justify-between bg-[#0369a1] px-6 py-4 text-white">
                <h2 className="text-lg font-black">
                  {editingId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitPhoto} className="space-y-4 p-6">
                <AdminImageUploadField
                  label="File Foto Dokumentasi"
                  folder="galeri"
                  value={form.imageUrl}
                  helperText="Format JPG, PNG, atau WebP (maksimal 5 MB)."
                  onChange={(url) => setForm({ ...form, imageUrl: url })}
                />

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Judul Kegiatan / Foto
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Tanggal
                    </label>
                    <input
                      type="text"
                      value={form.dateLabel}
                      onChange={(e) =>
                        setForm({ ...form, dateLabel: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Lokasi
                    </label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) =>
                        setForm({ ...form, location: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Keterangan Singkat
                  </label>
                  <textarea
                    rows={3}
                    value={form.caption}
                    onChange={(e) =>
                      setForm({ ...form, caption: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-full border-2 border-slate-300 px-5 py-2.5 text-xs font-black text-slate-600"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                  >
                    {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{editingId ? "Simpan Foto" : "Tambahkan ke Galeri"}</span>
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