import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari, Noto_Sans_Telugu } from "next/font/google";
import "./globals.css";
import { getAppUrl } from "@/lib/utils";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-telugu",
  display: "swap",
  preload: false,
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
  preload: false,
});

const appUrl = getAppUrl();
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "QRMenu India — Free QR Digital Menu for Indian Restaurants",
    template: "%s | QRMenu India",
  },
  description:
    "Create your restaurant digital menu in minutes. Mobile-friendly QR menus in English, Telugu & Hindi-ready for Indian restaurants, cafes, bakeries & tea shops.",
  keywords: [
    "QR menu maker India",
    "digital menu for restaurants",
    "Telugu QR menu",
    "free restaurant QR code menu",
    "cafe digital menu",
    "Andhra Pradesh restaurant menu",
    "Telangana QR menu",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: appUrl,
    siteName: "QRMenu India",
    title: "QRMenu India — Your Digital Menu, One Scan Away",
    description:
      "Let customers scan a QR code and view your restaurant menu instantly. Built for Indian food businesses.",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "QRMenu India — Your Digital Menu, One Scan Away",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QRMenu India — Free QR Digital Menu for Indian Restaurants",
    description:
      "Create mobile-friendly QR menus in English, Telugu & Hindi-ready for your restaurant, cafe, or bakery.",
    images: ["/og-image.svg"],
  },
  verification: gscVerification ? { google: gscVerification } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#065f46" },
    { media: "(prefers-color-scheme: dark)", color: "#07130f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoTelugu.variable} ${notoDevanagari.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
