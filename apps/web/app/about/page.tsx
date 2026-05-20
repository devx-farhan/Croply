import type { Metadata } from "next";
import { Leaf, Heart, Target, Sprout } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://croply.in/#organization",
  name: "Croply",
  url: "https://croply.in",
  logo: "https://res.cloudinary.com/diqurtmad/image/upload/v1777874348/logo-only_jk0hat.png",
  foundingDate: "2023",
  description:
    "Agricultural consultation platform connecting Indian farmers with certified agronomists for field visits and phone consultations across 13+ domains.",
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
    email: "hello@croply.in",
    contactType: "customer service",
  },
  numberOfEmployees: { "@type": "QuantitativeValue", value: 4 },
};

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: "https://croply.in/about",
  name: "About Croply",
  description:
    "The story, mission, and values of Croply — India's agricultural consultation platform. Founded in 2023 to democratise access to certified agronomists for small and medium farmers.",
  publisher: {
    "@type": "Organization",
    name: "Croply",
    url: "https://croply.in",
  },
};

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Croply's mission to democratise agricultural expertise in India. Founded in 2023, we connect farmers with 200+ verified agronomists across 13+ domains for field visits and phone consultations.",
  alternates: {
    canonical: "https://croply.in/about",
  },
  openGraph: {
    title: "About Croply — Our Mission to Empower Indian Farmers",
    description:
      "Founded in 2023, Croply connects Indian farmers with 200+ certified agronomists for field visits and phone consultations. Serving farmers across all major states in India.",
    url: "https://croply.in/about",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "About Croply — Agricultural Consultation Platform" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Croply — Our Mission to Empower Indian Farmers",
    description:
      "Founded in 2023, Croply connects 200+ certified agronomists with farmers across India for field visits and phone consultations.",
    images: ["/og-default.jpg"],
  },
};

const stats = [
  { value: "200+", label: "Certified Experts" },
  { value: "1,000+", label: "Farmers Served" },
  { value: "13+", label: "Agricultural Domains" },
  { value: "10+", label: "States Covered" },
];

const values = [
  {
    icon: Heart,
    title: "Farmer First",
    desc: "Every decision we make starts with the farmer's needs. We exist to make quality agricultural expertise accessible to every farmer, regardless of location or farm size.",
    iconClass: "text-[#16a34a]",
  },
  {
    icon: Target,
    title: "Expert Quality",
    desc: "We rigorously verify every expert on our platform — their credentials, experience, and domain knowledge — so you can consult with confidence.",
    iconClass: "text-blue-600",
  },
  {
    icon: Sprout,
    title: "Sustainable Growth",
    desc: "We believe in farming practices that sustain the land for future generations. Our experts are committed to advice that is both productive and responsible.",
    iconClass: "text-purple-600",
  },
];

const team = [
  { name: "Arjun Mehta", role: "Founder & CEO" },
  { name: "Kavita Rao", role: "Founder & CTO" },
  { name: "Dr. Suresh Nair", role: "Head of Expert Network" },
  { name: "Pooja Sharma", role: "Head of Farmer Relations" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={[organizationSchema, aboutPageSchema]} />
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Leaf size={13} />
            Our Story
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            Empowering Farmers with{" "}
            <span className="text-[#16a34a] italic">Expert Knowledge</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            Croply was built on a simple belief — every farmer deserves access to the same quality of agricultural expertise as the largest agribusiness. We connect small and medium farmers directly with certified agronomists for field visits and phone consultations.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 px-6 border-b border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-4xl font-medium text-[#16a34a]">{s.value}</p>
                <p className="text-sm text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-4">Our Story</p>
          <h2 className="text-3xl font-medium text-gray-900 leading-snug mb-5">
            Born from a problem we saw firsthand
          </h2>
          <div className="flex flex-col gap-4 text-gray-500 text-sm leading-relaxed">
            <p>
              Our founders grew up in farming families and watched their parents struggle to find the right expertise when crops failed or soil quality declined. The nearest agricultural university was hours away. Local extension officers were overworked. Good advice was hard to come by.
            </p>
            <p>
              In 2023, we set out to change that. Croply started as a simple idea: build a platform where certified agricultural experts could offer their knowledge directly to farmers — no middlemen, no bureaucracy, just the right advice at the right time.
            </p>
            <p>
              Today, we work with over 200 verified experts across 13 agricultural domains, serving thousands of farmers across India through both field visits and phone consultations.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">What We Stand For</p>
            <h2 className="text-3xl font-medium text-gray-900">Our Core Values</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {values.map((v) => (
              <div key={v.title} className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
                <v.icon size={24} className={`${v.iconClass} mb-5`} />
                <h3 className="font-medium text-gray-900 text-base mb-3">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">The People Behind Croply</p>
            <h2 className="text-3xl font-medium text-gray-900">Meet Our Team</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((t) => (
              <div key={t.name} className="text-center">
                <div className="w-24 h-24 rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-medium text-[#16a34a]">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <p className="font-medium text-gray-900 text-sm">{t.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#16a34a] py-16 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-medium text-white mb-4">Ready to get started?</h2>
          <p className="text-green-100 text-sm mb-8">
            Download the Croply app and connect with a certified agronomist today.
          </p>
          <a href="https://expo.dev/artifacts/eas/2J4x4goEcDHjnJD4KmjXam.apk" className="inline-flex items-center gap-2 bg-white text-[#16a34a] font-medium text-sm rounded-xl px-6 py-3 hover:bg-green-50 transition-colors">
            Download on Google Play
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
