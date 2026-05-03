import { MessageSquare, MapPin, Phone, LayoutGrid } from "lucide-react";

const services = [
  { icon: MessageSquare, title: "Expert Consultation", desc: "Get advice from certified agronomists", iconClass: "text-[#16a34a]" },
  { icon: MapPin,        title: "Field Visits",         desc: "Experts come directly to your farm",   iconClass: "text-blue-600" },
  { icon: Phone,         title: "Phone Calls",          desc: "Quick expert advice via phone call",   iconClass: "text-purple-600" },
  { icon: LayoutGrid,    title: "13+ Domains",          desc: "From soil science to irrigation",      iconClass: "text-orange-600" },
];

export default function Services() {
  return (
    <section className="bg-white px-6 pb-14">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 border border-gray-100 rounded-2xl shadow-sm divide-y md:divide-y-0 md:divide-x divide-gray-100">
          {services.map((s) => (
            <div key={s.title} className="flex items-start gap-3 p-5">
              <s.icon size={20} className={`${s.iconClass} flex-shrink-0 mt-0.5`} />
              <div>
                <p className="text-sm font-medium text-gray-800">{s.title}</p>
                <p className="text-xs text-gray-500 mt-1 leading-snug">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
