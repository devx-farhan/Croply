import type { Metadata } from "next";
import Image from "next/image";
import {
  Leaf,
  Smartphone,
  BadgeCheck,
  ListChecks,
  CalendarCheck,
  Banknote,
  Clock,
  MapPin,
  Wallet,
  Star,
  Shield,
  TrendingUp,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";

const expertServiceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Join Croply as a Verified Agricultural Expert",
  description:
    "Agricultural experts can join Croply's verified network to offer field visits and phone consultations to farmers across India. Set your own rates, manage your schedule, and get paid weekly.",
  provider: { "@type": "Organization", name: "Croply", url: "https://croply.in" },
  serviceType: "Agricultural Expert Onboarding",
  areaServed: { "@type": "Country", name: "India" },
  url: "https://croply.in/become-expert",
};

export const metadata: Metadata = {
  title: "Become an Agricultural Expert",
  description:
    "Join Croply's network of 200+ verified agronomists. Offer field visits and phone consultations to farmers across India. Set your own rates, manage your schedule, and get paid weekly.",
  alternates: {
    canonical: "https://croply.in/become-expert",
  },
  openGraph: {
    title: "Join Croply as a Verified Agricultural Expert",
    description:
      "Turn your agricultural knowledge into income. Reach thousands of farmers across India, set your own consultation rates, and get paid weekly via Razorpay.",
    url: "https://croply.in/become-expert",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "Become an Expert on Croply" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Join Croply as a Verified Agricultural Expert",
    description:
      "Reach 1,000+ farmers across India. Set your own consultation rates and schedule. Join 200+ verified agronomists on Croply.",
    images: ["/og-default.jpg"],
  },
};

const steps = [
  {
    number: "01",
    icon: Smartphone,
    iconClass: "text-[#2563eb]",
    title: "Download the Expert App & Sign Up",
    desc: "Get the Croply Expert app from the Google Play Store. Create your profile with your name, agricultural domain, years of experience, and a short bio. Takes under five minutes.",
    bg: "bg-blue-50",
    note: "Available on Android — iOS coming soon",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777887695/IMG_20260504_150707_dupnz7.jpg"
  },
  {
    number: "02",
    icon: BadgeCheck,
    iconClass: "text-blue-600",
    title: "Submit Your Credentials for Verification",
    desc: "Upload your academic degrees, professional certifications, and any relevant government-issued credentials. Our team reviews every application manually — we verify, not just collect.",
    bg: "bg-blue-50",
    note: "Verification typically takes 24–48 hours",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777887695/IMG_20260504_150732_oatmtn.jpg"
  },
  {
    number: "03",
    icon: ListChecks,
    iconClass: "text-purple-600",
    title: "List Your Services & Set Your Rates",
    desc: "Choose whether you offer Field Visits, Phone Consultations, or both. Set your own rates and availability. You have full control — update anytime from the app.",
    bg: "bg-purple-50",
    note: "You decide your pricing and availability",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777887695/IMG_20260504_150818_likg7k.jpg"
  },
  {
    number: "04",
    icon: CalendarCheck,
    iconClass: "text-orange-500",
    title: "Accept Bookings from Farmers",
    desc: "Farmers in your area discover your profile, book a slot, and pay upfront. You get a notification with all the details — farm location, crop type, and the farmer's concern.",
    bg: "bg-orange-50",
    note: "Accept or decline any booking within 2 hours",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777887695/IMG_20260504_150918_mbi0oe.jpg"
  },
  {
    number: "05",
    icon: Banknote,
    iconClass: "text-yellow-500",
    title: "Consult, Get Rated & Get Paid",
    desc: "Complete the consultation — on-site or over a call. Payment is released to your account automatically after the session. Positive reviews build your profile and attract more bookings.",
    bg: "bg-yellow-50",
    note: "Payouts processed weekly to your bank account",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777887695/IMG_20260504_150849_ouwvje.jpg"
  },
];

const benefits = [
  {
    icon: TrendingUp,
    title: "Earn on Your Own Terms",
    desc: "Set your own rates, pick your own hours, and take on as many or as few bookings as you want. Your practice, your pace.",
  },
  {
    icon: MapPin,
    title: "Reach Farmers Across India",
    desc: "Your profile is visible to thousands of farmers actively looking for expert guidance — not just in your city, but across the country.",
  },
  {
    icon: Clock,
    title: "Flexible Schedule",
    desc: "You control your availability. Block days off, set working hours, and manage your calendar entirely from the app.",
  },
  {
    icon: Wallet,
    title: "Transparent, Reliable Payments",
    desc: "Farmers pay upfront before every booking. Funds are released to you after the session — no chasing invoices, no delays.",
  },
  {
    icon: Star,
    title: "Build a Verified Reputation",
    desc: "Every completed consultation earns you a review. A strong rating profile makes your work visible and brings in more bookings organically.",
  },
  {
    icon: Shield,
    title: "Trusted, Vetted Network",
    desc: "Croply only lists verified experts. Being part of this network signals credibility to farmers and sets you apart from unverified sources.",
  },
];

