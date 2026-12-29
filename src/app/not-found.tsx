import Link from "next/link";
import { Compass, Home, Library, Newspaper } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#f4faff] via-white to-sky-50 px-4 py-16">
      <div className="w-full max-w-lg rounded-[32px] border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[8px_8px_0px_#0c4a6e] sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e]">
          <Compass className="h-8 w-8" />
        </div>

        <p className="mt-5 inline-flex rounded-full border border-sky-200 bg-brand-ice px-3.5 py-1 text-xs font-black uppercase tracking-widest text-brand-blue">
          Error 404 • Halaman Tidak Ditemukan
        </p>

        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
          Tautan yang kamu cari tidak tersedia
        </h1>

        <p className="mt-2.5 text-sm font-semibold leading-relaxed text-slate-600">
          Alamat halaman mungkin sudah berubah, dipindahkan, atau salah ketik. Silakan kembali ke Beranda atau jelajahi kanal utama PD IPM Pemalang di bawah ini.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
          >
            <Home className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/perpustakaan"
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-5 py-2.5 text-xs font-black text-[#0c4a6e] hover:bg-brand-ice sm:text-sm"
          >
            <Library className="h-4 w-4" />
            <span>Perpustakaan</span>
          </Link>

          <Link
            href="/berita"
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-5 py-2.5 text-xs font-black text-[#0c4a6e] hover:bg-brand-ice sm:text-sm"
          >
            <Newspaper className="h-4 w-4" />
            <span>Berita</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
