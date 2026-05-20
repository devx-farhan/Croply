import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const BASE_URL = "https://croply.in";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default: "Croply — Expert Agricultural Consultation for Indian Farmers",
    template: "%s | Croply",
  },

  description:
    "Connect with certified agronomists for field visits and phone consultations across India. Covering horticulture, soil science, plant pathology, animal husbandry, and 13+ agricultural domains.",

  keywords: [
    "agricultural consultation India",
    "agronomist India",
    "farm expert consultation",
    "horticulture expert India",
    "plant disease diagnosis India",
    "soil science expert India",
    "animal husbandry consultant India",
    "crop consultant India",
    "Croply",
    "krishi expert",
  ],

  authors: [{ name: "Croply", url: BASE_URL }],
  creator: "Croply",
  publisher: "Croply",

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    siteName: "Croply",
    title: "Croply — Expert Agricultural Consultation for Indian Farmers",
    description:
      "Connect with certified agronomists across India for field visits and phone consultations. Covering 13+ agricultural domains.",
    images: [
      {
        url: "/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Croply — Expert Agricultural Consultation for Indian Farmers",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Croply — Expert Agricultural Consultation for Indian Farmers",
    description:
      "Connect with certified agronomists across India. 13+ agricultural domains including horticulture, plant pathology, soil science and more.",
    images: ["/og-default.jpg"],
    creator: "@croply_in",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  verification: {
    google: "REPLACE_WITH_SEARCH_CONSOLE_TOKEN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans`}>{children}</body>
    </html>
  );
}
