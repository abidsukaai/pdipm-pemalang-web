"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Award,
  Layers,
  Pencil,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserCheck,
} from "lucide-react";
import {
  BidangDivisionItem,
  CardAccentTheme,
  PimpinanHarianMember,
} from "@/features/profile/data/structure-mock";
import { StructureSectionData } from "@/features/admin/content.dto";
import { AdminImageUploadField } from "@/features/admin/components/AdminImageUploadField";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

type PimpinanKey = "ketuaUmum" | "sekretarisUmum" | "bendahara1" | "bendahara2";

const PIMPINAN_KEYS: PimpinanKey[] = [
  "ketuaUmum",
  "sekretarisUmum",
  "bendahara1",
  "bendahara2",
];

export function AdminStructureManager() {
  const [data, setData] = useState<StructureSectionData | null>(null);
  const [activeTab, setActiveTab] = useState<"pimpinan" | "bidang">("pimpinan");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // State modal edit Pimpinan Harian
  const [editingPimpinanKey, setEditingPimpinanKey] =
    useState<PimpinanKey | null>(null);
  const [pimpinanForm, setPimpinanForm] = useState<{
    name: string;
    roleTitle: string;
    backdropText: string;
    photoPath: string;
    period: string;
    tagline: string;
    accent: CardAccentTheme;
    responsibilitiesText: string;
  } | null>(null);

  // State modal edit Bidang
  const [editingBidangId, setEditingBidangId] = useState<string | null>(null);
  const [bidangForm, setBidangForm] = useState<{
    shortTitle: string;
    fullName: string;
    backdropText: string;
    photoPath: string;
    accent: CardAccentTheme;
    ketuaBidang: string;
    sekretarisBidang: string;
    anggotaText: string;
    fokusGerakan: string;
    programText: string;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{ data: StructureSectionData }>(
          "/api/admin/content/structure"
        );
        setData(res.data);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const persistStructure = async (
    nextData: StructureSectionData,
    successMsg: string
  ) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ data: StructureSectionData }>(
        "/api/admin/content/structure",
        { data: nextData }
      );
      setData(res.data);
      setFeedback({ type: "success", text: successMsg });
      return true;
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const openEditPimpinan = (key: PimpinanKey) => {
    if (!data) return;
    const item = data.pimpinanHarian[key];
    setEditingPimpinanKey(key);
    setPimpinanForm({
      name: item.name,
      roleTitle: item.roleTitle,
      backdropText: item.backdropText,
      photoPath: item.photoPath,
      period: item.period,
      tagline: item.tagline,
      accent: item.accent,
      responsibilitiesText: item.responsibilities.join("\n"),
    });
  };

  const handleSavePimpinan = async (e: FormEvent) => {
    e.preventDefault();
    if (!data || !editingPimpinanKey || !pimpinanForm) return;

    const current = data.pimpinanHarian[editingPimpinanKey];
    const updatedMember: PimpinanHarianMember = {
      ...current,
      name: pimpinanForm.name.trim(),
      roleTitle: pimpinanForm.roleTitle.trim(),
      backdropText: pimpinanForm.backdropText.trim().toUpperCase(),
      photoPath: pimpinanForm.photoPath.trim(),
      period: pimpinanForm.period.trim(),
      tagline: pimpinanForm.tagline.trim(),
      accent: pimpinanForm.accent,
      people: [
        {
          name: pimpinanForm.name.trim(),
          roleBadge: current.people[0]?.roleBadge || "KETUA UMUM",
        },
      ],
      responsibilities: pimpinanForm.responsibilitiesText
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean),
    };

    const nextData: StructureSectionData = {
      ...data,
      pimpinanHarian: {
        ...data.pimpinanHarian,
        [editingPimpinanKey]: updatedMember,
      },
    };

    const ok = await persistStructure(
      nextData,
      `Data ${updatedMember.roleTitle} berhasil diperbarui.`
    );
    if (ok) {
      setEditingPimpinanKey(null);
      setPimpinanForm(null);
    }
  };

  const openEditBidang = (bidang: BidangDivisionItem) => {
    setEditingBidangId(bidang.id);
    setBidangForm({
      shortTitle: bidang.shortTitle,
      fullName: bidang.fullName,
      backdropText: bidang.backdropText,
      photoPath: bidang.photoPath,
      accent: bidang.accent,
      ketuaBidang: bidang.ketuaBidang,
      sekretarisBidang: bidang.sekretarisBidang,
      anggotaText: bidang.anggota.join("\n"),
      fokusGerakan: bidang.fokusGerakan,
      programText: bidang.programUnggulan.join("\n"),
    });
  };

  const handleSaveBidang = async (e: FormEvent) => {
    e.preventDefault();
    if (!data || !editingBidangId || !bidangForm) return;

    const nextBidangList = data.bidangList.map((b) => {
      if (b.id !== editingBidangId) return b;
      return {
        ...b,
        shortTitle: bidangForm.shortTitle.trim(),
        fullName: bidangForm.fullName.trim(),
        backdropText: bidangForm.backdropText.trim().toUpperCase(),
        photoPath: bidangForm.photoPath.trim(),
        accent: bidangForm.accent,
        ketuaBidang: bidangForm.ketuaBidang.trim(),
        sekretarisBidang: bidangForm.sekretarisBidang.trim(),
        anggota: bidangForm.anggotaText
          .split(/\n+/)
          .map((m) => m.trim())
          .filter(Boolean),
        fokusGerakan: bidangForm.fokusGerakan.trim(),
        programUnggulan: bidangForm.programText
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean),
      };
    });

    const ok = await persistStructure(
      { ...data, bidangList: nextBidangList },
      `Data ${bidangForm.shortTitle} berhasil diperbarui.`
    );
    if (ok) {
      setEditingBidangId(null);
      setBidangForm(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      {/* Header & Sakelar Tab (Penuh Lebar di Mobile, Compact di Desktop) */}
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[10px] font-black text-[#0c4a6e] sm:text-[11px]">
            <Users className="h-3.5 w-3.5" />
            <span>Modul Struktur 3D</span>
          </span>
          <h2 className="mt-1.5 text-xl font-black text-[#0c4a6e] sm:text-2xl lg:text-3xl">
            Kelola Struktur PD IPM Pemalang
          </h2>
          <p className="text-xs font-semibold text-slate-600 sm:text-sm">
            Ganti foto PNG transparan, nama pimpinan harian, serta personel 8 bidang gerakan.
          </p>
        </div>

        {/* Sakelar Tab Responsif */}
        <div className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border-2 border-[#0c4a6e] bg-white p-1 shadow-[3px_3px_0px_#0c4a6e] sm:inline-flex sm:w-auto sm:rounded-full sm:p-1.5 sm:shadow-[4px_4px_0px_#0c4a6e]">
          <button
            type="button"
            onClick={() => setActiveTab("pimpinan")}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition-all sm:rounded-full sm:px-4 ${
              activeTab === "pimpinan"
                ? "bg-[#0284c7] text-white"
                : "text-[#0c4a6e] hover:bg-brand-ice"
            }`}
          >
            <Award className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Pimpinan (4)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bidang")}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition-all sm:rounded-full sm:px-4 ${
              activeTab === "bidang"
                ? "bg-[#0284c7] text-white"
                : "text-[#0c4a6e] hover:bg-brand-ice"
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {data ? `${data.bidangList.length} Bidang` : "8 Bidang"}
            </span>
          </button>
        </div>
      </div>

      {/* Notifikasi */}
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

      {isLoading || !data ? (
        <div className="flex items-center justify-center rounded-3xl border-2 border-[#0c4a6e] bg-white p-10 text-sm font-bold text-[#0c4a6e] sm:border-[3px] sm:p-12">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat data struktur pimpinan...</span>
        </div>
      ) : activeTab === "pimpinan" ? (
        /* TAB 1: PIMPINAN HARIAN — LIST HORIZONTAL RINGKAS DI MOBILE */
        <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-2">
          {PIMPINAN_KEYS.map((key) => {
            const member = data.pimpinanHarian[key];
            return (
              <div
                key={member.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#0c4a6e] bg-white p-3.5 shadow-[3px_3px_0px_#0c4a6e] sm:rounded-[28px] sm:border-[3px] sm:p-5 sm:shadow-[5px_5px_0px_#0c4a6e]"
              >
                <div className="flex items-center gap-3 sm:items-start sm:gap-4">
                  {/* Thumbnail Foto */}
                  <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-[#0c4a6e] bg-gradient-to-b from-[#0369a1] to-[#38bdf8] sm:h-22 sm:w-20 sm:rounded-2xl">
                    {member.photoPath ? (
                      <img
                        src={member.photoPath}
                        alt={member.name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-full w-full object-contain object-bottom"
                      />
                    ) : (
                      <Users className="h-6 w-6 text-brand-mint sm:h-7 sm:w-7" />
                    )}
                  </div>

                  {/* Info Pimpinan */}
                  <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                    <span className="inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-2 py-0.5 text-[9px] font-black uppercase text-[#0c4a6e] sm:px-2.5 sm:text-[10px]">
                      {member.roleTitle}
                    </span>
                    <h3 className="truncate text-sm font-black text-[#0c4a6e] sm:text-base">
                      {member.name}
                    </h3>
                    <p className="line-clamp-1 text-[11px] font-semibold text-slate-600 sm:text-xs">
                      {member.tagline}
                    </p>
                    <p className="hidden truncate text-[11px] font-bold text-brand-blue sm:block">
                      Foto: {member.photoPath || "(belum diisi)"}
                    </p>
                  </div>

                  {/* Tombol Edit Ringkas di Sisi Kanan (Khusus Mobile) */}
                  <button
                    type="button"
                    onClick={() => openEditPimpinan(key)}
                    aria-label={`Edit ${member.roleTitle}`}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-3 text-[11px] font-black text-white shadow-[2px_2px_0px_#0c4a6e] active:scale-95 sm:hidden"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                </div>

                {/* Footer Aksi Desktop */}
                <div className="hidden justify-end border-t border-sky-100 pt-3 sm:flex">
                  <button
                    type="button"
                    onClick={() => openEditPimpinan(key)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-4 py-1.5 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Profil &amp; Foto 3D</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TAB 2: 8 BIDANG GERAKAN — LIST HORIZONTAL RINGKAS DI MOBILE */
        <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-2">
          {data.bidangList.map((bidang) => (
            <div
              key={bidang.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#0c4a6e] bg-white p-3.5 shadow-[3px_3px_0px_#0c4a6e] sm:rounded-[28px] sm:border-[3px] sm:p-5 sm:shadow-[5px_5px_0px_#0c4a6e]"
            >
              <div className="flex items-center gap-3 sm:items-start sm:gap-4">
                {/* Thumbnail Foto */}
                <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-[#0c4a6e] bg-gradient-to-b from-[#0c4a6e] to-[#0284c7] sm:h-22 sm:w-20 sm:rounded-2xl">
                  {bidang.photoPath ? (
                    <img
                      src={bidang.photoPath}
                      alt={bidang.shortTitle}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-full w-full object-contain object-bottom"
                    />
                  ) : (
                    <Layers className="h-6 w-6 text-brand-mint sm:h-7 sm:w-7" />
                  )}
                </div>

                {/* Info Bidang */}
                <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-2 py-0.5 text-[9px] font-black text-[#0c4a6e] sm:px-2.5 sm:text-[10px]">
                      BIDANG {bidang.order}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-500 sm:hidden">
                      <UserCheck className="h-3 w-3 text-emerald-600" />
                      {bidang.anggota.length} org
                    </span>
                  </div>
                  <h3 className="truncate text-sm font-black text-[#0c4a6e] sm:text-base">
                    {bidang.shortTitle}
                  </h3>
                  <div className="space-y-0.5 text-[11px] font-bold text-slate-600 sm:text-xs">
                    <p className="truncate">
                      <span className="text-brand-blue">Ketua:</span>{" "}
                      {bidang.ketuaBidang}
                    </p>
                    <p className="hidden truncate sm:block">
                      <span className="text-emerald-700">Sekretaris:</span>{" "}
                      {bidang.sekretarisBidang}
                    </p>
                    <p className="hidden items-center gap-1 text-[11px] text-slate-500 sm:inline-flex">
                      <UserCheck className="h-3 w-3" />
                      <span>{bidang.anggota.length} Anggota terdaftar</span>
                    </p>
                  </div>
                </div>

                {/* Tombol Edit Ringkas di Sisi Kanan (Khusus Mobile) */}
                <button
                  type="button"
                  onClick={() => openEditBidang(bidang)}
                  aria-label={`Edit ${bidang.shortTitle}`}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-3 text-[11px] font-black text-white shadow-[2px_2px_0px_#0c4a6e] active:scale-95 sm:hidden"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </button>
              </div>

              {/* Footer Aksi Desktop */}
              <div className="hidden justify-end border-t border-sky-100 pt-3 sm:flex">
                <button
                  type="button"
                  onClick={() => openEditBidang(bidang)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-4 py-1.5 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Personel &amp; Foto 3D</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL EDIT PIMPINAN HARIAN */}
      <AnimatePresence>
        {editingPimpinanKey && pimpinanForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingPimpinanKey(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-xs sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[26px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e] sm:rounded-[30px]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0369a1] px-5 py-3.5 text-white sm:px-6 sm:py-4">
                <h3 className="text-base font-black sm:text-lg">
                  Edit {pimpinanForm.roleTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingPimpinanKey(null)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSavePimpinan} className="space-y-4 p-4 sm:p-6">
                <AdminImageUploadField
                  label="Foto Pengurus (Disarankan PNG Transparan)"
                  folder="pengurus"
                  value={pimpinanForm.photoPath}
                  helperText="Gunakan foto .png tanpa background agar efek poster 3D berlapis menyatu sempurna."
                  onChange={(url) =>
                    setPimpinanForm({ ...pimpinanForm, photoPath: url })
                  }
                />

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={pimpinanForm.name}
                    onChange={(e) =>
                      setPimpinanForm({ ...pimpinanForm, name: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Jabatan
                    </label>
                    <input
                      type="text"
                      required
                      value={pimpinanForm.roleTitle}
                      onChange={(e) =>
                        setPimpinanForm({
                          ...pimpinanForm,
                          roleTitle: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Teks Raksasa 3D
                    </label>
                    <input
                      type="text"
                      required
                      value={pimpinanForm.backdropText}
                      onChange={(e) =>
                        setPimpinanForm({
                          ...pimpinanForm,
                          backdropText: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold uppercase text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Tema Kartu
                    </label>
                    <select
                      value={pimpinanForm.accent}
                      onChange={(e) =>
                        setPimpinanForm({
                          ...pimpinanForm,
                          accent: e.target.value as CardAccentTheme,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    >
                      <option value="blue">Biru</option>
                      <option value="sky">Biru Muda</option>
                      <option value="mint">Hijau Muda</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Tagline Singkat
                  </label>
                  <input
                    type="text"
                    value={pimpinanForm.tagline}
                    onChange={(e) =>
                      setPimpinanForm({
                        ...pimpinanForm,
                        tagline: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Tugas &amp; Tanggung Jawab (1 Baris = 1 Poin)
                  </label>
                  <textarea
                    rows={4}
                    value={pimpinanForm.responsibilitiesText}
                    onChange={(e) =>
                      setPimpinanForm({
                        ...pimpinanForm,
                        responsibilitiesText: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingPimpinanKey(null)}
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
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL EDIT BIDANG */}
      <AnimatePresence>
        {editingBidangId && bidangForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingBidangId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-xs sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[26px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e] sm:rounded-[30px]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0369a1] px-5 py-3.5 text-white sm:px-6 sm:py-4">
                <h3 className="text-base font-black sm:text-lg">
                  Edit {bidangForm.shortTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingBidangId(null)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveBidang} className="space-y-4 p-4 sm:p-6">
                <AdminImageUploadField
                  label="Foto Grup / Perwakilan Bidang (PNG Transparan)"
                  folder="pengurus"
                  value={bidangForm.photoPath}
                  helperText="Foto transparan akan tampil melayang di depan teks raksasa bidang."
                  onChange={(url) =>
                    setBidangForm({ ...bidangForm, photoPath: url })
                  }
                />

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Nama Singkat
                    </label>
                    <input
                      type="text"
                      required
                      value={bidangForm.shortTitle}
                      onChange={(e) =>
                        setBidangForm({
                          ...bidangForm,
                          shortTitle: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Teks Raksasa 3D
                    </label>
                    <input
                      type="text"
                      required
                      value={bidangForm.backdropText}
                      onChange={(e) =>
                        setBidangForm({
                          ...bidangForm,
                          backdropText: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold uppercase text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Tema Kartu
                    </label>
                    <select
                      value={bidangForm.accent}
                      onChange={(e) =>
                        setBidangForm({
                          ...bidangForm,
                          accent: e.target.value as CardAccentTheme,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    >
                      <option value="blue">Biru</option>
                      <option value="sky">Biru Muda</option>
                      <option value="mint">Hijau Muda</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Nama Lengkap Bidang
                  </label>
                  <input
                    type="text"
                    required
                    value={bidangForm.fullName}
                    onChange={(e) =>
                      setBidangForm({ ...bidangForm, fullName: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Ketua Bidang
                    </label>
                    <input
                      type="text"
                      required
                      value={bidangForm.ketuaBidang}
                      onChange={(e) =>
                        setBidangForm({
                          ...bidangForm,
                          ketuaBidang: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Sekretaris Bidang
                    </label>
                    <input
                      type="text"
                      required
                      value={bidangForm.sekretarisBidang}
                      onChange={(e) =>
                        setBidangForm({
                          ...bidangForm,
                          sekretarisBidang: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Daftar Anggota Bidang (1 Baris = 1 Nama Anggota)
                  </label>
                  <textarea
                    rows={4}
                    value={bidangForm.anggotaText}
                    onChange={(e) =>
                      setBidangForm({
                        ...bidangForm,
                        anggotaText: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Fokus Gerakan
                  </label>
                  <textarea
                    rows={2}
                    value={bidangForm.fokusGerakan}
                    onChange={(e) =>
                      setBidangForm({
                        ...bidangForm,
                        fokusGerakan: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Fokus Program Kerja (1 Baris = 1 Program)
                  </label>
                  <textarea
                    rows={3}
                    value={bidangForm.programText}
                    onChange={(e) =>
                      setBidangForm({
                        ...bidangForm,
                        programText: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingBidangId(null)}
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
                    <span>Simpan Bidang</span>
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