import localFont from "next/font/local";
import { siteData } from "@/data/site";
import "./globals.css";

const anybody = localFont({
  src: "../fonts/3.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-anybody",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
});

const instrumentSans = localFont({
  src: "../fonts/5.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-instrument",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(siteData.siteUrl),
  title: {
    default: siteData.seo.title,
    template: `%s | ${siteData.author.name}`,
  },
  description: siteData.seo.description,
  keywords: siteData.seo.keywords,
  authors: [{ name: siteData.author.name, url: siteData.siteUrl }],
  creator: siteData.author.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteData.siteUrl,
    siteName: siteData.author.name,
    title: siteData.seo.title,
    description: siteData.seo.description,
    images: [
      {
        url: "/images/previews/institute.webp",
        width: 1200,
        height: 750,
        alt: `${siteData.author.name} — Frontend & Next.js Portfolio`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteData.seo.title,
    description: siteData.seo.description,
    images: ["/images/previews/institute.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${anybody.variable} ${instrumentSans.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
