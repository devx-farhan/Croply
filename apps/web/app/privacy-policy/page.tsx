import type { Metadata } from "next";
import { Shield } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how Croply collects, uses, and protects your personal and agricultural data. Last updated May 9, 2026.",
  alternates: {
    canonical: "https://croply.in/privacy-policy",
  },
  robots: {
    index: false,
    follow: false,
  },
};

const sections = [
  {
    title: "1. Information We Collect",
    content: [
      "We collect information that you provide directly to us, as well as information automatically collected when you use our services.",
      "**Personal Information:** Name, mobile number, email address, and physical address (necessary for scheduling field visits).",
      "**Farm & Agricultural Data:** Information regarding your crops, soil health reports, farm location (GPS coordinates), farm size, and photos of crops/pests uploaded for consultation.",
      "**Expert Data:** For agronomists, we collect professional certifications, educational background, years of experience, and identity verification documents.",
      "**Payment Information:** Payment processing is handled by secure third-party gateways. We do not store your full credit/debit card details on our servers.",
      "**Device & Usage Data:** IP address, browser type, device identifiers, and information on how you navigate our app/website.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    content: [
      "Croply uses the collected data for the following purposes:",
      "**Service Delivery:** To connect farmers with the right agronomists and facilitate phone or on-site consultations.",
      "**Geographic Accuracy:** To help experts navigate to your farm for physical inspections.",
      "**Personalization:** To provide crop-specific advice based on your history and location.",
      "**Communication:** To send booking confirmations, service updates, and agricultural alerts.",
      "**Platform Improvement:** To analyze user behavior and improve our app's features and user experience.",
    ],
  },
  {
    title: "3. Sharing Your Information",
    content: [
      "We do not sell your personal data to third parties. We only share information in the following circumstances:",
      "**With Experts/Agronomists:** We share your name, location, and crop details with the expert you have booked so they can provide the consultation.",
      "**Service Providers:** We may share data with third-party vendors who provide SMS services, payment processing, or data analytics.",
      "**Legal Requirements:** If required by law, we may disclose information to government authorities or in response to legal processes.",
    ],
  },
  {
    title: "4. Data Security",
    content: [
      "We implement industry-standard security measures (SSL encryption, secure servers) to protect your personal information from unauthorized access, alteration, or disclosure. However, please note that no method of transmission over the internet is 100% secure.",
    ],
  },
  {
    title: "5. Data Retention",
    content: [
      "We retain your personal and farm information for as long as your account is active or as needed to provide you with services. If you wish to delete your account, you may contact us, and we will remove your data, subject to legal or regulatory record-keeping requirements.",
    ],
  },
  {
    title: "6. Cookies and Tracking",
    content: [
      "We use cookies to enhance your browsing experience, remember your preferences, and track platform performance. You can manage cookie settings through your browser, though disabling them may affect certain features of the website.",
    ],
  },
  {
    title: "7. Your Rights",
    content: [
      "Depending on your location, you may have the following rights:",
      "**Access:** The right to request copies of your personal data.",
      "**Correction:** The right to request that we correct any information you believe is inaccurate.",
      "**Erasure:** The right to request that we delete your personal data under certain conditions.",
      "**Withdrawal of Consent:** You may withdraw your consent for data processing at any time.",
    ],
  },
  {
    title: "8. Children's Privacy",
    content: [
      "Our services are not intended for individuals under the age of 18. We do not knowingly collect personal data from children.",
    ],
  },
  {
    title: "9. Changes to This Policy",
    content: [
      "Croply reserves the right to update this Privacy Policy at any time. We will notify users of significant changes by posting the new policy on this page and updating the Effective Date.",
    ],
  },
  {
    title: "10. Contact Us",
    content: [
      "If you have any questions or concerns regarding this Privacy Policy or your data, please contact our Grievance Officer:",
      "**Croply Support Team**",
      "**Email:** support@croply.pro",
      "**Website:** www.croply.pro",
      "**Address:** Anantnag, Jammu and Kashmir, 192201",
    ],
  },
];

function renderLine(line: string) {
  const parts = line.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-medium text-gray-800">
        {part}
      </span>
    ) : (
      part
    )
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6 border-b border-gray-100">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Shield size={13} />
            Your Privacy Matters
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            Privacy Policy
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            At Croply, we are committed to protecting the privacy of our users — including farmers, agronomists, and partners. This policy outlines how we collect, use, and safeguard your information.
          </p>
          <div className="flex items-center justify-center gap-6 mt-8 text-xs text-gray-400">
            <span>Effective Date: May 09, 2026</span>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <span>Last Updated: May 09, 2026</span>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 text-sm text-amber-800 mb-12 leading-relaxed">
            <span className="font-medium">Disclaimer:</span> This document is a template based on standard practices for agricultural technology platforms in India. Since privacy laws (like the Digital Personal Data Protection Act) are subject to specific legal requirements, you should have this draft reviewed by legal counsel before official publication.
          </div>

          <div className="flex flex-col gap-10">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-lg font-medium text-gray-900 mb-4">{section.title}</h2>
                <div className="flex flex-col gap-2.5">
                  {section.content.map((line, i) => (
                    <p key={i} className="text-sm text-gray-500 leading-relaxed">
                      {renderLine(line)}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
