"use client";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, AlertCircle } from "lucide-react";

type FormState = { name: string; email: string; subject: string; message: string };
type Status = "idle" | "loading" | "success" | "error";

const inputClass =
  "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-[#16a34a] transition-colors bg-white disabled:opacity-50 disabled:cursor-not-allowed";

export default function ContactForm() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.name,
          email: form.email,
          subject: form.subject,
          message: form.message,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(
          typeof data.error === "string"
            ? data.error
            : "Something went wrong. Please try again."
        );
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch {
      setErrorMsg("Could not reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
        <CheckCircle2 size={40} className="text-[#16a34a] mx-auto mb-4" />
        <h3 className="font-medium text-gray-900 mb-2">Message sent!</h3>
        <p className="text-sm text-gray-500">
          Thanks for reaching out. We'll get back to you within one business day.
        </p>
        <button
          onClick={() => { setStatus("idle"); setForm({ name: "", email: "", subject: "", message: "" }); }}
          className="mt-6 text-sm font-medium text-[#16a34a] hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  const disabled = status === "loading";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1.5 block">Full Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            disabled={disabled}
            placeholder="Ramesh Kumar"
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1.5 block">Email Address</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            disabled={disabled}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 mb-1.5 block">Subject</label>
        <select
          name="subject"
          value={form.subject}
          onChange={handleChange}
          required
          disabled={disabled}
          className={inputClass}
        >
          <option value="">Select a topic</option>
          <option value="support">App Support</option>
          <option value="expert">Become an Expert</option>
          <option value="partnership">Partnership</option>
          <option value="press">Press & Media</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="text-xs font-medium text-gray-600 mb-1.5 block">Message</label>
        <textarea
          name="message"
          value={form.message}
          onChange={handleChange}
          required
          disabled={disabled}
          rows={5}
          placeholder="Tell us how we can help..."
          className={`${inputClass} resize-none`}
        />
      </div>

      {status === "error" && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600">{errorMsg}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="flex items-center justify-center gap-2 bg-[#16a34a] text-white font-medium text-sm rounded-xl px-6 py-3 hover:bg-[#15803d] transition-colors mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {status === "loading" ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Sending…
          </>
        ) : (
          <>
            Send Message
            <ArrowRight size={15} />
          </>
        )}
      </button>
    </form>
  );
}
