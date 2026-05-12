import Link from "next/link";
import { Leaf } from "lucide-react";

const footerLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "#" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 py-8 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Leaf size={18} className="text-[#16a34a]" />
          <span className="text-white font-medium text-lg">Croply</span>
        </div>

        <p className="text-sm text-gray-500 text-center">
          © {new Date().getFullYear()} Croply. All rights reserved.
        </p>

        <div className="flex gap-6">
          {footerLinks.map((l) => (
            <Link key={l.label} href={l.href} className="text-sm text-gray-500 hover:text-white transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
