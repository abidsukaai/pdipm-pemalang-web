"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  School,
  Home,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  ChevronDown,
  ChevronUp,
  FileText,
  Upload,
} from "lucide-react";
import {
  CabangItem,
  OfficerProfile,
  RantingBaseType,
  RantingItem,
  SubRegion,
} from "@/features/branches/data/branches-mock";
import { AdminImageUploadField } from "@/features/admin/components/AdminImageUploadField";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

const SUB_OPTIONS: SubRegion[] = ["Sub Timur", "Sub Tengah", "Sub Selatan"];

function createEmptyOfficers(prefix: string): OfficerProfile[] {
  return [
    { role: "Ketua", name: `Ketua ${prefix}`, photoPath: "" },
    { role: "Sekretaris", name: `Sekretaris ${prefix}`, photoPath: "" },
    { role: "Bendahara", name: `Bendahara ${prefix}`, photoPath: "" },
  ];
}

function createEmptyCabang(): CabangItem {
  return {
    id: "",
    name: "",
    kecamatan: "",
    sub: "Sub Tengah",
    status: "Aktif",
    sekretariat: "Gedung Dakwah Muhammadiyah Kab. Pemalang",
    whatsapp: "6281234567890",
    skNumber: "001-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    skFileUrl: "",
    bph: createEmptyOfficers("PC IPM"),
    rantings: [],
  };
}

function createEmptyRanting(): RantingItem {
  return {
    id: "",
    name: "",
    baseType: "Sekolah",
    period: "Periode 2025–2026",
    address: "Kabupaten Pemalang",
    whatsapp: "",
    catatanSingkat: "",
    pengurusUmum: createEmptyOfficers("PR IPM"),
  };
}

