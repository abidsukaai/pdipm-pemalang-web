"use client";

import { FormEvent, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  X,
} from "lucide-react";

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  userEmail: string;
}

export function ChangePasswordModal({
  open,
  onClose,
  userEmail,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (!open) return null;

  const resetAndClose = () => {
    if (isSubmitting) return;
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setFeedback(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 8) {
      setFeedback({
        type: "error",
        text: "Kata sandi baru minimal 8 karakter.",
      });
      return;
    }

    if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setFeedback({
        type: "error",
        text: "Kata sandi baru wajib mengandung kombinasi huruf dan angka.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const body = (await res.json().catch(() => null)) as {
        message?: string;
        detail?: string;
        error?: string;
        errors?: { message: string }[];
      } | null;

      if (!res.ok) {
        throw new Error(
          body?.errors?.[0]?.message ||
            body?.detail ||
            body?.error ||
            `Gagal memperbarui kata sandi (${res.status}).`
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        text:
          body?.message ||
          "Kata sandi berhasil diperbarui. Gunakan sandi baru untuk login berikutnya.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Terjadi kendala saat memperbarui kata sandi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasMinLen = newPassword.length >= 8;
  const hasLetterAndNumber =
    /[A-Za-z]/.test(newPassword) && /[0-9]/.test(newPassword);

  return (
    <div
      onClick={resetAndClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0c4a6e] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-mint text-[#0c4a6e]">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-black leading-tight">
                Ubah Kata Sandi
              </h2>
              <p className="truncate text-[11px] font-semibold text-sky-200">
                {userEmail}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={resetAndClose}
            aria-label="Tutup modal ubah kata sandi"
            className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-2xl border-2 p-3 text-xs font-bold ${
                feedback.type === "success"
                  ? "border-emerald-600 bg-brand-mint-light text-emerald-950"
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

          {/* Sandi Saat Ini */}
          <div>
            <label className="block text-xs font-black uppercase text-[#0c4a6e]">
              Kata Sandi Saat Ini
            </label>
            <div className="relative mt-1.5">
              <input
                type={showCurrent ? "text" : "password"}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan kata sandi lama"
                className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 py-2.5 pr-11 pl-4 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label="Tampilkan sandi saat ini"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-500 hover:text-[#0c4a6e]"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Sandi Baru */}
          <div>
            <label className="block text-xs font-black uppercase text-[#0c4a6e]">
              Kata Sandi Baru
            </label>
            <div className="relative mt-1.5">
              <input
                type={showNew ? "text" : "password"}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter (huruf & angka)"
                className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 py-2.5 pr-11 pl-4 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label="Tampilkan sandi baru"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-500 hover:text-[#0c4a6e]"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  hasMinLen
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {hasMinLen ? "✓" : "•"} Min. 8 karakter
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  hasLetterAndNumber
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {hasLetterAndNumber ? "✓" : "•"} Huruf &amp; angka
              </span>
            </div>
          </div>

          {/* Konfirmasi Sandi Baru */}
          <div>
            <label className="block text-xs font-black uppercase text-[#0c4a6e]">
              Ulangi Kata Sandi Baru
            </label>
            <div className="relative mt-1.5">
              <input
                type={showConfirm ? "text" : "password"}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang kata sandi baru"
                className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 py-2.5 pr-11 pl-4 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label="Tampilkan konfirmasi sandi baru"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-500 hover:text-[#0c4a6e]"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={resetAndClose}
              className="cursor-pointer rounded-full border-2 border-slate-300 px-5 py-2.5 text-xs font-black text-slate-600 hover:bg-slate-50"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Simpan Sandi Baru</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
