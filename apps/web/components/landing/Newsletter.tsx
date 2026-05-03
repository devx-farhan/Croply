"use client";
import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");

  return (
    <section className="bg-[#16a34a] py-14 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-medium text-white leading-tight">
            Stay Informed,<br />Farm Better
          </h2>
          <p className="text-green-100 text-sm mt-2 max-w-xs">
            Subscribe to our newsletter for farming tips and expert insights.
          </p>
        </div>

        <div className="flex w-full md:w-auto">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 md:w-72 bg-white/10 border border-white/30 text-white placeholder:text-green-200 rounded-l-xl px-4 py-3 text-sm outline-none focus:border-white transition-colors"
          />
          <button className="bg-white text-[#16a34a] font-medium text-sm px-5 py-3 rounded-r-xl hover:bg-green-50 transition-colors whitespace-nowrap">
            Subscribe
          </button>
        </div>
      </div>
    </section>
  );
}
