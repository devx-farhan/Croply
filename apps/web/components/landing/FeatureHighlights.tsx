import Image from "next/image";
import { Award, Clock3, Globe2 } from "lucide-react";

const highlights = [
  {
    icon: Award,
    title: "Certified Experts",
    desc: "Consult verified agricultural specialists anytime, anywhere.",
    iconClass: "text-[#16a34a]",
    image: "https://i.pravatar.cc/80?img=5",
  },
  {
    icon: Clock3,
    title: "Timely Support",
    desc: "We're here for you throughout every growing season.",
    iconClass: "text-blue-600",
    image: null,
  },
  {
    icon: Globe2,
    title: "Wide Coverage",
    desc: "Serving farmers across all major states in India.",
    iconClass: "text-purple-600",
    image: null,
  },
];

export default function FeatureHighlights() {
  return (
    <section className="bg-white py-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {highlights.map((h) => (
            <div
              key={h.title}
              className="flex items-start gap-4 p-5 rounded-2xl border border-gray-100 hover:shadow-sm transition-shadow"
            >
              <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                {h.image ? (
                  <Image src={h.image} alt={h.title} fill className="object-cover" sizes="56px" />
                ) : (
                  <h.icon size={26} className={h.iconClass} />
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900 text-sm">{h.title}</p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{h.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
