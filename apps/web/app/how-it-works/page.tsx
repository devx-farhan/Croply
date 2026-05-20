import type { Metadata } from "next";
import Image from "next/image";
import { Leaf, Smartphone, Search, CalendarCheck, CreditCard, Star, ArrowRight } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Book an Agricultural Expert on Croply",
  description:
    "Book a certified agronomist in 5 simple steps using the Croply mobile app.",
  totalTime: "PT5M",
  tool: [
    { "@type": "HowToTool", name: "Croply Android App" },
    { "@type": "HowToTool", name: "Razorpay Payment" },
  ],
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Download the App & Sign Up",
      text: "Get the Croply app from the Google Play Store. Create your farmer profile with your name, location, and basic farm details in under two minutes.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Browse Expert Profiles",
      text: "Search and filter verified agronomists by agricultural domain, rating, experience, and location. Each profile shows credentials, past farmer reviews, and consultation rates.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Choose a Service & Book a Slot",
      text: "Select a Field Visit for in-person farm assessment, or a Phone Call for quick guidance. Pick a date and time from the expert's available slots.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Pay Securely",
      text: "Complete your booking with a secure payment via Razorpay. UPI, cards, and net banking accepted. Fees are clearly shown before you confirm.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Get Expert Guidance & Leave a Review",
      text: "The expert visits your farm or calls at the scheduled time. After the consultation, leave a review to help other farmers find great experts.",
    },
  ],
};

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Book a certified agronomist in 5 simple steps. Download the Croply app, browse verified expert profiles, choose a field visit or phone consultation, pay securely, and get farm-specific guidance.",
  alternates: {
    canonical: "https://croply.in/how-it-works",
  },
  openGraph: {
    title: "How Croply Works — Book an Agronomist in 5 Steps",
    description:
      "From app download to expert guidance in minutes. Browse 200+ expert profiles, pick field visit or phone call, book and pay securely via Razorpay.",
    url: "https://croply.in/how-it-works",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "How Croply Works — 5 Steps to Book an Agronomist" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "How Croply Works — Book an Agronomist in 5 Steps",
    description:
      "Book a certified agronomist in 5 simple steps. App-based, fast, and affordable. Available for field visits and phone consultations.",
    images: ["/og-default.jpg"],
  },
};

const steps = [
  {
    number: "01",
    icon: Smartphone,
    iconClass: "text-[#16a34a]",
    title: "Download the App & Sign Up",
    desc: "Get the Croply app from the Google Play Store. Create your farmer profile in under two minutes — just your name, location, and basic farm details.",
    img: "https://picsum.photos/seed/step-app/560/380",
    bg: "bg-green-50",
    note: "Available on Android — iOS coming soon",
  },
  {
    number: "02",
    icon: Search,
    iconClass: "text-blue-600",
    title: "Browse Expert Profiles",
    desc: "Search and filter experts by agricultural domain, rating, experience, and location. Each profile shows verified credentials, past reviews from farmers, and consultation rates.",
    img: "https://picsum.photos/seed/step-browse/560/380",
    bg: "bg-blue-50",
    note: "200+ verified experts across 13 domains",
  },
  {
    number: "03",
    icon: CalendarCheck,
    iconClass: "text-purple-600",
    title: "Choose a Service & Book a Slot",
    desc: "Select a Field Visit for in-person farm assessment, or a Phone Call for quick guidance. Pick a date and time that works for you — experts are available across the week.",
    img: "https://picsum.photos/seed/step-book/560/380",
    bg: "bg-purple-50",
    note: "Flexible scheduling, same-day slots available",
  },
  {
    number: "04",
    icon: CreditCard,
    iconClass: "text-orange-500",
    title: "Pay Securely",
    desc: "Complete your booking with a secure payment via Razorpay. All transactions are encrypted. Field visit fees and call rates are clearly shown before you confirm.",
    img: "https://picsum.photos/seed/step-pay/560/380",
    bg: "bg-orange-50",
    note: "UPI, cards, and net banking accepted",
  },
  {
    number: "05",
    icon: Star,
    iconClass: "text-yellow-500",
    title: "Get Expert Guidance & Review",
    desc: "The expert visits your farm or calls at the scheduled time. After the consultation, leave a review to help other farmers. Your feedback keeps our expert network excellent.",
    img: "https://picsum.photos/seed/step-review/560/380",
    bg: "bg-yellow-50",
    note: "4.8 average rating from 1,000+ bookings",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={howToSchema} />
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Leaf size={13} />
            Simple Process
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            From App to Expert Advice{" "}
            <span className="text-[#16a34a] italic">in Minutes</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            Croply makes it simple to find and book the right agricultural expert for your farm. Here's exactly how the process works.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-12 md:gap-24">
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
                <h2 className="text-xl md:text-2xl font-medium text-gray-900">{step.title}</h2>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                <div className={`inline-flex items-center gap-2 ${step.bg} rounded-full px-4 py-1.5 w-fit`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                  <span className="text-xs text-gray-600">{step.note}</span>
                </div>
              </div>
              <div className="relative rounded-3xl overflow-hidden h-64 md:h-72 shadow-sm">
                <Image src={step.img} alt={step.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-medium text-gray-900">Common Questions</h2>
          </div>
          <div className="flex flex-col gap-4">
            {[
              { q: "What happens if I need to cancel a booking?", a: "You can cancel a booking up to 24 hours before the scheduled time for a full refund. Cancellations within 24 hours are subject to a 50% fee." },
              { q: "How are experts verified on Croply?", a: "Every expert submits their academic credentials, professional certifications, and experience documents. Our team manually reviews and verifies each profile before approval." },
              { q: "Can I book the same expert again?", a: "Yes. You can re-book any expert directly from your bookings history. Many farmers build long-term relationships with their preferred consultants." },
              { q: "Is the app available on iPhone?", a: "Croply is currently available on Android via the Google Play Store. An iOS version is in development and coming soon." },
            ].map(({ q, a }) => (
              <div key={q} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <p className="font-medium text-gray-900 text-sm mb-2">{q}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#16a34a] py-16 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-medium text-white mb-4">Ready to book your first consultation?</h2>
          <p className="text-green-100 text-sm mb-8">
            Download the Croply app, browse expert profiles, and get guidance for your farm today.
          </p>
          <a href="https://expo.dev/artifacts/eas/2J4x4goEcDHjnJD4KmjXam.apk" className="inline-flex items-center gap-2 bg-white text-[#16a34a] font-medium text-sm rounded-xl px-6 py-3 hover:bg-green-50 transition-colors">
            Download on Google Play
            <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
