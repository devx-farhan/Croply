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

export const metadata: Metadata = {
  title: "Croply — Expert Agricultural Guidance",
  description:
    "Connect with certified agronomists for personalized field visits and phone consultations. Your crop success is our priority.",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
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
