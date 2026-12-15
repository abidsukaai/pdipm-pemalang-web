"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  FileText,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Plus,
  Trash2,
} from "lucide-react";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

type ProfileDataMap = Record<string, unknown>;

function formatFieldLabel(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function AdminProfileManager() {
  const [profile, setProfile] = useState<ProfileDataMap | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{ data: ProfileDataMap }>(
          "/api/admin/content/profile"
        );
        setProfile(res.data);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const updateKey = (key: string, value: unknown) => {
    setProfile((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ data: ProfileDataMap }>(
        "/api/admin/content/profile",
        { data: profile }
      );
      setProfile(res.data);
      setFeedback({
        type: "success",
        text: "Profil Organisasi PD IPM Pemalang berhasil disimpan.",
      });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const renderField = (key: string, value: unknown) => {
    const label = formatFieldLabel(key);

    // 1. Teks String (Input 1 baris atau Textarea jika panjang)
    if (typeof value === "string") {
      const isLong = value.length > 90 || value.includes("\n");
      return (
        <div key={key} className="space-y-1.5">
          <label className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
            {label}
          </label>
          {isLong ? (
            <textarea
              rows={4}
              value={value}
              onChange={(e) => updateKey(key, e.target.value)}
              className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
            />
          ) : (
            <input
              type="text"
              value={value}
              onChange={(e) => updateKey(key, e.target.value)}
              className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
            />
          )}
        </div>
      );
    }

    // 2. Array of Strings (misal: Misi / Paragraf Sejarah)
    if (
      Array.isArray(value) &&
      value.every((item) => typeof item === "string")
    ) {
      const stringList = value as string[];
      return (
        <div
          key={key}
          className="space-y-2.5 rounded-2xl border-2 border-sky-200 bg-brand-ice/45 p-4"
        >
          <div className="flex items-center justify-between">
            <label className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
              {label} ({stringList.length} poin)
            </label>
            <button
              type="button"
              onClick={() => updateKey(key, [...stringList, ""])}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e]"
            >
              <Plus className="h-3 w-3 stroke-[3]" />
              <span>Tambah Poin</span>
            </button>
          </div>

          <div className="space-y-2">
            {stringList.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="mt-2.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#0c4a6e] bg-white text-[10px] font-black text-[#0c4a6e]">
                  {idx + 1}
                </span>
                <textarea
                  rows={2}
                  value={item}
                  onChange={(e) => {
                    const next = [...stringList];
                    next[idx] = e.target.value;
                    updateKey(key, next);
                  }}
                  className="flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-[#0c4a6e] sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateKey(
                      key,
                      stringList.filter((_, i) => i !== idx)
                    )
                  }
                  className="mt-1.5 cursor-pointer rounded-xl border border-rose-300 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 3. Array of Objects (misal: Linimasa / Nilai Gerakan / Misi berobjek)
    if (
      Array.isArray(value) &&
      value.every((item) => item && typeof item === "object")
    ) {
      const objList = value as Record<string, unknown>[];
      const templateKeys = objList[0] ? Object.keys(objList[0]) : ["title", "description"];

      return (
        <div
          key={key}
          className="space-y-3 rounded-2xl border-2 border-sky-200 bg-brand-ice/45 p-4"
        >
          <div className="flex items-center justify-between">
            <label className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
              {label} ({objList.length} item)
            </label>
            <button
              type="button"
              onClick={() => {
                const blankObj: Record<string, string> = {};
                templateKeys.forEach((k) => {
                  blankObj[k] = "";
                });
                updateKey(key, [...objList, blankObj]);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e]"
            >
              <Plus className="h-3 w-3 stroke-[3]" />
              <span>Tambah Item</span>
            </button>
          </div>

          <div className="space-y-3">
            {objList.map((objItem, idx) => (
              <div
                key={idx}
                className="space-y-2.5 rounded-2xl border border-sky-200 bg-white p-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[11px] font-black text-brand-blue">
                    Item #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateKey(
                        key,
                        objList.filter((_, i) => i !== idx)
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-black text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Object.entries(objItem).map(([subKey, subVal]) => (
                    <div
                      key={subKey}
                      className={
                        typeof subVal === "string" && subVal.length > 70
                          ? "sm:col-span-2"
                          : ""
                      }
                    >
                      <label className="block text-[10px] font-black uppercase text-slate-500">
                        {formatFieldLabel(subKey)}
                      </label>
                      {typeof subVal === "string" && subVal.length > 70 ? (
                        <textarea
                          rows={2}
                          value={subVal}
                          onChange={(e) => {
                            const next = [...objList];
                            next[idx] = { ...objItem, [subKey]: e.target.value };
                            updateKey(key, next);
                          }}
                          className="mt-1 w-full rounded-xl border border-sky-200 bg-brand-ice/40 px-3 py-1.5 text-xs font-semibold text-[#0c4a6e]"
                        />
                      ) : (
                        <input
                          type="text"
                          value={String(subVal ?? "")}
                          onChange={(e) => {
                            const next = [...objList];
                            next[idx] = { ...objItem, [subKey]: e.target.value };
                            updateKey(key, next);
                          }}
                          className="mt-1 w-full rounded-xl border border-sky-200 bg-brand-ice/40 px-3 py-1.5 text-xs font-bold text-[#0c4a6e]"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 4. Nested Object (misal: kontak / identitas)
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const nested = value as Record<string, unknown>;
      return (
        <div
          key={key}
          className="space-y-3 rounded-2xl border-2 border-sky-200 bg-brand-ice/45 p-4"
        >
          <p className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
            {label}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.entries(nested).map(([subKey, subVal]) => (
              <div key={subKey}>
                <label className="block text-[10px] font-black uppercase text-slate-500">
                  {formatFieldLabel(subKey)}
                </label>
                <input
                  type="text"
                  value={String(subVal ?? "")}
                  onChange={(e) =>
                    updateKey(key, { ...nested, [subKey]: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <FileText className="h-3.5 w-3.5" />
            <span>Modul Identitas</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Kelola Profil Organisasi
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Sunting Visi, Misi, sejarah, linimasa, dan informasi resmi PD IPM Kabupaten Pemalang.
          </p>
        </div>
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

      {isLoading || !profile ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat data profil organisasi...</span>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-[30px] border-[3px] border-[#0c4a6e] bg-white p-6 shadow-[6px_6px_0px_#0c4a6e] sm:p-8"
        >
          {Object.entries(profile).map(([key, val]) => renderField(key, val))}

          <div className="flex justify-end border-t-2 border-sky-100 pt-5">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-3 text-xs font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 disabled:opacity-60 sm:text-sm"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Simpan Profil Organisasi</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}