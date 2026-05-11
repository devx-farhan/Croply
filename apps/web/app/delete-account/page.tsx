import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import DeleteAccountForm from "./DeleteAccountForm";

export const metadata: Metadata = {
  title: "Delete Account — Croply",
  description: "Permanently delete your Croply account and all associated data.",
};

const whatGetsDeleted = [
  "Your profile and personal information",
  "All bookings (past and upcoming)",
  "Reviews you have written or received",
  "Payment and transaction history",
  "Notifications and device tokens",
  "Expert certifications and payout records (for expert accounts)",
];

export default function DeleteAccountPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6 border-b border-gray-100">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 border border-red-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Trash2 size={13} />
            Account Deletion
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            Delete Your Account
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            Permanently remove your Croply account and all associated data. This action cannot be undone.
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-start">

          {/* What gets deleted */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">What will be deleted</h2>
            <ul className="flex flex-col gap-3">
              {whatGetsDeleted.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-gray-500">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-red-100 border border-red-200 flex-shrink-0 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 text-sm text-amber-800 leading-relaxed">
              <span className="font-medium">Note:</span> If you have any pending payouts or active bookings, please resolve them before deleting your account by contacting{" "}
              <a href="mailto:support@croply.pro" className="underline font-medium">support@croply.pro</a>.
            </div>
          </div>

          {/* Form */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
            <h2 className="text-base font-medium text-gray-900 mb-1">Verify your identity</h2>
            <p className="text-sm text-gray-500 mb-6">
              Enter your registered email. We'll send a one-time code to confirm you own this account.
            </p>
            <DeleteAccountForm />
          </div>

        </div>
      </section>

      <Footer />
    </div>
  );
}
