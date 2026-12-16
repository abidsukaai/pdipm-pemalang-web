import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import {
  getCachedPublicEventsForMetadata,
  getPublicEvents,
} from "@/features/admin/cms-public";
import {
  EVENT_STATUS_META,
  EventItem,
} from "@/features/events/data/events-mock";
import { ShareActionButtons } from "@/shared/components/ui/ShareActionButtons";

interface EventDetailPageProps {
  params: Promise<{ slug: string }>;
}

const CARD_STYLE: Record<
  EventItem["accent"],
  {
    headerBg: string;
    datePill: string;
  }
> = {
  blue: {
    headerBg: "from-[#0c4a6e] via-[#0369a1] to-[#0284c7]",
    datePill: "bg-brand-mint text-[#0c4a6e]",
  },
  sky: {
    headerBg: "from-[#0369a1] via-[#0284c7] to-[#38bdf8]",
    datePill: "bg-white text-[#0c4a6e]",
  },
  mint: {
    headerBg: "from-[#065f46] via-[#0284c7] to-[#0ea5e9]",
    datePill: "bg-brand-mint text-[#0c4a6e]",
  },
};

function normalizeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const targetSlug = normalizeSlug(slug);
  const events = await getCachedPublicEventsForMetadata();
  const event = events.find((item) => item.slug === targetSlug);

  if (!event) {
    return {
      title: "Agenda Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/kegiatan/${encodeURIComponent(event.slug)}`;
  const description = `${event.dateLabel} • ${event.location} — ${event.summary}`;

  return {
    title: event.title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      title: event.title,
      description,
      url: canonicalPath,
      images: [
        {
          url: "/images/brand/logo-ipm.png",
          alt: event.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description,
      images: ["/images/brand/logo-ipm.png"],
    },
  };
}

async function EventDetailContent({ params }: EventDetailPageProps) {
  const { slug } = await params;
  const targetSlug = normalizeSlug(slug);
  const events = await getPublicEvents();
  const event = events.find((item) => item.slug === targetSlug);

  if (!event) {
    notFound();
  }

  const statusMeta = EVENT_STATUS_META[event.status];
  const cardTheme = CARD_STYLE[event.accent] ?? CARD_STYLE.blue;
  const eventPath = `/kegiatan/${encodeURIComponent(event.slug)}`;

  const relatedEvents = events
    .filter((item) => item.id !== event.id)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f4faff] pb-20">
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Tombol Kembali */}
        <Link
          href="/kegiatan"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Kalender Kegiatan</span>
        </Link>

        {/* Kartu Detail Agenda */}
        <article className="mt-6 overflow-hidden rounded-[32px] border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]">
          {/* Header Agenda */}
          <div
            className={`bg-gradient-to-br p-6 text-white sm:p-9 ${cardTheme.headerBg}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div
                className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:h-20 sm:w-20 ${cardTheme.datePill}`}
              >
                <span className="text-2xl font-black leading-none sm:text-3xl">
                  {event.dayNumber}
                </span>
                <span className="mt-0.5 text-[10px] font-black uppercase tracking-wider sm:text-xs">
                  {event.monthShort} {event.year}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-black ${statusMeta.badgeBg}`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${statusMeta.dotColor}`}
                  />
                  <span>{statusMeta.label}</span>
                </span>
                <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-xs">
                  {event.bidang}
                </span>
              </div>
            </div>

            <h1 className="mt-5 text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl">
              {event.title}
            </h1>
          </div>

          {/* Isi Detail Agenda */}
          <div className="space-y-6 p-6 sm:p-9">
            <p className="text-sm font-semibold leading-relaxed text-slate-700 sm:text-base">
              {event.summary}
            </p>

            {/* Informasi Pelaksanaan */}
            <div className="grid grid-cols-1 gap-3.5 rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-5 text-xs font-bold text-[#0c4a6e] sm:grid-cols-2 sm:text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Tanggal Pelaksanaan
                  </p>
                  <p className="mt-0.5">{event.dateLabel}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Waktu
                  </p>
                  <p className="mt-0.5">{event.timeLabel}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Lokasi
                  </p>
                  <p className="mt-0.5">{event.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Sasaran Peserta
                  </p>
                  <p className="mt-0.5">{event.participantsTarget}</p>
                </div>
              </div>
            </div>

            {/* Rangkaian Acara */}
            {event.rundownHighlights.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#0c4a6e]">
                  Sorotan Rangkaian Acara
                </h2>
                <ul className="space-y-2.5 text-sm font-bold text-slate-700">
                  {event.rundownHighlights.map((point, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-2xl border border-sky-100 bg-slate-50/80 px-4 py-3"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Bagian Bagikan */}
            <div className="border-t-2 border-slate-100 pt-6">
              <p className="mb-3 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                Bagikan Agenda Ini
              </p>
              <ShareActionButtons
                path={eventPath}
                shareMessagePrefix={`*${event.title}*\n📅 ${event.dateLabel}\n📍 ${event.location}\n\nInfo lengkap PD IPM Pemalang:`}
              />
            </div>
          </div>
        </article>

        {/* Agenda Lainnya */}
        {relatedEvents.length > 0 && (
          <section className="mt-12">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#0c4a6e] sm:text-2xl">
                Agenda Kegiatan Lainnya
              </h2>
              <Link
                href="/kegiatan"
                className="inline-flex items-center gap-1 text-xs font-black text-brand-blue hover:text-brand-blue-deep sm:text-sm"
              >
                <span>Semua Agenda</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {relatedEvents.map((item) => (
                <Link
                  key={item.id}
                  href={`/kegiatan/${encodeURIComponent(item.slug)}`}
                  className="group flex flex-col justify-between rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] transition-transform hover:-translate-y-1"
                >
                  <div>
                    <span className="inline-block rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                      {item.bidang}
                    </span>
                    <h3 className="mt-2.5 line-clamp-2 text-base font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs font-bold text-slate-600">
                      {item.dateLabel}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs font-semibold text-slate-500">
                      {item.location}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-black text-brand-blue">
                    <span>Lihat Detail</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function EventDetailPage(props: EventDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat detail kegiatan PD IPM Pemalang...
        </div>
      }
    >
      <EventDetailContent {...props} />
    </Suspense>
  );
}