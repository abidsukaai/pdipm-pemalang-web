"use client";

import { useState } from "react";
import { Activity, History } from "lucide-react";
import { AdminLoginActivityView } from "@/features/admin/components/AdminLoginActivityView";
import { AdminContentAuditView } from "@/features/admin/components/AdminContentAuditView";

type ActivityTab = "login" | "audit";

export function AdminActivityHub() {
  const [activeTab, setActiveTab] = useState<ActivityTab>("login");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Tab Pemilih */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("login")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all ${
            activeTab === "login"
              ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
              : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Aktivitas Login</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("audit")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all ${
            activeTab === "audit"
              ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
              : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
          }`}
        >
          <History className="h-3.5 w-3.5" />
          <span>Audit Perubahan Konten</span>
        </button>
      </div>

      {activeTab === "login" ? (
        <AdminLoginActivityView />
      ) : (
        <AdminContentAuditView />
      )}
    </div>
  );
}
