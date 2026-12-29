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
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://ipmpemalang.web.id";
  try {
    return new URL(raw);
  } catch {
    return new URL("https://ipmpemalang.web.id");
  }
}

const siteUrl = getSiteUrl();
const siteOrigin = siteUrl.origin;

const defaultTitle = `${SITE_CONFIG.name} — Website Resmi`;
const defaultDescription =
  "Portal resmi PD IPM Kabupaten Pemalang (#PelajarHarmoni): profil, struktur pimpinan, agenda kegiatan, berita, perpustakaan digital, galeri, serta data PC & PR.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: defaultDescription,
  keywords: [
    "PD IPM Pemalang",
    "IPM Pemalang",
    "Ikatan Pelajar Muhammadiyah Pemalang",
    "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Pemalang",
    "Pelajar Muhammadiyah Pemalang",
    "Organisasi Pelajar Pemalang",
    "Perpustakaan Digital IPM Pemalang",
    "PC IPM Pemalang",
    "PR IPM Pemalang",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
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

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteOrigin}/#organization`,
      name: SITE_CONFIG.fullName,
      alternateName: [
        SITE_CONFIG.name,
        "IPM Pemalang",
        "Ikatan Pelajar Muhammadiyah Pemalang",
      ],
      url: siteOrigin,
      logo: {
        "@type": "ImageObject",
        url: `${siteOrigin}/images/brand/logo-ipm.png`,
      },
      description: defaultDescription,
      areaServed: {
        "@type": "AdministrativeArea",
        name: "Kabupaten Pemalang, Jawa Tengah, Indonesia",
      },
      parentOrganization: {
        "@type": "Organization",
        name: "Pimpinan Wilayah Ikatan Pelajar Muhammadiyah Jawa Tengah",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteOrigin}/#website`,
      url: siteOrigin,
      name: defaultTitle,
      alternateName: SITE_CONFIG.fullName,
      description: defaultDescription,
      inLanguage: "id-ID",
      publisher: {
        "@id": `${siteOrigin}/#organization`,
      },
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}
