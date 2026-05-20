import type { Metadata } from "next";
import {
  MapPin, Phone, Leaf, FlowerIcon, Wheat, Layers, Bug, Beef,
  Fish, Droplets, Tractor, FlaskConical, Wind, Sprout, ArrowRight,
} from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";

const servicesSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Croply Agricultural Consultation Services",
  description:
    "Agricultural consultation services offered by Croply across 13+ domains in India.",
  url: "https://croply.in/services",
  numberOfItems: 2,
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      item: {
        "@type": "Service",
        name: "Agricultural Field Visit",
        description:
          "A certified agronomist physically visits your farm to assess crop health, soil conditions, pest infestations, or irrigation systems. Includes on-site evaluation and a personalised action plan.",
        provider: { "@type": "Organization", name: "Croply", url: "https://croply.in" },
        areaServed: { "@type": "Country", name: "India" },
        serviceType: "Agricultural Consultation",
      },
    },
    {
      "@type": "ListItem",
      position: 2,
      item: {
        "@type": "Service",
        name: "Agricultural Phone Consultation",
        description:
          "Connect with a certified agronomist over a phone call for fast, affordable advice. Share photos for visual diagnosis. Flexible scheduling — book for today.",
        provider: { "@type": "Organization", name: "Croply", url: "https://croply.in" },
        areaServed: { "@type": "Country", name: "India" },
        serviceType: "Agricultural Consultation",
      },
    },
  ],
};

export const metadata: Metadata = {
  title: "Agricultural Consultation Services",
  description:
    "Explore Croply's agricultural consultation services — field visits and phone calls across 13+ domains including horticulture, floriculture, soil science, plant pathology, agronomy, and animal husbandry.",
  alternates: {
    canonical: "https://croply.in/services",
  },
  openGraph: {
    title: "Agricultural Consultation Services — Croply",
    description:
      "Field visits and phone consultations across 13+ domains: horticulture, soil science, plant pathology, agronomy, animal husbandry, organic farming and more. 200+ verified experts across India.",
    url: "https://croply.in/services",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "Croply Agricultural Consultation Services" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agricultural Consultation Services — Croply",
    description:
      "Field visits and phone consultations across 13+ agricultural domains in India. Book a certified agronomist today.",
    images: ["/og-default.jpg"],
  },
};

const serviceTypes = [
  {
    icon: MapPin,
    iconClass: "text-[#16a34a]",
    title: "Field Visit",
    subtitle: "Expert comes to your farm",
    desc: "A certified agronomist physically visits your farm to assess crop health, soil conditions, pest infestations, or irrigation systems. You get hands-on evaluation and a personalized action plan.",
    features: [
      "On-site crop and soil assessment",
      "Direct observation of field conditions",
      "Personalized treatment recommendations",
      "Follow-up report provided",
    ],
    bg: "bg-green-50",
    badge: "bg-green-100 text-[#16a34a]",
  },
  {
    icon: Phone,
    iconClass: "text-blue-600",
    title: "Phone Call",
    subtitle: "Quick expert advice via call",
    desc: "Connect with a certified agronomist over a phone call for fast advice. Share photos of your crop or describe the issue — get actionable guidance without waiting for a farm visit.",
    features: [
      "Immediate consultation, no travel needed",
      "Share photos for visual diagnosis",
      "Flexible scheduling — book for today",
      "Affordable flat-rate pricing",
    ],
    bg: "bg-blue-50",
    badge: "bg-blue-100 text-blue-700",
  },
];

const domains = [
  { icon: Leaf,        name: "Horticulture",     desc: "Fruits, vegetables, and ornamental plants",   color: "text-[#16a34a]" },
  { icon: FlowerIcon,  name: "Floriculture",      desc: "Flower cultivation and nursery management",   color: "text-pink-600" },
  { icon: Wheat,       name: "Agronomy",          desc: "Field crops, cereals, and pulses",            color: "text-yellow-600" },
  { icon: Layers,      name: "Soil Science",      desc: "Soil health, fertility, and testing",         color: "text-amber-700" },
  { icon: FlaskConical,name: "Organic Farming",   desc: "Chemical-free and natural farming methods",  color: "text-emerald-600" },
  { icon: Bug,         name: "Plant Pathology",   desc: "Disease identification and management",       color: "text-red-600" },
  { icon: Bug,         name: "Entomology",        desc: "Pest control and insect management",          color: "text-orange-600" },
  { icon: Beef,        name: "Animal Husbandry",  desc: "Livestock health and management",             color: "text-purple-600" },
  { icon: Wind,        name: "Sericulture",       desc: "Silk farming and silkworm cultivation",       color: "text-cyan-600" },
  { icon: Fish,        name: "Fisheries",         desc: "Aquaculture and fish farming",                color: "text-blue-600" },
  { icon: Droplets,    name: "Irrigation",        desc: "Water management and drip systems",           color: "text-sky-600" },
  { icon: Tractor,     name: "Agri Engineering",  desc: "Farm machinery and mechanization",            color: "text-gray-600" },
  { icon: Sprout,      name: "Dryland Farming",   desc: "Rainfed and drought-resistant practices",     color: "text-lime-700" },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={servicesSchema} />
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Leaf size={13} />
            What We Offer
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            Agricultural Expertise,{" "}
            <span className="text-[#16a34a] italic">Your Way</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            Choose from field visits or phone consultations across 13+ agricultural domains. Every expert is verified, experienced, and committed to your farm's success.
          </p>
        </div>
      </section>

      {/* Service Types */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">Consultation Types</p>
            <h2 className="text-3xl font-medium text-gray-900">Two ways to get expert help</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {serviceTypes.map((s) => (
              <div key={s.title} className={`${s.bg} rounded-3xl p-8`}>
                <s.icon size={28} className={`${s.iconClass} mb-5`} />
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${s.badge} mb-4 inline-block`}>
                  {s.subtitle}
                </span>
                <h3 className="text-2xl font-medium text-gray-900 mt-3 mb-3">{s.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">{s.desc}</p>
                <ul className="flex flex-col gap-2.5">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Domains */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">Areas of Expertise</p>
            <h2 className="text-3xl font-medium text-gray-900">13+ Agricultural Domains</h2>
            <p className="text-sm text-gray-500 mt-3 max-w-md mx-auto">
              Whatever your farm needs — our network covers every major area of agriculture.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {domains.map((d) => (
              <div key={d.name} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <d.icon size={20} className={`${d.color} mb-3`} />
                <p className="font-medium text-gray-900 text-sm">{d.name}</p>
                <p className="text-xs text-gray-500 mt-1 leading-snug">{d.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#16a34a] rounded-3xl p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="text-3xl font-medium text-white mb-3">Find the right expert today</h2>
              <p className="text-green-100 text-sm max-w-md">
                Browse profiles, check ratings, and book a field visit or phone call — all from the Croply app.
              </p>
            </div>
            <a href="https://expo.dev/artifacts/eas/2J4x4goEcDHjnJD4KmjXam.apk" className="flex items-center gap-2 bg-white text-[#16a34a] font-medium text-sm rounded-xl px-6 py-3 hover:bg-green-50 transition-colors whitespace-nowrap">
              Download the App
              <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
