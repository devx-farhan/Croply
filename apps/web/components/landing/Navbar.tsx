"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Become an Expert", href: "/become-expert" },
  { label: "Contact", href: "/contact" },
];

function PlayStoreIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M3.18 23.76c.28.16.6.22.92.17L15.5 12 4.1.07A1.5 1.5 0 0 0 3.18.24C2.47.64 2 1.4 2 2.25v19.5c0 .85.47 1.61 1.18 2.01Z"/>
      <path d="M17.06 13.56 5.62 20.3l9.63-9.63 1.81 2.89Z"/>
      <path d="M21.5 10.27 18.3 8.4l-2.05 2.05 2.05 2.05 3.2-1.87a.75.75 0 0 0 0-1.36Z"/>
      <path d="M5.62 3.7l11.44 6.74-1.81 2.89L5.62 3.7Z"/>
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image className="size-10 bg-green-600 rounded-sm" src="https://res.cloudinary.com/diqurtmad/image/upload/v1777874348/logo-only_jk0hat.png" alt="logo" width={40} height={40} />
          <span className="text-xl font-medium text-gray-900 tracking-wide">Croply</span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm font-normal tracking-wide transition-colors ${
                pathname === href ? "text-[#16a34a]" : "text-gray-600 hover:text-[#16a34a]"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center">
          <Link
            href="https://expo.dev/artifacts/eas/2J4x4goEcDHjnJD4KmjXam.apk"
            className="flex items-center gap-2 text-sm font-medium text-white bg-[#16a34a] rounded-xl px-4 py-2 hover:bg-[#15803d] transition-colors tracking-wide"
          >
            <PlayStoreIcon size={14} />
            Download App
          </Link>
        </div>

        <button className="md:hidden p-2 text-gray-600" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-4">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`text-sm font-normal tracking-wide ${
                pathname === href ? "text-[#16a34a]" : "text-gray-600"
              }`}
            >
              {label}
            </Link>
          ))}
          <div className="pt-2 border-t border-gray-100">
            <Link
              href="https://expo.dev/artifacts/eas/2J4x4goEcDHjnJD4KmjXam.apk"
              className="flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#16a34a] rounded-xl px-4 py-2.5"
            >
              <PlayStoreIcon size={14} />
              Download App
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