const faqs = [
  {
    q: "How long does the verification process take?",
    a: "Most applications are reviewed within 24–48 hours of credential submission. We notify you by email and in-app once your profile is approved.",
  },
  {
    q: "How do I set my consultation rates?",
    a: "You set your own rates for Field Visits and Phone Calls independently. You can update them anytime from the app — changes take effect for new bookings immediately.",
  },
  {
    q: "When and how do I receive payments?",
    a: "Payments are processed via Razorpay and transferred to your registered bank account every week. You can track all transactions in the app's earnings section.",
  },
  {
    q: "What domains can I register under?",
    a: "Croply covers 13 agricultural domains including Agronomy, Horticulture, Plant Pathology, Soil Science, Organic Farming, Irrigation, Pesticide Management, and more.",
  },
  {
    q: "Can I offer only phone consultations without field visits?",
    a: "Yes. You choose which service types you want to offer. Many experts start with phone consultations and add field visits later once they're comfortable.",
  },
];

function PlayStoreIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M3.18 23.76c.28.16.6.22.92.17L15.5 12 4.1.07A1.5 1.5 0 0 0 3.18.24C2.47.64 2 1.4 2 2.25v19.5c0 .85.47 1.61 1.18 2.01Z" />
      <path d="M17.06 13.56 5.62 20.3l9.63-9.63 1.81 2.89Z" />
      <path d="M21.5 10.27 18.3 8.4l-2.05 2.05 2.05 2.05 3.2-1.87a.75.75 0 0 0 0-1.36Z" />
      <path d="M5.62 3.7l11.44 6.74-1.81 2.89L5.62 3.7Z" />
    </svg>
  );
}

export default function BecomeExpertPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={expertServiceSchema} />
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-[#2563eb] border border-blue-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Leaf size={13} />
            Join Our Expert Network
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            Turn Your Agricultural Knowledge{" "}
            <span className="text-[#2563eb] italic">Into Income</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed mb-8">
            Thousands of farmers across India need guidance they can trust. As a Croply expert, you reach them directly — on your schedule, at your rates, with tools that handle the rest.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="https://expo.dev/artifacts/eas/a5Vr9s99xsVYg5cUBuJZoD.apk"
              className="flex items-center gap-2.5 bg-[#2563eb] text-white text-sm font-medium rounded-xl px-6 py-3 hover:bg-[#1d4ed8] transition-colors"
            >
              <PlayStoreIcon size={16} />
              Download Expert App
            </a>
            <a
              href="#how-it-works"
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-[#2563eb] transition-colors"
            >
              See how it works
              <ChevronRight size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-gray-100 py-8 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "200+", label: "Verified Experts" },
            { value: "13", label: "Agricultural Domains" },
            { value: "1,000+", label: "Consultations Done" },
            { value: "4.8★", label: "Average Expert Rating" },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="text-2xl font-medium text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-medium text-gray-900 mb-3">
              Why Experts Choose Croply
            </h2>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              We built Croply for experts who are serious about their practice — not just a side gig platform.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="border border-gray-100 rounded-2xl p-6 hover:shadow-sm transition-shadow"
              >
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                  <Icon size={20} className="text-[#2563eb]" />
                </div>
                <h3 className="font-medium text-gray-900 text-sm mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-gray-50 py-16 md:py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-medium text-gray-900 mb-3">
              How to Join as an Expert
            </h2>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              From download to your first booking — here`&apos;`s exactly what the process looks like.
            </p>
          </div>
          <div className="flex flex-col gap-10 md:gap-20">
            {steps.map((step, i) => (
              <div
                key={step.number}
                className={`grid md:grid-cols-2 gap-10 md:gap-12 items-center ${
                  i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
                }`}
              >
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-4">
                    <span className="text-5xl font-medium text-gray-100 leading-none select-none">
                      {step.number}
                    </span>
                    <step.icon size={28} className={step.iconClass} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-medium text-gray-900">{step.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                  <div
                    className={`inline-flex items-center gap-2 ${step.bg} rounded-full px-4 py-1.5 w-fit`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                    <span className="text-xs text-gray-600">{step.note}</span>
                  </div>
                </div>
                <div className="flex justify-center">
                  <div className="relative w-45 sm:w-50 md:w-55 rounded-[2.5rem] border-[6px] border-gray-800 shadow-xl bg-gray-800">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 bg-gray-800 rounded-b-xl z-10" />
                    <div className="relative overflow-hidden rounded-4xl aspect-9/19.5">
                      <Image
                        src={step.img}
                        alt={step.title}
                        fill
                        className="object-cover object-top"
                        sizes="(max-width: 640px) 180px, (max-width: 768px) 200px, 220px"
                      />
                    </div>
                    <div className="flex justify-center py-2">
                      <div className="w-16 h-1 bg-gray-600 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-medium text-gray-900">Common Questions</h2>
          </div>
          <div className="flex flex-col gap-4">
            {faqs.map(({ q, a }) => (
              <div
                key={q}
                className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
              >
                <p className="font-medium text-gray-900 text-sm mb-2">{q}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#2563eb] py-16 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-medium text-white mb-4">
            Ready to grow your practice?
          </h2>
          <p className="text-blue-100 text-sm mb-8 leading-relaxed">
            Download the Croply Expert app, complete your profile, and start receiving bookings from farmers who need exactly what you know.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="https://expo.dev/artifacts/eas/a5Vr9s99xsVYg5cUBuJZoD.apk"
              className="flex items-center gap-2.5 bg-white text-[#2563eb] font-medium text-sm rounded-xl px-6 py-3 hover:bg-blue-50 transition-colors"
            >
              <PlayStoreIcon size={16} />
              Download on Google Play
            </a>
            <a
              href="#"
              className="flex items-center gap-2 text-white/80 text-sm font-medium hover:text-white transition-colors"
            >
              Coming soon on iOS
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
