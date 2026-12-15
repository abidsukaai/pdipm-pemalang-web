"use client";

import { FormEvent, useMemo, useState } from "react";
import type { KaderLevel } from "@prisma/client";
import {
  Building2,
  ChevronRight,
  ArrowLeft,
  Users,
  School,
  UserPlus,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  BranchDirectoryItem,
  KADER_LEVEL_VALUES,
  KaderItem,
} from "@/features/internal/internal.dto";

interface KaderBranchExplorerProps {
  initialKaders: KaderItem[];
  initialBranches: BranchDirectoryItem[];
  canManage: boolean;
  onKadersChange?: (nextKaders: KaderItem[]) => void;
}

const PC_DIRECT_KEY = "__TINGKAT_PC__";
const NEW_RANTING_VALUE = "__NEW_RANTING__";

const LEVEL_LABELS: Record<KaderLevel, string> = {
  BELUM_TM: "Belum TM",
  TM_1: "TM 1",
  TM_2: "TM 2",
  TM_3: "TM 3",
  PFP_1: "PFP 1",
  PFP_2: "PFP 2",
};

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.detail || data?.error || `Permintaan gagal (${res.status}).`
    );
  }
  return data as T;
}

export function KaderBranchExplorer({
  initialKaders,
  initialBranches,
  canManage,
  onKadersChange,
}: KaderBranchExplorerProps) {
  const [kaders, setKaders] = useState<KaderItem[]>(initialKaders);
  const [branches, setBranches] =
    useState<BranchDirectoryItem[]>(initialBranches);

  // Navigasi Hirarki: null = Daftar Cabang -> selectedBranch = Daftar Ranting -> selectedRanting = Daftar Anggota
  const [selectedBranchName, setSelectedBranchName] = useState<string | null>(
    null
  );
  const [selectedRantingKey, setSelectedRantingKey] = useState<string | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states (khusus Bidang Perkaderan)
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddRanting, setShowAddRanting] = useState(false);
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyDeleteKey, setBusyDeleteKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Form Tambah Anggota (Tanpa No. WA)
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<"L" | "P">("L");
  const [cadreLevel, setCadreLevel] = useState<KaderLevel>("TM_1");
  const [formBranch, setFormBranch] = useState(
    initialBranches[0]?.name ?? "PC IPM Pemalang"
  );
  const [formRantingOption, setFormRantingOption] = useState<string>("");
  const [newRantingInline, setNewRantingInline] = useState("");
  const [schoolOrCampus, setSchoolOrCampus] = useState("");

  // Form Tambah Cabang Baru
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchDistrict, setNewBranchDistrict] = useState("");

  // Form Tambah Ranting Baru
  const [rantingBranch, setRantingBranch] = useState(
    initialBranches[0]?.name ?? "PC IPM Pemalang"
  );
  const [rantingName, setRantingName] = useState("");
  const [rantingSchool, setRantingSchool] = useState("");

  const syncKaders = (next: KaderItem[]) => {
    setKaders(next);
    onKadersChange?.(next);
  };

  // Gabungkan direktori cabang + ranting dengan data anggota aktual
  const branchSummaryList = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        district: string;
        rantingNames: string[];
        members: KaderItem[];
      }
    >();

    for (const b of branches) {
      map.set(b.name.toLowerCase(), {
        name: b.name,
        district: b.district,
        rantingNames: b.rantings.map((r) => r.name),
        members: [],
      });
    }

    for (const k of kaders) {
      const key = k.branchPcName.trim().toLowerCase();
      const entry = map.get(key) ?? {
        name: k.branchPcName.trim(),
        district: k.branchPcName.replace(/^PC\s+IPM\s+/i, "Kec. "),
        rantingNames: [],
        members: [],
      };
      entry.members.push(k);
      if (
        k.rantingPrName &&
        !entry.rantingNames.some(
          (r) => r.toLowerCase() === k.rantingPrName!.trim().toLowerCase()
        )
      ) {
        entry.rantingNames.push(k.rantingPrName.trim());
      }
      map.set(key, entry);
    }

    return Array.from(map.values()).sort((a, b) => {
      if (b.members.length !== a.members.length) {
        return b.members.length - a.members.length;
      }
      return a.name.localeCompare(b.name, "id");
    });
  }, [branches, kaders]);

  const activeBranch = useMemo(
    () =>
      branchSummaryList.find(
        (b) => b.name.toLowerCase() === selectedBranchName?.toLowerCase()
      ) ?? null,
    [branchSummaryList, selectedBranchName]
  );

  // Daftar Ranting di dalam cabang yang sedang dibuka
  const activeBranchRantings = useMemo(() => {
    if (!activeBranch) return [];

    const pcDirectMembers = activeBranch.members.filter(
      (m) => !m.rantingPrName || m.rantingPrName.trim() === ""
    );

    const prCards = activeBranch.rantingNames
      .slice()
      .sort((a, b) => a.localeCompare(b, "id"))
      .map((prName) => {
        const members = activeBranch.members.filter(
          (m) =>
            m.rantingPrName?.trim().toLowerCase() === prName.trim().toLowerCase()
        );
        return {
          key: prName,
          label: prName,
          isPcDirect: false,
          members,
        };
      });

    return [
      {
        key: PC_DIRECT_KEY,
        label: `Tingkat Cabang (${activeBranch.name})`,
        isPcDirect: true,
        members: pcDirectMembers,
      },
      ...prCards,
    ];
  }, [activeBranch]);

  const activeRantingGroup = useMemo(
    () =>
      activeBranchRantings.find((r) => r.key === selectedRantingKey) ?? null,
    [activeBranchRantings, selectedRantingKey]
  );

  // Opsi Ranting di Form Tambah Anggota sesuai Cabang yang dipilih
  const formAvailableRantings = useMemo(() => {
    const matched = branchSummaryList.find(
      (b) => b.name.toLowerCase() === formBranch.toLowerCase()
    );
    return matched ? matched.rantingNames : [];
  }, [branchSummaryList, formBranch]);

  // Pencarian cepat lintas seluruh anggota
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return kaders.filter(
      (k) =>
        k.fullName.toLowerCase().includes(q) ||
        k.branchPcName.toLowerCase().includes(q) ||
        (k.rantingPrName ?? "").toLowerCase().includes(q) ||
        k.schoolOrCampus.toLowerCase().includes(q) ||
        LEVEL_LABELS[k.cadreLevel].toLowerCase().includes(q)
    );
  }, [kaders, searchQuery]);

  // =========================================================
  // HANDLERS
  // =========================================================

  const openAddBranchModal = () => {
    setFeedback(null);
    setNewBranchName("");
    setNewBranchDistrict("");
    setShowAddBranch(true);
  };

  const openAddMemberModal = (presetBranch?: string, presetRanting?: string) => {
    if (branchSummaryList.length === 0) {
      setFeedback({
        type: "error",
        text: "Tambahkan Pimpinan Cabang (PC) terlebih dahulu sebelum menambah anggota.",
      });
      return;
    }

    setFeedback(null);
    const targetBranch =
      presetBranch ?? selectedBranchName ?? branchSummaryList[0].name;
    setFormBranch(targetBranch);

    if (presetRanting && presetRanting !== PC_DIRECT_KEY) {
      setFormRantingOption(presetRanting);
    } else {
      setFormRantingOption("");
    }
    setNewRantingInline("");
    setFullName("");
    setGender("L");
    setCadreLevel("TM_1");
    setSchoolOrCampus("");
    setShowAddMember(true);
  };

  const openAddRantingModal = (presetBranch?: string) => {
    if (branchSummaryList.length === 0) {
      setFeedback({
        type: "error",
        text: "Tambahkan Pimpinan Cabang (PC) terlebih dahulu sebelum menambah ranting.",
      });
      return;
    }

    setFeedback(null);
    setRantingBranch(
      presetBranch ?? selectedBranchName ?? branchSummaryList[0].name
    );
    setRantingName("");
    setRantingSchool("");
    setShowAddRanting(true);
  };

  const handleCreateBranch = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await requestJson<{
        branches: BranchDirectoryItem[];
        message: string;
      }>("/api/internal/cabang", {
        method: "POST",
        body: JSON.stringify({
          branchPcName: newBranchName,
          district: newBranchDistrict.trim() || undefined,
        }),
      });
      setBranches(res.branches);
      setShowAddBranch(false);
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menambah cabang.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBranch = async (
    branchName: string,
    rantingCount: number,
    memberCount: number
  ) => {
    const details =
      rantingCount > 0 || memberCount > 0
        ? `\n\nPerhatian: ${rantingCount} Ranting dan ${memberCount} data anggota di dalam cabang ini akan ikut terhapus.`
        : "";
    const ok = window.confirm(
      `Yakin ingin menghapus "${branchName}"?${details}`
    );
    if (!ok) return;

    setBusyDeleteKey(`pc:${branchName}`);
    setFeedback(null);
    try {
      const res = await requestJson<{
        branches: BranchDirectoryItem[];
        kaders: KaderItem[];
        message: string;
      }>("/api/internal/cabang", {
        method: "DELETE",
        body: JSON.stringify({ branchPcName: branchName }),
      });
      setBranches(res.branches);
      syncKaders(res.kaders);
      if (selectedBranchName?.toLowerCase() === branchName.toLowerCase()) {
        setSelectedBranchName(null);
        setSelectedRantingKey(null);
      }
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus cabang.",
      });
    } finally {
      setBusyDeleteKey(null);
    }
  };

  const handleCreateRanting = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await requestJson<{
        branches: BranchDirectoryItem[];
        message: string;
      }>("/api/internal/ranting", {
        method: "POST",
        body: JSON.stringify({
          branchPcName: rantingBranch,
          rantingName,
          schoolName: rantingSchool.trim() || undefined,
        }),
      });
      setBranches(res.branches);
      setShowAddRanting(false);
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menambah ranting.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRanting = async (
    branchName: string,
    prName: string,
    memberCount: number
  ) => {
    const details =
      memberCount > 0
        ? `\n\nPerhatian: ${memberCount} data anggota di ranting ini akan ikut terhapus.`
        : "";
    const ok = window.confirm(
      `Yakin ingin menghapus ranting "${prName}" dari ${branchName}?${details}`
    );
    if (!ok) return;

    setBusyDeleteKey(`pr:${branchName}:${prName}`);
    setFeedback(null);
    try {
      const res = await requestJson<{
        branches: BranchDirectoryItem[];
        kaders: KaderItem[];
        message: string;
      }>("/api/internal/ranting", {
        method: "DELETE",
        body: JSON.stringify({
          branchPcName: branchName,
          rantingName: prName,
        }),
      });
      setBranches(res.branches);
      syncKaders(res.kaders);
      if (selectedRantingKey?.toLowerCase() === prName.toLowerCase()) {
        setSelectedRantingKey(null);
      }
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus ranting.",
      });
    } finally {
      setBusyDeleteKey(null);
    }
  };

  const handleCreateMember = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const resolvedRanting =
      formRantingOption === NEW_RANTING_VALUE
        ? newRantingInline.trim()
        : formRantingOption.trim();

    if (formRantingOption === NEW_RANTING_VALUE && !resolvedRanting) {
      setFeedback({
        type: "error",
        text: "Mohon isi nama Pimpinan Ranting baru.",
      });
      setIsSaving(false);
      return;
    }

    try {
      const res = await requestJson<{ item: KaderItem; message: string }>(
        "/api/internal/kader",
        {
          method: "POST",
          body: JSON.stringify({
            fullName,
            gender,
            cadreLevel,
            branchPcName: formBranch,
            rantingPrName: resolvedRanting || undefined,
            schoolOrCampus: schoolOrCampus.trim() || undefined,
          }),
        }
      );

      syncKaders([res.item, ...kaders]);

      if (resolvedRanting) {
        setBranches((prev) =>
          prev.map((b) => {
            if (b.name.toLowerCase() !== formBranch.toLowerCase()) return b;
            const exists = b.rantings.some(
              (r) => r.name.toLowerCase() === resolvedRanting.toLowerCase()
            );
            if (exists) return b;
            return {
              ...b,
              rantings: [
                ...b.rantings,
                {
                  id: `local-${Date.now()}`,
                  name: resolvedRanting,
                  schoolName: schoolOrCampus.trim() || "-",
                },
              ],
            };
          })
        );
      }

      setShowAddMember(false);
      setFeedback({
        type: "success",
        text: `Anggota ${res.item.fullName} berhasil ditambahkan ke ${
          res.item.rantingPrName
            ? `${res.item.rantingPrName} (${res.item.branchPcName})`
            : res.item.branchPcName
        }.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan anggota.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMember = async (member: KaderItem) => {
    if (!window.confirm(`Hapus data anggota "${member.fullName}"?`)) return;
    try {
      await requestJson(`/api/internal/kader/${member.id}`, {
        method: "DELETE",
      });
      syncKaders(kaders.filter((k) => k.id !== member.id));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus anggota.",
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar Atas: Pencarian + Tombol Aksi */}
      <div className="flex flex-col gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama anggota, cabang (PC), atau ranting (PR)..."
            className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/40 py-2 pr-4 pl-10 text-xs font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>

        {canManage && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openAddBranchModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-sky-300 bg-white px-3.5 py-2 text-xs font-black text-[#0c4a6e] hover:border-[#0c4a6e]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Cabang</span>
            </button>
            <button
              type="button"
              onClick={() => openAddRantingModal()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-ice px-3.5 py-2 text-xs font-black text-[#0c4a6e] hover:bg-sky-100"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Tambah Ranting</span>
            </button>
            <button
              type="button"
              onClick={() =>
                openAddMemberModal(
                  selectedBranchName ?? undefined,
                  selectedRantingKey ?? undefined
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] hover:brightness-105"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Tambah Anggota</span>
            </button>
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-2xl border-2 p-3 text-xs font-bold ${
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

      {/* MODE PENCARIAN GLOBAL */}
      {searchResults ? (
        <div className="space-y-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[#0c4a6e]">
              Hasil Pencarian: {searchResults.length} Anggota
            </h3>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="cursor-pointer text-xs font-black text-brand-blue hover:underline"
            >
              Reset Pencarian
            </button>
          </div>

          {searchResults.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-sky-200 p-6 text-center text-xs font-bold text-slate-500">
              Tidak ada anggota yang cocok dengan kata kunci &ldquo;{searchQuery}
              &rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {searchResults.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border-2 border-sky-100 bg-brand-ice/40 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[10px] font-black text-brand-mint">
                        {LEVEL_LABELS[m.cadreLevel]}
                      </span>
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        {m.gender === "L" ? "Ipmawan" : "Ipmawati"}
                      </span>
                    </div>
                    <h4 className="mt-1.5 truncate text-sm font-black text-[#0c4a6e]">
                      {m.fullName}
                    </h4>
                    <p className="text-xs font-bold text-slate-600">
                      {m.branchPcName}
                      {m.rantingPrName ? ` • ${m.rantingPrName}` : " • Tingkat PC"}
                    </p>
                    {m.schoolOrCampus && m.schoolOrCampus !== "-" && (
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                        {m.schoolOrCampus}
                      </p>
                    )}
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMember(m)}
                      aria-label={`Hapus ${m.fullName}`}
                      className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : !activeBranch ? (
        /* =========================================================
           LEVEL 1: DAFTAR CABANG (PC IPM SE-KABUPATEN PEMALANG)
           ========================================================= */
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-[#0c4a6e] sm:text-base">
                Direktori Anggota per Pimpinan Cabang (PC IPM)
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                Klik salah satu cabang untuk melihat daftar Pimpinan Ranting (PR) dan anggotanya.
              </p>
            </div>
            <span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-black text-[#0c4a6e]">
              Total: {kaders.length} Anggota
            </span>
          </div>

          {branchSummaryList.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white p-8 text-center text-xs font-bold text-slate-500">
              Belum ada Pimpinan Cabang terdaftar.
              {canManage &&
                ' Klik tombol "Tambah Cabang" di atas untuk menambahkan cabang.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {branchSummaryList.map((branch) => {
                const isDeleting = busyDeleteKey === `pc:${branch.name}`;
                return (
                  <div
                    key={branch.name}
                    className="group relative rounded-3xl border-2 border-[#0c4a6e] bg-white shadow-[4px_4px_0px_#0c4a6e] transition-all hover:-translate-y-0.5 hover:bg-brand-ice/50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBranchName(branch.name);
                        setSelectedRantingKey(null);
                      }}
                      className="flex h-full w-full cursor-pointer flex-col justify-between p-4 text-left"
                    >
                      <div className="flex items-start justify-between gap-2 pr-8">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice text-[#0c4a6e] group-hover:bg-brand-mint">
                            <Building2 className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-[#0c4a6e]">
                              {branch.name}
                            </h4>
                            <p className="text-[11px] font-bold text-slate-500">
                              {branch.district}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3 text-xs font-black">
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <School className="h-3.5 w-3.5 text-brand-blue" />
                          <span>{branch.rantingNames.length} Ranting (PR)</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[11px] text-brand-mint">
                          <span>{branch.members.length} Anggota</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </button>

                    {canManage && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() =>
                          handleDeleteBranch(
                            branch.name,
                            branch.rantingNames.length,
                            branch.members.length
                          )
                        }
                        aria-label={`Hapus ${branch.name}`}
                        title={`Hapus ${branch.name}`}
                        className="absolute top-3 right-3 cursor-pointer rounded-xl p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : !activeRantingGroup ? (
        /* =========================================================
           LEVEL 2: CABANG DIBUKA -> DAFTAR RANTING (PR) DI CABANG INI
           ========================================================= */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-gradient-to-r from-[#0c4a6e] to-[#0369a1] p-4 text-white shadow-[4px_4px_0px_#4ade80]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedBranchName(null);
                  setSelectedRantingKey(null);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-black text-white hover:bg-white/25"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Semua Cabang</span>
              </button>
              <div>
                <h3 className="text-base font-black">{activeBranch.name}</h3>
                <p className="text-xs font-semibold text-sky-200">
                  {activeBranch.rantingNames.length} Pimpinan Ranting •{" "}
                  {activeBranch.members.length} Total Anggota
                </p>
              </div>
            </div>

            {canManage && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openAddRantingModal(activeBranch.name)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-black text-white hover:bg-white/25"
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  <span>Tambah PR</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddMemberModal(activeBranch.name)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1.5 text-xs font-black text-[#0c4a6e]"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Tambah Anggota</span>
                </button>
                <button
                  type="button"
                  disabled={busyDeleteKey === `pc:${activeBranch.name}`}
                  onClick={() =>
                    handleDeleteBranch(
                      activeBranch.name,
                      activeBranch.rantingNames.length,
                      activeBranch.members.length
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-500/90 px-3 py-1.5 text-xs font-black text-white hover:bg-rose-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Cabang</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeBranchRantings.map((group) => {
              const isDeleting =
                busyDeleteKey === `pr:${activeBranch.name}:${group.key}`;
              return (
                <div
                  key={group.key}
                  className={`group relative rounded-3xl border-2 border-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-all hover:-translate-y-0.5 ${
                    group.isPcDirect
                      ? "bg-amber-50/70 hover:bg-amber-50"
                      : "bg-white hover:bg-brand-ice/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedRantingKey(group.key)}
                    className="flex h-full w-full cursor-pointer flex-col justify-between p-4 text-left"
                  >
                    <div className="flex items-start justify-between gap-2 pr-8">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] ${
                            group.isPcDirect
                              ? "bg-amber-300 text-[#0c4a6e]"
                              : "bg-sky-100 text-[#0c4a6e] group-hover:bg-brand-mint"
                          }`}
                        >
                          {group.isPcDirect ? (
                            <Building2 className="h-5 w-5" />
                          ) : (
                            <School className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                            {group.isPcDirect
                              ? "Pimpinan Cabang"
                              : "Pimpinan Ranting"}
                          </span>
                          <h4 className="text-sm font-black text-[#0c4a6e]">
                            {group.label}
                          </h4>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3 text-xs font-black">
                      <span className="text-slate-600">Buka daftar anggota</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[11px] text-brand-mint">
                        <span>{group.members.length} Anggota</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>

                  {canManage && !group.isPcDirect && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() =>
                        handleDeleteRanting(
                          activeBranch.name,
                          group.key,
                          group.members.length
                        )
                      }
                      aria-label={`Hapus ${group.label}`}
                      title={`Hapus ${group.label}`}
                      className="absolute top-3 right-3 cursor-pointer rounded-xl p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {activeBranch.rantingNames.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-white p-5 text-center text-xs font-bold text-slate-500">
              Belum ada Pimpinan Ranting (PR) yang didaftarkan di{" "}
              {activeBranch.name}.
              {canManage &&
                ' Klik tombol "Tambah PR" di atas untuk menambahkan ranting.'}
            </div>
          )}
        </div>
      ) : (
        /* =========================================================
           LEVEL 3: RANTING / PC DIBUKA -> DAFTAR ANGGOTA (TANPA WA)
           ========================================================= */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedRantingKey(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-ice px-3 py-1.5 text-xs font-black text-[#0c4a6e] hover:bg-sky-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke {activeBranch.name}</span>
              </button>
              <div>
                <h3 className="text-sm font-black text-[#0c4a6e] sm:text-base">
                  {activeRantingGroup.label}
                </h3>
                <p className="text-xs font-bold text-slate-500">
                  {activeRantingGroup.members.length} Anggota terdaftar
                </p>
              </div>
            </div>

            {canManage && (
              <div className="flex flex-wrap gap-2">
                {!activeRantingGroup.isPcDirect && (
                  <button
                    type="button"
                    disabled={
                      busyDeleteKey ===
                      `pr:${activeBranch.name}:${activeRantingGroup.key}`
                    }
                    onClick={() =>
                      handleDeleteRanting(
                        activeBranch.name,
                        activeRantingGroup.key,
                        activeRantingGroup.members.length
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-black text-rose-700 hover:border-rose-500 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus Ranting</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    openAddMemberModal(activeBranch.name, activeRantingGroup.key)
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Tambah Anggota di Sini</span>
                </button>
              </div>
            )}
          </div>

          {activeRantingGroup.members.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white p-8 text-center text-xs font-bold text-slate-500">
              Belum ada data anggota di {activeRantingGroup.label}.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {activeRantingGroup.members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        {LEVEL_LABELS[m.cadreLevel]}
                      </span>
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        {m.gender === "L" ? "Ipmawan" : "Ipmawati"}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                      {m.fullName}
                    </h4>
                    <p className="text-xs font-bold text-slate-600">
                      <Users className="mr-1 inline h-3.5 w-3.5 text-brand-blue" />
                      {m.rantingPrName
                        ? `${m.rantingPrName} — ${m.branchPcName}`
                        : `Tingkat Cabang — ${m.branchPcName}`}
                    </p>
                    {m.schoolOrCampus && m.schoolOrCampus !== "-" && (
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                        Sekolah/Kampus: {m.schoolOrCampus}
                      </p>
                    )}
                  </div>

                  {canManage && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMember(m)}
                      aria-label={`Hapus ${m.fullName}`}
                      className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          MODAL TAMBAH PIMPINAN CABANG (PC) BARU
         ========================================================= */}
      {canManage && showAddBranch && (
        <div
          onClick={() => setShowAddBranch(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]"
          >
            <div className="flex items-center justify-between bg-[#0c4a6e] px-5 py-4 text-white">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-brand-mint">
                  Direktori Cabang
                </p>
                <h3 className="text-base font-black">
                  Tambah Pimpinan Cabang (PC)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBranch(false)}
                className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBranch} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Nama Pimpinan Cabang (PC)
                </label>
                <input
                  type="text"
                  required
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  placeholder="Contoh: PC IPM Pemalang"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Kecamatan / Wilayah (Opsional)
                </label>
                <input
                  type="text"
                  value={newBranchDistrict}
                  onChange={(e) => setNewBranchDistrict(e.target.value)}
                  placeholder="Contoh: Kec. Pemalang"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBranch(false)}
                  className="cursor-pointer rounded-full border-2 border-slate-300 px-4 py-2 text-xs font-black text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan Cabang</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL TAMBAH ANGGOTA (PILIH ASAL PIMPINAN, TANPA NO WA)
         ========================================================= */}
      {canManage && showAddMember && (
        <div
          onClick={() => setShowAddMember(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]"
          >
            <div className="flex items-center justify-between bg-[#0c4a6e] px-5 py-4 text-white">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-brand-mint">
                  Bidang Perkaderan
                </p>
                <h3 className="text-base font-black">Tambah Anggota IPM</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Nama Lengkap Anggota
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masukkan nama lengkap anggota"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                    Jenis Kelamin
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as "L" | "P")}
                    className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2.5 text-xs font-bold text-[#0c4a6e]"
                  >
                    <option value="L">Ipmawan (L)</option>
                    <option value="P">Ipmawati (P)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                    Jenjang Perkaderan
                  </label>
                  <select
                    value={cadreLevel}
                    onChange={(e) =>
                      setCadreLevel(e.target.value as KaderLevel)
                    }
                    className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2.5 text-xs font-bold text-[#0c4a6e]"
                  >
                    {KADER_LEVEL_VALUES.map((lv) => (
                      <option key={lv} value={lv}>
                        {LEVEL_LABELS[lv]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Asal Pimpinan Cabang (PC)
                </label>
                <select
                  value={formBranch}
                  onChange={(e) => {
                    setFormBranch(e.target.value);
                    setFormRantingOption("");
                    setNewRantingInline("");
                  }}
                  className="w-full rounded-xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                >
                  {branchSummaryList.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name} ({b.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Asal Pimpinan Ranting (PR)
                </label>
                <select
                  value={formRantingOption}
                  onChange={(e) => setFormRantingOption(e.target.value)}
                  className="w-full rounded-xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                >
                  <option value="">
                    Tingkat Cabang (Pengurus / Anggota {formBranch})
                  </option>
                  {formAvailableRantings.map((prName) => (
                    <option key={prName} value={prName}>
                      {prName}
                    </option>
                  ))}
                  <option value={NEW_RANTING_VALUE}>
                    + Tambah Pimpinan Ranting (PR) Baru...
                  </option>
                </select>
              </div>

              {formRantingOption === NEW_RANTING_VALUE && (
                <div>
                  <label className="mb-1 block text-xs font-black uppercase text-emerald-800">
                    Nama Pimpinan Ranting Baru
                  </label>
                  <input
                    type="text"
                    required
                    value={newRantingInline}
                    onChange={(e) => setNewRantingInline(e.target.value)}
                    placeholder="Contoh: PR IPM SMK Muhammadiyah 1 Pemalang"
                    className="w-full rounded-xl border-2 border-emerald-400 bg-emerald-50/40 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Asal Sekolah / Kampus (Opsional)
                </label>
                <input
                  type="text"
                  value={schoolOrCampus}
                  onChange={(e) => setSchoolOrCampus(e.target.value)}
                  placeholder="Contoh: SMA Muhammadiyah 1 Pemalang"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddMember(false)}
                  className="cursor-pointer rounded-full border-2 border-slate-300 px-4 py-2 text-xs font-black text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan Anggota</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL TAMBAH PIMPINAN RANTING (PR) BARU
         ========================================================= */}
      {canManage && showAddRanting && (
        <div
          onClick={() => setShowAddRanting(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]"
          >
            <div className="flex items-center justify-between bg-[#0c4a6e] px-5 py-4 text-white">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-brand-mint">
                  Direktori Ranting
                </p>
                <h3 className="text-base font-black">
                  Tambah Pimpinan Ranting (PR)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddRanting(false)}
                className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRanting} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Pimpinan Cabang Induk (PC)
                </label>
                <select
                  value={rantingBranch}
                  onChange={(e) => setRantingBranch(e.target.value)}
                  className="w-full rounded-xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                >
                  {branchSummaryList.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name} ({b.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Nama Pimpinan Ranting (PR)
                </label>
                <input
                  type="text"
                  required
                  value={rantingName}
                  onChange={(e) => setRantingName(e.target.value)}
                  placeholder="Contoh: PR IPM SMP Muhammadiyah 1 Comal"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                  Sekolah / Desa Basis (Opsional)
                </label>
                <input
                  type="text"
                  value={rantingSchool}
                  onChange={(e) => setRantingSchool(e.target.value)}
                  placeholder="Contoh: SMP Muhammadiyah 1 Comal"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddRanting(false)}
                  className="cursor-pointer rounded-full border-2 border-slate-300 px-4 py-2 text-xs font-black text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan Ranting</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}