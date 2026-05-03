import { Smartphone, Search, CalendarCheck, CreditCard, Star } from "lucide-react";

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

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-6 border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-medium text-gray-400 tracking-widest uppercase mb-3">
            — Simple Process —
          </p>
          <h2 className="text-3xl font-medium text-gray-900">
            From App to Expert Advice{" "}
            <span className="text-[#16a34a] italic">in Minutes</span>
          </h2>
          <p className="text-sm text-gray-500 mt-3 max-w-md mx-auto">
            Croply makes it simple to find and book the right agricultural expert for your farm.
          </p>
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-24">
          {steps.map((step, i) => (
            <div
              key={step.number}
              className={`grid md:grid-cols-2 gap-12 items-center ${
                i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              {/* Text */}
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <span className="text-5xl font-medium text-gray-100 leading-none select-none">
                    {step.number}
                  </span>
                  <step.icon size={28} className={step.iconClass} />
                </div>
                <h3 className="text-2xl font-medium text-gray-900">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                <div className={`inline-flex items-center gap-2 ${step.bg} rounded-full px-4 py-1.5 w-fit`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                  <span className="text-xs text-gray-600">{step.note}</span>
                </div>
              </div>

              {/* Image */}
              <div className="rounded-3xl overflow-hidden h-64 md:h-72 shadow-sm">
                <img
                  src={step.img}
                  alt={step.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
