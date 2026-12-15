"use client";

import { FormEvent, useMemo, useState } from "react";
import type { UserRole } from "@prisma/client";
import {
  UserPlus,
  Search,
  ShieldCheck,
  KeyRound,
  Pencil,
  Power,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Users,
} from "lucide-react";
import { ROLE_META } from "@/shared/lib/rbac";
import { SafeUserItem, USER_ROLE_VALUES } from "@/features/users/user.dto";

interface AdminUsersManagerProps {
  initialUsers: SafeUserItem[];
  currentAdminId: string;
}

type ZoneFilter = "ALL" | "admin" | "ketum" | "internal";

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
      data?.detail || data?.error || `Gagal memproses permintaan (${res.status}).`
    );
  }
  return data as T;
}

function formatLastLogin(iso: string | null): string {
  if (!iso) return "Belum pernah login";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function AdminUsersManager({
  initialUsers,
  currentAdminId,
}: AdminUsersManagerProps) {
  const [users, setUsers] = useState<SafeUserItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>("ALL");

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingUser, setEditingUser] = useState<SafeUserItem | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<UserRole>("BIDANG_PERKADERAN");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const meta = ROLE_META[u.role];
      if (zoneFilter !== "ALL" && meta.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        meta.label.toLowerCase().includes(q)
      );
    });
  }, [users, search, zoneFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive).length;
    const internal = users.filter((u) => ROLE_META[u.role].zone === "internal").length;
    const ketum = users.filter((u) => u.role === "KETUA_UMUM").length;
    return { total, active, internal, ketum };
  }, [users]);

  const openCreateModal = () => {
    setFeedback(null);
    setEditingUser(null);
    setName("");
    setEmail("");
    setUsername("");
    setRole("BIDANG_PERKADERAN");
    setPassword("");
    setIsActive(true);
    setModalMode("create");
  };

  const openEditModal = (u: SafeUserItem) => {
    setFeedback(null);
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setUsername(u.username);
    setRole(u.role);
    setPassword("");
    setIsActive(u.isActive);
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingUser(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      if (modalMode === "create") {
        const res = await requestJson<{ user: SafeUserItem; message: string }>(
          "/api/admin/users",
          {
            method: "POST",
            body: JSON.stringify({
              name,
              email,
              username,
              role,
              password,
              isActive,
            }),
          }
        );
        setUsers((prev) => [...prev, res.user]);
        setFeedback({ type: "success", text: res.message });
        closeModal();
      } else if (modalMode === "edit" && editingUser) {
        const res = await requestJson<{ user: SafeUserItem; message: string }>(
          `/api/admin/users/${editingUser.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              name,
              email,
              username,
              role,
              isActive,
              ...(password.trim() ? { newPassword: password.trim() } : {}),
            }),
          }
        );
        setUsers((prev) =>
          prev.map((item) => (item.id === res.user.id ? res.user : item))
        );
        setFeedback({ type: "success", text: res.message });
        closeModal();
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan akun.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (target: SafeUserItem) => {
    setBusyId(target.id);
    setFeedback(null);
    try {
      const res = await requestJson<{ user: SafeUserItem; message: string }>(
        `/api/admin/users/${target.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !target.isActive }),
        }
      );
      setUsers((prev) =>
        prev.map((item) => (item.id === res.user.id ? res.user : item))
      );
      setFeedback({
        type: "success",
        text: `Akun ${res.user.name} sekarang ${
          res.user.isActive ? "AKTIF" : "NONAKTIF"
        }.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengubah status akun.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (target: SafeUserItem) => {
    const ok = window.confirm(
      `Yakin ingin menghapus akun "${target.name}" (${target.username})?`
    );
    if (!ok) return;

    setBusyId(target.id);
    setFeedback(null);
    try {
      const res = await requestJson<{ message: string }>(
        `/api/admin/users/${target.id}`,
        { method: "DELETE" }
      );
      setUsers((prev) => prev.filter((item) => item.id !== target.id));
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus akun.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tombol Tambah */}
      <div className="flex flex-col gap-4 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Kontrol Akses RBAC</span>
          </div>
          <h1 className="mt-2 text-xl font-black text-[#0c4a6e] sm:text-2xl">
            Manajemen Akun Pimpinan &amp; Bidang
          </h1>
          <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">
            Kelola akun login, reset sandi, dan hak akses dashboard Ketua Umum, Pimpinan Harian, serta 8 Bidang.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
        >
          <UserPlus className="h-4 w-4" />
          <span>Tambah Akun Baru</span>
        </button>
      </div>

      {/* Ringkasan 4 Kartu (2x2 di Mobile) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          { label: "Total Akun", value: stats.total, tone: "bg-brand-ice text-[#0c4a6e]" },
          { label: "Akun Aktif", value: stats.active, tone: "bg-emerald-50 text-emerald-800" },
          { label: "Pimpinan & Bidang", value: stats.internal, tone: "bg-sky-50 text-sky-900" },
          { label: "Ketua Umum", value: stats.ketum, tone: "bg-amber-50 text-amber-900" },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border-2 border-[#0c4a6e] p-4 shadow-[3px_3px_0px_#0c4a6e] ${card.tone}`}
          >
            <p className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">
              {card.label}
            </p>
            <p className="mt-1 text-2xl font-black">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-2xl border-2 p-3.5 text-xs font-bold ${
            feedback.type === "success"
              ? "border-emerald-600 bg-emerald-50 text-emerald-900"
              : "border-rose-500 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Pencarian & Filter Zona */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, username, email, atau bidang..."
            className="w-full rounded-2xl border-2 border-sky-200 bg-white py-2.5 pr-4 pl-10 text-xs font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-[#0c4a6e] focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "ALL", label: "Semua" },
              { id: "admin", label: "Admin Utama" },
              { id: "ketum", label: "Ketum" },
              { id: "internal", label: "Pimpinan & Bidang" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setZoneFilter(tab.id)}
              className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
                zoneFilter === tab.id
                  ? "border-[#0c4a6e] bg-[#0c4a6e] text-white"
                  : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Akun (Kartu Responsif) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredUsers.map((u) => {
          const meta = ROLE_META[u.role];
          const isSelf = u.id === currentAdminId;
          const isBusy = busyId === u.id;

          const zoneBadge =
            meta.zone === "admin"
              ? "bg-[#0c4a6e] text-brand-mint"
              : meta.zone === "ketum"
              ? "bg-amber-400 text-[#0c4a6e]"
              : "bg-sky-100 text-[#0c4a6e]";

          return (
            <div
              key={u.id}
              className={`flex flex-col justify-between rounded-3xl border-2 p-5 transition-all ${
                u.isActive
                  ? "border-[#0c4a6e] bg-white shadow-[4px_4px_0px_#0c4a6e]"
                  : "border-slate-300 bg-slate-50 opacity-80"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black ${zoneBadge}`}
                  >
                    <Users className="h-3 w-3" />
                    <span>{meta.label}</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    {isSelf && (
                      <span className="rounded-full bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        Akun Anda
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                        u.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {u.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-base font-black text-[#0c4a6e]">
                  {u.name}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-slate-600">
                  @{u.username} • {u.email}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-slate-500">
                  Zona: <span className="font-black text-[#0c4a6e]">{meta.defaultRoute}</span> • Login terakhir: {formatLastLogin(u.lastLoginAt)}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => openEditModal(u)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#0c4a6e] bg-brand-ice px-3 py-1.5 text-xs font-black text-[#0c4a6e] hover:bg-sky-100 disabled:opacity-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit / Reset Sandi</span>
                </button>

                {!isSelf && (
                  <>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(u)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black disabled:opacity-50 ${
                        u.isActive
                          ? "border-amber-500 bg-amber-50 text-amber-800 hover:bg-amber-100"
                          : "border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>{u.isActive ? "Nonaktifkan" : "Aktifkan"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(u)}
                      aria-label={`Hapus ${u.name}`}
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-xl border-2 border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-black text-rose-700 hover:border-rose-500 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Tambah / Edit / Reset Sandi */}
      {modalMode && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]"
          >
            <div className="flex items-center justify-between bg-[#0c4a6e] px-6 py-4 text-white">
              <div>
                <p className="text-[11px] font-black uppercase tracking-wider text-brand-mint">
                  {modalMode === "create" ? "Akun Internal Baru" : "Ubah Data & Sandi"}
                </p>
                <h2 className="text-lg font-black">
                  {modalMode === "create"
                    ? "Tambah Akun Pimpinan / Bidang"
                    : editingUser?.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                    Nama Lengkap / Jabatan
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Ahmad Fauzi (Ketua Bidang Perkaderan)"
                    className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                    Username Login
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="bidang_perkaderan"
                    className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="perkaderan@pdipmpemalang.or.id"
                    className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                    Jabatan / Role Dashboard
                  </label>
                  <select
                    value={role}
                    disabled={editingUser?.id === currentAdminId}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full rounded-xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none disabled:bg-slate-100"
                  >
                    {USER_ROLE_VALUES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_META[r].label} ({ROLE_META[r].defaultRoute})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-black uppercase text-[#0c4a6e]">
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>
                      {modalMode === "create"
                        ? "Kata Sandi Awal (Min. 8 karakter)"
                        : "Reset Kata Sandi Baru (Kosongkan jika tetap)"}
                    </span>
                  </label>
                  <input
                    type="password"
                    required={modalMode === "create"}
                    minLength={modalMode === "create" ? 8 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      modalMode === "create"
                        ? "Minimal 8 karakter kuat"
                        : "Isi hanya jika ingin mengganti sandi"
                    }
                    className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-full border-2 border-slate-300 px-5 py-2 text-xs font-black text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{modalMode === "create" ? "Simpan Akun" : "Perbarui Akun"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}