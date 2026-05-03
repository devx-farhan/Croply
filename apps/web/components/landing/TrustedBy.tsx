const domains = [
  "Horticulture",
  "Agronomy",
  "Soil Science",
  "Organic Farming",
  "Plant Pathology",
  "Entomology",
  "Animal Husbandry",
  "Sericulture",
  "Fisheries",
  "Floriculture",
  "Irrigation",
  "Agri Engineering",
  "Dryland Farming",
];

export default function TrustedBy() {
  return (
    <section className="bg-white py-14 px-6 border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">
            — Trusted By —
          </p>
          <h2 className="text-2xl font-medium text-gray-900">
            200+ Certified Agricultural Experts
          </h2>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {domains.map((domain) => (
            <div
              key={domain}
              className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 hover:border-[#16a34a] hover:bg-green-50 transition-colors cursor-default"
            >
              <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
              <span className="text-sm font-medium text-gray-700">{domain}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
