import Image from "next/image";
import { Clock, BadgeIndianRupee, BadgeCheck, ArrowRight } from "lucide-react";

const points = [
  { icon: Clock, label: "Save Time" },
  { icon: BadgeIndianRupee, label: "Affordable Rates" },
  { icon: BadgeCheck, label: "Trusted Service" },
];

export default function QualityBanner() {
  return (
    <section className="bg-gray-50 py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-3xl overflow-hidden grid md:grid-cols-2 shadow-sm">
          <div className="relative h-64 md:h-auto md:min-h-[320px]">
            <Image
              src="https://res.cloudinary.com/diqurtmad/image/upload/v1777872216/images_qjyntg.jpg"
              alt="Quality Guidance"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          <div className="bg-[#16a34a] p-8 md:p-12 flex flex-col justify-center gap-5">
            <h2 className="text-2xl md:text-3xl font-medium text-white leading-snug">
              Quality Guidance<br />at Your Farm
            </h2>
            <p className="text-green-100 text-sm leading-relaxed">
              We bring certified agronomists to you. Get expert field insights,
              phone consultations, and tailored advice to improve your yield.
            </p>
            <div className="flex flex-col gap-3">
              {points.map((p) => (
                <div key={p.label} className="flex items-center gap-3">
                  <p.icon size={15} className="text-white flex-shrink-0" />
                  <span className="text-sm font-medium text-white">{p.label}</span>
                </div>
              ))}
            </div>
            <button className="flex items-center gap-2 bg-white text-[#16a34a] font-medium text-sm rounded-xl px-5 py-3 w-fit hover:bg-green-50 transition-colors">
              Book a Consultation
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
