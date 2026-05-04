"use client";
import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const experts = [
  {
    name: "Dr. Zahoor Bashir",
    domain: "Horticulture",
    rating: 4.9,
    exp: "12+ Yrs Exp.",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777892416/IMG_20260504_162243_lrherr.png",
    badge: "text-green-700 bg-green-50",
  },
  {
    name: "Dr. Abdul aziz",
    domain: "Agronomy",
    rating: 4.8,
    exp: "15+ Yrs Exp.",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777892413/IMG_20260504_162428_mmhr0p.png",
    badge: "text-yellow-700 bg-yellow-50",
  },
  {
    name: "Dr. Reddy Kumar ",
    domain: "Soil Science",
    rating: 4.9,
    exp: "10+ Yrs Exp.",
    img: "https://res.cloudinary.com/diqurtmad/image/upload/v1777892414/IMG_20260504_162807_ephuov.png",
    badge: "text-amber-700 bg-amber-50",
  },
  {
    name: "Dr. Anil Verma",
    domain: "Plant Pathology",
    rating: 4.7,
    exp: "9+ Yrs Exp.",
    img: "https://i.pravatar.cc/300?img=15",
    badge: "text-red-700 bg-red-50",
  },
  {
    name: "Dr. Meena Gupta",
    domain: "Organic Farming",
    rating: 4.8,
    exp: "11+ Yrs Exp.",
    img: "https://i.pravatar.cc/300?img=44",
    badge: "text-emerald-700 bg-emerald-50",
  },
  {
    name: "Dr. Vikram Singh",
    domain: "Irrigation",
    rating: 4.6,
    exp: "8+ Yrs Exp.",
    img: "https://i.pravatar.cc/300?img=33",
    badge: "text-blue-700 bg-blue-50",
  },
];

const VISIBLE = 3;

export default function Experts() {
  const [start, setStart] = useState(0);
  const maxStart = experts.length - VISIBLE;

  return (
    <section className="bg-white py-16 px-6 border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-medium text-gray-900">Our Top Agronomists</h2>
            <p className="text-sm text-gray-500 mt-1">
              Connect with certified experts across various agricultural fields.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setStart((s) => Math.max(0, s - 1))}
              disabled={start === 0}
              className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft size={18} className="text-gray-600" />
            </button>
            <button
              onClick={() => setStart((s) => Math.min(maxStart, s + 1))}
              disabled={start === maxStart}
              className="w-9 h-9 rounded-full bg-[#16a34a] text-white flex items-center justify-center hover:bg-[#15803d] disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {experts.slice(start, start + VISIBLE).map((e) => (
            <div
              key={e.name}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="relative h-56 overflow-hidden bg-green-50">
                <Image
                  src={e.img}
                  alt={e.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                />
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 text-[15px]">{e.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{e.domain}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1">
                    <Star size={13} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-medium text-gray-800">{e.rating}</span>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${e.badge}`}>
                    {e.exp}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: maxStart + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => setStart(i)}
              className={`h-2 rounded-full transition-all ${
                i === start ? "w-6 bg-[#16a34a]" : "w-2 bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
