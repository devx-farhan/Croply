"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle, Clock, X } from "lucide-react";
import { api } from "@/lib/api";
import type { Payout, PayoutStatus } from "@/lib/types";

type FilterStatus = "all" | PayoutStatus;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: PayoutStatus }) {
  if (status === "REQUESTED") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
        <Clock className="w-3 h-3" />
        Requested
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
      <CheckCircle className="w-3 h-3" />
      Paid
    </span>
  );
}

interface MarkPaidModalProps {
  payout: Payout;
  onConfirm: (note: string) => Promise<void>;
  onClose: () => void;
}

function MarkPaidModal({ payout, onConfirm, onClose }: MarkPaidModalProps) {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      await onConfirm(note);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Mark as Paid</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-1">
          <p className="text-sm font-medium text-gray-900">{payout.expert.fullName}</p>
          <p className="text-xs text-gray-500">{payout.expert.email}</p>
          <p className="text-xl font-bold text-gray-900 mt-2">₹{payout.amount.toLocaleString("en-IN")}</p>
          <p className="text-xs text-gray-400">Requested on {formatDate(payout.createdAt)}</p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment reference <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. UTR123456789"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            {loading ? "Confirming…" : "Confirm Payment"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [totalPaidOut, setTotalPaidOut] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [page, setPage] = useState(1);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);

  const fetchPayouts = useCallback(async (f: FilterStatus, p: number) => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { page: String(p), limit: "20" };
      if (f !== "all") params["status"] = f;
      const data = await api.getPayouts(params);
      setPayouts(data.payouts);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setPendingAmount(data.pendingAmount);
      setTotalPaidOut(data.totalPaidOut);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payouts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPayouts(filter, page);
  }, [filter, page, fetchPayouts]);

  function handleFilterChange(f: FilterStatus) {
    setFilter(f);
    setPage(1);
  }

  async function handleMarkPaid(note: string) {
    if (!selectedPayout) return;
    await api.markPayoutPaid(selectedPayout.id, note);
    setSelectedPayout(null);
    void fetchPayouts(filter, page);
  }

  const pendingCount = payouts.filter((p) => p.status === "REQUESTED").length;

  const FILTERS: { key: FilterStatus; label: string }[] = [
    { key: "all", label: "All" },
    { key: "REQUESTED", label: "Requested" },
    { key: "PAID", label: "Paid" },
  ];

  return (
    <div className="p-8">
      {selectedPayout && (
        <MarkPaidModal
          payout={selectedPayout}
          onConfirm={handleMarkPaid}
          onClose={() => setSelectedPayout(null)}
        />
      )}

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Payouts</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">Pending Amount</p>
          <p className="text-2xl font-bold text-amber-600">₹{pendingAmount.toLocaleString("en-IN")}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">Total Paid Out</p>
          <p className="text-2xl font-bold text-green-600">₹{totalPaidOut.toLocaleString("en-IN")}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">Pending Requests</p>
          <p className="text-2xl font-bold text-gray-900">{filter === "all" ? pendingCount : total}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 bg-gray-100 p-1 rounded-lg w-fit">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => handleFilterChange(key)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filter === key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-red-500 text-sm">{error}</p>
            <button
              onClick={() => fetchPayouts(filter, page)}
              className="mt-3 text-sm text-green-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : payouts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm">No payout requests found.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Expert</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Requested</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Reference</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payouts.map((payout) => (
                <tr key={payout.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">{payout.expert.fullName}</p>
                    <p className="text-xs text-gray-400">{payout.expert.email}</p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-gray-900">
                    ₹{payout.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-gray-500">{formatDate(payout.createdAt)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={payout.status} />
                  </td>
                  <td className="px-5 py-4 text-gray-500 text-xs">
                    {payout.note ?? <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {payout.status === "REQUESTED" && (
                      <button
                        onClick={() => setSelectedPayout(payout)}
                        className="px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors"
                      >
                        Mark as Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-500">
            Showing {payouts.length} of {total} requests
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                  p === page
                    ? "bg-green-600 border-green-600 text-white"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