export function AdminBranchesManager() {
  const [branches, setBranches] = useState<CabangItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [subFilter, setSubFilter] = useState<"ALL" | SubRegion>("ALL");
  const [expandedPcId, setExpandedPcId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modal PC
  const [pcModalOpen, setPcModalOpen] = useState(false);
  const [editingPcId, setEditingPcId] = useState<string | null>(null);
  const [pcForm, setPcForm] = useState<CabangItem>(createEmptyCabang());
  const [uploadingSk, setUploadingSk] = useState(false);
  const skInputRef = useRef<HTMLInputElement>(null);

  // Modal PR
  const [prModalTargetPcId, setPrModalTargetPcId] = useState<string | null>(
    null
  );
  const [editingPrId, setEditingPrId] = useState<string | null>(null);
  const [prForm, setPrForm] = useState<RantingItem>(createEmptyRanting());

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{ data: CabangItem[] }>(
          "/api/admin/content/branches"
        );
        setBranches(res.data);
        if (res.data[0]) setExpandedPcId(res.data[0].id);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const filteredBranches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return branches.filter((pc) => {
      const matchSub = subFilter === "ALL" || pc.sub === subFilter;
      const matchQuery =
        !q ||
        pc.name.toLowerCase().includes(q) ||
        pc.kecamatan.toLowerCase().includes(q) ||
        pc.rantings.some((r) => r.name.toLowerCase().includes(q));
      return matchSub && matchQuery;
    });
  }, [branches, searchQuery, subFilter]);

  const persistBranches = async (
    nextList: CabangItem[],
    successMsg: string
  ) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ data: CabangItem[] }>(
        "/api/admin/content/branches",
        { data: nextList }
      );
      setBranches(res.data);
      setFeedback({ type: "success", text: successMsg });
      return true;
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // === HANDLER PC ===
  const openCreatePc = () => {
    setEditingPcId(null);
    setPcForm(createEmptyCabang());
    setPcModalOpen(true);
  };

  const openEditPc = (pc: CabangItem) => {
    setEditingPcId(pc.id);
    setPcForm({
      ...pc,
      bph: pc.bph.map((o) => ({ ...o })),
    });
    setPcModalOpen(true);
  };

  const handleUploadSkPdf = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSk(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "sk");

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
        throw new Error(
          body?.errors?.[0]?.message ||
            body?.detail ||
            "Gagal mengunggah file PDF SK."
        );
      }

      setPcForm((prev) => ({ ...prev, skFileUrl: body.url }));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Upload SK gagal.",
      });
    } finally {
      setUploadingSk(false);
      if (skInputRef.current) skInputRef.current.value = "";
    }
  };

  const handleSavePc = async (e: FormEvent) => {
    e.preventDefault();
    const savedPc: CabangItem = {
      ...pcForm,
      id: editingPcId || `pc-${Date.now()}`,
      name: pcForm.name.trim(),
      kecamatan: pcForm.kecamatan.trim(),
      sekretariat: pcForm.sekretariat.trim(),
      whatsapp: pcForm.whatsapp.replace(/[^0-9]/g, ""),
      skNumber: pcForm.skNumber.trim(),
      skPeriod: pcForm.skPeriod.trim(),
      skFileUrl: pcForm.skFileUrl?.trim() || undefined,
      bph: pcForm.bph.map((o) => ({
        ...o,
        name: o.name.trim(),
        photoPath: o.photoPath?.trim() || undefined,
      })),
    };

    const nextList = editingPcId
      ? branches.map((pc) => (pc.id === editingPcId ? savedPc : pc))
      : [savedPc, ...branches];

    const ok = await persistBranches(
      nextList,
      editingPcId
        ? `Data ${savedPc.name} berhasil diperbarui.`
        : `${savedPc.name} berhasil ditambahkan.`
    );
    if (ok) {
      setPcModalOpen(false);
      setExpandedPcId(savedPc.id);
    }
  };

  const handleDeletePc = async (pc: CabangItem) => {
    if (
      !window.confirm(
        `Hapus ${pc.name} beserta ${pc.rantings.length} ranting di bawahnya?`
      )
    )
      return;
    const nextList = branches.filter((item) => item.id !== pc.id);
    await persistBranches(nextList, `${pc.name} berhasil dihapus.`);
  };

  // === HANDLER PR ===
  const openCreatePr = (pcId: string) => {
    setPrModalTargetPcId(pcId);
    setEditingPrId(null);
    setPrForm(createEmptyRanting());
  };

  const openEditPr = (pcId: string, pr: RantingItem) => {
    setPrModalTargetPcId(pcId);
    setEditingPrId(pr.id);
    setPrForm({
      ...pr,
      pengurusUmum: pr.pengurusUmum.map((o) => ({ ...o })),
    });
  };

  const handleSavePr = async (e: FormEvent) => {
    e.preventDefault();
    if (!prModalTargetPcId) return;

    const savedPr: RantingItem = {
      ...prForm,
      id: editingPrId || `pr-${Date.now()}`,
      name: prForm.name.trim(),
      period: prForm.period.trim(),
      address: prForm.address.trim(),
      whatsapp: prForm.whatsapp?.replace(/[^0-9]/g, "") || undefined,
      catatanSingkat: prForm.catatanSingkat?.trim() || undefined,
      pengurusUmum: prForm.pengurusUmum.map((o) => ({
        ...o,
        name: o.name.trim(),
        photoPath: o.photoPath?.trim() || undefined,
      })),
    };

    const nextList = branches.map((pc) => {
      if (pc.id !== prModalTargetPcId) return pc;
      const nextRantings = editingPrId
        ? pc.rantings.map((r) => (r.id === editingPrId ? savedPr : r))
        : [...pc.rantings, savedPr];
      return { ...pc, rantings: nextRantings };
    });

    const ok = await persistBranches(
      nextList,
      editingPrId
        ? `Data ${savedPr.name} berhasil diperbarui.`
        : `${savedPr.name} berhasil ditambahkan.`
    );
    if (ok) {
      setPrModalTargetPcId(null);
      setEditingPrId(null);
    }
  };

  const handleDeletePr = async (pc: CabangItem, pr: RantingItem) => {
    if (!window.confirm(`Hapus ranting "${pr.name}" dari ${pc.name}?`)) return;
    const nextList = branches.map((item) =>
      item.id === pc.id
        ? { ...item, rantings: item.rantings.filter((r) => r.id !== pr.id) }
        : item
    );
    await persistBranches(nextList, `${pr.name} berhasil dihapus.`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <Building2 className="h-3.5 w-3.5" />
            <span>Modul Direktori Sub</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Kelola Data PC &amp; PR
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Tambah/ubah PC per Sub, unggah foto BPH &amp; SK PDF, serta kelola Pengurus Umum PR beserta fotonya.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreatePc}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Tambah PC Baru</span>
        </button>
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

      {/* Filter Sub & Pencarian */}
      <div className="flex flex-col gap-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", ...SUB_OPTIONS] as ("ALL" | SubRegion)[]).map((sub) => {
            const active = subFilter === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSubFilter(sub)}
                className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
                  active
                    ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                    : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                }`}
              >
                {sub === "ALL" ? "Semua Sub" : sub}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari PC, kecamatan, atau PR..."
            className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-3 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Daftar PC & Ranting */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat direktori PC &amp; PR...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBranches.map((pc) => {
            const isOpen = expandedPcId === pc.id;
            const ketuaName =
              pc.bph.find((o) => o.role === "Ketua")?.name || "-";

            return (
              <div
                key={pc.id}
                className="overflow-hidden rounded-[26px] border-[3px] border-[#0c4a6e] bg-white shadow-[5px_5px_0px_#0c4a6e]"
              >
                {/* Header PC */}
                <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setExpandedPcId(isOpen ? null : pc.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#0c4a6e] bg-brand-ice text-[#0c4a6e]">
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-black text-[#0c4a6e] sm:text-lg">
                          {pc.name}
                        </h2>
                        <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                          {pc.sub}
                        </span>
                        <span className="rounded-full bg-brand-sky-light px-2.5 py-0.5 text-[10px] font-extrabold text-[#0c4a6e]">
                          {pc.rantings.length} Ranting
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-bold text-slate-600">
                        Ketua: {ketuaName} • SK: {pc.skNumber}
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditPc(pc)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-3.5 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit PC</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePc(pc)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border-2 border-rose-600 bg-rose-50 px-3 text-xs font-black text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Daftar Ranting di Bawah PC */}
                {isOpen && (
                  <div className="border-t-2 border-sky-100 bg-brand-ice/45 p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                        Daftar Pimpinan Ranting ({pc.rantings.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => openCreatePr(pc.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1.5 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]"
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[3]" />
                        <span>Tambah Ranting</span>
                      </button>
                    </div>

                    {pc.rantings.length === 0 ? (
                      <p className="rounded-2xl border-2 border-dashed border-sky-200 bg-white p-4 text-center text-xs font-bold text-slate-500">
                        Belum ada ranting terdaftar di cabang ini.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {pc.rantings.map((pr) => (
                          <div
                            key={pr.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border-2 border-sky-200 bg-white p-3.5"
                          >
                            <div className="min-w-0">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black ${
                                  pr.baseType === "Sekolah"
                                    ? "bg-[#0284c7] text-white"
                                    : "bg-brand-mint text-[#0c4a6e]"
                                }`}
                              >
                                {pr.baseType === "Sekolah" ? (
                                  <School className="h-3 w-3" />
                                ) : (
                                  <Home className="h-3 w-3" />
                                )}
                                <span>{pr.baseType}</span>
                              </span>
                              <p className="mt-1 truncate text-sm font-black text-[#0c4a6e]">
                                {pr.name}
                              </p>
                              <p className="truncate text-[11px] font-bold text-slate-500">
                                Ketua:{" "}
                                {pr.pengurusUmum.find((o) => o.role === "Ketua")
                                  ?.name || "-"}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditPr(pc.id, pr)}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-ice px-3 text-[11px] font-black text-[#0c4a6e] hover:bg-brand-sky-light"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePr(pc, pr)}
                                className="inline-flex h-8 cursor-pointer items-center justify-center rounded-full border-2 border-rose-500 bg-rose-50 px-2.5 text-rose-700 hover:bg-rose-100"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL TAMBAH / EDIT PC (TERMASUK FOTO BPH & PDF SK) */}
      <AnimatePresence>
        {pcModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPcModalOpen(false)}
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
                  {editingPcId ? `Edit ${pcForm.name}` : "Tambah Pimpinan Cabang"}
                </h2>
                <button
                  type="button"
                  onClick={() => setPcModalOpen(false)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSavePc} className="space-y-4 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Nama Pimpinan Cabang
                    </label>
                    <input
                      type="text"
                      required
                      value={pcForm.name}
                      onChange={(e) =>
                        setPcForm({ ...pcForm, name: e.target.value })
                      }
                      placeholder="PC IPM Pemalang Kota"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Kecamatan
                    </label>
                    <input
                      type="text"
                      required
                      value={pcForm.kecamatan}
                      onChange={(e) =>
                        setPcForm({ ...pcForm, kecamatan: e.target.value })
                      }
                      placeholder="Kecamatan Pemalang"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Sub Wilayah
                    </label>
                    <select
                      value={pcForm.sub}
                      onChange={(e) =>
                        setPcForm({
                          ...pcForm,
                          sub: e.target.value as SubRegion,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    >
                      {SUB_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Status
                    </label>
                    <select
                      value={pcForm.status}
                      onChange={(e) =>
                        setPcForm({
                          ...pcForm,
                          status: e.target.value as "Aktif" | "Konsolidasi",
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Konsolidasi">Konsolidasi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      WhatsApp (628...)
                    </label>
                    <input
                      type="text"
                      value={pcForm.whatsapp}
                      onChange={(e) =>
                        setPcForm({ ...pcForm, whatsapp: e.target.value })
                      }
                      placeholder="6281234567890"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Alamat Sekretariat
                  </label>
                  <input
                    type="text"
                    value={pcForm.sekretariat}
                    onChange={(e) =>
                      setPcForm({ ...pcForm, sekretariat: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                {/* SK Kepengurusan + Upload PDF */}
                <div className="space-y-3 rounded-2xl border-2 border-sky-200 bg-brand-ice/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-black uppercase text-[#0c4a6e]">
                    <FileText className="h-4 w-4 text-brand-blue" />
                    <span>SK Kepengurusan (Hanya Lihat di Publik)</span>
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={pcForm.skNumber}
                      onChange={(e) =>
                        setPcForm({ ...pcForm, skNumber: e.target.value })
                      }
                      placeholder="Nomor SK"
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                    />
                    <input
                      type="text"
                      value={pcForm.skPeriod}
                      onChange={(e) =>
                        setPcForm({ ...pcForm, skPeriod: e.target.value })
                      }
                      placeholder="Periode 2025–2027"
                      className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={skInputRef}
                      type="file"
                      accept="application/pdf"
                      onChange={handleUploadSkPdf}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingSk}
                      onClick={() => skInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1.5 text-xs font-black text-[#0c4a6e]"
                    >
                      {uploadingSk ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>Unggah PDF SK</span>
                    </button>
                    <span className="truncate text-[11px] font-bold text-slate-600">
                      {pcForm.skFileUrl || "Belum ada file PDF SK"}
                    </span>
                  </div>
                </div>

                {/* BPH PC: Ketua, Sekretaris, Bendahara + Upload Foto */}
                <div className="space-y-4 border-t-2 border-sky-100 pt-4">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    Badan Pengurus Harian (BPH) &amp; Foto
                  </p>
                  {pcForm.bph.map((officer, idx) => (
                    <div
                      key={officer.role}
                      className="space-y-3 rounded-2xl border-2 border-sky-100 bg-white p-4"
                    >
                      <div>
                        <label className="block text-xs font-black uppercase text-brand-blue">
                          Nama {officer.role} PC
                        </label>
                        <input
                          type="text"
                          required
                          value={officer.name}
                          onChange={(e) => {
                            const nextBph = [...pcForm.bph];
                            nextBph[idx] = { ...officer, name: e.target.value };
                            setPcForm({ ...pcForm, bph: nextBph });
                          }}
                          className="mt-1 w-full rounded-xl border-2 border-sky-200 bg-brand-ice/50 px-3.5 py-2 text-sm font-bold text-[#0c4a6e]"
                        />
                      </div>
                      <AdminImageUploadField
                        label={`Foto ${officer.role}`}
                        folder="pc"
                        value={officer.photoPath}
                        onChange={(url) => {
                          const nextBph = [...pcForm.bph];
                          nextBph[idx] = { ...officer, photoPath: url };
                          setPcForm({ ...pcForm, bph: nextBph });
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPcModalOpen(false)}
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
                    <span>Simpan Data PC</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL TAMBAH / EDIT RANTING (PR + UPLOAD FOTO PENGURUS UMUM) */}
      <AnimatePresence>
        {prModalTargetPcId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPrModalTargetPcId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
            >
              <div className="flex items-center justify-between bg-[#0c4a6e] px-6 py-4 text-white">
                <h2 className="text-lg font-black">
                  {editingPrId ? `Edit ${prForm.name}` : "Tambah Pimpinan Ranting"}
                </h2>
                <button
                  type="button"
                  onClick={() => setPrModalTargetPcId(null)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSavePr} className="space-y-4 p-6">
                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Nama Pimpinan Ranting (PR)
                  </label>
                  <input
                    type="text"
                    required
                    value={prForm.name}
                    onChange={(e) =>
                      setPrForm({ ...prForm, name: e.target.value })
                    }
                    placeholder="PR IPM SMA Muhammadiyah 1 Pemalang"
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Jenis Ranting
                    </label>
                    <select
                      value={prForm.baseType}
                      onChange={(e) =>
                        setPrForm({
                          ...prForm,
                          baseType: e.target.value as RantingBaseType,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    >
                      <option value="Sekolah">Sekolah</option>
                      <option value="Desa">Desa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Periode
                    </label>
                    <input
                      type="text"
                      value={prForm.period}
                      onChange={(e) =>
                        setPrForm({ ...prForm, period: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      WhatsApp (Opsional)
                    </label>
                    <input
                      type="text"
                      value={prForm.whatsapp || ""}
                      onChange={(e) =>
                        setPrForm({ ...prForm, whatsapp: e.target.value })
                      }
                      placeholder="628..."
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Alamat Sekolah / Desa
                  </label>
                  <input
                    type="text"
                    value={prForm.address}
                    onChange={(e) =>
                      setPrForm({ ...prForm, address: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Catatan Singkat Ranting (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={prForm.catatanSingkat || ""}
                    onChange={(e) =>
                      setPrForm({ ...prForm, catatanSingkat: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                {/* Pengurus Umum PR + Upload Foto */}
                <div className="space-y-4 border-t-2 border-sky-100 pt-4">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    Pengurus Umum Ranting &amp; Foto (Tampil Besar di Pop-Up)
                  </p>
                  {prForm.pengurusUmum.map((officer, idx) => (
                    <div
                      key={officer.role}
                      className="space-y-3 rounded-2xl border-2 border-sky-100 bg-white p-4"
                    >
                      <div>
                        <label className="block text-xs font-black uppercase text-brand-blue">
                          Nama {officer.role} Umum PR
                        </label>
                        <input
                          type="text"
                          required
                          value={officer.name}
                          onChange={(e) => {
                            const nextOfficers = [...prForm.pengurusUmum];
                            nextOfficers[idx] = {
                              ...officer,
                              name: e.target.value,
                            };
                            setPrForm({
                              ...prForm,
                              pengurusUmum: nextOfficers,
                            });
                          }}
                          className="mt-1 w-full rounded-xl border-2 border-sky-200 bg-brand-ice/50 px-3.5 py-2 text-sm font-bold text-[#0c4a6e]"
                        />
                      </div>
                      <AdminImageUploadField
                        label={`Foto ${officer.role} Umum`}
                        folder="pr"
                        value={officer.photoPath}
                        onChange={(url) => {
                          const nextOfficers = [...prForm.pengurusUmum];
                          nextOfficers[idx] = { ...officer, photoPath: url };
                          setPrForm({ ...prForm, pengurusUmum: nextOfficers });
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPrModalTargetPcId(null)}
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
                    <span>Simpan Ranting</span>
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