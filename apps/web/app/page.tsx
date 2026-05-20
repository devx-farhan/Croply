import type { Metadata } from "next";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Services from "@/components/landing/Services";
import Features from "@/components/landing/Features";
import FeatureHighlights from "@/components/landing/FeatureHighlights";
import TrustedBy from "@/components/landing/TrustedBy";
import Experts from "@/components/landing/Experts";
import HowItWorks from "@/components/landing/HowItWorks";
import QualityBanner from "@/components/landing/QualityBanner";
import Newsletter from "@/components/landing/Newsletter";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Croply",
  url: "https://croply.in",
  description:
    "Expert agricultural consultation platform connecting Indian farmers with certified agronomists for field visits and phone consultations.",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://croply.in/services?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://croply.in/#organization",
  name: "Croply",
  url: "https://croply.in",
  logo: "https://res.cloudinary.com/diqurtmad/image/upload/v1777874348/logo-only_jk0hat.png",
  description:
    "Agricultural consultation platform connecting Indian farmers with certified agronomists for field visits and phone consultations across 13+ agricultural domains.",
  foundingDate: "2023",
  areaServed: { "@type": "Country", name: "India" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Anantnag",
    addressRegion: "Jammu & Kashmir",
    postalCode: "192201",
    addressCountry: "IN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-84940-54608",
    contactType: "customer service",
    email: "hello@croply.in",
    availableLanguage: "English",
    hoursAvailable: "Mo-Sa 09:00-18:00",
  },
  sameAs: [],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Croply?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Croply is an agricultural consultation platform that connects Indian farmers with certified agronomists for personalized field visits and phone consultations across 13+ agricultural domains.",
      },
    },
    {
      "@type": "Question",
      name: "Which agricultural domains does Croply cover?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Croply covers 13+ domains including Horticulture, Floriculture, Agronomy, Soil Science, Organic Farming, Plant Pathology, Entomology, Animal Husbandry, Sericulture, Fisheries, Irrigation, Agri Engineering, and Dryland Farming.",
      },
    },
    {
      "@type": "Question",
      name: "How do I book an agricultural expert on Croply?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Download the Croply app on Android, create your farmer profile, browse verified expert profiles by domain and rating, select a field visit or phone consultation, choose a time slot, and pay securely via Razorpay. Booking takes under 5 minutes.",
      },
    },
    {
      "@type": "Question",
      name: "Does Croply serve farmers outside Jammu & Kashmir?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. While Croply is headquartered in Anantnag, J&K, it serves farmers across all major states in India. Phone consultations are available nationwide; field visits depend on the expert's location and coverage area.",
      },
    },
  ],
};

export const metadata: Metadata = {
  title: {
    absolute: "Croply — Expert Agricultural Consultation for Indian Farmers",
  },
  description:
    "Connect with certified agronomists across India for field visits and phone consultations. 200+ verified experts across 13+ domains — horticulture, soil science, plant pathology, animal husbandry and more.",
  alternates: {
    canonical: "https://croply.in",
  },
  openGraph: {
    title: "Croply — Expert Agricultural Consultation for Indian Farmers",
    description:
      "Connect with certified agronomists across India for field visits and phone consultations. 13+ domains including horticulture, plant pathology, soil science, and animal husbandry.",
    url: "https://croply.in",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "Croply — Agricultural Consultation Platform" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Croply — Expert Agricultural Consultation for Indian Farmers",
    description:
      "Certified agronomists for field visits and phone consultations across India. 13+ agricultural domains.",
    images: ["/og-default.jpg"],
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={[websiteSchema, organizationSchema, faqSchema]} />
      <Navbar />
      <Hero />
      <Services />
      <Features />
      <FeatureHighlights />
      <TrustedBy />
      <Experts />
      <HowItWorks />
      <QualityBanner />
      <Newsletter />
      <Footer />
    </div>
  );
}
