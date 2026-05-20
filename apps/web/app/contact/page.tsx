import type { Metadata } from "next";
import Image from "next/image";
import { Leaf, Mail, Phone, MapPin, Clock } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import ContactForm from "./ContactForm";
import JsonLd from "@/components/JsonLd";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://croply.in/#business",
  name: "Croply",
  image: "https://res.cloudinary.com/diqurtmad/image/upload/v1777874348/logo-only_jk0hat.png",
  url: "https://croply.in",
  telephone: "+91-84940-54608",
  email: "hello@croply.in",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Anantnag",
    addressLocality: "Anantnag",
    addressRegion: "Jammu & Kashmir",
    postalCode: "192201",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 33.7311,
    longitude: 75.1573,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  areaServed: { "@type": "Country", name: "India" },
  priceRange: "₹₹",
  description:
    "Agricultural consultation platform connecting Indian farmers with certified agronomists for field visits and phone consultations across 13+ domains.",
  sameAs: [],
};

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Croply at hello@croply.in or +91 84940 54608. Based in Anantnag, Jammu & Kashmir, serving farmers across India. Mon–Sat 9 AM – 6 PM IST.",
  alternates: {
    canonical: "https://croply.in/contact",
  },
  openGraph: {
    title: "Contact Croply — Agricultural Consultation Support",
    description:
      "Reach the Croply team at hello@croply.in or +91 84940 54608. Based in Anantnag, J&K. Support available Mon–Sat 9 AM – 6 PM IST.",
    url: "https://croply.in/contact",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "Contact Croply" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Croply — Agricultural Consultation Support",
    description:
      "Reach us at hello@croply.in or +91 84940 54608. Support Mon–Sat 9 AM – 6 PM IST.",
    images: ["/og-default.jpg"],
  },
};

const contactInfo = [
  { icon: Mail,  title: "Email Us",       value: "hello@croply.in",       sub: "We reply within 24 hours",   iconClass: "text-[#16a34a]" },
  { icon: Phone, title: "Call Us",        value: "+91 84940 54608",        sub: "Mon–Sat, 9 AM – 6 PM",       iconClass: "text-blue-600" },
  { icon: MapPin,title: "Our Office",     value: "Anantnag, Jammu & Kashmir",   sub: "India – 192201",             iconClass: "text-purple-600" },
  { icon: Clock, title: "Support Hours", value: "Mon – Sat",              sub: "9:00 AM to 6:00 PM IST",     iconClass: "text-orange-600" },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={localBusinessSchema} />
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Leaf size={13} />
            Get In Touch
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            We'd Love to{" "}
            <span className="text-[#16a34a] italic">Hear From You</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            Have a question, need support, or interested in partnering with Croply? Reach out — our team is here to help.
          </p>
        </div>
      </section>

      {/* Contact info cards */}
      <section className="py-14 px-6 border-b border-gray-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {contactInfo.map((c) => (
            <div key={c.title} className="flex flex-col gap-3 p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-sm">
              <c.icon size={20} className={c.iconClass} />
              <div>
                <p className="text-xs text-gray-400 font-medium">{c.title}</p>
                <p className="text-sm font-medium text-gray-900 mt-0.5 break-all">{c.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{c.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Form + Map */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-14 items-start">
          <div>
            <h2 className="text-2xl font-medium text-gray-900 mb-2">Send us a message</h2>
            <p className="text-sm text-gray-500 mb-8">
              Fill in the form and we'll get back to you within one business day.
            </p>
            <ContactForm />
          </div>

          <div className="flex flex-col gap-6">
            <div className="relative rounded-3xl overflow-hidden h-64 border border-gray-100 shadow-sm">
              <Image src="https://picsum.photos/seed/office-map/700/400" alt="Office location" fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <h3 className="font-medium text-gray-900 mb-3">For Experts</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Are you a certified agricultural expert interested in joining the Croply platform? We're always looking for qualified professionals to expand our network.
              </p>
              <a href="mailto:experts@croply.in" className="text-sm font-medium text-[#16a34a] hover:underline">
                experts@croply.in →
              </a>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <h3 className="font-medium text-gray-900 mb-3">Partnerships & Press</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                For business partnerships, media enquiries, or NGO collaborations, please reach out to our partnerships team.
              </p>
              <a href="mailto:partnerships@croply.in" className="text-sm font-medium text-[#16a34a] hover:underline">
                partnerships@croply.in →
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
