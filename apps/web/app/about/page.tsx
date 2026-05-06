import type { Metadata } from "next";
import Image from "next/image";
import { Leaf, Heart, Target, Sprout } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "About — Croply",
  description: "Learn about Croply's mission to connect farmers with certified agricultural experts across India.",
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
  { name: "Arjun Mehta", role: "Co-Founder & CEO", img: "https://i.pravatar.cc/200?img=68" },
  { name: "Kavita Rao", role: "Co-Founder & CTO", img: "https://i.pravatar.cc/200?img=41" },
  { name: "Dr. Suresh Nair", role: "Head of Expert Network", img: "https://i.pravatar.cc/200?img=53" },
  { name: "Pooja Sharma", role: "Head of Farmer Relations", img: "https://i.pravatar.cc/200?img=25" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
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
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-14 items-center">
          <div>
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
          <div className="relative rounded-3xl overflow-hidden h-80 md:h-96">
            <Image src="https://picsum.photos/seed/about-story/700/500" alt="Our Story" fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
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
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden mx-auto mb-4">
                  <Image src={t.img} alt={t.name} fill className="object-cover" sizes="96px" />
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
