export default function PublicLoading() {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[60vh] items-center justify-center bg-[#f4faff] px-4 py-16"
    >
      <div className="relative w-full max-w-xs sm:max-w-sm">
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-2 translate-y-2 rounded-[28px] border-2 border-[#0c4a6e] bg-gradient-to-br from-brand-mint to-brand-sky"
        />

        <div className="relative z-10 rounded-[28px] border-[3px] border-[#0c4a6e] bg-white p-6 text-center shadow-lg">
          <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-gradient-to-r from-brand-blue via-brand-sky to-brand-mint" />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-2 shadow-[3px_3px_0px_#0c4a6e]">
            <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand-sky border-t-[#0c4a6e]" />
          </div>

          <p className="mt-4 inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[10px] font-black text-[#0c4a6e]">
            #PelajarHarmoni
          </p>
          <p className="mt-2 text-sm font-black text-[#0c4a6e]">
            Memuat halaman PD IPM Pemalang...
          </p>
        </div>
      </div>
    </div>
  );
}