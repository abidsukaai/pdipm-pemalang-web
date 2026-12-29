"use client";

import { ChangeEvent, useRef, useState } from "react";
import {
  Upload,
  Trash2,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react";

interface AdminImageUploadFieldProps {
  label: string;
  folder:
    | "galeri"
    | "pengurus"
    | "pc"
    | "pr"
    | "berita"
    | "brand"
    | "perpustakaan";
  value?: string;
  helperText?: string;
  onChange: (newUrl: string) => void;
}

export function AdminImageUploadField({
  label,
  folder,
  value,
  helperText,
  onChange,
}: AdminImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewErr, setPreviewErr] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      // Jangan set Content-Type manual agar browser otomatis membentuk boundary multipart
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const body = (await res.json().catch(() => null)) as {
        url?: string;
        detail?: string;
        errors?: { message: string }[];
      } | null;

      if (!res.ok || !body?.url) {
        const msg =
          body?.errors?.[0]?.message ||
          body?.detail ||
          "Gagal mengunggah foto. Coba file lain.";
        throw new Error(msg);
      }

      setPreviewErr(false);
      onChange(body.url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Terjadi kendala saat upload."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
        {label}
      </label>

      <div className="flex flex-col gap-3 rounded-2xl border-2 border-sky-200 bg-brand-ice/60 p-3.5 sm:flex-row sm:items-center">
        {/* Kotak Pratinjau Foto */}
        <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-[#0c4a6e] bg-white">
          {value && !previewErr ? (
            <img
              src={value}
              alt={label}
              onError={() => setPreviewErr(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-slate-400" />
          )}
        </div>

        {/* Kontrol Upload & Hapus */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1.5 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span>{value ? "Ganti Foto" : "Unggah Foto"}</span>
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => {
                  setPreviewErr(false);
                  onChange("");
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-rose-500 bg-rose-50 px-3 py-1.5 text-xs font-black text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={value || ""}
            onChange={(e) => {
              setPreviewErr(false);
              onChange(e.target.value);
            }}
            placeholder="/uploads/galeri/nama-foto.jpg"
            className="w-full rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#0c4a6e] focus:outline-none"
          />

          {helperText && (
            <p className="text-[11px] font-semibold text-slate-500">
              {helperText}
            </p>
          )}
        </div>
      </div>

      {uploadError && (
        <p className="flex items-center gap-1.5 text-xs font-bold text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{uploadError}</span>
        </p>
      )}
    </div>
  );
}
