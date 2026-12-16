import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SITE_CONFIG } from "@/shared/config/site";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

function getSiteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://ipmpemalang.vercel.app";
  try {
    return new URL(raw);
  } catch {
    return new URL("https://ipmpemalang.vercel.app");
  }
}

const defaultTitle = `${SITE_CONFIG.name} — Website Resmi`;
const defaultDescription = `${SITE_CONFIG.fullName}. Portal resmi informasi, kegiatan, berita, galeri, dan jaringan Pimpinan Cabang serta Pimpinan Ranting IPM Kabupaten Pemalang.`;

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: defaultDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: SITE_CONFIG.name,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: "/images/brand/logo-ipm.png",
        width: 256,
        height: 256,
        alt: `Logo ${SITE_CONFIG.name}`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: defaultTitle,
    description: defaultDescription,
    images: ["/images/brand/logo-ipm.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={plusJakartaSans.variable}
    >
      <body className="font-sans antialiased bg-slate-50 text-slate-900 selection:bg-ipm-gold/30 selection:text-ipm-green-dark">
        {children}
      </body>
    </html>
  );
}