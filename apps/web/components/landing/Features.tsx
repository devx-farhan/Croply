import Image from "next/image";
import { CheckCircle2, Smartphone, ShieldCheck } from "lucide-react";

const appFeatures = ["Expert Discovery", "Booking Management", "Review System"];
const secureFeatures = ["Certified Experts", "Secure Payments", "100% Reliable"];

export default function Features() {
  return (
    <section className="bg-gray-50 py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">
            — Features —
          </p>
          <h2 className="text-3xl font-medium text-gray-900">
            Discover Our{" "}
            <span className="text-[#16a34a]">Benefits & Features</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Smart Farming App */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Smartphone size={18} className="text-[#16a34a]" />
                <h3 className="font-medium text-gray-900">Smart Farming App</h3>
              </div>
              <p className="text-sm text-gray-500 mb-5 leading-relaxed">
                Manage expert bookings, track field visits, and get personalized
                agricultural advice — all in one app.
              </p>
              <ul className="flex flex-col gap-2.5">
                {appFeatures.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle2 size={15} className="text-[#16a34a] flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative w-28 flex-shrink-0 self-stretch rounded-xl overflow-hidden bg-green-50">
              <Image
                src="https://res.cloudinary.com/diqurtmad/image/upload/v1777872247/file_00000000f46c7209a5896fdb5327b66c_r3cuxu.png"
                alt="App mockup"
                fill
                className="object-cover"
                sizes="112px"
              />
            </div>
          </div>

          {/* Secure & Verified */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck size={18} className="text-blue-600" />
                <h3 className="font-medium text-gray-900">Secure & Verified</h3>
              </div>
              <p className="text-sm text-gray-500 mb-5 leading-relaxed">
                Every expert on Croply is thoroughly verified and certified.
                Your farm data stays private and protected.
              </p>
              <ul className="flex flex-col gap-2.5">
                {secureFeatures.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle2 size={15} className="text-[#16a34a] flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="w-28 flex-shrink-0 rounded-xl flex items-center justify-center">
              <ShieldCheck size={64} className="text-blue-100" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
