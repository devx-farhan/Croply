import Image from "next/image";
import { ArrowRight, CalendarDays } from "lucide-react";
import PhoneMockup from "./PhoneMockup";

export default function Hero() {
  return (
    <section className="bg-white overflow-hidden pt-10 pb-0">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-10 items-center sm:min-h-[580px]">
          {/* Left */}
          <div className="flex flex-col gap-6 pb-10 lg:pb-0">
            <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 w-fit text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
              Trusted Agricultural Platform
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium text-gray-900 leading-tight">
                Expert Guidance
              </h1>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium text-gray-900 leading-tight">
                for a{" "}
                <span className="text-[#16a34a] italic">Better Harvest</span>
              </h1>
            </div>

            <p className="text-gray-500 text-base leading-relaxed max-w-sm">
              Connect with certified agronomists for personalized field visits and
              phone consultations. Your crop success is our priority.
            </p>

            <div className="flex items-center gap-4 flex-wrap">
              <a href="https://expo.dev/artifacts/eas/2J4x4goEcDHjnJD4KmjXam.apk" className="flex items-center gap-2 bg-[#16a34a] text-white rounded-xl px-6 py-3 font-medium text-sm hover:bg-[#15803d] transition-colors">
                Download the App Now
                <ArrowRight size={16} />
              </a>
              <button className="text-sm font-medium text-gray-700 hover:text-[#16a34a] transition-colors">
                Learn More
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {([
                  { img: 10, alt: "Indian farmer using Croply app" },
                  { img: 20, alt: "Farmer consulting an agronomist" },
                  { img: 30, alt: "Happy farmer after crop consultation" },
                ] as { img: number; alt: string }[]).map(({ img, alt }) => (
                  <Image
                    key={img}
                    src={`https://i.pravatar.cc/40?img=${img}`}
                    alt={alt}
                    width={36}
                    height={36}
                    className="rounded-full border-2 border-white object-cover"
                  />
                ))}
                <div className="w-9 h-9 rounded-full bg-green-100 border-2 border-white flex items-center justify-center text-[11px] font-medium text-[#16a34a]">
                  1k+
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">Happy Farmers</p>
                <p className="text-xs text-gray-500">Across India</p>
              </div>
            </div>
          </div>

          {/* Right — phone mockup */}
          <div className="relative flex justify-center items-center rounded-3xl overflow-hidden min-h-[300px] sm:min-h-[400px] lg:min-h-[500px]">
            <Image
              src="https://res.cloudinary.com/diqurtmad/image/upload/v1777877378/1777877302861_zzvgcn.png"
              alt="Indian farmer in a green field using the Croply agricultural consultation app"
              fill
              priority
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="relative z-10 flex justify-center">
              <PhoneMockup />

              {/* Floating card */}
              <div className="absolute bottom-16 -left-4 lg:-left-16 bg-white rounded-2xl shadow-xl p-4 flex items-start gap-3 min-w-[210px]">
                <CalendarDays size={18} className="text-[#16a34a] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Next Available</p>
                  <p className="text-[11px] text-gray-500">Today, 11:00 AM</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Image
                      src="https://i.pravatar.cc/32?img=47"
                      alt="Dr. Priya Sharma — Horticulture Expert on Croply"
                      width={28}
                      height={28}
                      className="rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-medium text-gray-900">Dr. Priya Sharma</p>
                      <p className="text-[10px] text-gray-500">Horticulture Expert</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
